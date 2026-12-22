const { test, expect } = require("@playwright/test");

test("atalho do boss inicia a luta sem tutorial ou abertura e carrega os 15 quadros", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/?boss=1&test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await expect(page.locator("#tutorial")).not.toBeVisible();
  await expect(page.locator("#opening")).toBeHidden();
  await expect(page.locator("#boss-hud")).toBeVisible();
  const data = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], manifest = scene.bossManifest;
    const frames = Object.values(manifest.sequences).flatMap(s => s.frames);
    return { mode: t.state.mode, journey: !!t.state.journey, hp: t.state.player.hp,
      count: frames.length, loaded: frames.every(f => scene.textures.exists(f.key)),
      origin: scene.bossSprite.originY };
  });
  expect(data).toEqual({ mode: "playing", journey: false, hp: 5, count: 15, loaded: true, origin: 722 / 768 });
  expect(errors).toEqual([]);
  await page.screenshot({ path: "artifacts/19-new-boss.png", fullPage: true });
});

test("poses respeitam flor protegida, recuperação e pausa", async ({ page }) => {
  await page.goto("/?boss=1&test=1");
  await expect(page.locator("#play")).toBeEnabled();
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], s = t.state;
    const frames = Object.values(scene.bossManifest.sequences).flatMap(q => q.frames);
    function pose(action, time, reduced = false) {
      s.boss.action = action; s.time = time;
      NoxBoss.update(scene, s, reduced);
      return frames.find(f => f.key === scene.bossSprite.texture.key);
    }
    const idle1 = pose("idle", 0), idle2 = pose("idle", 0.3);
    const protectedPoses = ["chargeWindup", "charge", "leapWindup", "leap", "recoil", "retreat"]
      .map((action, i) => pose(action, i + 1).flowerVisual);
    const recovered = pose("recover", 8);
    const paused1 = pose("idle", 9), paused2 = pose("idle", 9);
    const reduced1 = pose("idle", 10, true), reduced2 = pose("idle", 11, true);
    return { animated: idle1.key !== idle2.key, protectedPoses, recovered: recovered.flowerVisual,
      paused: paused1.key === paused2.key, reduced: reduced1.key === reduced2.key };
  });
  expect(result).toEqual({ animated: true, protectedPoses: Array(6).fill("closed"),
    recovered: "open", paused: true, reduced: true });
});
