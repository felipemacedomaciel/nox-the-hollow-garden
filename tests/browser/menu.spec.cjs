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
  })).toEqual({ mode: "title", time: 0, mood: "menu", sources: 1 });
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
  await expect(page.locator("#menu-options")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#options-dialog")).toBeVisible();
  await expect(page.locator("#menu-audio")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-audio")).toContainText("Som desligado");
  await page.keyboard.press("Escape");
  await expect(page.locator("#options-dialog")).toBeHidden();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Enter");
  await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.sources.length)).toBeLessThanOrEqual(1);
});

test("menu em notebook respeita efeitos reduzidos e funciona sem Web Audio", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  await load(page);
  await page.locator("#menu-options").click();
  await page.locator("#menu-audio").click();
  await expect(page.locator("#menu-audio")).toContainText("Som indisponível");
  await expect(page.locator("#menu-audio")).toBeDisabled();
  await page.locator("#options-close").click();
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
  await expect(page.locator("#menu-options")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#options-dialog")).toBeVisible();
  await expect(page.locator("#menu-audio")).toBeFocused();
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.context)).toBeNull();
  await page.keyboard.press("Enter");
  await expect(page.locator("#menu-audio")).toContainText("Som ligado");
  expect(await page.evaluate(() => window.__NOX_TEST__.sound.enabled)).toBe(true);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("title");
});


test("Opções concentra volume, tela e acessibilidade sem poluir título e pausa",async({page})=>{
 await load(page);await expect(page.locator("#music-volume")).toBeHidden();await expect(page.locator("#menu-options")).toBeVisible();await page.locator("#menu-options").click();await expect(page.locator("#options-dialog")).toBeVisible();await expect(page.locator("#music-volume")).toBeVisible();await page.locator("#music-volume").fill("25");await page.locator("#options-reduced").click();await expect(page.locator("#options-reduced")).toHaveAttribute("aria-pressed","true");await page.screenshot({path:"artifacts/nox-menu-v5-options.png"});await page.keyboard.press("Escape");await expect(page.locator("#options-dialog")).toBeHidden();await expect(page.locator("#menu-options")).toBeFocused();await page.screenshot({path:"artifacts/nox-menu-v5-title.png"});
 await page.locator("#play").click();await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click();await page.keyboard.press("Escape");await expect(page.locator("#pause-options")).toBeVisible();await expect(page.locator("#music-volume")).toBeHidden();await page.screenshot({path:"artifacts/nox-menu-v5-pause.png"});await page.locator("#pause-options").click();await expect(page.locator("#music-volume")).toHaveValue("25");await expect(page.locator("#pause-audio")).toBeVisible();const before=await page.evaluate(()=>window.__NOX_TEST__.state.time);await page.waitForTimeout(120);expect(await page.evaluate(()=>window.__NOX_TEST__.state.time)).toBe(before);await page.locator("#options-close").click();await expect(page.locator("#play-label")).toHaveText("Continuar");await page.locator("#play").click();await expect(page.locator("#overlay")).toBeHidden();
});

test("moldura do navegador limpa e atalhos somente no menu de pausa",async({page})=>{
  await page.setViewportSize({width:925,height:818});
  await load(page);await expect(page.locator(".hud-actions")).toBeHidden();
  await page.locator("#play").click();await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();await expect(page.locator(".hud-actions")).toBeHidden();
  await expect(page.locator("#browser-pause")).toBeVisible();await expect(page.locator("#fps-monitor")).toBeHidden();
  await expect(page.locator(".under-game")).toBeHidden();await page.screenshot({path:"artifacts/nox-browser-game.png"});
  await page.locator("#browser-pause").click();await expect(page.locator("#pause-options")).toBeVisible();
  await expect(page.locator("#browser-pause")).toBeHidden();await page.screenshot({path:"artifacts/nox-browser-paused.png"});
  await page.locator("#pause-options").click();await expect(page.locator("#pause-audio")).toBeVisible();await expect(page.locator("#pause-fullscreen")).toBeVisible();
  await page.locator("#options-close").click();await page.keyboard.press("Escape");await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
