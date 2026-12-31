const { test, expect } = require("@playwright/test");
const { start } = require("../helpers/browser.cjs");

test("campanha muda do jardim para a gruta, campanário e Abismo Carmesim", async ({ page }) => {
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
    Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});window.__NOX_TEST__.advanceKeyboard(180);if(!s.player.parryUnlocked)throw Error("Parry not unlocked");s.player.x=1380;
  });
  await page.evaluate(() => window.__NOX_TEST__.advanceKeyboard(2));
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.tower?.room)).toBe(0);
  await expect(page.locator("#chapter-label")).toContainText("CAPÍTULO TRÊS");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.bloodUnlocked)).toBe(true);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    window.NoxModel.TOWER.enter(s, 17);
    Object.assign(s.tower.crab, { complete: true, action: "defeated", hp: 0 });
    Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});t.advanceKeyboard(180);if(!s.player.doubleJumpUnlocked)throw Error("Double jump not unlocked");s.player.x=1378;
    t.advanceKeyboard(2);
  });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.abyss?.room)).toBe(0);
  await expect(page.locator("#chapter-label")).toContainText("CAPÍTULO QUATRO");
  await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(() => {const s=window.__NOX_TEST__.state;return [s.mode,!!s.tower,!!s.lagoon,s.player.bloodUnlocked,s.player.hp];})).toEqual(["playing",false,false,true,5]);
  expect(errors).toEqual([]);
});
