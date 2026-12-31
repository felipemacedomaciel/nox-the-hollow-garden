const { test, expect } = require("@playwright/test");
const { start, reach } = require("../helpers/browser.cjs");
const control = require("../helpers/mission-controller.cjs");

test("três inimigos novos usam seus atlas, defesa e cabeças próprias", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await start(page);
  for (const [room, kind] of [[4, "fungo"], [5, "larva"], [7, "carcereiro"]]) {
    await reach(page, room);
    await expect.poll(() => page.evaluate(() => {
      const t = window.__NOX_TEST__, e = t.state.enemies[0], scene = t.game.scene.scenes[0];
      return scene.enemyImages[0]?.texture.key === window.NoxModel.ENEMIES[e.kind].texture;
    })).toBe(true);
    expect(await page.evaluate(() => window.__NOX_TEST__.state.enemies[0].kind)).toBe(kind);
    await page.screenshot({ path: `artifacts/expansion-${kind}.png`, fullPage: true });
  }
  expect(errors).toEqual([]);
});

test("contrapeso é resolvido empurrando a semente e usando o elevador, só por comandos", async ({ page }) => {
  await start(page);
  await reach(page, 6);
  const result = await page.evaluate(source => {
    const navigation = new WeakMap(), decide = eval(`(${source})`);
    const t = window.__NOX_TEST__, s = t.state;
    t.game.loop.sleep();
    try {
      for (let i = 0; i < 3600 && !s.gateOpen; i++) {
        t.advance(decide(s));
      }
      return { open: s.gateOpen, plate: s.puzzle.plateActive, core: s.puzzle.coreBroken, lift: s.puzzle.liftY, hp: s.player.hp };
    } finally { t.game.loop.wake(); }
  }, control.toString());
  expect(result.open, JSON.stringify(result)).toBe(true);
  expect(result.plate).toBe(true);
  expect(result.core).toBe(true);
  expect(result.lift).toBe(480);
  expect(result.hp).toBe(5);
  await page.screenshot({ path: "artifacts/expansion-relay.png", fullPage: true });
});

test("corrupção muda cenário e raízes; chegada silencia, revela e troca a composição", async ({ page }) => {
  await start(page);
  const initial = await page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].arenaBackground.tintTopLeft);
  await reach(page, 9);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].arenaBackground.tintTopLeft)).not.toBe(initial);
  const late = await page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].arenaBackground.tintTopLeft);
  expect(late).not.toBe(initial);
  await page.screenshot({ path: "artifacts/expansion-corruption.png", fullPage: true });
  await reach(page, await page.evaluate(()=>window.NoxModel.BOSS_ROOM), false);
  // Stop automatic time so CI screenshots cannot skip the cinematic beats.
  await page.evaluate(() => window.__NOX_TEST__.game.loop.sleep());
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.mood)).toBe("silence");
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.advance({}, 160); t.game.loop.wake();
  });
  await expect(page.locator("#encounter")).toContainText("O Jardineiro Oco");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.mood)).toBe("boss");
  await page.screenshot({ path: "artifacts/expansion-boss-reveal.png", fullPage: true });
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.advance({}, 360);
  });
  await expect(page.locator("#boss-hud")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound._moodTrack==="boss" ? window.__NOX_TEST__.sound._playing?.gain.gain.value || 0 : 0)).toBeGreaterThan(0.4);
});

test("primeiro acerto fecha a cabeça e afasta o mob; Nox parado não mata por rebotes", async ({ page }) => {
  await start(page);
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, e = s.enemies[0];
    e.action = "recover"; e.timer = 2;
    Object.assign(s.player, { x: e.x, y: e.y - 66, vy: 500, vx: 0, grounded: false });
    t.advance({}, 1);
    const initial = e.x, action = e.action;
    t.advance({}, 80);
    const distance = Math.abs(e.x - initial);
    t.advance({}, 600);
    return { hp: e.hp, action, distance };
  });
  expect(result.action).toBe("recoil");
  expect(result.distance).toBeGreaterThan(140);
  expect(result.hp).toBe(1);
});
