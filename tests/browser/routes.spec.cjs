const { test, expect } = require("@playwright/test");
const { start, reach } = require("../helpers/browser.cjs");
const control = require("../helpers/mission-controller.cjs");

for (const room of [4, 8]) {
  test(`sala ${room + 1}: combate e ressonância são vencidos só por comandos`, async ({ page }) => {
    await start(page);
    await reach(page, room);
    await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].journeyRoom)).toBe(room);
    const result = await page.evaluate(source => {
      const navigation = new WeakMap(), decide = eval(`(${source})`);
      const t = window.__NOX_TEST__, s = t.state;
      const pulses = new Set();
      for (let i = 0; i < 120 * 90 && s.mode === "playing" && !NoxModel.exitOpen(s); i++) {
        t.advance(decide(s));
        if (s.puzzle?.type === "resonance") {
          s.puzzle.active.forEach((lit, index) => { if (lit) pulses.add(index); });
        }
      }
      return { room: s.room, open: NoxModel.exitOpen(s), hp: s.player.hp,
        core: s.puzzle?.progress, relays: pulses.size, living: s.enemies.filter(e => e.hp > 0).length };
    }, control.toString());
    expect(result).toMatchObject({ room, open: true, core: 3, relays: 2, living: 0 });
    expect(result.hp).toBeGreaterThan(0);
    await page.screenshot({ path: `artifacts/route-${room + 1}-resonance.png`, fullPage: true });
  });
}

test("plataformas desenhadas acompanham o layout físico de cada sala", async ({ page }) => {
  await start(page);
  for (const room of [1, 3, 5, 7, 9, 10]) {
    await reach(page, room);
    await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].journeyRoom)).toBe(room);
    const drawn = await page.evaluate(() => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], c = scene.platformSurface.context;
      return NoxModel.roomPlatforms(t.state).every(p => c.getImageData(Math.round(p.x + p.width / 2), p.y + 7, 1, 1).data[3] > 0);
    });
    expect(drawn).toBe(true);
  }
});
