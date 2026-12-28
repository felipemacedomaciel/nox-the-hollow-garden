const { test, expect } = require("@playwright/test");
const { start } = require("../helpers/browser.cjs");

test("codigo secreto exige retorno e teleporta entre capitulos", async ({ page }) => {
  await start(page);
  await page.keyboard.type("2702");
  await expect(page.locator("#travel")).not.toBeVisible();
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.state.player.x = 300; t.advanceKeyboard();
    t.state.player.x = 150; t.advanceKeyboard();
  });
  await page.keyboard.type("2702");
  await expect(page.locator("#travel")).toBeVisible();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("paused");
  await page.locator("#travel-chapter").selectOption("2");
  await page.locator("#travel-room").selectOption("8");
  await page.locator("#travel-form button[type=submit]").click();
  await expect(page.locator("#travel")).not.toBeVisible();
  expect(await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    return [s.mode, s.lagoon.room, s.player.bloodUnlocked];
  })).toEqual(["playing", 8, true]);
});
