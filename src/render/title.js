(function (root) {
  "use strict";

  // A quiet antechamber, not the first encounter with a menu pasted over it.
  // Native canvas art is rasterized once, like the arena artwork.
  function paint(c, illustrated) {
    const bg = c.createLinearGradient(0, 0, 1440, 810);
    bg.addColorStop(0, "#071015"); bg.addColorStop(0.55, "#10242b"); bg.addColorStop(1, "#17152b");
    c.fillStyle = bg; c.fillRect(0, 0, 1440, 810);
    const halo = c.createRadialGradient(1060, 300, 15, 1060, 300, 490);
    halo.addColorStop(0, "#739d9d40"); halo.addColorStop(0.5, "#45617719"); halo.addColorStop(1, "#10172600");
    c.fillStyle = halo; c.fillRect(0, 0, 1440, 810);
    for (const [x, top, width] of [[790, 125, 170], [1080, 55, 300], [1370, 130, 180]]) {
      root.NoxArena.paintWindowBay(c, x, top, width, 660, x + 97);
    }
    const light = c.createLinearGradient(1000, 90, 1160, 690);
    light.addColorStop(0, "#c7d5ca26"); light.addColorStop(1, "#abcac500");
    c.fillStyle = light; c.beginPath(); c.moveTo(1032, 75); c.lineTo(1085, 75);
    c.lineTo(1270, 690); c.lineTo(980, 690); c.closePath(); c.fill();
    if (illustrated) c.drawImage(illustrated,0,0,1440,810);
    // Moss-covered resting ledge. The character's feet meet its lit surface.
    c.fillStyle = "#101c24"; c.beginPath(); c.moveTo(850, 672); c.lineTo(1390, 672);
    c.lineTo(1440, 810); c.lineTo(750, 810); c.closePath(); c.fill();
    c.strokeStyle = "#70847b"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(875, 670); c.lineTo(1360, 670); c.stroke();
    c.strokeStyle = "#263a3d"; c.lineWidth = 2;
    for (let x = 900; x < 1380; x += 65) {
      c.beginPath(); c.moveTo(x, 676); c.lineTo(x - 14, 712); c.lineTo(x + 7, 745); c.stroke();
      c.fillStyle = "#2a3b3d";
      c.beginPath(); c.moveTo(x + 3, 677); c.lineTo(x + 61, 677);
      c.lineTo(x + 49, 703); c.lineTo(x - 6, 707); c.closePath(); c.fill();
      c.strokeStyle = "#465a50"; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(x + 5, 678); c.lineTo(x + 59, 678); c.stroke();
      c.strokeStyle = "#263a3d"; c.lineWidth = 2;
    }
    c.lineCap = "round";
    for (const [x, y, dx, dy, width] of [
      [1450, 40, -480, 90, 30], [1450, 160, -300, -120, 18],
      [1450, 810, -560, -120, 36], [870, 810, 250, -100, 15],
      [30, -20, 310, 80, 15],
    ]) {
      c.beginPath(); c.moveTo(x, y);
      c.bezierCurveTo(x + dx * 0.3, y - 45, x + dx * 0.7, y + dy + 40, x + dx, y + dy);
      c.strokeStyle = "#061015"; c.lineWidth = width; c.stroke();
      c.strokeStyle = "#30464160"; c.lineWidth = 1.5; c.stroke();
    }
    // A few quiet signs of corruption, without revealing the boss.
    for (let i = 0; i < 13; i++) {
      const x = 880 + i * 39, h = 14 + (i * 17 % 35);
      c.strokeStyle = i > 7 ? "#79608e" : "#476e63"; c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x, 669); c.quadraticCurveTo(x - 8, 655, x + 4, 669 - h); c.stroke();
      c.fillStyle = i > 7 ? "#a180b657" : "#89bbaa50";
      c.beginPath(); c.ellipse(x + 4, 669 - h, 4, 7, 0.4, 0, Math.PI * 2); c.fill();
    }
    const shade = c.createLinearGradient(0, 0, 1440, 0);
    shade.addColorStop(0, "#03090de8"); shade.addColorStop(0.5, "#03090d60"); shade.addColorStop(1, "#03090d00");
    c.fillStyle = shade; c.fillRect(0, 0, 1440, 810);
  }

  function create(scene) {
    root.NoxBackdrop.bake(scene,"title-background",1440,810,
      c=>paint(c,root.NoxBackdrop.source(scene,"garden")));
    scene.titleLayer = scene.add.container(0, 0).setDepth(60);
    scene.titleLayer.add(scene.add.image(0, 0, "title-background").setOrigin(0));
    scene.titleWind = root.NoxAtmosphere.title(scene);
    scene.titleLayer.add(scene.titleWind.group);
    scene.titleNox = scene.add.sprite(1100, 670, "nox-idle", 0)
      .setOrigin(0.5, 325 / 350).setScale(0.65*root.NoxMobileArt.factor("nox-idle")).setFlipX(true).setTint(0xd4dccc);
    scene.titleLayer.add(scene.titleNox);
    scene.titleMotes = scene.add.graphics();
    scene.titleLayer.add(scene.titleMotes);
  }

  function render(scene, state, reduced) {
    const visible = state.mode === "title";
    scene.titleLayer.setVisible(visible);
    if (!visible) return;
    const t = reduced ? 0 : scene.visualTime;
    root.NoxAtmosphere.sway(scene.titleWind.plants, t, reduced);
    const breath = reduced ? 0 : Math.sin(t * 1.3) * 0.004;
    const f=root.NoxMobileArt.factor("nox-idle");scene.titleNox.setScale(0.65*f, (0.65 + breath)*f);
    scene.titleMotes.clear();
    for (let i = 0; i < 11; i++) {
      const x = 780 + (i * 83 % 570) + Math.sin(t * 0.35 + i * 2) * 13;
      const y = 220 + (i * 67 % 390) + Math.cos(t * 0.3 + i) * 10;
      scene.titleMotes.fillStyle(i % 4 ? 0xb4cfc1 : 0xb19bc8, 0.18 + (Math.sin(t * 0.7 + i) + 1) * 0.13);
      scene.titleMotes.fillCircle(x, y, i % 3 ? 1 : 1.8);
    }
  }

  root.NoxTitle = { create, render, paint };
})(globalThis);
