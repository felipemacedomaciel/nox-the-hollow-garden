const { test, expect } = require("@playwright/test");

test("arena carrega e o jogador pode entrar pelo painel de testes", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  await page.evaluate(() => window.NoxModel.LAGOON.enter(window.__NOX_TEST__.state, 16));
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].lagoonArt.key)).toBe(16);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.lagoon.axolote.action), { timeout: 12000 }).not.toBe("intro");
  await expect(page.locator("#boss-hud")).toBeVisible();
  await expect(page.locator("#boss-hud strong")).toHaveText("Axolote Ancestral");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.sound.mood)).toBe("axolote");
  await page.evaluate(() => { window.__NOX_TEST__.state.lagoon.axolote.hp = 6; });
  await expect(page.locator("#boss-fill")).toHaveCSS("width", /.+/);
  await expect(page.locator("#boss-hud")).toHaveAttribute("aria-label", "Axolote Ancestral: 6 de 12 pontos de vida");
  await page.screenshot({ path: "artifacts/axolote-revisao.png" });
  await page.keyboard.down("d");
  await page.waitForTimeout(500);
  await page.keyboard.up("d");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.x)).toBeGreaterThan(130);
  expect(await page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].lagoonArt.axolote.visible)).toBe(true);
  expect(errors).toEqual([]);
});

test("axolote mantém tamanho e apoio entre animações", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  const results = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, scene = t.game.scene.scenes[0];
    window.NoxModel.LAGOON.enter(s, 16);
    const boss = s.lagoon.axolote;
    return ["windup", "tail", "bubble", "recover", "enrage"].map(action => {
      boss.action = action; boss.age = 0;
      scene.update(1000, 0);
      const image = scene.lagoonArt.axolote;
      return { action, x: image.x, y: image.y, originY: image.originY,
        scale: image.scaleX, support: s.lagoon.surfaces.find(f => f.id === "heart-shelf-b").y };
    });
  });
  for (const result of results) expect(result.y).toBe(result.support);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, b = t.state.lagoon.axolote;
    b.action = "recover"; b.age = 0; b.timer = 10;
    t.game.scene.scenes[0].update(1000, 0);
  });
  await page.screenshot({ path: "artifacts/axolote-apoio.png" });
});

test("tiro de sangue no momento de abertura reduz a barra do axolote", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    window.NoxModel.LAGOON.enter(s, 16);
    const b = s.lagoon.axolote;
    Object.assign(b, { action: "recover", timer: 8, shield: false, hurt: 0, age: 0 });
    Object.assign(s.player, { x: b.x - 235, y: b.y, previousY: b.y, facing: 1,
      vx: 0, vy: 0, grounded: true, invulnerable: 3 });
  });
  await page.keyboard.press("x");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.lagoon.axolote.hp)).toBe(11);
  await expect(page.locator("#boss-hud")).toHaveAttribute("aria-label", "Axolote Ancestral: 11 de 12 pontos de vida");
});

test("arena mantém porta sobre a margem e vira o chefe", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, scene = t.game.scene.scenes[0];
    window.NoxModel.LAGOON.enter(s, 16);
    const b = s.lagoon.axolote;
    Object.assign(b, { action: "recover", timer: 3, facing: 1 });
    scene.update(1000, 0);
    const image = scene.lagoonArt.passage, boss = scene.lagoonArt.axolote;
    const bank = s.lagoon.surfaces.find(p => p.id === "bank-right");
    const source = image.texture.getSourceImage(), canvas = document.createElement("canvas");
    canvas.width = source.width; canvas.height = source.height;
    const ctx = canvas.getContext("2d"); ctx.drawImage(source, 0, 0);
    const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    let bottom = 0;
    for (let y = 0; y < canvas.height; y++) for (let x = 0; x < canvas.width; x++)
      if (pixels[(y * canvas.width + x) * 4 + 3] > 32) bottom = y + 1;
    return { x: image.x, yBottom: image.y + image.displayHeight * bottom / canvas.height, bankX: bank.x, bankY: bank.y, flip: boss.flipX };
  });
  expect(result.x).toBe(result.bankX);
  expect(result.yBottom).toBe(result.bankY);
  expect(result.flip).toBe(true);
  await page.screenshot({ path: "artifacts/axolote-porta.png" });
});

test("parasita e artilheiro exibem marca amarela na abertura", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  const marks = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, scene = t.game.scene.scenes[0], L = window.NoxModel.LAGOON;
    return [14, 10].map(index => {
      L.enter(s, index);
      const e = s.lagoon.mobs[0];
      Object.assign(e, { action: "recover", timer: 5, hurt: 0, shielded: false });
      const original = window.NoxArena.openingRing, seen = [];
      const wasSealed=L.bloodShield(e), hp=e.hp;
      const core=L.reactiveCore(e);
      const hit=L.shootMob(s,(x,y,w,h)=>core.x>=x&&core.x<=x+w&&core.y>=y&&core.y<=y+h,{y:core.y});
      if(!wasSealed||!hit||e.bloodSealed||e.hp!==hp)throw Error("Proteção não foi quebrada pela bolha sem dano gratuito: "+e.kind);
      window.NoxArena.openingRing = (graphics, x, y, width, height) => {
        if (graphics === scene.lagoonArt.bubbles && x === e.x && y === L.mobHead(e)) seen.push({ width });
        return original(graphics, x, y, width, height);
      };
      try { scene.update(1000, 0); }
      finally { window.NoxArena.openingRing = original; }
      return { kind: e.kind, open: L.mobOpen(e), markers: seen.length };
    });
  });
  expect(marks).toEqual([{ kind: "parasite", open: true, markers: 1 }, { kind: "artillery", open: true, markers: 1 }]);
});

test("sentinela e axolote compartilham a mesma aura de sangue", async ({ page }) => {
  await page.goto("/?lagoon=1&test=1");
  await page.locator("#play:enabled").click();
  const auras = await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, scene = t.game.scene.scenes[0], L = window.NoxModel.LAGOON;
    return [8, 16].map(room => {
      L.enter(s, room);
      const e = room === 8 ? s.lagoon.mobs[0] : s.lagoon.axolote;
      if (room === 16) Object.assign(e, { shield: true, action: "recover" });
      scene.update(1000, 0);
      const sprites=scene.combatPool.filter(im=>im.visible&&im.texture.key==="combat-aura");
      return {active:L.bloodShield(e),auras:sprites.map(im=>({key:im.texture.key,tint:im.tintTopLeft,center:Math.abs(im.x-e.x)<1,wide:im.displayWidth>100}))};
    });
  });
  expect(auras).toEqual([0,1].map(()=>({active:true,auras:[{key:"combat-aura",tint:0xd6b5ea,center:true,wide:true}]})));
  await page.screenshot({ path: "artifacts/axolote-aura.png" });
});
