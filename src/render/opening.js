(function (root) {
  "use strict";
  // Original, sample-free storyboard. No physics objects or timers.
  const beats = [
    { duration: 5, chapter: "À MARGEM DO JARDIM", speaker: "ELA", line: "Nox… você ouviu?", sound: "openingWind" },
    { duration: 3, chapter: "ALGO NOS ACOMPANHA", speaker: "ELA", line: "Tem alguma coisa—", sound: "openingClick" },
    { duration: 4, chapter: "NÃO OLHA PARA TRÁS", speaker: "ELA", line: "Nox!", sound: "openingSnatch" },
    { duration: 5, chapter: "O QUE A NOITE LEVOU", speaker: "NOX", line: "Solta ela!", sound: "openingWind" },
    { duration: 4, chapter: "UM ECO NO ESCURO", speaker: "ELA · AO LONGE", line: "Nox…!", sound: "openingClick" },
    { duration: 6, chapter: "UMA LUZ ENTRE AS RAÍZES", speaker: "NOX", line: "Eu vou te encontrar.", sound: "openingRibbon" },
  ];

  function preload(scene) {
    scene.load.json("opening-manifest", "assets/personagens/abertura/manifest.json");
    scene.load.once("filecomplete-json-opening-manifest", (_key, _type, manifest) => {
      for (const group of ["companion", "kidnapper", "abduction"]) {
        for (const sequence of Object.values(manifest.sequences[group])) {
          for (const frame of sequence.frames) scene.load.image(frame.key, `assets/personagens/abertura/${frame.path}`);
        }
      }
    });
  }

  function create(scene, sound, onFinish) {
    const $ = id => document.getElementById(id);
    const panel = $("opening"), canvas = $("opening-canvas"), c = canvas.getContext("2d");
    const background = document.createElement("canvas");
    background.width = canvas.width; background.height = canvas.height;
    const bg = background.getContext("2d");
    // Same glasshouse materials as gameplay, without floating combat platforms.
    root.NoxArena.paintBackground(bg, { platforms: false, illustrated: root.NoxBackdrop.source(scene, "garden") });
    root.NoxArena.paintForeground(bg);
    bg.fillStyle = "#0c102114"; bg.fillRect(0, 0, 1440, 810);
    let active = false, index = 0, time = 0, heldEscape = false, skipTime = 0, paintTime = 0;
    let atmosphereTime = 0;
    const manifest = scene.cache.json.get("opening-manifest");
    const sequences = manifest.sequences;

    function frame(sequence, elapsed, loop = false) {
      const frames = sequence.frames;
      const raw = Math.floor(Math.max(0, elapsed) * sequence.fps);
      return frames[loop ? raw % frames.length : Math.min(frames.length - 1, raw)];
    }
    function draw(spec, image, x, anchorY, scale) {
      const origin = spec.origin;
      c.drawImage(image, x - spec.width * origin.x * scale, anchorY - spec.height * origin.y * scale,
        spec.width * scale, spec.height * scale);
    }
    function drawAnimation(group, name, elapsed, x, anchorY, scale, loop = false) {
      const sequence = sequences[group][name], spec = frame(sequence, elapsed, loop);
      draw(sequence, scene.textures.get(spec.key).getSourceImage(), x, anchorY, scale);
    }
    function nox(x, running, reduced) {
      const texture = scene.textures.get(running ? "nox-run" : "nox-idle").getSourceImage();
      const durations = [1.4, .7, .16, .7];
      let idleFrame = 0, phase = time % 2.96;
      while (idleFrame < 3 && phase >= durations[idleFrame]) { phase -= durations[idleFrame]; idleFrame++; }
      const frame = reduced ? 0 : running ? Math.floor(time / 0.09) % 4 : idleFrame;
      const f=root.NoxMobileArt.factor(running?"nox-run":"nox-idle");
      c.drawImage(texture, frame * 320/f, 0, 320/f, 350/f, x - 64, 530, 128, 140);
    }
    function paint(reduced) {
      c.clearRect(0, 0, 1440, 810); c.drawImage(background, 0, 0);
      root.NoxArena.paintVegetation(c, atmosphereTime * 1000, reduced, true);
      c.save(); c.globalAlpha = 0.5;
      root.NoxArena.paintMist(c, atmosphereTime * 1000, reduced);
      c.restore();
      const chase = index === 3 || index === 4;
      if (chase && !reduced) {
        c.fillStyle = "#6d83961a";
        for (let i = 0; i < 9; i++) c.fillRect((i * 197 - time * 480 % 197 + 1440) % 1440, 240 + i * 39, 135, 1);
      }
      const approach = index === 5 && !reduced ? Math.min(1, time / 2) : 1;
      nox(index === 5 ? 460 + approach * 350 : chase ? 390 : 440, chase || index === 5 && approach < 1, reduced);
      if (index === 0) {
        drawAnimation("companion", "idle", time, 775, 660, 0.32, true);
      }
      if (index === 1) {
        drawAnimation("companion", "alert", time, 775, 660, 0.32, true);
        c.globalAlpha = 0.42;
        drawAnimation("kidnapper", "watch", time, 1110, 660, 0.345, true);
        c.globalAlpha = 1;
      }
      if (index === 2) {
        if (time < 0.3 && !reduced) {
          const streak = c.createLinearGradient(520, 0, 1170, 0);
          streak.addColorStop(0, "#02030a00"); streak.addColorStop(0.55, "#02030add"); streak.addColorStop(1, "#02030a00");
          c.fillStyle = streak;
          c.beginPath(); c.moveTo(520, 570); c.quadraticCurveTo(850, 505, 1170, 540);
          c.lineTo(1170, 585); c.quadraticCurveTo(850, 545, 520, 585); c.fill();
        }
        const snatchX = reduced ? 920 : 850 + Math.min(1, time / 0.22) * 70;
        if (time < 0.35) {
          drawAnimation("companion", "scared", time, snatchX + 30, 650, 0.32);
          drawAnimation("kidnapper", "grab", time, snatchX, 660, 0.345);
        } else {
          const sequence = sequences.abduction.capture;
          draw(sequence, scene.textures.get(frame(sequence, time - 0.35).key).getSourceImage(), snatchX, 660, 0.372);
        }
      }
      if (chase) {
        const flash = time % 1.5;
        const visible = reduced || (index === 3 ? flash < 0.22 : time < 1);
        const x = reduced || index === 4 ? 1090 : 900 + flash * 1600;
        if (visible) {
          const sequence = sequences.abduction[index === 3 ? "carry" : "watch-back"];
          const lift = index === 3 ? Math.min(210, time * 75) : 140;
          draw(sequence, scene.textures.get(frame(sequence, time).key).getSourceImage(), x, 660 - lift, 0.372);
        } else if (index === 4 && time < 1.2) {
          // His shadow takes a fraction longer to leave than his body.
          c.globalAlpha = 0.1;
          drawAnimation("kidnapper", "watch", time, 1090, 510, 0.345, true);
          c.globalAlpha = 1;
        }
      }
      const shade = c.createRadialGradient(720, 450, 200, 720, 450, 800);
      shade.addColorStop(0, "#02040a00"); shade.addColorStop(1, "#02040adc");
      c.fillStyle = shade; c.fillRect(0, 0, 1440, 810);
      c.fillStyle = "#04080f"; c.fillRect(0, 0, 1440, 95); c.fillRect(0, 705, 1440, 105);
    }
    function enter() {
      const beat = beats[index];
      time = paintTime = 0;
      $("opening-chapter").textContent = beat.chapter;
      $("opening-speaker").textContent = beat.speaker;
      $("opening-line").textContent = beat.line;
      $("opening-progress").textContent = `${index + 1} / ${beats.length}`;
      sound.play(beat.sound);
      paint(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    function finish() {
      if (!active) return;
      active = false; heldEscape = false; skipTime = 0; panel.hidden = true;
      $("opening-skip").textContent = "Pular abertura";
      onFinish();
    }
    function advance() {
      if (!active) return;
      if (++index >= beats.length) finish(); else enter();
    }
    $("opening-next").addEventListener("click", advance);
    $("opening-skip").addEventListener("click", finish);
    return {
      get active() { return active; },
      get index() { return index; },
      get time() { return time; },
      start() { active = true; index = 0; atmosphereTime = 0; panel.hidden = false; enter(); $("opening-next").focus({ preventScroll: true }); },
      advance, finish,
      escape(held) {
        heldEscape = held;
        if (!held) { skipTime = 0; $("opening-skip").textContent = "Pular abertura"; }
      },
      update(dt, reduced, paused) {
        if (!active || paused) return;
        time += dt; paintTime += dt; atmosphereTime += dt;
        if (heldEscape) {
          skipTime += dt;
          $("opening-skip").textContent = `Pulando… ${Math.min(100, Math.round(skipTime * 100))}%`;
          if (skipTime >= 1) { finish(); return; }
        }
        if (time >= beats[index].duration) { advance(); return; }
        if (paintTime >= 1 / 30) { paintTime = 0; paint(reduced); }
      },
    };
  }
  root.NoxOpening = { create, preload };
})(globalThis);
