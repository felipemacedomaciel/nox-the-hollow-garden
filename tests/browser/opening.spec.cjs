const { test, expect } = require("@playwright/test");

async function open(page) {
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  await expect(page.locator("#opening")).toBeVisible();
}

test("abertura conta o rapto, congela a missão e entrega o controle na primeira sala", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await open(page);
  expect(await page.evaluate(() => {
    const scene = window.__NOX_TEST__.game.scene.scenes[0];
    return {
      companion: scene.textures.exists("companion.scared.01"),
      kidnapper: scene.textures.exists("kidnapper.grab.01"),
      carriedPair: scene.textures.exists("abduction.carry.01"),
    };
  })).toEqual({ companion: true, kidnapper: true, carriedPair: true });
  await expect(page.locator("#opening-line")).toHaveText("Nox… você ouviu?");
  await page.keyboard.press("d");
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    return { mode: s.mode, elapsed: s.elapsed, x: s.player.x, hp: s.player.hp };
  })).toEqual({ mode: "title", elapsed: 0, x: 130, hp: 5 });
  await page.keyboard.press("Enter");
  await page.keyboard.press("Space");
  await expect(page.locator("#opening-line")).toHaveText("Nox!");
  await page.screenshot({ path: "artifacts/15-opening-abduction.png", fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page.locator("#opening-line")).toHaveText("Solta ela!");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await expect(page.locator("#opening-line")).toHaveText("Eu vou te encontrar.");
  await page.screenshot({ path: "artifacts/16-opening-ribbon.png", fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page.locator("#opening")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("playing");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.room)).toBe(0);
  await page.keyboard.press("r");
  await expect(page.locator("#opening")).toBeHidden();
  expect(errors).toEqual([]);
});

test("abertura respeita mute e blur; segurar Esc pula sem deixar teclas presas", async ({ page }) => {
  await open(page);
  await page.keyboard.press("m");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.enabled)).toBe(false);
  const time = await page.evaluate(() => {
    window.dispatchEvent(new Event("blur"));
    return window.__NOX_TEST__.opening.time;
  });
  await page.evaluate(() => window.__NOX_TEST__.opening.update(1, false, true));
  expect(await page.evaluate(() => window.__NOX_TEST__.opening.time)).toBe(time);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await page.keyboard.down("Escape");
  await expect(page.locator("#opening")).toBeHidden();
  await page.keyboard.up("Escape");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("playing");
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.vx)).toBe(0);
});

test("abertura avança pelo tempo e funciona sem áudio e com efeitos reduzidos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  await open(page);
  await page.evaluate(() => {
    const opening = window.__NOX_TEST__.opening;
    for (let i = 0; i < 3400 && opening.active; i++) opening.update(1 / 120, true, false);
  });
  await expect(page.locator("#opening")).toBeHidden();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("playing");
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
});
