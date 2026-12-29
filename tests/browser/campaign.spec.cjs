const { test, expect } = require("@playwright/test");
const { start } = require("../helpers/browser.cjs");

test("campanha muda do jardim para a gruta e reinicia pelo inicio", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await start(page);
  // Use the test interface to place the campaign after the boss encounter.
  await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    s.mode = "playing";
    s.reward = { stage: "claimed", time: 0, x: 800, y: 660, targets: [] };
    s.player.bloodUnlocked = true;
    s.player.x = window.NoxModel.C.right;
    s.player.y = window.NoxModel.C.ground;
  });
  await expect(page.locator("#chapter-label")).toContainText("CAPÍTULO DOIS");
  await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    window.NoxModel.LAGOON.enter(s, 16);
    s.lagoon.axolote.action = "defeated";
    for (const e of s.lagoon.mobs) { e.hp = 0; e.reacted = true; }
    s.player.x = 1380; s.player.y = 660;
  });
  await page.evaluate(() => window.__NOX_TEST__.advanceKeyboard(2));
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.tower?.room)).toBe(0);
  await expect(page.locator("#chapter-label")).toContainText("CAP");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.bloodUnlocked)).toBe(true);
  expect(errors).toEqual([]);
});
