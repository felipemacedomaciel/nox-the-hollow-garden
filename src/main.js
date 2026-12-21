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
  if (!window.Phaser || !window.NoxModel || !window.NoxArena || !window.NoxJourney || !window.NoxTitle || !window.GardenSound) {
    fail("Um arquivo do jogo não carregou. Mantenha as pastas assets, src, styles e vendor junto de index.html e recarregue.");
    return;
  }

  const M = window.NoxModel, C = M.C;
  const sound = new window.GardenSound();
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches, scene, ready = false;
  let state = M.createMission(), currentMode = "", lastHealth = -1;
  let animation = "", animationTime = 0, accumulator = 0;
  let messageTime = 0, encounterTime = 0, hitStop = 0;
  const effects = [], ghosts = [];
  const keys = new Set();
  let jumpPressed = false, jumpReleased = false, dashPressed = false;
  let testBeforeStep = null;
  let tutorialSeen = false, tutorialStart = false, tutorialResume = false, tutorialReturnFocus = null;
  let menuAudioUnlocked = false, audioObserved = false;

  function audioCanPlay() {
    return !document.hidden && ($("tutorial").open || state.mode === "title" && menuAudioUnlocked || ["playing", "dying"].includes(state.mode));
  }

  function syncSound() {
    $("sound").textContent = sound.enabled ? "SOM ON" : "SOM OFF";
    $("sound").setAttribute("aria-label", sound.enabled ? "Desativar som" : "Ativar som");
    $("tutorial-sound").checked = sound.enabled;
    const unavailable = menuAudioUnlocked && !sound.context;
    const label = unavailable ? "Som indisponível" : !menuAudioUnlocked ? "Ouvir o jardim" : sound.enabled ? "Som ligado" : "Som desligado";
    $("menu-audio").firstChild.nodeValue = label + " ";
    $("menu-audio").setAttribute("aria-pressed", String(menuAudioUnlocked && sound.enabled));
    $("menu-audio").disabled = !ready || unavailable;
    $("menu-audio-note").textContent = unavailable ? "O jogo também funciona sem áudio."
      : !menuAudioUnlocked ? "Clique no cenário para ouvir a música."
      : !sound.enabled ? "Música e efeitos silenciados. M para ativar."
      : sound.context?.state === "running" ? "Uma luz entre raízes · tema da tela inicial"
      : "Clique em Ouvir o jardim para liberar o áudio.";
  }
  function unlockMenuAudio() {
    sound.setMood("menu");
    sound.unlock();
    menuAudioUnlocked = true;
    if (sound.context && !audioObserved) {
      sound.context.addEventListener("statechange", syncSound);
      audioObserved = true;
    }
    sound.setActive(audioCanPlay());
    syncSound();
  }
  function menuSound() {
    if (!menuAudioUnlocked) unlockMenuAudio();
    else toggleSound();
  }
  function showTutorial(startOnClose = false) {
    if (!ready || $("tutorial").open) return;
    tutorialReturnFocus = document.activeElement;
    tutorialStart = state.mode === "title" && startOnClose;
    tutorialResume = ["playing", "dying"].includes(state.mode);
    if (tutorialResume) M.pause(state);
    clearInput();
    syncMode();
    if (state.mode === "title") unlockMenuAudio();
    else sound.unlock();
    sound.setActive(!document.hidden);
    syncSound();
    $("tutorial-start").firstElementChild.textContent = tutorialStart ? "Começar jornada" : tutorialResume ? "Voltar ao jogo" : state.mode === "title" ? "Voltar ao menu" : "Voltar";
    $("tutorial-note").textContent = tutorialStart ? "Enter para começar · Esc para voltar ao menu"
      : state.mode === "title" ? "Enter ou Esc para voltar ao menu"
      : "Enter ou Esc para voltar · H ou ? para rever os controles";
    $("tutorial").showModal();
    $("tutorial-start").focus({ preventScroll: true });
  }
  function closeTutorial(continueStart = true) {
    if (!$("tutorial").open) return;
    $("tutorial").close();
    if (tutorialStart && continueStart || tutorialResume) tutorialSeen = true;
    clearInput();
    if (tutorialStart && continueStart || tutorialResume) begin();
    else {
      sound.setActive(audioCanPlay());
      const target = tutorialReturnFocus?.isConnected ? tutorialReturnFocus : $("play");
      target.focus({ preventScroll: true });
    }
  }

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
    const cinematic = state.mode === "dying";
    const active = playing || cinematic;
    const title = state.mode === "title";
    $("overlay").classList.toggle("title-screen", title);
    $("overlay").hidden = active;
    $("hud").hidden = title || M.entranceActive(state);
    $("boss-hud").hidden = !active || !M.inBossRoom(state) || M.entranceActive(state);
    $("pause").textContent = state.mode === "paused" ? "▷" : "Ⅱ";
    $("pause").setAttribute("aria-label", state.mode === "paused" ? "Continuar" : "Pausar");
    $("encounter").hidden = !playing || encounterTime <= 0;
    sound.setActive(audioCanPlay());
    if (cinematic) {
      clearInput();
      encounterTime = 0;
      $("encounter").hidden = true;
      toast("A corrupção se desfaz…", C.deathDuration);
      return;
    }
    if (title || playing) return;
    clearInput();
    $("overlay-title").classList.add("result");
    const data = {
      paused: ["O JARDIM ESPERA", "Uma pausa nas raízes", "O guardião pode esperar.", "Continuar", "P OU ESC PARA VOLTAR"],
      lost: ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.", "Leia os movimentos. Encontre a abertura.", "Tentar novamente", "DICA: O DASH ATRAVESSA ATAQUES. PULE AS ONDAS NO CHÃO."],
      won: ["O JARDIM VOLTOU A RESPIRAR", "Uma pequena luz.", "O Jardineiro Oco encontrou seu descanso.", "Jogar novamente", "FIM DA DEMO 0.4.0 · OBRIGADO POR JOGAR"],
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
    $("hud").hidden = state.mode === "title" || M.entranceActive(state);
    $("boss-hud").hidden = !["playing", "dying"].includes(state.mode) || !M.inBossRoom(state) || M.entranceActive(state);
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
      idle: "Flor aberta. Pule para atacar!",
      recoil: "Ele fechou a flor. Prepare-se para a reação.",
      retreat: "Ele está recuando. Reposicione-se!",
      chargeWindup: "Flor protegida. Ele vai avançar!",
      charge: "Desvie! Espere a flor abrir na recuperação.",
      recover: "Flor aberta! Esta é sua chance!",
      leapWindup: "Flor protegida. Ele vai saltar!",
      leap: "Pule as ondas. Ataque depois que ele pousar.",
      dying: "O guardião encontrou seu descanso.",
    };
    $("boss-hint").textContent = hints[state.boss.action];
  }
  function begin() {
    if (!ready) return;
    if ($("tutorial").open) { closeTutorial(); return; }
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    sound.unlock();
    syncSound();
    if (state.mode === "lost" || state.mode === "won") restart();
    else {
      const first = state.mode === "title";
      M.start(state);
      if (first) {
        encounterTime = 0;
        toast(M.inBossRoom(state) ? "Pule na flor aberta do guardião. Shift ou X para dash." : "Siga à direita. Derrote os guardiões para liberar as passagens.", 5);
      }
      clearInput();
      syncMode();
      $("game").focus({ preventScroll: true });
    }
  }
  function restart() {
    if (!ready) return;
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    state = M.retry(state);
    M.start(state);
    accumulator = hitStop = 0;
    effects.length = 0;
    for (const ghost of ghosts) ghost.image.destroy();
    ghosts.length = 0;
    encounterTime = M.inBossRoom(state) ? 2 : 0;
    lastHealth = -1;
    animation = "";
    animationTime = 0;
    clearInput();
    toast(state.checkpoint ? "Última luz: vida restaurada. O boss está logo à direita." : state.restReached ? "Alento de seiva: vida restaurada. O primeiro trecho ficou para trás." : "O jardim oferece outra chance.", 3);
    syncMode();
    $("game").focus({ preventScroll: true });
  }
  function togglePause() {
    if (!ready) return;
    if (state.mode === "playing" || state.mode === "dying") M.pause(state);
    else if (state.mode === "paused") M.start(state);
    clearInput();
    syncMode();
  }
  function toggleSound() {
    sound.toggle();
    syncSound();
    sound.setActive(audioCanPlay());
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
  $("help").addEventListener("click", () => showTutorial());
  $("menu-controls").addEventListener("click", () => { sound.play("menuSelect"); showTutorial(); });
  $("menu-audio").addEventListener("click", menuSound);
  document.querySelector(".game-frame").addEventListener("pointerdown", event => {
    if (ready && state.mode === "title" && !menuAudioUnlocked && !$("tutorial").open && !event.target.closest("#menu-audio")) unlockMenuAudio();
  });
  $("tutorial-start").addEventListener("click", () => closeTutorial());
  $("tutorial-sound").addEventListener("change", toggleSound);
  $("tutorial").addEventListener("cancel", event => {
    event.preventDefault();
    closeTutorial(false);
  });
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
    if ($("tutorial").open) {
      if (event.repeat) return;
      if (event.code === "Tab") {
        const first = $("tutorial-sound"), last = $("tutorial-start");
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault(); last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault(); first.focus();
        }
      } else if (event.code === "KeyM") { event.preventDefault(); toggleSound(); }
      else if (event.code === "Enter") { event.preventDefault(); closeTutorial(); }
      return;
    }
    if (state.mode === "title") {
      if (event.target.closest?.("a,button,input") && !event.target.closest(".game-frame")) return;
      if (event.repeat) { if (["Space", "ArrowUp", "ArrowDown"].includes(event.code)) event.preventDefault(); return; }
      const audioActivation = document.activeElement === $("menu-audio") && ["Enter", "Space"].includes(event.code);
      if (!menuAudioUnlocked && !audioActivation && !["Tab", "Escape", "KeyM"].includes(event.code)) unlockMenuAudio();
      if (["ArrowUp", "ArrowDown"].includes(event.code)) {
        event.preventDefault();
        const buttons = [$("play"), $("menu-controls"), $("menu-audio")].filter(button => !button.disabled);
        const current = buttons.indexOf(document.activeElement), direction = event.code === "ArrowDown" ? 1 : -1;
        buttons[(current + direction + buttons.length) % buttons.length].focus({ preventScroll: true });
      } else if (["Enter", "Space"].includes(event.code)) {
        event.preventDefault();
        if (document.activeElement === $("menu-controls")) showTutorial();
        else if (document.activeElement === $("menu-audio")) menuSound();
        else { sound.play("menuSelect"); begin(); }
      } else if (event.code === "KeyM") {
        event.preventDefault();
        if (!menuAudioUnlocked) { sound.toggle(); unlockMenuAudio(); } else toggleSound();
      } else if (event.code === "KeyH") { event.preventDefault(); showTutorial(); }
      else if (event.code === "KeyF") { event.preventDefault(); fullscreen(); }
      return;
    }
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
    else if (event.code === "KeyH") { event.preventDefault(); showTutorial(); }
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
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) leave();
    else if (state.mode === "title" || $("tutorial").open) sound.setActive(audioCanPlay());
  });
  window.addEventListener("focus", () => {
    sound.setActive(audioCanPlay());
  });

  function burst(event) {
    const purple = ["stomp", "phase", "bossDying", "deathBurst", "slam", "guard"].includes(event.type);
    const color = event.type === "deathBurst" ? 0xd3e8c8 : purple ? 0xc4a0ed : event.type === "hurt" ? 0xf0dfce : 0xb8cec0;
    const amount = reduced ? 3 : event.type === "deathBurst" ? 65 : event.type === "stomp" ? 26 : 12;
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2, velocity = 35 + Math.random() * (purple ? 260 : 120);
      effects.push({ x: event.x, y: event.y, vx: Math.cos(a) * velocity, vy: Math.sin(a) * velocity - 50, life: 0.35 + Math.random() * 0.5, max: 0.85, color, size: 1 + Math.random() * 3 });
    }
  }
  function processEvent(event) {
    sound.play(event.type);
    if (event.type === "room") {
      effects.length = 0;
      for (const ghost of ghosts) ghost.image.destroy();
      ghosts.length = 0;
      encounterTime = 0;
      $("encounter").classList.remove("boss-reveal");
      toast(event.room === M.CHECKPOINT_ROOM ? "Checkpoint ativado. Vida restaurada." : M.ROOMS[event.room].name, 3);
    }
    if (event.type === "bossEntrance") {
      clearInput();
      sound.setMood("silence");
      toast("As raízes prenderam a saída…", 1.2);
    }
    if (event.type === "bossReveal") {
      sound.setMood("boss");
      encounterTime = state.entrance.duration - state.entrance.time + 0.7;
      $("encounter").classList.add("boss-reveal");
      $("encounter").firstElementChild.textContent = "RAIZ DA CORRUPÇÃO";
      $("encounter").lastElementChild.textContent = "O Jardineiro Oco";
      toast("O jardim inteiro respira através dele.", 3);
      if (!reduced) scene.cameras.main.shake(450, 0.005, true);
      burst(event);
    }
    if (event.type === "bossReady") clearInput();
    if (event.type === "checkpoint") toast("Checkpoint ativado. Vida restaurada.", 4);
    if (event.type === "rest") { toast("Alento de seiva: checkpoint intermediário ativado. Vida restaurada.", 4); sound.play("checkpoint"); }
    if (event.type === "gate") toast("A comporta abriu. Siga pela passagem à direita.", 4);
    if (event.type === "relay") toast(`Selo ativado: ${event.progress}/3.`, 1.8);
    if (event.type === "pressureOn") toast("O peso alimentou o elevador. Deixe a semente na placa.", 3);
    if (event.type === "pressureOff") toast("A placa perdeu o peso. Reposicione a semente.", 2.5);
    if (event.type === "coreBreak") toast("Núcleo rompido. A passagem ficou aberta.", 3);
    if (event.type === "puzzleReset") toast("O circuito se desfez. Confira a ordem e tente novamente.", 2.8);
    if (event.type === "enemyGuard") toast("Cabeça protegida. Espere o ataque terminar e procure a abertura.", 2.5);
    if (["enemyStomp", "enemyDeath", "enemyRetreat", "enemySlam", "gate", "relay", "pressureOn", "coreBreak", "checkpoint", "rest", "sporeImpact"].includes(event.type)) burst(event);
    if (event.type === "enemyStomp") {
      hitStop = 0.045;
      sound.play("stomp");
    }
    if (["jump", "land", "dash", "stomp", "hurt", "slam", "phase", "bossDying", "deathBurst", "guard", "retreat", "lost"].includes(event.type)) burst(event);
    if (event.type === "stomp") {
      hitStop = 0.065;
      if (!reduced) scene.cameras.main.shake(110, 0.0028, true);
    }
    if (event.type === "hurt" && !reduced) scene.cameras.main.shake(160, 0.004, true);
    if (event.type === "slam" && !reduced) scene.cameras.main.shake(230, 0.005, true);
    if (event.type === "phase") toast("A corrupção desperta. O guardião está mais rápido.", 3.4);
    if (event.type === "guard") toast("Flor fechada! Espere a recuperação.", 1.6);
    if (event.type === "bossDying" && !reduced) scene.cameras.main.shake(250, 0.003, true);
    if (event.type === "won") {
      encounterTime = 0;
      $("message").textContent = "";
    }
  }

  // One keyboard-to-simulation path, shared by the live loop and test driver.
  // The callback is exposed only through the explicit ?test=1 interface.
  function keyboardStep() {
    if (testBeforeStep) testBeforeStep();
    const input = {
      axis: Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")),
      jumpPressed, jumpReleased, dashPressed,
    };
    M.step(state, input, 1 / 120);
    jumpPressed = jumpReleased = dashPressed = false;
    for (const event of state.events) processEvent(event);
  }

  function visualPlayer(dt) {
    const p = state.player;
    const next = p.dashTime > 0 ? "run" : !p.grounded ? "jump" : Math.abs(p.vx) > 25 ? "walk" : "idle";
    if (animation !== next) { animation = next; animationTime = 0; }
    if (["playing", "title", "dying"].includes(state.mode)) animationTime += dt;
    let frame = 0;
    if (animation === "idle") {
      const durations = [1400, 700, 160, 700];
      let ms = (animationTime * 1000) % durations.reduce((sum, duration) => sum + duration, 0);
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
    const marker = scene.headGraphics;
    marker.clear();
    const b = state.boss, p = state.player;
    // Grounded shadows preserve the sense of weight during jumps.
    gfx.fillStyle(0x040b11, 0.35);
    if (M.inBossRoom(state)) gfx.fillEllipse(b.x, C.ground + 3, 176, 16);
    gfx.fillEllipse(p.x, p.grounded ? p.y + 3 : C.ground + 3, p.grounded ? 64 : 42, 10);
    if (M.inBossRoom(state) && b.hp > 0) {
      // The flower's shield/opening is communicated visually, not just by text.
      const open = M.headOpen(state);
      const headY = b.y - C.bossHead;
      marker.lineStyle(open ? 2 : 3, open ? 0xe5eac1 : 0xa77ac9, open ? 0.8 : 0.9);
      if (open) {
        marker.strokeEllipse(b.x, headY, 90, 17);
      } else {
        marker.strokeEllipse(b.x, headY - 5, 110, 50);
        marker.lineBetween(b.x - 27, headY - 20, b.x + 27, headY + 10);
        marker.lineBetween(b.x + 27, headY - 20, b.x - 27, headY + 10);
      }
    } else if (b.deathTime > 0.7 && b.deathTime < C.deathDuration) {
      const progress = (b.deathTime - 0.7) / (C.deathDuration - 0.7);
      gfx.lineStyle(2, 0xc6dec3, (1 - progress) * 0.65);
      gfx.strokeEllipse(b.x, b.y - 60, 90 + progress * 300, 60 + progress * 160);
      if (!reduced) {
        for (let i = 0; i < 14; i++) {
          const angle = i * Math.PI * 2 / 14 + progress * 0.7;
          const radius = 35 + progress * 120;
          gfx.fillStyle(i % 2 ? 0xc6dec3 : 0xba8bdc, (1 - progress) * 0.85);
          gfx.fillEllipse(b.x + Math.cos(angle) * radius, b.y - 70 + Math.sin(angle) * radius * 0.5 - progress * 60, 5, 11);
        }
      }
    }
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
      NoxJourney.preload(this);
    }
    create() {
      scene = this;
      if (!$("loading-error").hidden) return;
      try {
        const bg = this.textures.createCanvas("arena-background", C.width, C.height);
        NoxArena.paintBackground(bg.context);
        bg.refresh();
        this.arenaBackground = this.add.image(0, 0, "arena-background").setOrigin(0).setDepth(0);
        this.effectsGraphics = this.add.graphics().setDepth(10);
        this.headGraphics = this.add.graphics().setDepth(26);
        NoxJourney.create(this);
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
        NoxTitle.create(this);
        ready = true;
        $("play").disabled = false;
        $("play-label").textContent = "Começar jornada";
        $("menu-controls").disabled = false;
        syncSound();
        syncHUD();
        syncMode();
        $("play").focus({ preventScroll: true });
      } catch (error) {
        fail(`Erro ao preparar o cenário: ${error.message}`);
        console.error(error);
      }
    }
    update(_now, delta) {
      if (!ready) return;
      const dt = Math.min(delta / 1000, 0.08);
      if (state.mode !== "paused") this.visualTime += dt;
      if (state.mode === "playing" || state.mode === "dying") {
        if (hitStop > 0) hitStop = Math.max(0, hitStop - dt);
        else {
          accumulator += dt;
          let steps = 0;
          while (accumulator >= 1 / 120 && ["playing", "dying"].includes(state.mode) && steps++ < 10) {
            keyboardStep();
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
      const entrance = M.entranceActive(state);
      sound.setMood(state.mode === "title" ? "menu" : entrance && !state.entrance.revealed ? "silence"
        : M.inBossRoom(state) && b.hp > 0 ? "boss"
        : M.corruption(state) > 0.55 ? "corruption" : "garden");
      const attack = !M.headOpen(state);
      const dead = b.hp <= 0;
      this.bossSprite.setTexture(dead || b.hurt > 0 ? "boss-hurt" : attack ? "boss-attack" : "boss-idle");
      const death = b.deathTime;
      const collapse = dead ? Phaser.Math.Clamp((death - 0.3) / 0.7, 0, 1) : 0;
      const tremble = dead && !reduced && death < 0.7 ? Math.sin(death * 65) * (1 - death / 0.7) * 4 : 0;
      this.bossSprite.setPosition(b.x + tremble, b.y).setFlipX(b.facing > 0);
      const breath = reduced ? 0 : Math.sin(this.visualTime * (attack ? 9 : 2.5)) * (attack ? 0.01 : 0.005);
      this.bossSprite.setScale(0.36 - breath * 0.3 + collapse * 0.045, 0.36 + (dead ? 0 : breath) - collapse * 0.19);
      this.bossSprite.setRotation(dead && !reduced ? collapse * 0.07 : 0);
      this.bossSprite.setAlpha(dead ? 1 - Phaser.Math.Clamp((death - 0.85) / 1.1, 0, 1) : 1);
      if (entrance) {
        const progress = state.entrance.time / state.entrance.duration;
        this.bossSprite.setScale(0.36 + (reduced ? 0 : (1 - progress) * 0.065), 0.36);
        this.bossSprite.setAlpha(state.entrance.revealed ? 1 : 0.45);
      }
      this.bossSprite.setVisible(M.inBossRoom(state) && state.mode !== "won");
      if (entrance && !state.entrance.revealed) this.bossSprite.setTint(0x10061c);
      else if (dead) this.bossSprite.setTint(0xccdfc5);
      else if (b.phase === 2) this.bossSprite.setTint(0xe9c5ff);
      else this.bossSprite.clearTint();
      visualPlayer(dt);
      NoxJourney.render(this, state, reduced);
      NoxTitle.render(this, state, reduced);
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
      get sound() { return sound; },
      set beforeStep(callback) { testBeforeStep = typeof callback === "function" ? callback : null; },
      advanceKeyboard(frames = 1) {
        for (let i = 0; i < frames && ["playing", "dying"].includes(state.mode); i++) keyboardStep();
        syncHUD(); syncMode();
      },
      restart, begin, togglePause,
      arena() { state = M.create(); currentMode = ""; syncHUD(); syncMode(); },
      advance(input, frames = 1) {
        for (let i = 0; i < frames && ["playing", "dying"].includes(state.mode); i++) {
          M.step(state, input, 1 / 120);
          for (const event of state.events) processEvent(event);
        }
        syncHUD(); syncMode();
      },
    };
  }
})();
