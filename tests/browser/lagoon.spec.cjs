const { test, expect } = require("@playwright/test");
const control = require("../helpers/lagoon-controller.cjs");

async function open(page) {
  await page.goto("/?lagoon=1&test=1");
  await expect(page.locator("#play")).toBeEnabled();
  await page.locator("#play").click();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].lagoonArt.key)).toBe(0);
}

test("todas as salas carregam e exibem o estado correto da passagem", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await open(page);
  for (let room = 0; room < 17; room++) {
    const result = await page.evaluate(index => {
      const t = window.__NOX_TEST__, s = t.state, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(s, index);
      scene.update(1000, 16);
      return { key: scene.lagoonArt.key, room: s.lagoon.room,
        texture: scene.lagoonArt.passage.texture.key,
        open: window.NoxModel.exitOpen(s), label: scene.roomLabel.text };
    }, room);
    expect(result.room).toBe(room);
    expect(result.key).toBe(room);
    expect(result.texture).toBe(result.open ? "lagoon-tunnel-open" : "lagoon-tunnel-blocked");
    expect(result.label).not.toBe("");
  }
  expect(errors).toEqual([]);
});

test("porta da primeira sala exige derrotar os dois inimigos", async ({ page }) => {
  await open(page);
  await page.keyboard.press("m");
  const inspect = () => page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
    scene.update(1000, 0);
    return { open: window.NoxModel.exitOpen(t.state), texture: scene.lagoonArt.passage.texture.key,
      label: scene.puzzleLabel.text, room: t.state.lagoon.room };
  });
  expect(await inspect()).toMatchObject({ open: false, texture: "lagoon-tunnel-blocked", label: "INIMIGOS 0/2", room: 0 });
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.state.lagoon.mobs[0].hp = 0;
    t.state.player.x = 1380; t.state.player.y = 100;
    t.advance({}, 1);
  });
  expect(await inspect()).toMatchObject({ open: false, label: "INIMIGOS 1/2", room: 0 });
  await page.evaluate(() => { window.__NOX_TEST__.state.lagoon.mobs[1].hp = 0; });
  expect(await inspect()).toMatchObject({ open: true, texture: "lagoon-tunnel-open", label: "INIMIGOS 2/2" });
});

test("caracol do Jardim de Nenúfares permanece alcançável antes da porta", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, L = window.NoxModel.LAGOON;
    L.enter(s, 3);
    const snail = s.lagoon.mobs.find(e => e.kind === "armored-snail");
    s.lagoon.mobs.find(e => e.kind === "fungal-fish").hp = 0;
    s.lagoon.bubbleProgress = s.lagoon.bubbles.length;
    Object.assign(snail, { x: snail.maxX, home: snail.maxX, action: "recover", timer: 5, hurt: 0 });
    Object.assign(s.player, { x: snail.x - 80, y: snail.y, previousY: snail.y, vx: 0, vy: 0,
      grounded: true, coyote: .11, knockback: 0, invulnerable: 3 });
  });
  await page.keyboard.down("d");
  await page.keyboard.down("Space");
  await page.waitForTimeout(250);
  await page.keyboard.up("d");
  await page.keyboard.up("Space");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.lagoon.mobs
    .find(e => e.kind === "armored-snail").hp)).toBe(2);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.x)).toBeLessThanOrEqual(1280);
});

test("teclado rompe a aura e causa dano de sangue na abertura da sentinela", async ({ page }) => {
  await open(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state, L = window.NoxModel.LAGOON;
    L.enter(s, 8);
    const e = s.lagoon.mobs[0];
    e.timer = 10;
    Object.assign(s.player, { x: e.x - 130, y: e.y, previousY: e.y, vx: 0, vy: 0,
      facing: 1, grounded: true, invulnerable: 3, blood: 100 });
  });
  await page.keyboard.press("x");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.lagoon.mobs[0].armorBroken)).toBe(true);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.lagoon.mobs[0].hp)).toBe(4);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.spitCooldown)).toBe(0);
  await page.keyboard.press("x");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.lagoon.mobs[0].hp)).toBe(3);
});
test("rotas da gruta com combate resolvido na preparação", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await open(page);
  await expect(page.locator("#blood-status")).toBeVisible();
  await expect(page.locator("#boss-hud")).toBeHidden();
  await page.keyboard.press("m");
  for (const room of [0, 1, 2, 3, 4, 5, 6, 7]) {
    await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].lagoonArt.key)).toBe(room);
    await expect(page.locator("#chapter-label")).toContainText(`${room + 1} / 17`);
    const edges = await page.evaluate(() => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      const surfaces = window.NoxModel.LAGOON.room(t.state).surfaces;
      const left = surfaces.find(p => p.id === "bank-left"), right = surfaces.find(p => p.id === "bank-right");
      const c = scene.platformSurface.context;
      return { left: c.getImageData(0, left.y + 20, 1, 1).data[3],
        right: c.getImageData(1439, right.y + 20, 1, 1).data[3],
        waterDepth: scene.lagoonArt.water.depth, shoreDepth: scene.lagoonArt.shore.depth,
        shoreVisible: scene.lagoonArt.shore.visible,
        valveVisible: scene.combatPool.some(im=>im.visible&&["prop-siphon-dormant","prop-siphon-active"].includes(im.texture.key)),
        valveAligned:t.state.lagoon.valves.every(v=>scene.combatPool.some(im=>im.visible&&im.texture.key===(v.active?"prop-siphon-active":"prop-siphon-dormant")&&Math.abs(im.x-v.x)<1&&Math.abs(im.y-(v.y+8))<1)),
        passage: scene.lagoonArt.passage.texture.key,
        floor: scene.lagoonArt.passage.y + 300, bank: right.y };
    });
    expect(edges.left).toBe(255); expect(edges.right).toBe(255);
    expect(edges.waterDepth).toBeLessThan(edges.shoreDepth);
    expect(edges.shoreVisible).toBe(true);
    expect(edges.valveVisible).toBe(room === 2 || room === 4); expect(edges.valveAligned).toBe(true);
    expect(edges.passage).toMatch(/^lagoon-tunnel-(open|blocked)$/);
    expect(edges.floor).toBe(edges.bank);
    await page.screenshot({ path: `artifacts/lagoon-${room + 1}.png`, fullPage: true });
    const result = await page.evaluate(({ source, room }) => {
      const decide = eval(`(${source})`), t = window.__NOX_TEST__, s = t.state;
      for (const e of s.lagoon.mobs) e.hp = 0;
      for (let i = 0; i < 120 * 60 && s.mode === "playing" && s.lagoon.room === room && !s.lagoon.complete; i++) {
        t.advance(decide(s));
      }
      // advance() runs simulation only; flush one render before inspecting the art state.
      t.game.scene.scenes[0].update(1000, 0);
      return { hp: s.player.hp, room: s.lagoon.room, complete: s.lagoon.complete, water: s.lagoon.level,
        valveTexture: t.game.scene.scenes[0].lagoonArt.valve.texture.key };
    }, { source: control.toString(), room });
    expect(result.hp).toBeGreaterThan(0);
    expect(result.room).toBe(room + 1);
  }
  await page.screenshot({ path: "artifacts/lagoon-raised.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("água usa texturas cacheadas e a pausa congela o trecho", async ({ page }) => {
  await open(page);
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], art = scene.lagoonArt;
    let uploads = 0;
    for (const texture of [art.background, art.shoreTexture, art.valve.texture,
      scene.platformSurface, scene.atmosphere.atlas]) {
      const original = texture.refresh.bind(texture);
      texture.refresh = (...args) => { uploads++; return original(...args); };
    }
    for (let i = 0; i < 120; i++) scene.update(i * 1000 / 60, 1000 / 60);
    t.togglePause();
    const before = JSON.stringify(t.state.lagoon);
    t.advance({}, 480);
    return { uploads, paused: t.state.mode === "paused", frozen: before === JSON.stringify(t.state.lagoon),
      boss: scene.bossSprite.visible, gardenPlants: scene.atmosphere.plants.length };
  });
  expect(result).toEqual({ uploads: 0, paused: true, frozen: true, boss: false, gardenPlants: 0 });
});

test("balsas visíveis acompanham a física e nunca aparecem no canto da tela", async ({ page }) => {
  await open(page);
  for (const room of [2, 1, 0, 2]) {
    const result = await page.evaluate(room => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(t.state, room);
      scene.update(1000, 16);
      if (scene.lagoonArt.floats.filter(image => image.visible).length !== t.state.lagoon.floats.length) throw new Error("Balsa fantasma");
      return t.state.lagoon.floats.map((raft, i) => {
        const image = scene.lagoonArt.floats[i];
        return { visible: image?.visible, x: image?.x, y: image?.y, displayWidth: image?.displayWidth,
          depth: image?.depth, playerDepth: scene.nox.depth, waterY: scene.lagoonArt.water.y,
          fx: raft.x, fy: raft.y, width: raft.width };
      });
    }, room);
    expect(result.length).toBe(room === 2 ? 1 : 0);
    for (const raft of result) {
      expect(raft.visible).toBe(true);
      expect(raft.x).toBeGreaterThan(200);
      expect(Math.abs(raft.x - raft.fx)).toBeLessThan(2);
      expect(Math.abs(raft.y - raft.fy)).toBeLessThan(2);
      expect(raft.displayWidth).toBeCloseTo(raft.width, 1);
      expect(raft.depth).toBeLessThan(raft.playerDepth);
      expect(raft.fy).toBeLessThan(raft.waterY);
    }
  }
});

test("apoios fixos têm arte junto à linha de colisão", async ({ page }) => {
  await open(page);
  for (const room of Array.from({ length: 17 }, (_, index) => index)) {
    const surfaces = await page.evaluate(room => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(t.state, room);
      scene.update(1000, 16);
      const ctx = scene.platformSurface.context;
      return window.NoxModel.LAGOON.room(t.state).surfaces.filter(p => !p.solid).map(p => {
        const visible = [.05, .25, .5, .75, .95].every(fraction => {
          const x = Math.round(p.x + p.width * fraction);
          const y = Math.max(0, Math.round(p.y - 5));
          const data = ctx.getImageData(x, y, 1, 11).data;
          return Array.from(data).some((v, i) => i % 4 === 3 && v > 120);
        });
        return { id: p.id, visible };
      });
    }, room);
    for (const surface of surfaces) expect(surface.visible, surface.id).toBe(true);
  }
});

test("o fundo não reutiliza sprites de plataformas; canal não tem bancos nem balsas extras", async ({ page }) => {
  await open(page);
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], art = scene.lagoonArt;
    const ctx = art.background.context, original = ctx.drawImage.bind(ctx);
    const forbidden = ["lagoon-shelf-a", "lagoon-shelf-b", "lagoon-shelf-c", "lagoon-raft-art"]
      .map(key => scene.textures.get(key).getSourceImage());
    let backgroundPlatforms = 0;
    ctx.drawImage = (source, ...args) => {
      if (forbidden.includes(source)) backgroundPlatforms++;
      return original(source, ...args);
    };
    window.NoxModel.LAGOON.enter(t.state, 2); scene.update(1000, 0);
    window.NoxModel.LAGOON.enter(t.state, 1); scene.update(1000, 0);
    const visibleFloats = art.floats.filter(image => image.visible).length;
    const floorIds = window.NoxModel.platforms(t.state).map(p => p.id);
    ctx.drawImage = original;
    return { backgroundPlatforms, visibleFloats, floorIds };
  });
  expect(result).toEqual({ backgroundPlatforms: 0, visibleFloats: 0,
    floorIds: ["bank-left", "bank-right", "channel-shelf-a", "channel-shelf-b", "channel-shelf-c"] });
});

test("água tem superfície própria e o abrigo não tem piso submerso", async ({ page }) => {
  await open(page);
  const result = await page.evaluate(() => {
    const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], art = scene.lagoonArt;
    window.NoxModel.LAGOON.enter(t.state, 5);
    scene.update(1000, 0);
    const floors=window.NoxModel.platforms(t.state);
    const data = art.shoreTexture.context.getImageData(720,750,1,1).data;
    if(floors.some(f=>f.y>=t.state.lagoon.level))throw Error("Piso submerso");
    const hits=t.state.hits;
    t.advance({axis:1},165);
    if(t.state.hits!==hits+1||t.state.player.y!==660)throw Error("Resgate na margem");
    return { floorAlpha: data[3], bodyY: art.water.y, level: t.state.lagoon.level,
      surfaceDepth: art.surface.depth, bodyDepth: art.water.depth,
      surfaceDrawn: art.surface.commandBuffer.length > 0 };
  });
  expect(result.floorAlpha).toBe(0);
  expect(result.bodyY).toBeGreaterThan(result.level);
  expect(result.surfaceDepth).toBeGreaterThan(result.bodyDepth);
  expect(result.surfaceDrawn).toBe(true);
});

test("quinas do degrau bloqueiam dash sem prender Nox dentro da pedra", async ({ page }) => {
  await open(page);
  for (const [room, id] of [[2, "step-left"]]) {
    const result = await page.evaluate(({ room, id }) => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(t.state, room);
      const block = window.NoxModel.LAGOON.room(t.state).surfaces.find(p => p.id === id);
      Object.assign(t.state.player, { x: block.x - 20, y: block.y + 1,
        previousY: block.y + 1, vx: 340, vy: 0, grounded: false, invulnerable: 0 });
      t.advance({ axis: 1, dashPressed: true });
      scene.update(1000, 0);
      return { right: t.state.player.x + 19, wall: block.x, hp: t.state.player.hp };
    }, { room, id });
    expect(result.right).toBeLessThanOrEqual(result.wall + 0.01);
    expect(result.hp).toBe(5);
    await page.evaluate(({ room, id }) => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(t.state, room);
      const block = window.NoxModel.LAGOON.room(t.state).surfaces.find(p => p.id === id);
      Object.assign(t.state.player, { x: block.x - 19,
        y: 660, previousY: 660,
        vx: 0, vy: 0, grounded: true, invulnerable: 0, dashTime: 0, dashActive: false });
      t.advance({});
      scene.update(1000, 0);
    }, { room, id });
    await page.screenshot({ path: `artifacts/lagoon-${id}-contact.png`, fullPage: true });
  }
});

test("gruta funciona com Canvas e efeitos reduzidos", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes("webgl")) return null;
      return original.call(this, type, ...args);
    };
  });
  await open(page);
  expect(await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    return { renderer: t.game.renderer.type, chapter: t.state.lagoon.room, unlocked: t.state.player.bloodUnlocked };
  })).toEqual({ renderer: 1, chapter: 0, unlocked: true });
});

test("aranha e sapo carregam as poses em suas salas", async ({ page }) => {
  const errors = []; page.on("pageerror", e => errors.push(e.message));
  await open(page);
  for (const [room, kind, states] of [[6, "mycelium-spider", ["patrol", "windup", "drop", "recover", "ascend"]], [7, "fungal-toad", ["patrol", "windup", "leap", "recover"]]]) {
    const textures = await page.evaluate(({room, kind, states}) => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0];
      window.NoxModel.LAGOON.enter(t.state, room);
      const e = t.state.lagoon.mobs.find(m => m.kind === kind); e.targetX = e.x; e.targetY = 550;
      return states.map(action => { e.action = action; e.age = .3; scene.update(1000, 0);
        return scene.lagoonArt.mobs[0].texture.key; });
    }, { room, kind, states });
    expect(textures.every(key => key.startsWith(`grotto-${kind}-`))).toBe(true);
  }
  expect(errors).toEqual([]);
});
test("mobs reativos carregam poses e passagem exige a derrota de todos", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  await open(page);
  for (const room of [8, 9, 10]) {
    const result = await page.evaluate(room => {
      const t = window.__NOX_TEST__, scene = t.game.scene.scenes[0], L = window.NoxModel.LAGOON;
      L.enter(t.state, room); scene.update(1000, 0);
      const q = t.state.lagoon;
      const textures = scene.lagoonArt.mobs.filter(m => m.visible).map(m => m.texture.key);
      const closed = !L.exitOpen(t.state);
      for (const e of q.mobs) {
        if (e.kind === "artillery") e.action = "windup";
        const c = L.reactiveCore(e);
        L.shootMob(t.state, (x, y, w, h) => c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h,
          { x: c.x, y: c.y });
        L.updateMobs(t.state, 0, () => {}, () => {});
      }
      const stillClosed = !L.exitOpen(t.state);
      for (const e of q.mobs) e.hp = 0;
      scene.update(1000, 0);
      return { textures, closed, stillClosed, open: L.exitOpen(t.state),
        passage: scene.lagoonArt.passage.texture.key };
    }, room);
    expect(result.textures.length).toBe(1);
    for (const texture of result.textures) expect(texture).toMatch(/^grotto-(sentinel|parasite|artillery)-/);
    expect(result.closed).toBe(true); expect(result.stillClosed).toBe(true); expect(result.open).toBe(true);
    expect(result.passage).toBe("lagoon-tunnel-open");
  }
  expect(errors).toEqual([]);
});


test("Contra proteções novas, sangue real pelo teclado rompe antes de permitir dano", async ({page})=>{
  await open(page);
  for(const room of [9,10]){
    const init=await page.evaluate(index=>{
      const t=window.__NOX_TEST__,s=t.state,L=window.NoxModel.LAGOON;
      L.enter(s,index);const e=s.lagoon.mobs[0];
      e.action="recover";e.timer=10;e.hurt=0;
      Object.assign(s.player,{x:e.x-130,y:e.y,previousY:e.y,vx:0,vy:0,facing:1,
        grounded:true,invulnerable:5,blood:100,spitCooldown:0});
      return {hp:e.hp,sealed:L.bloodShield(e),open:L.mobOpen(e)};
    },room);
    expect(init).toMatchObject({sealed:true,open:false});
    await page.keyboard.press("x");
    await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.lagoon.mobs[0].bloodSealed)).toBe(false);
    expect(await page.evaluate(()=>window.__NOX_TEST__.state.lagoon.mobs[0].hp)).toBe(init.hp);
    await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.player.spitCooldown)).toBe(0);
    await page.keyboard.press("x");
    await expect.poll(()=>page.evaluate(()=>window.__NOX_TEST__.state.lagoon.mobs[0].hp)).toBe(init.hp-1);
  }
});
