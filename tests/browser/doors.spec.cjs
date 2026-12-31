const { test, expect } = require("@playwright/test");
const { start, reach } = require("../helpers/browser.cjs");

test("porta troca ferro fechado por passagem e some na arena do boss", async ({ page }) => {
  await start(page);
  const door = () => page.evaluate(() => {
    const scene = window.__NOX_TEST__.game.scene.scenes[0];
    return { visible: scene.exitDoor.visible, texture: scene.exitDoor.texture.key };
  });
  await expect.poll(door).toEqual({ visible: true, texture: "journey-door-closed" });
  await page.screenshot({ path: "artifacts/17-door-closed.png", fullPage: true });
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    for (const enemy of t.state.enemies) enemy.hp = 0;
    t.advance({}, 2);
  });
  await expect.poll(door).toEqual({ visible: true, texture: "journey-door-open" });
  await page.screenshot({ path: "artifacts/18-door-open.png", fullPage: true });
  await reach(page, await page.evaluate(()=>window.NoxModel.BOSS_ROOM));
  await expect.poll(async () => (await door()).visible).toBe(false);
});
