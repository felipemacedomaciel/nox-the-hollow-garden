const { test, expect } = require("@playwright/test");

async function load(page) {
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
}

test("menu tem cenário próprio e música após interação, sem avançar a fase", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await load(page);
  await expect(page.locator("#overlay")).toHaveClass(/title-screen/);
  await expect(page.locator("#menu-controls")).toBeVisible();
  await expect(page.locator("#menu-audio")).toContainText("Ouvir o jardim");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.context)).toBeNull();
  expect(await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    return scene.titleLayer.visible && scene.textures.exists("title-background") &&
      scene.textures.exists("wind-atlas");
  })).toBe(true);
  const canvas = await page.locator("#game canvas").boundingBox();
  await page.mouse.click(canvas.x + canvas.width * 0.8, canvas.y + canvas.height * 0.45);
  await expect(page.locator("#menu-audio")).toContainText("Som ligado");
  await page.evaluate(() => {
    const s = window.__NOX_TEST__.sound, analyser = s.context.createAnalyser();
    analyser.fftSize = 2048; s.master.connect(analyser);
    window.__MENU_RMS__ = () => {
      const data = new Float32Array(2048);
      analyser.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, x) => sum + x * x, 0) / data.length);
    };
  });
  await expect.poll(() => page.evaluate(() => window.__MENU_RMS__())).toBeGreaterThan(0.002);
  expect(await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    return { mode: t.state.mode, time: t.state.elapsed, mood: t.sound.mood, sources: t.sound.sources.length };
  })).toEqual({ mode: "title", time: 0, mood: "menu", sources: 4 });
  await page.screenshot({ path: "artifacts/13-title-menu.png", fullPage: true });
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect.poll(() => page.evaluate(() => window.__MENU_RMS__())).toBeLessThan(0.0001);
  await page.evaluate(() => window.dispatchEvent(new Event("focus")));
  await expect.poll(() => page.evaluate(() => window.__MENU_RMS__())).toBeGreaterThan(0.002);
  expect(errors).toEqual([]);
});

test("controles voltam ao menu e cancelar a introdução não inicia a fase", async ({ page }) => {
  await load(page);
  await page.locator("#menu-controls").click();
  await expect(page.locator("#tutorial")).toBeVisible();
  await expect(page.locator("#tutorial-start")).toContainText("Voltar ao menu");
  await page.locator("#tutorial-start").click();
  await expect(page.locator("#tutorial")).not.toBeVisible();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("title");
  await expect(page.locator("#menu-controls")).toBeFocused();
  await page.locator("#play").click();
  await expect(page.locator("#tutorial-start")).toContainText("Começar jornada");
  await page.keyboard.press("Escape");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("title");
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await page.locator("#opening-skip").click();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].titleLayer.visible)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.mood)).toBe("garden");
});

test("menu funciona por setas e Enter, preservando mute e sem duplicar fontes", async ({ page }) => {
  await load(page);
  await expect(page.locator("#play")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#menu-controls")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tutorial")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("ArrowDown");
  await expect(page.locator("#menu-audio")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-audio")).toContainText("Som desligado");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.sources.length)).toBe(4);
});

test("menu em notebook respeita efeitos reduzidos e funciona sem Web Audio", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  await load(page);
  await page.locator("#menu-audio").click();
  await expect(page.locator("#menu-audio")).toContainText("Som indisponível");
  await expect(page.locator("#menu-audio")).toBeDisabled();
  const box = await page.locator("#play").boundingBox(), canvas = await page.locator("#game canvas").boundingBox();
  expect(box.x + box.width).toBeLessThan(canvas.x + canvas.width * 0.55);
  expect(await page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].titleNox.scaleY)).toBe(0.65);
  await page.screenshot({ path: "artifacts/14-title-notebook.png", fullPage: true });
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
});

test("ativar Ouvir o jardim pelo teclado liga o som em vez de alternar duas vezes", async ({ page }) => {
  await load(page);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(page.locator("#menu-audio")).toBeFocused();
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.context)).toBeNull();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-audio")).toContainText("Som ligado");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.enabled)).toBe(true);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("title");
});
