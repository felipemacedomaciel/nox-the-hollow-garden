const { test, expect } = require("@playwright/test");
const { start } = require("../helpers/browser.cjs");

test("vegetação responde ao vento e efeitos reduzidos mantêm desenho estável", async ({ page }) => {
  await start(page);
  const result = await page.evaluate(() => {
    const canvas = document.createElement("canvas");
    canvas.width = 1440; canvas.height = 810;
    const c = canvas.getContext("2d");
    function render(time, reduced) {
      c.clearRect(0, 0, canvas.width, canvas.height);
      NoxArena.paintVegetation(c, time, reduced);
      return canvas.toDataURL();
    }
    const first = render(0, false);
    const second = render(1800, false);
    const reduced = render(0, true);
    return {
      moves: first !== second,
      stable: reduced === render(1800, true),
      repeatable: first === render(0, false),
      texture: window.__NOX_TEST__.game.textures.exists("wind-atlas"),
    };
  });
  expect(result).toEqual({ moves: true, stable: true, repeatable: true, texture: true });
});
