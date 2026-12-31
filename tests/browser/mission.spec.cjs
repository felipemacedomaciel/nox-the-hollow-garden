const { test, expect } = require("@playwright/test");
const { start, reach } = require("../helpers/browser.cjs");
const control = require("../helpers/mission-controller.cjs");

test("campanha abre com Broto, tutorial e saída protegida, sem HUD do boss", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await start(page);
  await expect(page.locator("#boss-hud")).toBeHidden();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#message")).toBeEmpty();
  expect(await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    return { room: t.state.room, texture: scene.enemyImages[0].texture.key, bossVisible: scene.bossSprite.visible };
  })).toEqual({ room: 0, texture: "broto-corrompido", bossVisible: false });
  await page.screenshot({ path: "artifacts/08-canteiro.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("mariposa e gosma renderizam; mudança de sala limpa tiros e sprites", async ({ page }) => {
  await start(page);
  await reach(page, 1);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.state.player.x = 650;
  });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].shotImages.length)).toBeGreaterThan(0);
  await page.screenshot({ path: "artifacts/09-esporos.png", fullPage: true });
  await reach(page, 2);
  await expect.poll(() => page.evaluate(() => {
    const scene = window.__NOX_TEST__.game.scene.scenes[0];
    return scene.enemyImages.length + scene.shotImages.length;
  })).toBe(0);
  await expect(page.locator("#boss-hud")).toBeHidden();
});

test("comporta é alcançável apenas com movimento e saltos normais", async ({ page }) => {
  await start(page);
  await reach(page, 2);
  const result = await page.evaluate(source => {
    const navigation = new WeakMap();
    const decide = eval(`(${source})`);
    const t = window.__NOX_TEST__, s = t.state;
    // Freeze the wall-clock loop and exercise fixed-step input, with no edits
    // to coordinates, velocity, health or gate state after room setup.
    t.game.loop.sleep();
    for (let i = 0; i < 2400 && !s.gateOpen; i++) t.advance(decide(s));
    t.game.loop.wake();
    return { open: s.gateOpen, hp: s.player.hp, room: s.room, x: s.player.x, y: s.player.y };
  }, control.toString());
  expect(result.open, JSON.stringify(result)).toBe(true);
  expect(result.hp).toBe(5);
  expect(result.room).toBe(2);
  await page.screenshot({ path: "artifacts/10-comporta.png", fullPage: true });
});

test("checkpoint cura, reinicia junto do boss e a vitória libera o cálice", async ({ page }) => {
  await start(page);
  const checkpoint = await page.evaluate(() => window.NoxModel.CHECKPOINT_ROOM);
  await reach(page, checkpoint - 1);
  await page.evaluate(() => { window.__NOX_TEST__.state.player.hp = 1; });
  await reach(page, checkpoint);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.hp)).toBe(5);
  await page.screenshot({ path: "artifacts/11-checkpoint.png", fullPage: true });
  await reach(page, checkpoint + 1);
  await expect(page.locator("#boss-hud")).toBeVisible();
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.intro = 0; s.player.hp = 1; s.player.invulnerable = 0;
    Object.assign(s.player, { x: s.boss.x - 65, y: 660, vy: 0 });
    t.advance({});
  });
  await expect(page.locator("#overlay-title")).toContainText("Tente mais uma vez.");
  await page.locator("#play").click();
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    return { room: s.room, hp: s.player.hp, checkpoint: s.checkpoint, boss: s.boss.hp };
  })).toEqual({ room: checkpoint, hp: 5, checkpoint: true, boss: 8 });
  await page.keyboard.down("d");
  await expect(page.locator("#boss-hud")).toBeVisible();
  await page.keyboard.up("d");
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.boss.hp = 1; s.boss.action = "recover"; s.boss.timer = 2;
    Object.assign(s.player, { x: s.boss.x, y: s.boss.y - 135, vy: 500, grounded: false });
    t.advance({}, 320);
  });
  await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(() => !!window.__NOX_TEST__.state.reward)).toBe(true);
  const claimed = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    for (let i = 0; i < 1200 && !s.player.bloodUnlocked; i++) t.advance({
      axis: Math.abs(s.reward.x - s.player.x) > 8 ? Math.sign(s.reward.x - s.player.x) : 0,
      dropPressed: s.player.grounded && s.player.y < 660,
    });
    return s.player.bloodUnlocked;
  });
  expect(claimed).toBe(true);
  await expect(page.locator("#blood-status")).toBeVisible();
});
