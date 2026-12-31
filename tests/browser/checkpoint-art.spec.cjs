const { test, expect } = require("@playwright/test");

test("every chapter sanctuary uses the same original bonfire sprite on the floor", async ({ page }) => {
  test.setTimeout(90000);
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("response", response => {
    if (response.status() >= 400) errors.push(response.status() + " " + response.url());
  });
  await page.goto("/?test=1&lagoon=1");
  await expect(page.locator("#play")).toBeEnabled({ timeout: 60000 });
  await page.locator("#play").click();
  if (await page.locator("#tutorial-start").isVisible()) await page.locator("#tutorial-start").click();
  if (await page.locator("#opening-skip").isVisible()) await page.locator("#opening-skip").click();
  await expect.poll(() => page.evaluate(() => !!window.__NOX_TEST__?.game?.scene?.scenes[0]?.textures.exists("prop-bonfire"))).toBe(true);
  const sanctuaries = await page.evaluate(() => {
    const M = window.NoxModel;
    return [
      [1, M.REST_ROOM, 190, 660], [1, M.CHECKPOINT_ROOM, 290, 660],
      ...M.LAGOON.ROOMS.flatMap((r, i) => r.checkpoint ? [[2, i, 190, 660]] : []),
      ...M.TOWER.ROOMS.flatMap((r, i) => r.checkpoint ? [[3, i, r.shrine.x, r.shrine.y]] : []),
      ...M.ABYSS.ROOMS.flatMap((r, i) => r.bonfire ? [[4, i, r.bonfire.x, r.bonfire.y]] : []),
    ];
  });
  expect(new Set(sanctuaries.map(r => r[0])).size).toBe(4);
  for (const [ch, i, x, y] of sanctuaries) {
    await page.evaluate(({ ch, i }) => {
      const t = window.__NOX_TEST__, M = window.NoxModel, s = t.state, n = M.teleport(ch, i);
      M.start(n);
      Object.assign(s, n, { tower: n.tower || null, lagoon: n.lagoon || null, abyss: n.abyss || null });
      s.entrance = null; s.intro = 0; t.game.scene.scenes[0].lastWorldMode = null;
      t.advance({}, 1);
    }, { ch, i });
    await expect.poll(() => page.evaluate(({ x, y }) => {
      const sc = window.__NOX_TEST__.game.scene.scenes[0];
      const sprites = sc.combatPool.filter(q => q.visible && q.texture.key === "prop-bonfire");
      return sprites.length === 1 && sprites[0].displayHeight === 128 &&
        Math.abs(sprites[0].x - x) < .01 && Math.abs(sprites[0].y + sprites[0].displayHeight / 2 - y) < .01;
    }, { x, y }), { timeout: 15000 }).toBe(true);
  }
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, M = window.NoxModel, s = t.state, n = M.teleport(1, 0);
    M.start(n); Object.assign(s, n, { tower: null, lagoon: null, abyss: null });
    s.entrance = null; s.intro = 0; t.advance({}, 1);
  });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].combatPool
    .some(q => q.visible && q.texture.key === "prop-bonfire"))).toBe(false);
  expect(errors).toEqual([]);
});
