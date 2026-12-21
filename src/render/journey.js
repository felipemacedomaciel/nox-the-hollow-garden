(function (root) {
  "use strict";
  const M = root.NoxModel;
  const KINDS = ["gosma-corrompida", "adaga-corrompida"];
  const texture = kind => M.ENEMIES[kind].texture;

  function preload(scene) {
    for (const def of Object.values(M.ENEMIES)) scene.load.spritesheet(def.texture, `assets/enemies/${def.texture}/atlas.png`, {
      frameWidth: def.width, frameHeight: def.height,
    });
    for (const name of KINDS) scene.load.spritesheet(name, `assets/enemies/${name}/atlas.png`, {
      frameWidth: name === KINDS[0] ? 416 : 480, frameHeight: name === KINDS[0] ? 272 : 480,
    });
  }

  function create(scene) {
    scene.roomAtmosphere = scene.add.graphics().setDepth(2);
    scene.corruptionCanvas = scene.textures.createCanvas("corruption-surface", 1440, 810);
    scene.add.image(0, 0, "corruption-surface").setOrigin(0).setDepth(3);
    scene.entranceGraphics = scene.add.graphics().setDepth(48);
    scene.journeyGraphics = scene.add.graphics().setDepth(8);
    scene.enemyGraphics = scene.add.graphics().setDepth(24);
    scene.roomLabel = scene.add.text(720, 102, "", {
      fontFamily: "Georgia, serif", fontSize: "22px", color: "#c3d3c3",
      align: "center", stroke: "#0a171c", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(27);
    scene.routeLabel = scene.add.text(720, 738, "", {
      fontFamily: "Arial, sans-serif", fontSize: "17px", color: "#b3c9bc",
      align: "center", wordWrap: { width: 1040 },
    }).setOrigin(0.5).setDepth(45);
    scene.enemyImages = [];
    scene.shotImages = [];
    scene.puzzleLabel = scene.add.text(720, 145, "", {
      fontFamily: "Georgia, serif", fontSize: "19px", color: "#d6c4e4", align: "center",
      stroke: "#100d1b", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(27);
    scene.bulbLabels = M.BULBS.map((b, i) => scene.add.text(b.x, b.y - 31, ["I", "II", "III"][i], {
      fontFamily: "Georgia, serif", fontSize: "22px", color: "#e6d8ed", stroke: "#1b1029", strokeThickness: 4,
    }).setOrigin(0.5).setDepth(27));
  }

  function paintCorruption(scene, level) {
    const c = scene.corruptionCanvas.context;
    c.clearRect(0, 0, 1440, 810);
    c.save();
    c.fillStyle = `rgba(99,42,154,${level * 0.16})`; c.fillRect(0, 0, 1440, 810);
    const glow = c.createRadialGradient(1040, 550, 10, 1040, 550, 500);
    glow.addColorStop(0, `rgba(132,51,182,${level * 0.23})`);
    glow.addColorStop(1, "rgba(80,25,110,0)");
    c.fillStyle = glow; c.fillRect(0, 0, 1440, 810);
    let seed = 391;
    const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
    c.lineCap = "round";
    for (let i = 0; i < Math.floor(level * 28); i++) {
      const x = 70 + random() * 1300, height = (50 + random() * 420) * level;
      const bend = (random() - 0.5) * 95, top = 652 - height, width = 4 + random() * 7;
      c.fillStyle = `rgba(94,37,112,${0.25 + level * 0.35})`;
      c.beginPath(); c.ellipse(x, 655, 22 + random() * 38, 4 + random() * 3, 0, 0, Math.PI * 2); c.fill();
      // Dark, tapered, curved growth rather than a repeating neon fence.
      c.beginPath(); c.moveTo(x, 653);
      c.bezierCurveTo(x - bend, 650 - height * 0.3, x + bend, top + height * 0.35, x + bend * 0.4, top);
      c.strokeStyle = "#39243e"; c.lineWidth = width; c.stroke();
      c.strokeStyle = `rgba(167,96,195,${0.19 + level * 0.27})`;
      c.lineWidth = 1.1; c.stroke();
      for (let branch = 0; branch < 3; branch++) {
        const t = 0.25 + branch * 0.2, y = 650 - height * t, direction = random() > 0.5 ? 1 : -1;
        const endX = x + direction * (17 + random() * 38), endY = y - 12 - random() * 26;
        c.beginPath(); c.moveTo(x, y);
        c.quadraticCurveTo(x + direction * 20, y + 5, endX, endY);
        c.strokeStyle = "#46304d"; c.lineWidth = Math.max(1, width * (0.4 - branch * 0.08)); c.stroke();
        if (random() > 0.5) {
          c.fillStyle = `rgba(157,94,185,${0.3 + level * 0.25})`;
          c.beginPath(); c.ellipse(endX, endY, 3, 7, direction * 0.55, 0, Math.PI * 2); c.fill();
        }
      }
      c.fillStyle = "#76518d"; c.beginPath();
      c.moveTo(x + 13, 653); c.lineTo(x + 17, 634 - random() * 16);
      c.lineTo(x + 25, 651); c.closePath(); c.fill();
      // Irregular, branched soil fissures below the collision surface.
      const crackX = x + (random() - 0.5) * 25, end = 710 + random() * 85;
      c.strokeStyle = `rgba(168,99,207,${0.2 + level * 0.3})`; c.lineWidth = 1.2;
      c.beginPath(); c.moveTo(x, 669); c.lineTo(crackX, 690);
      c.lineTo(crackX + random() * 25 - 12, 720); c.lineTo(crackX - 15, end);
      c.moveTo(crackX, 690); c.lineTo(crackX + 18 + random() * 17, 704);
      c.stroke();
    }
    c.restore();
    scene.corruptionCanvas.refresh();
  }

  function render(scene, s, reduced) {
    const active = s.journey && !M.inBossRoom(s);
    const g = scene.journeyGraphics, markers = scene.enemyGraphics;
    g.clear(); markers.clear();
    scene.roomLabel.setText(active ? M.ROOMS[s.room].name.toUpperCase() : "");
    scene.routeLabel.setText(active
      ? s.room !== M.CHECKPOINT_ROOM && M.exitOpen(s) ? "Passagem livre. Siga à direita." : M.ROOMS[s.room].hint
      : "");
    const room = active ? s.room : M.BOSS_ROOM;
    if (scene.journeyRoom !== room) {
      scene.journeyRoom = room;
      const level = M.corruption(s);
      const mix = (a, b) => Math.round(a + (b - a) * level);
      scene.arenaBackground.setTint((mix(194, 213) << 16) | (mix(210, 138) << 8) | mix(189, 246));
      paintCorruption(scene, level);
      const a = scene.roomAtmosphere;
      a.clear();
      if (active && [0, 3].includes(room)) {
        for (let i = 0; i < 8; i++) {
          const x = 180 + i * 149;
          a.fillStyle(room === 3 ? 0x45324e : 0x273f3a, 0.5);
          a.fillEllipse(x, 636, 80, 12);
          a.lineStyle(2, room === 3 ? 0x85618a : 0x66826b, 0.4);
          a.lineBetween(x, 635, x + 9, 578 - i % 3 * 18);
          a.fillEllipse(x + 14, 598 - i % 3 * 18, 19, 8);
        }
      }
      if (active && room === 1) {
        for (let i = 0; i < 6; i++) {
          const x = 140 + i * 224, y = 220 + i % 3 * 60;
          a.lineStyle(2, 0x68647d, 0.4); a.lineBetween(x, 0, x + 26, y);
          a.fillStyle(0x77597d, 0.25); a.fillEllipse(x + 26, y, 25, 54);
          a.lineStyle(1, 0xab83ba, 0.3); a.strokeEllipse(x + 26, y, 25, 54);
        }
      }
      if (active && s.puzzle) {
        a.lineStyle(12, 0x233e43, 0.7); a.lineBetween(85, 380, 1260, 380);
        a.lineStyle(2, 0x68837c, 0.35); a.lineBetween(85, 374, 1260, 374);
        for (let x = 130; x < 1260; x += 160) a.strokeRect(x, 370, 12, 22);
      }
      if (active && room === M.CHECKPOINT_ROOM) {
        a.fillStyle(0xb5d6a0, 0.035); a.fillEllipse(290, 440, 340, 580);
        a.fillEllipse(290, 500, 220, 420);
      }
    }
    const intro = scene.entranceGraphics;
    intro.clear();
    if (M.entranceActive(s)) {
      const e = s.entrance, fade = Math.min(1, (e.duration - e.time) / 0.5);
      intro.fillStyle(0x03050a, fade * 0.96);
      intro.fillRect(0, 0, 1440, 83); intro.fillRect(0, 727, 1440, 83);
      if (!e.revealed) {
        intro.fillStyle(0x07020e, 0.3); intro.fillRect(0, 83, 1440, 644);
      } else {
        intro.fillStyle(0x6b228e, Math.max(0, 0.13 - (e.time - e.revealAt) * 0.18));
        intro.fillRect(0, 83, 1440, 644);
      }
    }
    const q = active ? s.puzzle : null;
    scene.puzzleLabel.setText(q?.type === "counterweight"
      ? s.gateOpen ? "NÚCLEO QUEBRADO · PASSAGEM LIBERADA" : q.plateActive ? "CONTRAPESO ATIVO · SUBA NO ELEVADOR" : "SEMENTE PESADA → PLACA → ELEVADOR → NÚCLEO"
      : q ? `${q.order.map(i => ["I", "II", "III"][i]).join("  →  ")}     ${q.progress}/3${s.gateOpen ? "   ·   ABERTA" : ""}` : "");
    scene.puzzleLabel.setColor("#d6c4e4");
    scene.bulbLabels.forEach(label => label.setVisible(q?.type === "sequence"));
    const enemies = active ? s.enemies : [];
    while (scene.enemyImages.length > enemies.length) scene.enemyImages.pop().destroy();
    enemies.forEach((e, i) => {
      if (!scene.enemyImages[i]) scene.enemyImages[i] = scene.add.image(0, 0, texture(e.kind)).setDepth(20);
      const image = scene.enemyImages[i];
      const dead = e.hp <= 0;
      const elite = e.kind === "carcereiro", def = M.ENEMIES[e.kind];
      const attack = ["windup", "charge", "shoot", "throw"].includes(e.action);
      let frame;
      if (dead) frame = elite ? 15 : 14 + Math.min(1, Math.floor(e.deathTime * 6));
      else if (e.hurt > 0) frame = elite ? 14 : 12 + Math.min(1, Math.floor((0.45 - e.hurt) * 10));
      else if (elite && ["defend", "recoil", "retreat"].includes(e.action)) frame = 12 + Math.min(1, Math.floor(e.age * 6));
      else if (e.kind === "fungo" && e.action === "leap") frame = e.vy < -150 ? 4 : e.vy < 100 ? 5 : 6;
      else if (attack) frame = 8 + Math.min(3, Math.floor(e.age * (e.kind === "larva" && e.action === "charge" ? 12 : e.kind === "broto" ? 5 : 4)));
      else if (e.action === "recover") frame = Math.floor(e.age * 5) % 4;
      else frame = (e.kind === "fungo" ? 0 : 4) + Math.floor(e.age * 8) % 4;
      const alpha = dead ? Math.max(0, 1 - e.deathTime / 0.65) : 1;
      // Transparent margins do not participate in collision. Feet are aligned
      // independently for the walking creature and the airborne mariposa.
      image.setTexture(texture(e.kind), frame).setPosition(e.x, e.y + (e.kind === "mariposa" ? 3 : 0))
        .setOrigin(0.5, 0.94).setScale(def.scale)
        .setFlipX(e.facing > 0).setAlpha(alpha).setVisible(alpha > 0);
      if (dead) return;
      const headY = e.y - def.head;
      const open = M.enemyOpen(e);
      markers.lineStyle(2, open ? 0xe3edbc : 0xa27abd, 0.9);
      markers.strokeEllipse(e.x, headY, 57, open ? 10 : 24);
      if (!open) {
        markers.lineBetween(e.x - 16, headY - 9, e.x + 16, headY + 8);
        markers.lineBetween(e.x + 16, headY - 9, e.x - 16, headY + 8);
      }
      for (let h = 0; h < def.hp; h++) {
        markers.fillStyle(h < e.hp ? 0xc6adcf : 0x3b3448, 0.9);
        markers.fillCircle(e.x - (def.hp - 1) * 5 + h * 10, headY - 23, 3);
      }
      if (e.action === "windup") {
        markers.lineStyle(2, 0xe0ad9c, reduced ? 0.8 : 0.6 + Math.sin(e.age * 22) * 0.3);
        markers.lineBetween(e.x, e.y - 4, e.x + e.facing * 215, e.y - 4);
        markers.strokeTriangle(e.x + e.facing * 195, e.y - 13, e.x + e.facing * 195, e.y + 3, e.x + e.facing * 216, e.y - 5);
      }
      if (e.kind === "fungo" && ["windup", "leap"].includes(e.action)) {
        markers.lineStyle(2, 0xc492d9, 0.7);
        markers.strokeEllipse(e.targetX, 658, 100, 13);
      }
      if (["shoot", "throw"].includes(e.action) && !e.fired) {
        markers.lineStyle(1, 0xc99cdb, 0.4);
        markers.lineBetween(e.x, e.y - 36, e.x + e.aimX * 300, e.y - 36 + e.aimY * 300);
      }
    });
    const shots = active ? s.projectiles : [];
    while (scene.shotImages.length > shots.length) scene.shotImages.pop().destroy();
    shots.forEach((q, i) => {
      const dagger = q.kind === "dagger", key = dagger ? KINDS[1] : KINDS[0];
      if (!scene.shotImages[i]) scene.shotImages[i] = scene.add.image(0, 0, key).setDepth(22);
      scene.shotImages[i].setPosition(q.x, q.y).setScale(dagger ? 0.12 : q.impact ? 0.16 : 0.12)
        .setTexture(key, dagger ? Math.floor(q.age * 12) % 4 : q.impact ? 2 + Math.min(1, Math.floor(q.impact * 10)) : Math.floor(q.age * 9) % 2)
        .setFlipX(q.vx > 0).setAlpha(q.impact ? Math.max(0, 1 - q.impact * 4) : 1);
    });
    if (!active) return;
    // Exit architecture stays outside combat space; a closed gate spans the
    // full playable height and matches the model's x=1280 barrier.
    const open = M.exitOpen(s);
    g.fillStyle(0x07151a, 0.86); g.fillRect(1300, 235, 100, 425);
    g.lineStyle(5, open ? 0x9bbca3 : 0x624e76, 0.85);
    g.strokeRoundedRect(1290, 226, 112, 438, 45);
    if (!open) {
      g.lineStyle(4, 0x80648b, 0.8);
      for (let x = 1304; x < 1400; x += 18) g.lineBetween(x, 260, x, 660);
    } else {
      g.fillStyle(0xb8d4b0, 0.85);
      g.fillTriangle(1330, 540, 1330, 566, 1350, 553);
    }
    if (s.puzzle?.type === "sequence") {
      const f = M.PUZZLE_PLATFORM;
      g.fillStyle(0x263e43, 1); g.fillRect(f.x, f.y, f.width, 19);
      g.lineStyle(2, 0x91ab99, 1); g.lineBetween(f.x, f.y, f.x + f.width, f.y);
      g.lineStyle(3, s.gateOpen ? 0x9fcca4 : 0x5f586c, 0.6);
      g.lineBetween(M.BULB.x, f.y, 1240, f.y); g.lineBetween(1240, f.y, 1290, 500);
      M.BULBS.forEach((b, i) => {
        const lit = s.puzzle.order.slice(0, s.puzzle.progress).includes(i);
        g.fillStyle(lit ? 0xa4d6a1 : 0x705887, 1);
        g.fillEllipse(b.x, b.y + 15, 46, 31);
        g.lineStyle(2, lit ? 0xe4edc1 : 0xc39ae3, 0.9); g.strokeEllipse(b.x, b.y, 46, 10);
        g.lineBetween(b.x, b.y + 30, b.x, i === 1 ? 444 : 552);
      });
    }
    if (s.puzzle?.type === "counterweight") renderCounterweight(g, s);
    if ([M.CHECKPOINT_ROOM, M.REST_ROOM].includes(s.room)) {
      const x = s.room === M.REST_ROOM ? 190 : 290;
      g.fillStyle(0x94c4ab, 0.08); g.fillCircle(x, 604, 90);
      g.fillStyle(0x49625b, 1); g.fillRoundedRect(x - 26, 620, 52, 40, 8);
      g.lineStyle(3, 0xb8ddbd, 1); g.lineBetween(x, 635, x, 562);
      g.fillStyle(0xd1e8bb, 1); g.fillEllipse(x, 566, 28, 40);
      g.lineStyle(2, 0xa9d4b4, 0.6); g.strokeEllipse(x, 659, 110, 12);
    }
  }

  function renderCounterweight(g, s) {
    const q = s.puzzle, c = M.COUNTERWEIGHT;
    for (const f of [c.step, c.ledge]) {
      g.fillStyle(0x293c43, 1); g.fillRect(f.x, f.y, f.width, 18);
      g.lineStyle(2, 0x97aa99, 1); g.lineBetween(f.x, f.y, f.x + f.width, f.y);
    }
    // One heavy seed, one pressure plate and an actual moving lift.
    g.fillStyle(q.plateActive ? 0x8fc498 : 0x8e7455, 1);
    g.fillRoundedRect(c.plateX - 46, 651, 92, 9, 3);
    g.lineStyle(3, q.plateActive ? 0x91bfa0 : 0x655568, 0.8);
    g.lineBetween(c.plateX, 674, 850, 674); g.lineBetween(850, 674, 850, 220);
    g.lineBetween(850, 220, c.liftX + c.liftWidth, 220);
    for (const x of [c.liftX + 12, c.liftX + c.liftWidth - 12]) {
      g.lineStyle(2, 0x8a7a96, 0.7); g.lineBetween(x, 220, x, q.liftY);
      g.strokeCircle(x, 220, 12);
    }
    g.fillStyle(q.plateActive ? 0x4c7064 : 0x4a3d58, 1);
    g.fillRect(c.liftX, q.liftY, c.liftWidth, 20);
    g.lineStyle(3, q.plateActive ? 0xc3deaf : 0x9d89a8, 1);
    g.lineBetween(c.liftX, q.liftY, c.liftX + c.liftWidth, q.liftY);
    g.fillStyle(0x484033, 1); g.fillRoundedRect(q.crateX - 32, c.crateTop, 64, 68, 10);
    g.lineStyle(3, 0xa58f66, 1); g.strokeRoundedRect(q.crateX - 32, c.crateTop, 64, 68, 10);
    g.lineStyle(2, 0x76644e, 1);
    g.lineBetween(q.crateX - 19, 605, q.crateX + 19, 647);
    g.lineBetween(q.crateX + 19, 605, q.crateX - 19, 647);
    g.fillStyle(0xafa17c, 1); g.fillEllipse(q.crateX, 621, 18, 26);
    const b = c.core;
    g.lineStyle(2, s.gateOpen ? 0x9cce9b : 0x8c5b9b, 0.8);
    g.lineBetween(b.x, c.ledge.y, b.x, b.y + 13);
    g.lineBetween(b.x, c.ledge.y, 1250, c.ledge.y); g.lineBetween(1250, c.ledge.y, 1290, 490);
    if (!q.coreBroken) {
      g.fillStyle(0xc58ae6, 0.18); g.fillCircle(b.x, b.y, 33);
      g.fillStyle(0xd6ade8, 1); g.fillTriangle(b.x, b.y, b.x - 22, b.y + 32, b.x + 22, b.y + 32);
      g.lineStyle(2, 0x4b285b, 1); g.lineBetween(b.x - 2, b.y + 8, b.x + 5, b.y + 19);
      g.lineBetween(b.x + 5, b.y + 19, b.x - 4, b.y + 28);
      g.lineStyle(2, 0xf0dfeb, 1); g.strokeEllipse(b.x, b.y, 44, 9);
    }
  }

  root.NoxJourney = { preload, create, render };
})(globalThis);
