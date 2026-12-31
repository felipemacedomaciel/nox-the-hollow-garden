const { test, expect } = require("@playwright/test");

async function intro(page) {
  await page.goto("/?test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await expect(page.locator("#tutorial")).toBeVisible();
}

test("tutorial aparece antes da fase, mostra botões e bloqueia movimento até confirmar", async ({ page }) => {
  await intro(page);
  await expect(page.locator("#tutorial-title")).toHaveText("Aprenda a sobreviver.");
  await expect(page.locator(".tutorial-controls")).toContainText("Espaço");
  await expect(page.locator(".tutorial-controls")).toContainText("Shift");
  await expect(page.locator("#tutorial-start")).toBeFocused();
  await page.keyboard.press("d");
  await page.keyboard.press("w");
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    return { mode: s.mode, time: s.elapsed, x: s.player.x };
  })).toEqual({ mode: "title", time: 0, x: 130 });
  await page.screenshot({ path: "artifacts/12-tutorial.png", fullPage: true });
  await page.keyboard.press("Enter");
  await expect(page.locator("#tutorial")).not.toBeVisible();
  await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("playing");
});

test("opção de som no tutorial e M funcionam; reinício não repete o tutorial", async ({ page }) => {
  await intro(page);
  await expect(page.locator("#tutorial-sound")).toBeChecked();
  await page.locator("#tutorial-sound").uncheck();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
  await page.keyboard.press("m");
  await expect(page.locator("#sound")).toHaveText("SOM ON");
  await page.keyboard.press("r");
  await expect(page.locator("#tutorial")).not.toBeVisible();
  await expect(page.locator("#overlay")).toBeHidden();
});

test("rever controles pausa o jogo, prende foco e retoma sem teclas presas", async ({ page }) => {
  await intro(page);
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await page.keyboard.down("d");
  await page.keyboard.press("h");
  await expect(page.locator("#tutorial")).toBeVisible();
  const before = await page.evaluate(() => window.__NOX_TEST__.state.elapsed);
  await page.keyboard.press("Tab");
  expect(await page.evaluate(() => document.activeElement.closest("#tutorial") !== null)).toBe(true);
  await page.keyboard.up("d");
  await page.keyboard.press("Space");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.elapsed)).toBe(before);
  await page.keyboard.press("Enter");
  await expect(page.locator("#tutorial")).not.toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.vx)).toBe(0);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("playing");
});

test("trilha produz áudio real, muda no boss, silencia na pausa e não duplica ao reiniciar", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await intro(page);
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await page.evaluate(() => {
    const s = window.__NOX_TEST__.sound;
    const analyser = s.context.createAnalyser();
    analyser.fftSize = 2048;
    s.master.connect(analyser);
    window.__MUSIC_RMS__ = () => {
      const samples = new Float32Array(analyser.fftSize);
      analyser.getFloatTimeDomainData(samples);
      return Math.sqrt(samples.reduce((sum, n) => sum + n * n, 0) / samples.length);
    };
  });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound._moodTrack)).toBe("garden");
  await expect.poll(() => page.evaluate(() => window.__MUSIC_RMS__())).toBeGreaterThan(0.002);
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.sound;
    return { running: s.context.state, sources: s.sources.length, loop: s.sources.every(source => source.loop), mood: s.mood };
  })).toEqual({ running: "running", sources: 1, loop: true, mood: "garden" });
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => window.__MUSIC_RMS__())).toBeLessThan(0.0001);
  await page.locator("#play").click();
  await expect.poll(() => page.evaluate(() => window.__MUSIC_RMS__())).toBeGreaterThan(0.002);
  await page.keyboard.press("r");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.sources.length)).toBe(1);
  // Room transition changes the real mix; no additional playback source.
  await page.evaluate(() => { window.__NOX_TEST__.state.room = window.NoxModel.BOSS_ROOM; });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.mood)).toBe("boss");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound._moodTrack==="boss" ? window.__NOX_TEST__.sound._playing?.gain.gain.value || 0 : 0)).toBeGreaterThan(0.25);
  await page.keyboard.press("m");
  await expect.poll(() => page.evaluate(() => window.__MUSIC_RMS__())).toBeLessThan(0.0001);
  expect(errors).toEqual([]);
});

test("navegador sem Web Audio ainda permite tutorial e jogo", async ({ page }) => {
  await page.addInitScript(() => {
    window.AudioContext = undefined;
    window.webkitAudioContext = undefined;
  });
  await intro(page);
  await expect(page.locator("#tutorial-sound")).not.toBeChecked();
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
});

test("rugido rouco produz sinal real, efeitos têm mais ganho e a saída tem limitador", async ({ page }) => {
  await intro(page);
  await page.locator("#tutorial-start").click();
  await page.locator("#opening-skip").click();
  const setup = await page.evaluate(() => {
    const s = window.__NOX_TEST__.sound, analyser = s.context.createAnalyser();
    s.effects.connect(analyser);
    analyser.fftSize = 2048;
    window.__ROAR_RMS__ = () => {
      const data = new Float32Array(2048);
      analyser.getFloatTimeDomainData(data);
      return Math.sqrt(data.reduce((sum, v) => sum + v * v, 0) / data.length);
    };
    s.play("bossGrowl");
    return { roars: s.roarCount, gain: s.effects.gain.value, ratio: s.limiter.ratio.value, duration: s.roarBuffer?.duration || 0 };
  });
  expect(setup.roars).toBe(1);
  expect(setup.gain).toBeGreaterThan(0.4);
  expect(setup.ratio).toBeGreaterThan(5);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.roarBuffer?.duration || 0)).toBeGreaterThan(1.5);
  await expect.poll(() => page.evaluate(() => window.__ROAR_RMS__())).toBeGreaterThan(0.01);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.roarVoice === null)).toBe(true);
  await page.keyboard.press("m");
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.sound;
    s.play("bossGrowl");
    return s.roarCount;
  })).toBe(1);
});
