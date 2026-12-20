(function (root) {
  "use strict";
  const M = root.NoxModel;
  const KINDS = ["broto-corrompido", "mariposa-de-esporos", "gosma-corrompida"];
  const texture = kind => kind === "broto" ? KINDS[0] : KINDS[1];

  function preload(scene) {
    for (const name of KINDS) scene.load.spritesheet(name, `assets/enemies/${name}/atlas.png`, {
      frameWidth: name === KINDS[2] ? 416 : 384,
      frameHeight: name === KINDS[2] ? 272 : 320,
    });
  }

  function create(scene) {
    scene.roomAtmosphere = scene.add.graphics().setDepth(2);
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
  }

  function render(scene, s, reduced) {
    const active = s.journey && !M.inBossRoom(s);
    const g = scene.journeyGraphics, markers = scene.enemyGraphics;
    g.clear(); markers.clear();
    scene.roomLabel.setText(active ? M.ROOMS[s.room].name.toUpperCase() : "");
    scene.routeLabel.setText(active
      ? s.room !== 4 && M.exitOpen(s) ? "Passagem livre. Siga à direita." : M.ROOMS[s.room].hint
      : "");
    const room = active ? s.room : 5;
    if (scene.journeyRoom !== room) {
      scene.journeyRoom = room;
      scene.arenaBackground.setTint([0xc2d2bd, 0xc4bddb, 0xb1c8d0, 0xc9afce, 0xd7ddbd, 0xffffff][room]);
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
      if (active && room === 2) {
        a.lineStyle(12, 0x233e43, 0.7); a.lineBetween(85, 380, 1260, 380);
        a.lineStyle(2, 0x68837c, 0.35); a.lineBetween(85, 374, 1260, 374);
        for (let x = 130; x < 1260; x += 160) a.strokeRect(x, 370, 12, 22);
      }
      if (active && room === 4) {
        a.fillStyle(0xb5d6a0, 0.035); a.fillEllipse(290, 440, 340, 580);
        a.fillEllipse(290, 500, 220, 420);
      }
    }
    const enemies = active ? s.enemies : [];
    while (scene.enemyImages.length > enemies.length) scene.enemyImages.pop().destroy();
    enemies.forEach((e, i) => {
      if (!scene.enemyImages[i]) scene.enemyImages[i] = scene.add.image(0, 0, texture(e.kind)).setDepth(20);
      const image = scene.enemyImages[i];
      const dead = e.hp <= 0;
      const attack = ["windup", "charge", "shoot"].includes(e.action);
      let frame;
      if (dead) frame = 14 + Math.min(1, Math.floor(e.deathTime * 6));
      else if (e.hurt > 0) frame = 12 + Math.min(1, Math.floor((0.45 - e.hurt) * 10));
      else if (attack) frame = 8 + Math.min(3, Math.floor(e.age * (e.kind === "broto" ? 5 : 4)));
      else if (e.action === "recover") frame = Math.floor(e.age * 5) % 4;
      else frame = 4 + Math.floor(e.age * 8) % 4;
      const alpha = dead ? Math.max(0, 1 - e.deathTime / 0.65) : 1;
      // Transparent margins do not participate in collision. Feet are aligned
      // independently for the walking creature and the airborne mariposa.
      image.setTexture(texture(e.kind), frame).setPosition(e.x, e.y + (e.kind === "mariposa" ? 3 : 0))
        .setOrigin(0.5, 0.94).setScale(e.kind === "broto" ? 0.38 : 0.35)
        .setFlipX(e.facing > 0).setAlpha(alpha).setVisible(alpha > 0);
      if (dead) return;
      const headY = e.y - (e.kind === "broto" ? 63 : 67);
      const open = M.enemyOpen(e);
      markers.lineStyle(2, open ? 0xe3edbc : 0xa27abd, 0.9);
      markers.strokeEllipse(e.x, headY, 57, open ? 10 : 24);
      if (!open) {
        markers.lineBetween(e.x - 16, headY - 9, e.x + 16, headY + 8);
        markers.lineBetween(e.x + 16, headY - 9, e.x - 16, headY + 8);
      }
      for (let h = 0; h < (e.kind === "broto" ? 2 : 1); h++) {
        markers.fillStyle(h < e.hp ? 0xc6adcf : 0x3b3448, 0.9);
        markers.fillCircle(e.x - (e.kind === "broto" ? 5 : 0) + h * 10, headY - 23, 3);
      }
      if (e.action === "windup") {
        markers.lineStyle(2, 0xe0ad9c, reduced ? 0.8 : 0.6 + Math.sin(e.age * 22) * 0.3);
        markers.lineBetween(e.x, e.y - 4, e.x + e.facing * 215, e.y - 4);
        markers.strokeTriangle(e.x + e.facing * 195, e.y - 13, e.x + e.facing * 195, e.y + 3, e.x + e.facing * 216, e.y - 5);
      }
      if (e.action === "shoot" && !e.fired) {
        markers.lineStyle(1, 0xc99cdb, 0.4);
        markers.lineBetween(e.x, e.y - 36, e.x + e.aimX * 300, e.y - 36 + e.aimY * 300);
      }
    });
    const shots = active ? s.projectiles : [];
    while (scene.shotImages.length > shots.length) scene.shotImages.pop().destroy();
    shots.forEach((q, i) => {
      if (!scene.shotImages[i]) scene.shotImages[i] = scene.add.image(0, 0, KINDS[2]).setDepth(22);
      scene.shotImages[i].setPosition(q.x, q.y).setScale(q.impact ? 0.16 : 0.12)
        .setTexture(KINDS[2], q.impact ? 2 + Math.min(1, Math.floor(q.impact * 10)) : Math.floor(q.age * 9) % 2)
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
    if (s.room === 2) {
      const f = M.PUZZLE_PLATFORM, b = M.BULB;
      g.fillStyle(0x263e43, 1); g.fillRect(f.x, f.y, f.width, 19);
      g.lineStyle(2, 0x91ab99, 1); g.lineBetween(f.x, f.y, f.x + f.width, f.y);
      g.lineStyle(3, s.gateOpen ? 0x9fcca4 : 0x5f586c, 0.6);
      g.lineBetween(b.x, f.y, 1240, f.y); g.lineBetween(1240, f.y, 1290, 500);
      g.fillStyle(s.gateOpen ? 0x5f816a : 0xd9e6b0, 1);
      g.fillEllipse(b.x, b.y + 22, 54, 46);
      g.lineStyle(2, 0xe4edc1, 0.8); g.strokeEllipse(b.x, b.y, 52, 10);
      g.lineBetween(b.x, b.y + 44, b.x, f.y);
    }
    if (s.room === 4) {
      g.fillStyle(0x94c4ab, 0.08); g.fillCircle(290, 604, 90);
      g.fillStyle(0x49625b, 1); g.fillRoundedRect(264, 620, 52, 40, 8);
      g.lineStyle(3, 0xb8ddbd, 1); g.lineBetween(290, 635, 290, 562);
      g.fillStyle(0xd1e8bb, 1); g.fillEllipse(290, 566, 28, 40);
      g.lineStyle(2, 0xa9d4b4, 0.6); g.strokeEllipse(290, 659, 110, 12);
    }
  }

  root.NoxJourney = { preload, create, render };
})(globalThis);
