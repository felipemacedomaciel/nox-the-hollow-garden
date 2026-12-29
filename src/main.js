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
  if (!window.Phaser || !window.NoxModel || !window.NoxLagoonModel || !window.NoxLagoon || !window.NoxTowerModel || !window.NoxTower || !window.NoxArena || !window.NoxAtmosphere || !window.NoxBoss || !window.NoxBlood || !window.NoxJourney || !window.NoxTitle || !window.NoxOpening || !window.GardenSound) {
    fail("Um arquivo do jogo não carregou. Mantenha as pastas assets, src, styles e vendor junto de index.html e recarregue.");
    return;
  }

  const M = window.NoxModel, C = M.C;
  const sound = new window.GardenSound();
  // Synthesize buffers off the render thread while the artwork is loading.
  const audioReady = GardenSound.prepare();
  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reduced = reducedQuery.matches, scene, ready = false;
  const towerPreview = new URLSearchParams(location.search).get("tower");
  const lagoonPreview = new URLSearchParams(location.search).get("lagoon") === "1";
  const chalicePreview = new URLSearchParams(location.search).get("chalice") === "1";
  const bossPreview = new URLSearchParams(location.search).get("boss") === "1" || chalicePreview || lagoonPreview || !!towerPreview;
  let state = towerPreview ? M.teleport(3, Math.max(0, Math.min(M.TOWER.ROOMS.length-1, (Number(towerPreview)||1)-1))) : lagoonPreview ? M.createLagoonPreview() : chalicePreview ? M.createRewardPreview() : bossPreview ? M.create() : M.createMission(), currentMode = "", lastHealth = -1;
  if (bossPreview) state.rewards = true;
  let animation = "", animationTime = 0, accumulator = 0;
  let messageTime = 0, encounterTime = 0, hitStop = 0;
  let lastDashPercent = -1, lastBossHP = -1, lastBossName = "", lastBossMax = -1;
  const effects = [], ghosts = [];
  const keys = new Set();
  let jumpPressed = false, jumpReleased = false, dashPressed = false, dropPressed = false, shootPressed = false;
  let testBeforeStep = null;
  let tutorialSeen = bossPreview, tutorialStart = false, tutorialResume = false, tutorialReturnFocus = null;
  let menuAudioUnlocked = false, audioObserved = false;
  let opening = null, openingSeen = false, openingPaused = false;
  let secretState = null, secretLeft = false, secretDigits = "", secretTime = 0;

  function updateSecretLocation() {
    if (secretState !== state) {
      secretState = state; secretLeft = false; secretDigits = "";
    }
    const eligible = openingSeen && state.campaign && state.journey && state.room === 0 && state.mode === "playing";
    if (!eligible) { secretLeft = false; secretDigits = ""; return false; }
    if (state.player.x >= 260) secretLeft = true;
    if (state.player.x > 195) secretDigits = "";
    return secretLeft && state.player.x <= 195;
  }

  function fillTravelRooms() {
    const chapter = Number($("travel-chapter").value);
    const rooms = chapter === 1 ? M.ROOMS : chapter === 2 ? M.LAGOON.ROOMS : M.TOWER.ROOMS;
    $("travel-room").replaceChildren(...rooms.map((room, index) => {
      const option = document.createElement("option");
      option.value = String(index); option.textContent = `${index + 1} · ${room.crab==='lower'?'Caranguejo do Sino Partido (arena inferior)':room.name}${chapter === 3 && room.checkpoint ? " (checkpoint)" : ""}`;
      return option;
    }));
  }

  function openTravel() {
    secretDigits = "";
    clearInput(); M.pause(state); syncMode();
    $("travel-chapter").value = "1"; fillTravelRooms();
    $("travel").showModal();
  }

  $("travel-chapter").addEventListener("change", fillTravelRooms);
  $("travel-cancel").addEventListener("click", () => $("travel").close());
  $("travel").addEventListener("close", () => {
    if (state.mode === "paused") M.start(state);
    clearInput(); syncMode();
  });
  $("travel-form").addEventListener("submit", event => {
    event.preventDefault();
    state = M.teleport(Number($("travel-chapter").value), Number($("travel-room").value));
    M.start(state);
    accumulator = hitStop = 0; effects.length = 0;
    for (const ghost of ghosts) ghost.image.destroy();
    ghosts.length = 0;
    encounterTime = M.inBossRoom(state) ? 2 : 0;
    if(state.tower?.crab&&state.tower.crab.stage!=='chase')crabReveal();
    lastHealth = lastBossHP = -1; animation = ""; animationTime = 0;
    $("travel").close(); clearInput(); syncHUD(); syncMode();
    toast("Sala carregada.", 2);
  });

  function audioCanPlay() {
    return !document.hidden && !openingPaused && ($("tutorial").open || opening?.active || state.mode === "title" && menuAudioUnlocked || ["playing", "dying"].includes(state.mode));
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
    jumpPressed = jumpReleased = dashPressed = dropPressed = shootPressed = false;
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
    const axo = state.lagoon?.axolote, mini = M.TOWER.miniBoss(state);
    $("boss-hud").hidden = !active || (mini ? mini.action === "intro" || mini.action === "chase" || (mini.hp<=0&&mini.deathTime>=.8) : axo ? axo.action === "intro" || axo.action === "defeated" : !M.inBossRoom(state) || M.entranceActive(state) || !!state.reward);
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
      lost: state.tower ? ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.",
        `Você voltará a ${M.TOWER.ROOMS[state.towerCheckpoint ?? 0].name}, com os escudos e o sangue restaurados.`,
        "Voltar ao checkpoint", "ENTER OU R PARA RECOMEÇAR"] :
        ["NEM TODA LUZ SE APAGA", "Tente mais uma vez.", "Leia os movimentos. Encontre a abertura.", "Tentar novamente", "DICA: O DASH ATRAVESSA ATAQUES. PULE AS ONDAS NO CHÃO."],
      won: state.tower ? ["O CAMPANÁRIO DOS ECOS", "O sino silenciou.", "Você derrotou o Caranguejo do Sino Partido.", "Jogar novamente", "FIM DO CAPÍTULO TRÊS · OBRIGADO POR JOGAR"] : state.lagoon
        ? ["A GRUTA FICOU PARA TRÁS", "O caminho continua.", "Você atravessou o trecho jogável da gruta.", "Jogar novamente", "FIM DO TRECHO DISPONÍVEL · OBRIGADO POR JOGAR"]
        : ["O JARDIM VOLTOU A RESPIRAR", "Uma pequena luz.", "O Jardineiro Oco encontrou seu descanso.", "Jogar novamente", "FIM DA DEMO 0.4.0 · OBRIGADO POR JOGAR"],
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
  function visibility(id, hidden) {
    const element = $(id);
    if (element.hidden !== hidden) element.hidden = hidden;
  }
  function syncHUD() {
    const p = state.player;
    visibility("hud", state.mode === "title" || M.entranceActive(state));
    const axo = state.lagoon?.axolote, mini = M.TOWER.miniBoss(state);
    visibility("boss-hud", !["playing", "dying"].includes(state.mode) || (mini ? mini.action === "intro" || mini.action === "chase" || (mini.hp<=0&&mini.deathTime>=.8) : axo ? axo.action === "intro" || axo.action === "defeated" : !M.inBossRoom(state) || M.entranceActive(state) || !!state.reward));
    const healthKey = `${p.hp}:${p.bloodUnlocked}:${p.extraShield}`;
    if (lastHealth !== healthKey) {
      lastHealth = healthKey;
      $("health").replaceChildren(...Array.from({ length: C.playerHP }, (_, i) => {
        const heart = document.createElement("span");
        heart.className = `heart${i >= p.hp ? " empty" : ""}`;
        heart.setAttribute("aria-hidden", "true");
        return heart;
      }));
      if (p.bloodUnlocked) {
        const shield = document.createElement("span");
        shield.className = `heart extra-shield${p.extraShield ? "" : " empty"}`;
        shield.title = p.extraShield ? "Escudo regenerável pronto" : "Escudo regenerável recarregando";
        shield.setAttribute("aria-hidden", "true");
        $("health").append(shield);
      }
      $("health").setAttribute("aria-label", `${p.hp} de ${C.playerHP} pontos de vida${p.bloodUnlocked ? `; escudo regenerável ${p.extraShield ? "pronto" : "recarregando"}` : ""}`);
    }
    const dashPercent = Math.round((1 - p.dashCooldown / C.dashCooldown) * 100);
    if (dashPercent !== lastDashPercent) {
      $("dash-meter").firstElementChild.style.width = `${dashPercent}%`;
      if (lastDashPercent === 100 || dashPercent === 100 || lastDashPercent < 0) {
        $("dash-label").textContent = dashPercent === 100 ? "DASH PRONTO" : "RECARREGANDO";
      }
      lastDashPercent = dashPercent;
    }
    const boss = mini || axo || state.boss, maxHP = mini ? mini.maxHP : axo ? axo.maxHP : C.bossHP;
    const name = mini ? mini.name : axo ? "Axolote Ancestral" : "O Jardineiro Oco";
    if (lastBossHP === boss.hp && lastBossName === name && lastBossMax === maxHP) return;
    lastBossName = name;
    lastBossMax = maxHP;
    $("boss-hud").querySelector("small").textContent = mini ? "GUARDIÃO DO CAMPANÁRIO" : axo ? "GUARDIÃO DO LAGO" : "GUARDIÃO DA ESTUFA";
    $("boss-hud").querySelector("strong").textContent = name;
    $("boss-fill").style.width = `${Math.max(0, boss.hp) / maxHP * 100}%`;
    $("boss-hud").setAttribute("aria-label", `${name}: ${boss.hp} de ${maxHP} pontos de vida`);
    lastBossHP = boss.hp;
  }
  function crabReveal(){
    encounterTime=2.3;$("encounter").classList.add("boss-reveal");
    $("encounter").firstElementChild.textContent="GUARDIÃO DO CAMPANÁRIO";
    $("encounter").lastElementChild.textContent=state.tower.crab.name;
  }
  function begin() {
    if (!ready) return;
    if (opening?.active) return;
    if ($("tutorial").open) { closeTutorial(); return; }
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    sound.unlock();
    syncSound();
    if (state.mode === "title" && state.journey && !openingSeen) {
      clearInput();
      accumulator = hitStop = 0;
      $("overlay").hidden = true;
      sound.setMood("silence");
      sound.setActive(audioCanPlay());
      openingPaused = false;
      opening.start();
      sound.setActive(audioCanPlay());
      return;
    }
    if (state.mode === "lost" || state.mode === "won") restart();
    else {
      M.start(state);
      encounterTime = 0;
      if(state.tower?.crab&&state.tower.crab.stage!=='chase')crabReveal();
      clearInput();
      syncMode();
      $("game").focus({ preventScroll: true });
    }
  }
  function restart() {
    if (!ready) return;
    if (state.mode === "title" && !tutorialSeen) { showTutorial(true); return; }
    state = lagoonPreview ? M.retry(state) : chalicePreview ? M.createRewardPreview() : M.retry(state);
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
    toast(state.tower ? (M.TOWER.ROOMS[state.tower.room].checkpoint ? "Checkpoint restaurado." : "De volta ao início do Campanário.") : state.restReached ? "Alento de seiva restaurado." : "Mais uma tentativa.", 2);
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
  const dashKeys = new Set(["ShiftLeft", "ShiftRight"]);
  const motionKeys = new Set(["KeyA", "KeyD", "ArrowLeft", "ArrowRight", ...jumpKeys, ...dashKeys]);
  window.addEventListener("keydown", event => {
    if (event.ctrlKey || event.altKey || event.metaKey || !ready) return;
    if (opening?.active) {
      if (event.code === "Tab") {
        event.preventDefault();
        const next = $("opening-next"), skip = $("opening-skip");
        (document.activeElement === next ? skip : next).focus();
      } else if (["Enter", "Space"].includes(event.code)) {
        event.preventDefault();
        if (!event.repeat) {
          if (document.activeElement === $("opening-skip")) opening.finish();
          else opening.advance();
        }
      } else if (event.code === "Escape") {
        event.preventDefault(); opening.escape(true);
      } else if (event.code === "KeyM" && !event.repeat) {
        event.preventDefault(); toggleSound();
      } else if (event.code.startsWith("Arrow")) event.preventDefault();
      return;
    }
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
    if ($("travel").open) return;
    if (updateSecretLocation() && !event.repeat) {
      if (/^[0-9]$/.test(event.key)) {
        const now = performance.now();
        if (now - secretTime > 2500) secretDigits = "";
        secretTime = now;
        secretDigits = (secretDigits + event.key).slice(-4);
        event.preventDefault();
        if (secretDigits === "2702") openTravel();
        return;
      }
      secretDigits = "";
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
    if (["ArrowDown", "KeyS"].includes(event.code) && state.mode === "playing") {
      event.preventDefault();
      if (!event.repeat) dropPressed = true;
      return;
    }
    if (event.code === "KeyX" && state.mode === "playing") {
      event.preventDefault();
      if (!event.repeat) shootPressed = true;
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
    if (event.code === "Escape") opening?.escape(false);
    keys.delete(event.code);
    if (jumpKeys.has(event.code) && ![...jumpKeys].some(key => keys.has(key))) jumpReleased = true;
  });
  const leave = () => {
    if (opening?.active) { openingPaused = true; opening.escape(false); sound.setActive(false); clearInput(); return; }
    M.pause(state);
    clearInput();
    syncMode();
    sound.setActive(false);
  };
  window.addEventListener("blur", leave);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) leave();
    else {
      openingPaused = false;
      if (state.mode === "title" || $("tutorial").open) sound.setActive(audioCanPlay());
    }
  });
  window.addEventListener("focus", () => {
    openingPaused = false;
    sound.setActive(audioCanPlay());
  });

  function burst(event) {
    const blood = event.type.startsWith("blood");
    const purple = ["stomp", "phase", "bossDying", "deathBurst", "slam", "guard"].includes(event.type);
    const color = event.type === "deathBurst" ? 0xd3e8c8 : purple ? 0xc4a0ed : event.type === "hurt" ? 0xf0dfce : 0xb8cec0;
    const amount = reduced ? 3 : event.type === "deathBurst" ? 65 : event.type === "stomp" ? 26 : 12;
    for (let i = 0; i < amount; i++) {
      const a = Math.random() * Math.PI * 2, velocity = 35 + Math.random() * (purple ? 260 : 120);
      effects.push({ x: event.x, y: event.y, vx: Math.cos(a) * velocity, vy: Math.sin(a) * velocity - 50, life: 0.35 + Math.random() * 0.5, max: 0.85,
        color: blood ? i % 2 ? 0xb92b4e : 0x9650c5 : color, size: 1 + Math.random() * 3 });
    }
  }
  function processEvent(event) {
    sound.play(event.type);
    if (event.type === "towerRoom") { effects.length = 0; for (const ghost of ghosts) ghost.image.destroy(); ghosts.length = 0; encounterTime = 0; const room=M.TOWER.ROOMS[event.room];toast(room.name, 2);
      const mini=M.TOWER.miniBoss(state);if(mini && room.crab !== 'chase'){encounterTime=2; $("encounter").classList.add("boss-reveal");$("encounter").firstElementChild.textContent="GUARDIÃO DO CAMPANÁRIO";$("encounter").lastElementChild.textContent=mini.name;} }
    if (event.type === "towerCheckpoint") { toast("Checkpoint ativado. Escudos e sangue restaurados.", 3); sound.play("checkpoint"); burst(event); }
    if (event.type === "towerWeightOn") toast("Contrapeso energizado. Suba!", 2);
    if (event.type === "towerWeightSolved") toast("Contrapeso superado.", 2);
    if (event.type === "towerGateLocked") toast("Derrote os inimigos e conclua os mecanismos.", 3);
    if (event.type === "towerSeal") toast("Mecanismo ativado.", 1.3);
    if (event.type === "towerShieldBreak") {sound.play("bloodHit");burst(event);toast("Proteção rompida.",1.25);}
    if (event.type === "towerImpact") {sound.play("slam");burst(event);if(!reduced)scene.cameras.main.shake(180,.003,true);}
    if (event.type === "towerMimic") sound.play("enemyWarning");
    if (event.type === "crabArrival") { if(!reduced){scene.cameras.main.flash(350,155,82,121,true);scene.cameras.main.shake(1100,.008,true);} }
    if (event.type === "crabBell") {if(!reduced)scene.cameras.main.shake(500,.006,true);}
    if (event.type === "towerCrabChase") {toast("As correntes despertaram... Prepare-se para subir!",3.5);sound.play("slam");if(!reduced)scene.cameras.main.shake(850,.006,true);}
    if (event.type === "towerCrabCore") {toast("Rompa a aura do núcleo com sangue.",3);sound.play("checkpoint");}
    if (event.type === "towerCrabVictory") {toast("O Sino Partido silenciou.",3);sound.play("checkpoint");}
    if (event.type === "towerFall") toast("De volta ao início do trecho.", 2);
    if (event.type === "room" || event.type === "lagoonRoom") {
      effects.length = 0;
      for (const ghost of ghosts) ghost.image.destroy();
      ghosts.length = 0;
      encounterTime = 0;
      $("encounter").classList.remove("boss-reveal");
      toast(event.type === "lagoonRoom" ? M.LAGOON.PLAN[event.room].name :
        event.room === M.CHECKPOINT_ROOM ? "Checkpoint ativado. Vida restaurada." : M.ROOMS[event.room].name, 3);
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
    if (event.type === "axoloteReveal") {
      encounterTime = 3; $("encounter").classList.add("boss-reveal");
      $("encounter").firstElementChild.textContent = "CORAÇÃO DO LAGO";
      $("encounter").lastElementChild.textContent = "Axolote Ancestral";
      if (!reduced) scene.cameras.main.shake(280, .004, true);
    }
    if (event.type === "axoloteReady") clearInput();
    if (event.type === "checkpoint") toast("Checkpoint ativado. Vida restaurada.", 4);
    if (event.type === "rest") { toast("Alento de seiva: checkpoint intermediário ativado. Vida restaurada.", 4); sound.play("checkpoint"); }
    if (event.type === "gate") toast("A comporta se abriu.", 2.5);
    if (event.type === "relay") toast("Um selo brilhou.", 1.2);
    if (event.type === "pressureOn") toast("O mecanismo despertou.", 2);
    if (event.type === "pressureOff") toast("O mecanismo silenciou.", 2);
    if (event.type === "coreBreak") toast("O núcleo se partiu.", 2.5);
    if (event.type === "puzzleReset") toast("A luz dos selos se apagou.", 2);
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
    if (event.type === "phase") toast("A corrupção desperta.", 2.5);
    if (event.type === "bossDying" && !reduced) scene.cameras.main.shake(250, 0.003, true);
    if (event.type === "won") {
      encounterTime = 0;
      $("message").textContent = "";
    }
    if (event.type === "chaliceDrop") { clearInput(); toast("O Jardineiro Oco encontrou seu descanso.", 3); }
    if (event.type === "chalicePickup") { clearInput(); $("message").textContent = ""; }
    if (event.type === "bloodAwaken") { clearInput(); burst(event); }
    if (event.type === "bloodLow") toast("O próximo cuspe consumirá um escudo.", 3);
    if (event.type === "bloodBlocked") {
      const needsBlood = state.lagoon && state.lagoon.valves.length > 0 && !state.lagoon.valveActive;
      toast(needsBlood ? "Sem sangue suficiente para o mecanismo. R retorna ao último abrigo." : "Seu último escudo está protegido.", needsBlood ? 4 : 2);
    }
    if (event.type === "bloodSacrifice") { toast("Um escudo alimentou o sangue.", 2); burst(event); }
    if (event.type === "waterValve") toast(event.total > 1 ? `Sifões despertos: ${event.progress}/${event.total}.` : "O reservatório despertou.", 2);
    if (event.type === "lagoonBubbleProgress") toast(`Bolha ${event.progress} despertou.`, 2);
    if (event.type === "lagoonCheckpoint") toast("Abrigo ativado. Vida e sangue restaurados.", 3);
    if (event.type === "waterRescue") { clearInput(); toast("De volta à margem.", 1.5); }
    if (event.type === "chapterEnter") toast("Capítulo dois · Gruta Fúngica do Lago Submerso", 4);
    if (event.type === "lagoonPreviewComplete") toast("O guardião do lago foi derrotado.", 7);
  }

  // One keyboard-to-simulation path, shared by the live loop and test driver.
  // The callback is exposed only through the explicit ?test=1 interface.
  function keyboardStep() {
    if (testBeforeStep) testBeforeStep();
    const input = {
      axis: Number(keys.has("KeyD") || keys.has("ArrowRight")) - Number(keys.has("KeyA") || keys.has("ArrowLeft")),
      jumpPressed, jumpReleased, dashPressed, dropPressed, shootPressed,
    };
    M.step(state, input, 1 / 120);
    updateSecretLocation();
    jumpPressed = jumpReleased = dashPressed = dropPressed = shootPressed = false;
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
    if (NoxBlood.pose(scene, state, reduced)) return;
    const texture = `nox-${M.noxWorn(state) ? "worn-" : ""}${animation}`;
    scene.nox.setTexture(texture, frame);
    const feet = animation === "jump" ? [325, 269, 281, 325][frame] : 325;
    scene.nox.setOrigin(0.5, feet / 350).setPosition(p.x, p.y).setFlipX(p.facing < 0);
    const blink = p.invulnerable > 0 && Math.floor(p.invulnerable * 16) % 2 === 0;
    scene.nox.setAlpha(blink ? 0.4 : 1);
    if (p.dashTime > 0) scene.nox.setTint(0xd1ede1);
    else scene.nox.clearTint();
    scene.nox.setRotation(p.dashTime > 0 ? p.facing * 0.12 : 0);
    if (p.dashTime > 0 && !reduced && state.mode === "playing" && scene.visualTime - scene.lastGhost > 0.025) {
      const ghost = scene.add.image(p.x, p.y, texture, frame)
        .setOrigin(0.5, feet / 350).setScale(0.34).setFlipX(p.facing < 0)
        .setTint(0xa2d0c4).setAlpha(0.3).setDepth(15);
      scene.worldLayer.add(ghost); scene.worldLayer.sort("depth");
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
    if (M.inBossRoom(state) && !state.reward) gfx.fillEllipse(b.x, C.ground + 3, 176, 16);
    if (!state.tower || p.grounded) gfx.fillEllipse(p.x, p.grounded ? p.y + 3 : C.ground + 3, p.grounded ? 64 : 42, 10);
    if (M.inBossRoom(state) && b.hp > 0) {
      // The flower's shield/opening is communicated visually, not just by text.
      const open = M.headOpen(state);
      const headY = b.y - C.bossHead;
      if (open) {
        const glow = reduced ? 0.2 : 0.19 + Math.sin(scene.visualTime * 5) * 0.05;
        marker.fillStyle(0xffdb70, glow);
        marker.fillEllipse(b.x, headY, 108, 31);
        marker.lineStyle(8, 0x17121c, 0.95);
        marker.strokeEllipse(b.x, headY, 94, 20);
        marker.lineStyle(4, 0xffd65e, 1);
        marker.strokeEllipse(b.x, headY, 94, 20);
        marker.lineStyle(1.2, 0xfff5c4, 1);
        marker.strokeEllipse(b.x, headY - 1, 90, 17);
      } else {
        marker.lineStyle(3, 0xa77ac9, 0.9);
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
        this.load.spritesheet(`nox-${name}`, `assets/personagens/nox/original/nox-${name}.png`, { frameWidth: 320, frameHeight: 350 });
        this.load.spritesheet(`nox-worn-${name}`, `assets/personagens/nox/atual/nox-${name}.png`, { frameWidth: 320, frameHeight: 350 });
      }
      NoxBoss.preload(this);
      NoxBlood.preload(this);
      NoxOpening.preload(this);
      NoxJourney.preload(this);
      NoxLagoon.preload(this);
      NoxTower.preload(this);
    }
    create() {
      scene = this;
      if (!$("loading-error").hidden) return;
      try {
        const bg = this.textures.createCanvas("arena-background", C.width, C.height);
        NoxArena.paintBackground(bg.context, { platforms: false });
        bg.refresh();
        this.arenaBackground = this.add.image(0, 0, "arena-background").setOrigin(0).setDepth(0);
        this.effectsGraphics = this.add.graphics().setDepth(10);
        this.headGraphics = this.add.graphics().setDepth(26);
        NoxAtmosphere.create(this);
        NoxAtmosphere.build(this, state);
        NoxJourney.create(this);
        this.bossSprite = NoxBoss.create(this);
        this.nox = this.add.sprite(state.player.x, C.ground, "nox-idle", 0)
          .setOrigin(0.5, 325 / 350).setScale(0.34).setDepth(25);
        NoxBlood.create(this);
        NoxLagoon.create(this);
        NoxTower.create(this);
        const fg = this.textures.createCanvas("arena-foreground", C.width, C.height);
        NoxArena.paintForeground(fg.context);
        fg.refresh();
        this.arenaForeground = this.add.image(0, 0, "arena-foreground").setOrigin(0).setDepth(40);
        this.worldLayer = this.add.container(0, 0);
        this.worldLayer.add(this.children.list.filter(object => object !== this.worldLayer));
        this.worldLayer.sort("depth");
        this.oldWorldObjects = this.worldLayer.list.filter(o => ![this.nox,this.bloodGraphics,this.effectsGraphics,this.headGraphics,this.towerArt.floor,this.towerArt.dust].includes(o));
        NoxTitle.create(this);
        opening = NoxOpening.create(this, sound, () => {
          openingSeen = true;
          openingPaused = false;
          clearInput();
          begin();
        });
        audioReady.then(() => {
          ready = true;
          $("play").disabled = false;
          $("play-label").textContent = towerPreview ? "Explorar o campanário" : lagoonPreview ? "Explorar a gruta" : chalicePreview ? "Testar o cálice" : bossPreview ? "Enfrentar Jardineiro" : "Começar jornada";
          $("menu-controls").disabled = false;
          syncSound(); syncHUD(); syncMode();
          $("play").focus({ preventScroll: true });
        }).catch(error => fail(`Erro ao preparar o áudio: ${error.message}`));
      } catch (error) {
        fail(`Erro ao preparar o cenário: ${error.message}`);
        console.error(error);
      }
    }
    update(_now, delta) {
      this.fpsElapsed = (this.fpsElapsed || 0) + Math.max(0, delta);
      this.fpsFrames = (this.fpsFrames || 0) + 1;
      if (this.fpsElapsed >= 500) {
        const fps = Math.round(this.fpsFrames * 1000 / this.fpsElapsed);
        const monitor = $("fps-monitor");
        monitor.textContent = `FPS ${fps}`;
        monitor.classList.toggle("fps-good", fps >= 58);
        monitor.classList.toggle("fps-warn", fps >= 55 && fps < 58);
        monitor.classList.toggle("fps-low", fps < 55);
        this.fpsElapsed = this.fpsFrames = 0;
      }
      if (!ready) return;
      const dt = Math.min(delta / 1000, 0.08);
      if (opening?.active) {
        this.worldLayer.setVisible(false);
        this.titleLayer.setVisible(false);
        opening.update(dt, reduced, openingPaused || document.hidden);
        return;
      }
      if (state.mode !== "paused") this.visualTime += dt;
      const title = state.mode === "title";
      this.worldLayer.setVisible(!title);
      if (title) {
        this.towerArt.label?.setVisible(false);
        sound.setMood("menu");
        NoxTitle.render(this, state, reduced);
        return;
      }
      if (state.mode === "paused" && this.lastWorldMode === "paused" && this.lastReduced === reduced) return;
      this.lastWorldMode = state.mode;
      this.lastReduced = reduced;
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
        if (messageTime <= 0 && $("message").textContent) $("message").textContent = "";
        encounterTime = Math.max(0, encounterTime - dt);
        visibility("encounter", encounterTime <= 0);
      } else accumulator = 0;
      if (state.tower) {
        if (!this.towerActive) { this.towerActive = true; this.towerArt.serial=-1; this.oldWorldObjects = this.worldLayer.list.filter(o => ![this.nox,this.bloodGraphics,this.effectsGraphics,this.headGraphics,this.towerArt.floor,this.towerArt.dust,...this.towerArt.tiles,...this.bloodImages,...ghosts.map(g=>g.image)].includes(o)); this.oldVisibility = this.oldWorldObjects.map(o=>o.visible); this.oldWorldObjects.forEach(o=>o.setVisible(false)); }
        const mini=M.TOWER.miniBoss(state);sound.setMood(mini?.hp>0?"boss":M.TOWER.ROOMS[state.tower.room].rest?"garden":"corruption");
        visualPlayer(dt); NoxBlood.render(this,state,reduced); NoxTitle.render(this,state,reduced);
        renderEffects(dt); NoxTower.render(this,state,dt,reduced); syncHUD(); syncMode(); return;
      }
      if (this.towerActive) {
        this.towerActive = false;
        this.towerArt.key = -1;
        this.journeyRoom = null;
        if (state.lagoon) this.lagoonArt.key = null;
        this.worldLayer.y=0; this.oldWorldObjects.forEach((o,i)=>{ if(o.scene) o.setVisible(this.oldVisibility[i]); });
        this.towerArt.tiles.forEach(o=>o.setVisible(false)); this.towerArt.floor.setVisible(false); this.towerArt.dust.setVisible(false); this.towerArt.label?.setVisible(false);
      }
      const b = state.boss;
      const entrance = M.entranceActive(state);
      sound.setMood(state.mode === "title" ? "menu" : state.reward?.stage === "absorbing" ? "silence" : state.reward ? "garden" : entrance && !state.entrance.revealed ? "silence"
        : state.lagoon?.axolote && !["death", "defeated"].includes(state.lagoon.axolote.action) ? (state.lagoon.axolote.action === "intro" && !state.lagoon.axolote.revealed ? "silence" : "axolote")
        : M.inBossRoom(state) && b.hp > 0 ? "boss"
        : M.corruption(state) > 0.55 ? "corruption" : "garden");
      const dead = b.hp <= 0;
      NoxBoss.update(this, state, reduced);
      const death = b.deathTime;
      const collapse = dead ? Phaser.Math.Clamp((death - 0.3) / 0.7, 0, 1) : 0;
      const tremble = dead && !reduced && death < 0.7 ? Math.sin(death * 65) * (1 - death / 0.7) * 4 : 0;
      this.bossSprite.setPosition(b.x + tremble, b.y).setFlipX(b.facing > 0);
      this.bossSprite.setScale(0.36 + collapse * 0.045, 0.36 - collapse * 0.19);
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
      else if (b.hurt > 0) this.bossSprite.setTint(0xf5d6dd);
      else if (b.phase === 2) this.bossSprite.setTint(0xe9c5ff);
      else this.bossSprite.clearTint();
      visualPlayer(dt);
      NoxLagoon.render(this, state, reduced);
      NoxJourney.render(this, state, reduced);
      NoxTitle.render(this, state, reduced);
      renderEffects(dt);
      NoxBlood.render(this, state, reduced);
      NoxAtmosphere.update(this, state, reduced);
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
    // Render on the display clock. The fixed 120 Hz simulation above owns gameplay time.
    fps: { target: 120, limit: 0, smoothStep: false },
    scene: GardenScene,
  });
  // Test hooks exist only when explicitly requested, never on the public page.
  if (new URLSearchParams(location.search).has("test")) {
    window.__NOX_TEST__ = {
      get state() { return state; }, get ready() { return ready; },
      get game() { return game; }, get reduced() { return reduced; },
      get sound() { return sound; },
      get opening() { return opening; },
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
