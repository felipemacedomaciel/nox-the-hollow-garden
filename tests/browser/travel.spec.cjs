const {test,expect}=require("@playwright/test");
const M=require("../../src/game/model.js"),S=require("../../src/game/save.js");
test.setTimeout(90000);
const url="/?test=1&save-test=1";
async function load(page){await page.goto(url);await expect(page.locator("#play")).toBeEnabled({timeout:45000});}
async function options(page){await page.locator("#menu-options").click();await expect(page.locator("#options-dialog")).toBeVisible();}
async function start(page){await page.locator("#play").click();await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click();await expect(page.locator("#overlay")).toBeHidden();}
test("Revisita bloqueada antes da vitória e o antigo código não abre mais o painel",async({page})=>{
 await load(page);await options(page);await expect(page.locator("#options-revisit")).toBeHidden();await page.locator("#options-close").click();await start(page);
 await page.evaluate(()=>{const t=window.__NOX_TEST__;t.state.player.x=300;t.advanceKeyboard();t.state.player.x=150;t.advanceKeyboard();});
 await page.keyboard.type("2702");await expect(page.locator("#travel")).toBeHidden();await page.keyboard.press("Escape");await page.locator("#pause-options").click();await expect(page.locator("#options-revisit")).toBeHidden();
});
test("Campanha concluída libera todas as 61 salas, revisita usa poderes corretos sem sobrescrever o save",async({page})=>{
 const complete=S.make(M,4,11,2000,"completed-run",true);
 await page.addInitScript(({key,record})=>{if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(record));},{key:S.KEY,record:complete});
 await load(page);await options(page);await expect(page.locator("#options-revisit")).toBeVisible();await page.locator("#options-revisit").click();await expect(page.locator("#travel")).toBeVisible();
 for(const [phase,n] of [[1,13],[2,17],[3,18],[4,13]]){await page.locator("#travel-chapter").selectOption(String(phase));await expect(page.locator("#travel-room option")).toHaveCount(n);}
 await page.locator("#travel-room").selectOption("12");await page.screenshot({path:"artifacts/nox-revisita-pos-vitoria.png"});
 await page.locator("#travel-cancel").click();await expect(page.locator("#options-dialog")).toBeVisible();await page.locator("#options-revisit").click();
 await page.locator("#travel-chapter").selectOption("2");await page.locator("#travel-room").selectOption("8");await page.locator("#travel-form button[type=submit]").click();
 await expect(page.locator("#overlay")).toBeHidden();expect(await page.evaluate(()=>{const s=window.__NOX_TEST__.state;return [s.mode,s.lagoon.room,s.player.bloodUnlocked,s.player.parryUnlocked];})).toEqual(["playing",8,true,false]);
 await page.keyboard.press("Escape");await expect(page.locator("#pause-save-status")).toContainText("Revisita");await page.locator("#pause-options").click();await page.locator("#options-revisit").click();await page.locator("#travel-chapter").selectOption("4");await page.locator("#travel-room").selectOption("12");await page.locator("#travel-form button[type=submit]").click();
 expect(await page.evaluate(()=>{const s=window.__NOX_TEST__.state;return [s.abyss.room,s.player.parryUnlocked,s.player.doubleJumpUnlocked];})).toEqual([12,true,true]);
 await page.keyboard.press("Escape");await page.locator("#pause-menu").click();await page.locator("#save-confirm-ok").click();await expect(page.locator("#save-summary")).toContainText("Jornada concluída");
 expect(await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),S.KEY)).toEqual(complete);
 await page.locator("#play").click();await page.locator("#save-confirm-ok").click();await page.locator("#tutorial-start").click();await page.locator("#opening-skip").click();
 await expect.poll(()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).chapter,S.KEY)).toBe(1);
 await page.reload();await expect(page.locator("#play")).toBeEnabled({timeout:45000});await options(page);await expect(page.locator("#options-revisit")).toBeVisible();expect(await page.evaluate(k=>localStorage.getItem(k),S.ROOMS_KEY)).toBe("1");
});
