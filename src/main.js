(() => {
  "use strict";
  const $ = id => document.getElementById(id);
  const fail = message => {
    $("loading-error").hidden = false;
    $("loading-error").textContent = message;
    $("play-label").textContent = "Não foi possível iniciar";
    $("play").disabled = true;
  };
  if (location.protocol === "file:") {
    fail("Para jogar, abra INICIAR-JOGO.cmd ou execute npm start nesta pasta. Jogos Phaser precisam de um servidor HTTP. Para publicar, envie esta pasta a uma hospedagem estática.");
    return;
  }
  if (!window.Phaser || !window.NoxModel || !window.NoxArena || !window.GardenSound) {
    fail("Um arquivo do jogo não carregou. Mantenha as pastas assets, src, styles e vendor junto de index.html e recarregue.");
    return;
  }

  const M = window.NoxModel, C = M.C;
  const sound = new window.GardenSound();
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches, scene, ready = false;
  let state = M.create(), currentMode = "", lastHealth = -1;
  let animation = "", animationTime = 0, accumulator = 0;
  let messageTime = 0, encounterTime = 0, hitStop = 0;
  const effects = [], ghosts = [];
  const keys = new Set();
  let jumpPressed = false, jumpReleased = false, dashPressed = false;

  function clearInput() {
    keys.clear();
    jumpPressed = jumpReleased = dashPressed = false;
    state.player.jumpBuffer = 0;
  }
  function toast(text, seconds = 2.8) {
    $("message").textContent = text;
    messageTime = seconds;
  }
  function syncMode() {
    if (currentMode === state.mode) return;
    currentMode = state.mode;
    const playing = state.mode === "playing";
    const title = state.mode === "title";
    $("overlay").hidden = playing;
    $("hud").hidden = title;
    $("boss-hud").hidden = !playing;
    $("pause").textContent = state.mode === "paused" ? "▷" : "Ⅱ";
    $("pause").setAttribute("aria-label", state.mode === "paused" ? "Continuar" : "Pausar");
    $("encounter").hidden = !playing || encounterTime <= 0;
    sound.setActive(playing);
    if (title || playing) return;
    clearInput();
    $("overlay-title").classList.add("result");
    const data = {
      paused: ["O JARDIM ESPERA", "Uma pausa nas raízes", "O guardião pode esperar.", "Continuar", "P OU ESC PARA VOLTAR"],
      lost: ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.", "Leia os movimentos. Encontre a abertura.", "Tentar novamente", "DICA: O DASH ATRAVESSA ATAQUES. PULE AS ONDAS NO CHÃO."],
      won: ["O JARDIM VOLTOU A RESPIRAR", "Uma pequena luz.", "O Jardineiro Oco encontrou seu descanso.", "Jogar novamente", "FIM DA DEMO V1 · OBRIGADO POR JOGAR"],
    }[state.mode];
    $("overlay-eyebrow").textContent = data[0];
    $("overlay-title").replaceChildren();
    const heading = document.createElement("span"), subtitle = document.createElement("small");
    heading.textContent = data[1];
    subtitle.textContent = "NOX · THE HOLLOW GARDEN";
    $("overlay-title").append(heading, subtitle);
    const seconds = Math.floor(state.elapsed);
    $("overlay-copy").textContent = state.mode === "won"
      ? `${data[2]} ${state.stomps} acertos · ${Math.floor(seconds / 60)}min ${seconds % 60}s · ${state.hits} dano(s) recebido(s).`
      : data[2];
    $("play-label").textContent = data[3];
    $("overlay-note").textContent = data[4];
    $("play").focus({ preventScroll: true });
  }
  function syncHUD() {
    const p = state.player;
    if (lastHealth !== p.hp) {
      lastHealth = p.hp;
      $("health").replaceChildren(...Array.from({ length: C.playerHP }, (_, i) => {
        const heart = document.createElement("span");
        heart.className = `heart${i >= p.hp ? " empty" : ""}`;
        heart.setAttribute("aria-hidden", "true");
        return heart;
      }));
      $("health").setAttribute("aria-label", `${p.hp} de ${C.playerHP} pontos de vida`);
    }
    $("dash-meter").firstElementChild.style.width = `${(1 - p.dashCooldown / C.dashCooldown) * 100}%`;
    $("dash-label").textContent = p.dashCooldown <= 0 ? "DASH PRONTO" : "RECARREGANDO";
    $("boss-fill").style.width = `${state.boss.hp / C.bossHP * 100}%`;
    $("boss-hud").setAttribute("aria-label", `O Jardineiro Oco: ${state.boss.hp} de ${C.bossHP} pontos de vida`);
    const hints = {
      idle: "Pule na flor luminosa. Evite as laterais.",
      chargeWindup: "Ele vai avançar. Prepare o salto.",
      charge: "Por cima dele — ou dash para atravessar.",
      recover: "Uma abertura. Acerte a flor!",
      leapWindup: "Ele vai saltar. Saia do caminho.",
      leap: "Pule as ondas depois do impacto.",
    };
    $("boss-hint").textContent = hints[state.boss.action];
  }
  function begin() {
    if (!ready) return;
    sound.unlock();
    if (state.mode === "lost" || state.mode === "won") restart();
    else {
      const first = state.mode === "title";
      M.start(state);
      if (first) {
        encounterTime = 2.4;
        toast("Pule na flor do guardião para atacar. Shift ou X para dash.", 5);
      }
      clearInput();
      syncMode();
      $("game").focus({ preventScroll: true });
    }
  }
  function restart() {
    if (!ready) return;
    state = M.create();
    M.start(state);
    accumulator = hitStop = 0;
    effects.length = 0;
    for (const ghost of ghosts) ghost.image.destroy();
    ghosts.length = 0;
    encounterTime = 2;
    lastHealth = -1;
    animation = "";
    animationTime = 0;
    clearInput();
    toast("O jardim oferece outra chance.", 2.2);
    syncMode();
    $("game").focus({ preventScroll: true });
  }
  function togglePause() {
    if (!ready) return;
    if (state.mode === "playing") M.pause(state);
    else if (state.mode === "paused") M.start(state);
    clearInput();
    syncMode();
  }
  function toggleSound() {
    const enabled = sound.toggle();
    $("sound").textContent = enabled ? "SOM ON" : "SOM OFF";
    $("sound").setAttribute("aria-label", enabled ? "Desativar som" : "Ativar som");
    sound.setActive(state.mode === "playing");
  }
  async function fullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.querySelector(".game-frame").requestFullscreen();
    } catch { toast("Tela cheia indisponível neste navegador."); }
  }
  $("play").addEventListener("click", begin);
  $("pause").addEventListener("click", togglePause);
  $("sound").addEventListener("click", toggleSound);
  $("fullscreen").addEventListener("click", fullscreen);
  $("accessibility").addEventListener("click", () => {
    reduced = !reduced;
    $("accessibility").textContent = reduced ? "Efeitos reduzidos ✓" : "Reduzir efeitos";
  });
  if (reduced) $("accessibility").textContent = "Efeitos reduzidos ✓";
  const jumpKeys = new Set(["Space", "KeyW", "ArrowUp"]);
  const dashKeys = new Set(["ShiftLeft", "ShiftRight", "KeyX"]);
  const motionKeys = new Set(["KeyA", "KeyD", "ArrowLeft", "ArrowRight", ...jumpKeys, ...dashKeys]);
  window.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !ready) return;
    if (motionKeys.has(event.code) && state.mode === "playing") {
      event.preventDefault();
      if (!keys.has(event.code) && !event.repeat) {
        if (jumpKeys.has(event.code)) jumpPressed = true;
        if (dashKeys.has(event.code)) dashPressed = true;
      }
      keys.add(event.code);
      return;
    }
    if (event.repeat) return;
    if (["Escape", "KeyP"].includes(event.code)) { event.preventDefault(); togglePause(); }
    else if (event.code === "KeyR") { event.preventDefault(); restart(); }
    else if (event.code === "KeyM") { event.preventDefault(); toggleSound(); }
    else if (event.code === "KeyF") { event.preventDefault(); fullscreen(); }
    else if (event.code === "Enter" && state.mode !== "playing") { event.preventDefault(); begin(); }
  });
  window.addEventListener("keyup", event => {
    keys.delete(event.code);
    if (jumpKeys.has(event.code) && ![...jumpKeys].some(key => keys.has(key))) jumpReleased = true;
  });
  const leave = () => {
    M.pause(state);
    clearInput();
    syncMode();
    sound.setActive(false);
  };
  window.addEventListener("blur", leave);
  document.addEventListener("visibilitychange", () => { if (document.hidden) leave(); });

  function burst(event) {
    const purple = ["stomp", "phase", "won", "slam"].includes(event.type);
    const color = purple ? 0xc4a0ed : event.type === "hurt" ? 0xf0dfce : 0xb8cec0;
    const amount = reduced ? 3 : event.type === "won" ? 60 : event.type === "stomp" ? 26 : 12;
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2, velocity = 35 + Math.random() * (purple ? 260 : 120);
      effects.push({ x: event.x, y: event.y, vx: Math.cos(a) * velocity, vy: Math.sin(a) * velocity - 50, life: 0.35 + Math.random() * 0.5, max: 0.85, color, size: 1 + Math.random() * 3 });
    }
  }
  function processEvent(event) {
    sound.play(event.type);
    if (["jump", "land", "dash", "stomp", "hurt", "slam", "phase", "won", "lost"].includes(event.type)) burst(event);
    if (event.type === "stomp") {
      hitStop = 0.065;
      if (!reduced) scene.cameras.main.shake(110, 0.0028, true);
    }
    if (event.type === "hurt" && !reduced) scene.cameras.main.shake(160, 0.004, true);
    if (event.type === "slam" && !reduced) scene.cameras.main.shake(230, 0.005, true);
    if (event.type === "phase") toast("A corrupção desperta. O guardião está mais rápido.", 3.4);
    if (event.type === "won") {
      if (!reduced) scene.cameras.main.flash(550, 177, 201, 180, false);
      encounterTime = 0;
    }
  }

  function visualPlayer(dt) {
    const p = state.player;
    const next = p.dashTime > 0 ? "run" : !p.grounded ? "jump" : Math.abs(p.vx) > 25 ? "walk" : "idle";
    if (animation !== next) { animation = next; animationTime = 0; }
    if (state.mode === "playing" || state.mode === "title") animationTime += dt;
    let frame = 0;
    if (animation === "idle") {
      const durations = [800, 400, 140, 300];
      let ms = (animationTime * 1000) % 1640;
      while (frame < 3 && ms >= durations[frame]) { ms -= durations[frame]; frame++; }
    } else if (animation === "jump") frame = p.vy < -280 ? 0 : p.vy < 70 ? 1 : 2;
    else frame = Math.floor(animationTime / (animation === "run" ? 0.07 : 0.11)) % 4;
    scene.nox.setTexture(`nox-${animation}`, frame);
    const feet = animation === "jump" ? [325, 269, 281, 325][frame] : 325;
    scene.nox.setOrigin(0.5, feet / 350).setPosition(p.x, p.y).setFlipX(p.facing < 0);
    const blink = p.invulnerable > 0 && Math.floor(p.invulnerable * 16) % 2 === 0;
    scene.nox.setAlpha(blink ? 0.4 : 1);
    if (p.dashTime > 0) scene.nox.setTint(0xd1ede1);
    else scene.nox.clearTint();
    scene.nox.setRotation(p.dashTime > 0 ? p.facing * 0.12 : 0);
    if (p.dashTime > 0 && !reduced && state.mode === "playing" && scene.visualTime - scene.lastGhost > 0.025) {
      const ghost = scene.add.image(p.x, p.y, `nox-${animation}`, frame)
        .setOrigin(0.5, feet / 350).setScale(0.34).setFlipX(p.facing < 0)
        .setTint(0xa2d0c4).setAlpha(0.3).setDepth(15);
      ghosts.push({ image: ghost, life: 0.18 });
      scene.lastGhost = scene.visualTime;
    }
  }

  function renderEffects(dt) {
    const gfx = scene.effectsGraphics;
    gfx.clear();
    const b = state.boss, p = state.player;
    // Grounded shadows preserve the sense of weight during jumps.
    gfx.fillStyle(0x040b11, 0.35);
    gfx.fillEllipse(b.x, C.ground + 3, 176, 16);
    gfx.fillEllipse(p.x, p.grounded ? p.y + 3 : C.ground + 3, p.grounded ? 64 : 42, 10);
    const windup = ["chargeWindup", "leapWindup"].includes(b.action);
    if (windup && state.mode === "playing") {
      const pulse = reduced ? 0.65 : 0.45 + Math.sin(scene.visualTime * 14) * 0.2;
      gfx.lineStyle(2, 0xcc9ce4, pulse);
      gfx.strokeEllipse(b.x, b.y + 2, 210, 17);
      if (b.action === "chargeWindup") {
        gfx.lineStyle(1, 0xc7a6df, 0.22);
        gfx.lineBetween(b.x, C.ground - 8, b.x + b.facing * 320, C.ground - 8);
        const arrowX = b.x + b.facing * 280;
        gfx.fillStyle(0xceabe7, pulse);
        gfx.fillTriangle(arrowX, C.ground - 14, arrowX, C.ground - 2, arrowX + b.facing * 13, C.ground - 8);
      }
    }
    for (const wave of state.waves) {
      const alpha = Math.min(1, wave.life);
      gfx.fillStyle(0xad70dd, alpha * 0.15);
      gfx.fillEllipse(wave.x, C.ground - 12, 70, 36);
      gfx.lineStyle(2, 0xc3a0e5, alpha * 0.9);
      gfx.beginPath();
      gfx.moveTo(wave.x - 17, C.ground);
      gfx.lineTo(wave.x - 8, C.ground - 20);
      gfx.lineTo(wave.x, C.ground - 9);
      gfx.lineTo(wave.x + 9, C.ground - 29);
      gfx.lineTo(wave.x + 20, C.ground);
      gfx.strokePath();
    }
    for (let i = effects.length - 1; i >= 0; i--) {
      const effect = effects[i];
      if (state.mode !== "paused") {
        effect.life -= dt;
        effect.x += effect.vx * dt;
        effect.y += effect.vy * dt;
        effect.vy += 260 * dt;
      }
      if (effect.life <= 0) { effects.splice(i, 1); continue; }
      gfx.fillStyle(effect.color, Math.min(1, effect.life / effect.max));
      gfx.fillCircle(effect.x, effect.y, effect.size);
    }
    for (let i = ghosts.length - 1; i >= 0; i--) {
      if (state.mode !== "paused") ghosts[i].life -= dt;
      ghosts[i].image.setAlpha(Math.max(0, ghosts[i].life * 1.8));
      if (ghosts[i].life <= 0) { ghosts[i].image.destroy(); ghosts.splice(i, 1); }
    }
  }

  class GardenScene extends Phaser.Scene {
    constructor() { super("Garden"); this.visualTime = 0; this.lastGhost = 0; this.lastMist = 0; }
    preload() {
      this.load.on("loaderror", file => fail(`Não foi possível carregar ${file.src}. Verifique se todos os arquivos foram publicados e recarregue.`));
      this.load.on("progress", progress => { $("play-label").textContent = `Preparando o jardim… ${Math.round(progress * 100)}%`; });
      for (const name of ["idle", "walk", "run", "jump"]) {
        this.load.spritesheet(`nox-${name}`, `assets/nox/nox-${name}.png`, { frameWidth: 320, frameHeight: 350 });
      }
      for (const name of ["idle", "attack", "hurt"]) this.load.svg(`boss-${name}`, `assets/boss/boss-${name}.svg`, { width: 720, height: 600 });
    }
    create() {
      scene = this;
      if (!$("loading-error").hidden) return;
      try {
        const bg = this.textures.createCanvas("arena-background", C.width, C.height);
        NoxArena.paintBackground(bg.context);
        bg.refresh();
        this.add.image(0, 0, "arena-background").setOrigin(0).setDepth(0);
        this.effectsGraphics = this.add.graphics().setDepth(10);
        // SVGs are rasterized at 2× for crisp contours on larger monitors.
        this.bossSprite = this.add.image(state.boss.x, C.ground, "boss-idle")
          .setOrigin(0.5, 282 / 300).setScale(0.36).setDepth(20);
        this.nox = this.add.sprite(state.player.x, C.ground, "nox-idle", 0)
          .setOrigin(0.5, 325 / 350).setScale(0.34).setDepth(25);
        this.mist = this.textures.createCanvas("arena-mist", C.width, C.height);
        this.add.image(0, 0, "arena-mist").setOrigin(0).setDepth(30).setAlpha(0.65);
        const fg = this.textures.createCanvas("arena-foreground", C.width, C.height);
        NoxArena.paintForeground(fg.context);
        fg.refresh();
        this.add.image(0, 0, "arena-foreground").setOrigin(0).setDepth(40);
        ready = true;
        $("play").disabled = false;
        $("play-label").textContent = "Entrar no jardim";
        syncHUD();
        syncMode();
      } catch (error) {
        fail(`Erro ao preparar o cenário: ${error.message}`);
        console.error(error);
      }
    }
    update(_now, delta) {
      if (!ready) return;
      const dt = Math.min(delta / 1000, 0.08);
      if (state.mode !== "paused") this.visualTime += dt;
      if (state.mode === "playing") {
        if (hitStop > 0) hitStop = Math.max(0, hitStop - dt);
        else {
          accumulator += dt;
          let steps = 0;
          while (accumulator >= 1 / 120 && state.mode === "playing" && steps++ < 10) {
            const input = {
              axis: Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")),
              jumpPressed, jumpReleased, dashPressed,
            };
            M.step(state, input, 1 / 120);
            jumpPressed = jumpReleased = dashPressed = false;
            for (const event of state.events) processEvent(event);
            accumulator -= 1 / 120;
            if (hitStop > 0) { accumulator = 0; break; }
          }
        }
        messageTime = Math.max(0, messageTime - dt);
        if (messageTime <= 0) $("message").textContent = "";
        encounterTime = Math.max(0, encounterTime - dt);
        $("encounter").hidden = encounterTime <= 0;
      } else accumulator = 0;
      const b = state.boss;
      const attack = ["chargeWindup", "charge", "leapWindup", "leap"].includes(b.action);
      this.bossSprite.setTexture(b.hurt > 0 ? "boss-hurt" : attack ? "boss-attack" : "boss-idle");
      this.bossSprite.setPosition(b.x, b.y).setFlipX(b.facing > 0);
      const breath = reduced ? 0 : Math.sin(this.visualTime * (attack ? 9 : 2.5)) * (attack ? 0.01 : 0.005);
      this.bossSprite.setScale(0.36 - breath * 0.3, 0.36 + breath);
      this.bossSprite.setAlpha(state.mode === "won" ? 0.2 : 1);
      if (b.phase === 2) this.bossSprite.setTint(0xe9c5ff); else this.bossSprite.clearTint();
      visualPlayer(dt);
      renderEffects(dt);
      if (this.visualTime - this.lastMist > 1 / 30 || this.lastMist === 0) {
        this.mist.context.clearRect(0, 0, C.width, C.height);
        NoxArena.paintMist(this.mist.context, this.visualTime * 1000, reduced);
        this.mist.refresh();
        this.lastMist = this.visualTime;
      }
      syncHUD();
      syncMode();
    }
  }

  const game = new Phaser.Game({
    type: Phaser.AUTO, parent: "game", width: C.width, height: C.height,
    backgroundColor: "#0b161e", antialias: true, transparent: false,
    powerPreference: "low-power", banner: false,
    scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
    render: { roundPixels: false, pixelArt: false },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
    fps: { target: 60, smoothStep: true },
    scene: GardenScene,
  });
  // Test hooks exist only when explicitly requested, never on the public page.
  if (new URLSearchParams(location.search).has("test")) {
    window.__NOX_TEST__ = {
      get state() { return state; }, get ready() { return ready; },
      get game() { return game; }, get reduced() { return reduced; },
      restart, begin, togglePause,
      advance(input, frames = 1) {
        for (let i = 0; i < frames && state.mode === "playing"; i++) {
          M.step(state, input, 1 / 120);
          for (const event of state.events) processEvent(event);
        }
        syncHUD(); syncMode();
      },
    };
  }
})();
