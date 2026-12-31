const { test, expect } = require("@playwright/test");
const control = require("../helpers/controller.cjs");

async function load(page, testMode = true) {
  await page.goto(testMode ? "/?test=1" : "/");
  await expect(page.locator("#play")).toBeEnabled();
}
async function start(page, arena = true) {
  await load(page);
  if (arena) await page.evaluate(() => window.__NOX_TEST__.arena());
  await page.locator("#play").click();
  await page.locator("#tutorial-start").click();
  if (!arena) await page.locator("#opening-skip").click();
  await expect(page.locator("#overlay")).toBeHidden();
}

test("carrega offline, sem erros nem pedidos externos; tela inicial", async ({ page, baseURL }) => {
  const errors = [], external = [], localOrigin=new URL(baseURL).origin;
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    const url=request.url(); if (!url.startsWith("blob:") && !url.startsWith("data:") && new URL(url).origin!==localOrigin) external.push(url);
  });
  await load(page, false);
  await expect(page.locator("#game canvas")).toHaveCount(1);
  await expect(page.locator("#overlay-title")).toContainText("THE HOLLOW GARDEN");
  expect(await page.evaluate(() => window.__NOX_TEST__)).toBeUndefined();
  expect(errors).toEqual([]);
  expect(external).toEqual([]);
  await page.screenshot({ path: "artifacts/01-title.png", fullPage: true });
});

test("movimento, salto e dash respondem ao teclado real", async ({ page }) => {
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await start(page);
  const x = await page.evaluate(() => window.__NOX_TEST__.state.player.x);
  await page.keyboard.down("d");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.x)).toBeGreaterThan(x + 100);
  await page.keyboard.up("d");
  await page.keyboard.down("Space");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.y)).toBeLessThan(620);
  await page.keyboard.press("x");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.dashCooldown)).toBe(0);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.dashCooldown)).toBe(0);
  await page.keyboard.press("Shift");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.dashCooldown)).toBeGreaterThan(0.1);
  await page.keyboard.up("Space");
  await page.keyboard.press("Escape");
  await expect(page.locator("#overlay")).toBeVisible();
  await expect(page.locator("#play-label")).toHaveText("Continuar");
  await page.screenshot({ path: "artifacts/03-paused.png", fullPage: true });
  expect(errors).toEqual([]);
});

test("marcador mostra FPS e seta para baixo atravessa plataformas", async ({ page }) => {
  await start(page);
  await expect.poll(() => page.locator("#fps-monitor").textContent()).toMatch(/^FPS \d+$/);
  await page.evaluate(() => {
    const p = window.__NOX_TEST__.state.player;
    Object.assign(p, { x: 320, y: 552, previousY: 552, vy: 0, grounded: true });
  });
  await page.keyboard.press("ArrowDown");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.y)).toBeGreaterThan(552);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.grounded)).toBe(false);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.y)).toBe(660);
});

test("S também faz Nox descer por uma plataforma", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const p = window.__NOX_TEST__.state.player;
    Object.assign(p, { x: 320, y: 552, previousY: 552, vy: 0, grounded: true });
  });
  await page.keyboard.press("s");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.y)).toBeGreaterThan(552);
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.grounded)).toBe(false);
});

test("cena da arena e boss renderizam com as texturas corretas", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__;
    t.state.intro = 0;
    t.state.boss.action = "chargeWindup";
    t.state.boss.timer = 3;
    t.state.player.x = 690;
    t.state.player.y = 610;
    t.state.player.vy = -400;
    t.state.player.grounded = false;
  });
  await expect(page.locator("#boss-hud")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].bossSprite.texture.key)).toMatch(/^boss\.jardineiro-oco\.charge-prepare\./);
  await page.screenshot({ path: "artifacts/02-arena.png", fullPage: true });
  const textures = await page.evaluate(() => {
    const manager = window.__NOX_TEST__.game.textures;
    return ["arena-background", "arena-foreground", "nox-idle", "nox-jump", "boss.jardineiro-oco.idle.01", "boss.jardineiro-oco.charge.01", "boss.jardineiro-oco.recovery.01"].every(key => manager.exists(key));
  });
  expect(textures).toBe(true);
});

test("perder foco pausa e retomar não deixa teclas presas", async ({ page }) => {
  await start(page);
  await page.keyboard.down("d");
  await page.evaluate(() => window.dispatchEvent(new Event("blur")));
  await expect(page.locator("#overlay")).toBeVisible();
  const x = await page.evaluate(() => window.__NOX_TEST__.state.player.x);
  await page.locator("#play").click();
  await page.keyboard.up("d");
  await expect(page.locator("#overlay")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.player.vx)).toBe(0);
  const after = await page.evaluate(() => window.__NOX_TEST__.state.player.x);
  expect(after - x).toBeLessThan(30);
});

test("UI de vitória, nova partida e derrota", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.boss.hp = 1;
    s.boss.hurt = 0;
    s.player.x = s.boss.x;
    s.player.y = s.boss.y - 132 - 5;
    s.player.vy = 500;
    s.player.grounded = false;
    t.advance({}, 4);
  });
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("dying");
  await expect(page.locator("#overlay")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].bossSprite.scaleY)).toBeLessThan(0.25);
  await page.screenshot({ path: "artifacts/07-boss-defeat.png", fullPage: true });
  await expect(page.locator("#overlay-title")).toContainText("Uma pequena luz.", { timeout: process.env.CI ? 60000 : 15000 });
  expect(await page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].bossSprite.visible)).toBe(false);
  await page.screenshot({ path: "artifacts/04-victory.png", fullPage: true });
  await page.locator("#play").click();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.boss.hp)).toBe(8);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.player.hp = 1;
    s.player.x = s.boss.x - 70;
    s.player.y = 660;
    s.player.vy = 0;
    t.advance({}, 1);
  });
  await expect(page.locator("#overlay-title")).toContainText("Tente mais uma vez.");
  await page.keyboard.press("r");
  await expect(page.locator("#overlay")).toBeHidden();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.player.hp)).toBe(5);
});

test("reiniciar durante dash não acumula imagens órfãs", async ({ page }) => {
  await start(page);
  await page.keyboard.press("Shift");
  await expect.poll(() => page.evaluate(() =>
    window.__NOX_TEST__.game.scene.scenes[0].worldLayer.list
      .filter(child => child.type === "Image" && child.texture?.key.startsWith("nox-")).length
  ), { intervals: [10, 20, 30] }).toBeGreaterThan(0);
  await page.keyboard.press("r");
  await page.keyboard.press("Escape");
  const extraImages = await page.evaluate(() => {
    const list = window.__NOX_TEST__.game.scene.scenes[0].worldLayer.list;
    return list.filter(child => child.type === "Image" && child.texture?.key.startsWith("nox-")).length;
  });
  expect(extraImages).toBe(0);
});

test("som, efeitos reduzidos e escala em notebook", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await start(page);
  await page.locator("#browser-pause").click();
  await page.locator("#pause-options").click();
  await page.locator("#pause-audio").click();
  await expect(page.locator("#sound")).toHaveText("SOM OFF");
  await page.locator("#options-reduced").click();
  await page.locator("#options-close").click();
  await page.locator("#play").click();
  expect(await page.evaluate(() => window.__NOX_TEST__.reduced)).toBe(true);
  const canvas = await page.locator("#game canvas").boundingBox();
  expect(canvas.width).toBeGreaterThan(1100);
  expect(Math.abs(canvas.width / canvas.height - 1440 / 810)).toBeLessThan(0.01);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await page.screenshot({ path: "artifacts/05-notebook.png", fullPage: true });
});

test("falha de asset mostra erro compreensível sem permitir iniciar", async ({ page }) => {
  await page.route("**/assets/bosses/jardineiro-oco/animacoes/idle/idle-01.png", route => route.abort());
  await page.goto("/");
  await expect(page.locator("#loading-error")).toBeVisible();
  await expect(page.locator("#loading-error")).toContainText("Não foi possível carregar");
  await expect(page.locator("#play")).toBeDisabled();
});

test("modo Canvas funciona como alternativa ao WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      if (type.includes("webgl")) return null;
      return original.call(this, type, ...args);
    };
  });
  await start(page);
  expect(await page.evaluate(() => window.__NOX_TEST__.game.renderer.type)).toBe(1);
  await expect(page.locator("#boss-hud")).toBeVisible();
});

test("luta mais difícil pode ser vencida com aberturas e dash pelo teclado", async ({ page }) => {
  // Deliver real keyboard events before each fixed simulation step. Driving
  // the model via render-rate RAF made the bot miss inputs on slow CI GPUs.
  // No HP, positions, AI or damage rules are changed by this driver.
  await start(page);
  await page.keyboard.press("m");
  await page.evaluate(source => {
    const decide = (0, eval)(`(${source})`);
    const pressed = new Set();
    function key(code, down) {
      if (pressed.has(code) === down) return;
      if (down) pressed.add(code); else pressed.delete(code);
      window.dispatchEvent(new KeyboardEvent(down ? "keydown" : "keyup", { code, cancelable: true }));
    }
    function control() {
      const s = window.__NOX_TEST__.state;
      if (s.mode !== "playing") {
        for (const code of pressed) key(code, false);
        return;
      }
      const p = s.player, input = decide(s);
      key("KeyD", input.axis > 0);
      key("KeyA", input.axis < 0);
      key("ShiftLeft", input.dashPressed);
      if (input.jumpPressed) key("Space", true);
      else if (p.vy >= 0) key("Space", false);
    }
    const t = window.__NOX_TEST__;
    t.game.loop.sleep();
    try {
      t.beforeStep = control;
      t.advanceKeyboard(120 * 180);
    } finally {
      t.beforeStep = null;
      for (const code of pressed) key(code, false);
      t.game.loop.wake();
    }
  }, control.toString());
  await expect(page.locator("#overlay-title")).toContainText("Uma pequena luz.", {
    timeout: process.env.CI ? 210000 : 75000,
  });
  const result = await page.evaluate(() => {
    const s = window.__NOX_TEST__.state;
    return { mode: s.mode, stomps: s.stomps, hp: s.player.hp };
  });
  expect(result.mode).toBe("won");
  expect(result.stomps).toBe(8);
  expect(result.hp).toBeGreaterThan(0);
});

test("reação fecha a flor e recua sem explicar a abertura por texto", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.intro = 0;
    s.player.x = s.boss.x;
    s.player.y = s.boss.y - 137;
    s.player.vy = 500;
    s.player.grounded = false;
    t.advance({}, 4);
  });
  expect(await page.evaluate(() => window.__NOX_TEST__.state.boss.hp)).toBe(7);
  await expect(page.locator("#boss-hint")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.state.boss.x)).toBeLessThan(850);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.boss.action = "chargeWindup";
    s.boss.timer = 2;
    s.player.x = s.boss.x;
    s.player.y = s.boss.y - 137;
    s.player.vy = 500;
    s.player.grounded = false;
    t.advance({}, 4);
  });
  await expect(page.locator("#message")).toBeEmpty();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.boss.hp)).toBe(7);
});

test("morte pode pausar e reiniciar sem deixar o boss transparente", async ({ page }) => {
  await start(page);
  await page.evaluate(() => {
    const t = window.__NOX_TEST__, s = t.state;
    s.boss.hp = 1;
    s.player.x = s.boss.x;
    s.player.y = s.boss.y - 137;
    s.player.vy = 500;
    s.player.grounded = false;
    t.advance({}, 4);
    t.togglePause();
  });
  expect(await page.evaluate(() => window.__NOX_TEST__.state.previousMode)).toBe("dying");
  await expect(page.locator("#play-label")).toHaveText("Continuar");
  await page.locator("#play").click();
  expect(await page.evaluate(() => window.__NOX_TEST__.state.mode)).toBe("dying");
  await page.keyboard.press("r");
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].bossSprite.alpha)).toBe(1);
  await expect.poll(() => page.evaluate(() => window.__NOX_TEST__.game.scene.scenes[0].bossSprite.visible)).toBe(true);
});

test("original Nox until Jardineiro defeat; worn sprite after death and in later rooms", async ({page}) => {
  const errors=[];page.on("pageerror",e=>errors.push(e.message));await start(page);
  const tex=()=>page.evaluate(()=>window.__NOX_TEST__.game.scene.scenes[0].nox.texture.key);
  await expect.poll(tex).toBe("nox-idle");
  await page.evaluate(()=>{
    const t=window.__NOX_TEST__,s=t.state;s.rewards=true;s.boss.hp=1;s.boss.hurt=0;
    Object.assign(s.player,{x:s.boss.x,y:s.boss.y-137,vy:500,grounded:false});t.advance({},4);
  });
  expect(await page.evaluate(()=>window.__NOX_TEST__.state.mode)).toBe("dying");
  expect(await tex()).not.toContain("worn");
  await page.evaluate(()=>window.__NOX_TEST__.advance({},300));
  await expect.poll(tex).toContain("nox-worn-");
  expect(await page.evaluate(()=>!!window.__NOX_TEST__.state.reward&&!window.__NOX_TEST__.state.player.bloodUnlocked)).toBe(true);
  for(const [query,variant] of [["lagoon=1","nox-worn-"],["tower=1","nox-stage2-"],["abyss=1","nox-stage3-"]]){
    await page.goto("/?"+query+"&test=1");await expect(page.locator("#play")).toBeEnabled();await page.locator("#play").click();
    await expect.poll(tex).toContain(variant);
  }
  expect(errors).toEqual([]);
});
