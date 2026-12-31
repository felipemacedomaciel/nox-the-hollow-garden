const { test, expect } = require("@playwright/test");

async function open(page) {
  await page.goto("/?chalice=1&test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await expect(page.locator("#opening")).toBeHidden();
}
async function collect(page, screenshot = false) {
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.reward.stage)).toBe("absorbing");
  await page.keyboard.up("d");
  if (screenshot) await page.screenshot({ path: "artifacts/20-chalice-absorption.png", fullPage: true });
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.bloodUnlocked)).toBe(true);
  await expect(page.locator("#blood-status")).toBeVisible();
}
async function shoot(page, blood) {
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.spitCooldown)).toBe(0);
  await page.keyboard.press("x");
  await expect(page.locator("#blood-meter")).toHaveAttribute("aria-valuenow", String(blood));
}

test("aviso da aura aparece após o cálice e continua na entrada da gruta", async ({ page }) => {
  await open(page); await collect(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.state.player.x = window.NoxModel.C.right;
    t.advance({}, 1);
    t.advance({}, 550);
    t.game.scene.scenes[0].update(1000, 0);
  });
  expect(await page.evaluate(() => window.__NOX_TEST__.state.lagoon.room)).toBe(0);
  await expect(page.locator("#reward-caption")).toContainText("Aura violeta");
  await expect(page.locator("#reward-caption")).toContainText("sangue");
});

test("quatro gotas de sangue mostram o valor e cada disparo", async ({ page }) => {
  await open(page); await collect(page);
  await expect(page.locator(".blood-drop")).toHaveCount(4);
  expect(await page.locator(".blood-drop").evaluateAll(es=>es.map(e=>e.dataset.fill))).toEqual(["100","100","100","100"]);
  await shoot(page, 75);
  await expect(page.locator("#blood-meter")).toHaveAttribute("aria-valuenow", "75");
  expect(await page.locator(".blood-drop").evaluateAll(es=>es.map(e=>e.dataset.fill))).toEqual(["100","100","100","0"]);
});

test("coleta do cálice e tiros vermelhos/roxos funcionam pelo teclado real", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await open(page); await collect(page, true);
  await expect(page.locator("#boss-hud")).toBeHidden();
  await shoot(page, 75);
  expect(await page.evaluate(() => {
    const scene = window.__NOX_TEST__.game.scene.scenes[0];
    return scene.bloodImages.some(image => image.visible && image.texture.key.startsWith("blood-"));
  })).toBe(true);
  await page.screenshot({ path: "artifacts/21-blood-spit.png", fullPage: true });
  await shoot(page, 50); await shoot(page, 25);
  await expect(page.locator("#blood-warning")).toHaveText("Próximo cuspe: −1 escudo");
  await shoot(page, 100);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.hp)).toBe(5)
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.extraShield)).toBe(false);
  await page.keyboard.press("r");
  await expect(page.locator("#blood-status")).toBeHidden();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.reward.stage)).not.toBe("claimed");
  expect(errors).toEqual([]);
});

test("último escudo é protegido e tecla segurada não repete tiros", async ({ page }) => {
  await open(page); await collect(page);
  await page.keyboard.down("x");
  await expect(page.locator("#blood-meter")).toHaveAttribute("aria-valuenow", "75");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.spitCooldown)).toBe(0);
  await page.keyboard.down("x");
  await page.keyboard.up("x");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.blood)).toBe(75);
  await page.evaluate(() => {
    const p = window.__NOX_TEST__.state.player;
    p.hp = 1; p.blood = 25; p.extraShield = false; p.extraShieldCooldown = 10;
  });
  await page.keyboard.press("x");
  await expect(page.locator("#blood-warning")).toHaveText("Último escudo protegido");
  await expect(page.locator("#message")).toContainText("último escudo");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.hp)).toBe(1);
});

test("absorção pausa e retoma, inclusive sem áudio e com efeitos reduzidos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { window.AudioContext = undefined; window.webkitAudioContext = undefined; });
  await open(page);
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.reward.stage)).toBe("absorbing");
  await page.keyboard.up("d"); await page.keyboard.press("Escape");
  const state = await page.evaluate(() => {
    const t = window.__NOX_TEST__, before = t.state.reward.time;
    t.advance({}, 480);
    return { mode: t.state.mode, before, after: t.state.reward.time };
  });
  expect(state.mode).toBe("paused"); expect(state.after).toBe(state.before);
  await page.keyboard.press("Escape");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.bloodUnlocked)).toBe(true);
  await shoot(page, 75);
});


test("HUD rounds fractional blood percentages without changing model precision or the low warning", async ({page}) => {
  await page.goto("/?lagoon=1&test=1");
  await expect(page.locator("#play")).toBeEnabled({timeout:40000});
  await page.locator("#play").click();
  const observed=await page.evaluate(()=>{
    const t=window.__NOX_TEST__,p=t.state.player,scene=t.game.scene.scenes[0];
    t.game.loop.sleep();
    return [29.99999999999999,25.00000001,24.99999999,0.00000001,99.99999999999999].map(raw=>{
      p.blood=raw;scene.update(0,0);
      return {raw, actual:p.blood, label:document.querySelector("#blood-meter").getAttribute("aria-valuenow"),width:document.querySelector("#blood-fill").style.width,drops:[...document.querySelectorAll(".blood-drop")].map(e=>Number(e.dataset.fill)),low:document.querySelector("#blood-status").classList.contains("blood-low")};
    });
  });
  expect(observed.map(({label})=>label)).toEqual(["30","25","25","0","100"]);
  expect(observed.map(({width})=>width)).toEqual(["30%","25%","25%","0%","100%"]);
  expect(observed.map(({low})=>low)).toEqual([false,false,true,true,false]);
  expect(observed.map(({drops})=>drops)).toEqual([[100,20,0,0],[100,0,0,0],[100,0,0,0],[0,0,0,0],[100,100,100,100]]);
  for(const row of observed)expect(row.actual).toBe(row.raw);
});
