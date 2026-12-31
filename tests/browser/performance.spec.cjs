const { test, expect } = require("@playwright/test");
const { start, reach } = require("../helpers/browser.cjs");

test("vento e névoa não repintam nem reenviam texturas durante o combate", async ({ page }) => {
  await start(page);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].atmosphere.room)).toBe(0);
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    const counts = { upload: 0, paint: 0 };
    const refresh = scene.atmosphere.atlas.refresh.bind(scene.atmosphere.atlas);
    const paint = NoxArena.paintVegetation;
    scene.atmosphere.atlas.refresh = (...args) => { counts.upload++; return refresh(...args); };
    NoxArena.paintVegetation = (...args) => { counts.paint++; return paint(...args); };
    const plant = scene.atmosphere.plants[0].sprite;
    const rotation = plant.rotation;
    for (let i = 0; i < 120; i++) scene.update(i * 1000 / 60, 1000 / 60);
    return { ...counts, moves: rotation !== plant.rotation, physicsTime: t.state.elapsed,
      limit: t.game.loop.fpsLimit, world: scene.worldLayer.visible };
  });
  expect(result.upload).toBe(0);
  expect(result.paint).toBe(0);
  expect(result.moves).toBe(true);
  expect(result.physicsTime).toBeGreaterThan(1.9);
  expect(result.limit).toBe(0);
  expect(result.world).toBe(true);
});

test("menu não atualiza o cenário escondido e pausa congela o vento", async ({ page }) => {
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    let calls = 0;
    const original = NoxJourney.render;
    NoxJourney.render = (...args) => { calls++; return original(...args); };
    for (let i = 0; i < 30; i++) scene.update(i * 1000 / 60, 1000 / 60);
    return { calls, hidden: !scene.worldLayer.visible, elapsed: t.state.elapsed };
  });
  expect(result).toEqual({ calls: 0, hidden: true, elapsed: 0 });
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await page.keyboard.press("Escape");
  const stable = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    scene.update(0, 1000 / 60);
    const before = scene.atmosphere.plants.map(p => p.sprite.rotation);
    const time = t.state.elapsed;
    for (let i = 0; i < 120; i++) scene.update(i * 1000 / 60, 1000 / 60);
    return { wind: JSON.stringify(before) === JSON.stringify(scene.atmosphere.plants.map(p => p.sprite.rotation)),
      time: time === t.state.elapsed };
  });
  expect(stable).toEqual({ wind: true, time: true });
});

test("trocar de sala reutiliza atlas e mantém quantidade de plantas limitada", async ({ page }) => {
  await start(page);
  for (const room of [1, 2, 4, 6, 8, 10]) {
    await reach(page, room);
    await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].atmosphere.room)).toBe(room);
    const count = await page.evaluate(() => {
      const a = window.__NOX_TEST__.game.scene.scenes[0].atmosphere;
      return { sprites: a.plants.length, frames: a.atlas.frameTotal };
    });
    expect(count.sprites).toBeLessThan(65);
    expect(count.frames).toBeLessThan(65);
  }
});

test("áudio tem fallback quando Web Worker não está disponível", async ({ page }) => {
  await page.addInitScript(() => { window.Worker = undefined; });
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#menu-options").click();
  await page.locator("#menu-audio").click();
  await expect.poll(() => page.evaluate(()=>window.__NOX_TEST__.sound._moodTrack),{timeout:15000}).toBe("menu");
  const audio=await page.evaluate(()=>{const sound=window.__NOX_TEST__.sound;return {enabled:sound.enabled,playing:sound._playing?.source.buffer.duration||0,failures:sound._fetchFailures.size};});
  expect(audio.enabled).toBe(true);expect(audio.playing).toBeGreaterThan(40);expect(audio.failures).toBe(0);
});
