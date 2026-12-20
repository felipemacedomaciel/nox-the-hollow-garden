const { test, expect } = require("@playwright/test");

async function start(page) {
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
}

// Set up later rooms using the same stomp/exit rules, not a production skip.
async function reach(page, room) {
  await page.evaluate(target => {
    const t = window.__NOX_TEST__, M = window.NoxModel, s = t.state;
    for (let safety = 0; s.room < target && safety < 10; safety++) {
      for (const e of s.enemies) {
        while (e.hp > 0) {
          e.hurt = 0; e.action = "recover"; e.timer = 2;
          Object.assign(s.player, { x: e.x, y: e.y - (e.kind === "broto" ? 63 : 67) - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
          t.advance({});
        }
      }
      if (s.room === 2) {
        Object.assign(s.player, { x: M.BULB.x, y: M.BULB.y - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
        t.advance({});
      }
      s.player.x = M.C.right;
      t.advance({});
    }
  }, room);
}

test("campanha abre com Broto, tutorial e saída protegida, sem HUD do boss", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await start(page);
  await expect(page.locator("#boss-hud")).toBeHidden();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#message")).toContainText("liberar as passagens");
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
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    // Freeze the wall-clock loop and exercise fixed-step input, with no edits
    // to coordinates, velocity, health or gate state after room setup.
    t.game.loop.sleep();
    let stage = 0;
    for (let i = 0; i < 1800 && !s.gateOpen; i++) {
      const p = s.player;
      if (stage === 0 && p.grounded && p.y === 552) stage = 1;
      if (stage === 1 && p.grounded && p.y === 444) stage = 2;
      const target = stage === 0 ? 350 : stage === 1 ? (p.y === 552 && p.grounded ? 427 : 680) : 690;
      const axis = Math.abs(target - p.x) > 5 ? Math.sign(target - p.x) : 0;
      const jump = p.grounded && (
        stage === 0 && p.x > 275 ||
        stage === 1 && p.y === 552 && p.x > 415 ||
        stage === 2 && Math.abs(p.x - 690) < 18
      );
      t.advance({ axis, jumpPressed: jump });
    }
    t.game.loop.wake();
    return { open: s.gateOpen, hp: s.player.hp, room: s.room, x: s.player.x, y: s.player.y };
  });
  expect(result.open, JSON.stringify(result)).toBe(true);
  expect(result.hp).toBe(5);
  expect(result.room).toBe(2);
  await page.screenshot({ path: "artifacts/10-comporta.png", fullPage: true });
});

test("checkpoint cura e reinicia junto do boss; vencer começa campanha nova", async ({ page }) => {
  await start(page);
  await reach(page, 3);
  await page.evaluate(() => { window.__NOX_TEST__.state.player.hp = 1; });
  await reach(page, 4);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.hp)).toBe(5);
  await page.screenshot({ path: "artifacts/11-checkpoint.png", fullPage: true });
  await reach(page, 5);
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
  })).toEqual({ room: 4, hp: 5, checkpoint: true, boss: 8 });
  await page.keyboard.down("d");
  await expect(page.locator("#boss-hud")).toBeVisible();
  await page.keyboard.up("d");
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.boss.hp = 1; s.boss.action = "recover"; s.boss.timer = 2;
    Object.assign(s.player, { x: s.boss.x, y: s.boss.y - 135, vy: 500, grounded: false });
    t.advance({}, 320);
  });
  await expect(page.locator("#overlay-title")).toContainText("Uma pequena luz.");
  await page.locator("#play").click();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.room)).toBe(0);
});
