(function (root) {
  "use strict";
  const L = root.NoxLagoonModel, M = root.NoxModel;
  function ellipse(c, x, y, rx, ry, color, angle = 0) {
    c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2); c.fill();
  }
  const noise = n => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  // One visual language for shields that must be broken with blood.
  function bloodAura(g, x, y, width, height, time, reduced) {
    if(root.NoxCombatFX.aura(g,x,y,width,height,time,reduced)) return;
    const pulse = reduced ? 0 : Math.sin(time * 3.5) * 2;
    g.fillStyle(0x912b73, .12); g.fillEllipse(x, y, width + pulse, height + pulse);
    g.lineStyle(5, 0x391835, .55); g.strokeEllipse(x, y, width + pulse, height + pulse);
    g.lineStyle(2.5, 0xe09acb, .75); g.strokeEllipse(x, y, width + pulse, height + pulse);
    g.lineStyle(1, 0xfae0e8, .38); g.strokeEllipse(x, y, width - 8 + pulse, height - 8 + pulse);
    g.fillStyle(0xf4b4d4, .72); g.fillEllipse(x, y - height * .5, 7, 11);
  }
  function glow(c, x, y, radius, color) {
    const g = c.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, color); g.addColorStop(1, "#42c9d000");
    c.fillStyle = g; c.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }
  function polygon(c, points, fill) {
    c.beginPath(); c.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) c.lineTo(points[i][0], points[i][1]);
    c.closePath(); c.fillStyle = fill; c.fill();
  }
  const KIT = "assets/cenarios/gruta-fungica/kit/";
  const DECOR = "assets/cenarios/gruta-fungica/decoracao/fungi/";
  const FUNGUS = ["branch", "cluster", "lantern", "pair"];
  const AXO = { idle: 4, swim: 6, emerge: 5, "tail-windup": 3, "tail-strike": 5,
    "bubble-attack": 4, recovery: 4, enrage: 4, death: 7 };
  // Bounds of the visible art in each frame; keep its feet and width aligned.
  const AXO_BOUNDS = {
    idle: [[71,979,457],[63,977,457],[61,979,457],[66,981,457]],
    swim: [[41,979,440],[46,989,448],[49,977,451],[49,973,442],[44,988,450],[44,990,440]],
    emerge: [[166,869,486],[161,860,486],[172,855,450],[167,853,454],[172,853,461]],
    "tail-windup": [[268,764,388],[269,752,388],[273,755,388]],
    "tail-strike": [[190,860,411],[190,842,411],[188,771,409],[181,849,410],[193,866,376]],
    "bubble-attack": [[30,994,447],[30,994,447],[30,995,447],[28,995,447]],
    recovery: [[54,981,461],[61,981,461],[68,982,460],[69,983,460]],
    enrage: [[49,989,462],[50,984,467],[38,989,486],[30,990,489]],
    death: [[86,955,421],[85,955,422],[85,962,421],[82,962,404],[73,969,406],[60,986,408],[48,986,400]],
  };
  function source(scene, key) {
    return scene.textures.get(key).getSourceImage();
  }
  function decorate(c, scene, x, y, variant, scale = .22) {
    const size = 128 * scale;
    c.drawImage(source(scene, "lagoon-decor-" + FUNGUS[variant % 4]),
      x - size / 2, y - 116 * scale, size, size);
  }
  function tendril(c, x, y, height, seed, tint = "#456d73", width = 2) {
    const bend = (noise(seed) - .5) * 42;
    c.strokeStyle = "#071c2b"; c.lineWidth = width + 2;
    c.beginPath(); c.moveTo(x, y);
    c.bezierCurveTo(x + bend, y + height * .24, x - bend, y + height * .66, x + bend * .5, y + height);
    c.stroke(); c.strokeStyle = tint; c.lineWidth = width; c.stroke();
    for (let i = 1; i <= 4; i++) {
      const yy = y + height * i / 5, xx = x + Math.sin(i * 2 + seed) * bend * .3;
      const dir = i % 2 ? -1 : 1, length = 7 + noise(seed + i) * 12;
      c.beginPath(); c.moveTo(xx, yy);
      c.quadraticCurveTo(xx + dir * length, yy - 8, xx + dir * length, yy + 8);
      c.quadraticCurveTo(xx + dir * 4, yy + 13, xx, yy);
      c.fillStyle = i % 2 ? "#314454" : "#46516c"; c.fill();
    }
  }
  // The ruin is entirely atmospheric: interrupted columns and tall arched
  // ribs instead of horizontal silhouettes that suggest a landing surface.
  function ruin(c, scene, x, bottom, span, height, strength, seed) {
    c.save(); c.globalAlpha = strength;
    const spring = bottom - height * .57, top = bottom - height;
    const left = x - span / 2, right = x + span / 2;
    for (const width of [42, 32]) {
      c.strokeStyle = width === 42 ? "#091b31" : rockPattern(c, scene, .64); c.lineWidth = width;
      c.lineCap = "round"; c.lineJoin = "round";
      c.beginPath(); c.moveTo(left, bottom); c.lineTo(left + 3, spring);
      c.bezierCurveTo(left + 6, top + 35, x - 30, top + 20, x, top);
      c.bezierCurveTo(x + 30, top + 20, right - 6, top + 35, right - 3, spring);
      c.lineTo(right, bottom); c.stroke();
    }
    c.strokeStyle = "#647689"; c.lineWidth = 1.4;
    c.beginPath(); c.moveTo(left - 10, bottom); c.lineTo(left - 7, spring);
    c.quadraticCurveTo(left + 1, top + 55, x - 3, top - 9); c.stroke();
    for (const xx of [left, right]) for (let y = spring + 15; y < bottom; y += 26) {
      c.strokeStyle = "#081d2d"; c.lineWidth = 1.7;
      c.beginPath(); c.moveTo(xx - 12, y); c.lineTo(xx + 12, y + noise(y + seed) * 4); c.stroke();
    }
    // Individual weathered joints on the curved masonry.
    for (let i = 0; i <= 14; i++) {
      const theta = Math.PI * i / 14, xx = x + Math.cos(theta) * span / 2;
      const yy = spring - Math.sin(theta) * (spring - top);
      c.strokeStyle = "#081c2a"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(xx - Math.cos(theta) * 13, yy + Math.sin(theta) * 13);
      c.lineTo(xx + Math.cos(theta) * 16, yy - Math.sin(theta) * 16); c.stroke();
    }
    tendril(c, left + 12, spring - 10, 80 + noise(seed) * 65, seed, "#3e5267", 3);
    c.restore();
  }
  function rockPattern(c, scene, scale) {
    const pattern = c.createPattern(source(scene, "lagoon-rock"), "repeat");
    pattern.setTransform(new DOMMatrix().scale(scale));
    return pattern;
  }
  function preload(scene) {
    for (const [name, count] of Object.entries(AXO)) for (let i = 1; i <= count; i++) {
      const n = String(i).padStart(2, "0");
      scene.load.image(`axo-${name}-${n}`,
        `assets/bosses/axolote/Nox-Axolote-Boss-V1/bosses/axolote/${name}/${name}_${n}.png`);
    }
    for (const [name, count] of [["wave", 4], ["hostile-bubble", 3]])
      for (let i = 1; i <= count; i++) {
        const n = String(i).padStart(2, "0");
        scene.load.image(`axo-effect-${name}-${n}`,
          `assets/bosses/axolote/Nox-Axolote-Boss-V1/effects/${name}/${name}_${n}.png`);
      }
    for (const frame of ["flight-01", "flight-02", "windup-01", "dive-01", "recovery-01", "recovery-02"])
      scene.load.image(`grotto-spore-bat-${frame}`, `assets/mobs/fase-2/morcego-esporos/frames/${frame}.png`);
    for (const [mob, frames] of Object.entries({ "mycelium-spider": ["idle-01", "idle-02", "windup-01", "drop-01", "recovery-01", "ascend-01"], "fungal-toad": ["idle-01", "idle-02", "windup-01", "jump-01", "landing-01", "recovery-01"] }))
      for (const frame of frames) scene.load.image(`grotto-${mob}-${frame}`, `assets/mobs/fase-2/${mob}/${frame}.png`);
    for (const [mob, frames] of Object.entries({ "armored-snail": ["idle-01", "idle-02", "walk-01", "walk-02", "windup-01", "attack-01"], "fungal-fish": ["idle-01", "idle-02", "swim-01", "swim-02", "windup-01", "attack-01"] }))
      for (const frame of frames) scene.load.image(`grotto-${mob}-${frame}`, `assets/mobs/fase-2/${mob}/${frame}.png`);
    const reactiveFrames = {
      sentinel: ["idle-01", "idle-02", "walk-01", "walk-02", "windup-01", "charge-01", "shield-break-01", "exposed-01", "recovery-01"],
      parasite: ["idle-01", "idle-02", "pulse-01", "shield-active-01", "exposed-01", "crystal-break-01", "disabled-01"],
      artillery: ["idle-01", "idle-02", "walk-01", "walk-02", "windup-01", "inflated-01", "shoot-01", "interrupted-01", "recovery-01"],
    };
    for (const [mob, frames] of Object.entries(reactiveFrames))
      for (const frame of frames) scene.load.image(`grotto-${mob}-${frame}`, `assets/mobs/fase-2/${mob}/${frame}.png`);
    // Unique illustrated enemy effects for the Gruta; never replace shared/Nox textures.
    for (const kind of ["water-shot", "water-impact", "spore-shot", "spore-impact"])
      for (let i = 1; i <= 3; i++)
        scene.load.image(`combat-grotto-${kind}-${i}`, `assets/mobs/fase-2/efeitos/${kind}-${i}.png`);
    scene.load.image("lagoon-rock", KIT + "terrain/rock-fill.png");
    for (const name of ["a", "b", "c"]) scene.load.image("lagoon-shelf-" + name, KIT + "platforms/fungal-shelf-" + name + ".png");
    scene.load.image("lagoon-raft-art", KIT + "platforms/mycelium-raft.png");
    for(let i=1;i<=3;i++)scene.load.image("lagoon-raft-v5-"+i,KIT+"platforms/mycelium-raft-v5-0"+i+".png");
    for (const name of ["stalk-thin", "stalk-thick", "hanging-root"]) scene.load.image("lagoon-" + name, KIT + "supports/" + name + ".png");
    for (const name of FUNGUS) scene.load.image("lagoon-decor-" + name, DECOR + "fungus-" + name + ".png");
    for (const state of ["open", "blocked"]) scene.load.image(`lagoon-tunnel-${state}`,
      `assets/cenarios/gruta-fungica/kit/passages/tunnel-${state}.png`);
  }
  function paintValve(c, active) {
    const hue = active ? "#86dac1" : "#b786b1";
    glow(c, 48, 39, 46, active ? "#7fdfbd38" : "#b68ab128");
    c.strokeStyle = "#40685b"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(48, 57); c.bezierCurveTo(43, 72, 52, 90, 47, 112); c.stroke();
    for (let i = 0; i < 5; i++) {
      const yy = 65 + i * 8, direction = i % 2 ? 1 : -1;
      c.beginPath(); c.moveTo(48, yy + 4);
      c.bezierCurveTo(48 + direction * 20, yy + 5, 48 + direction * 24, yy - 8, 48 + direction * 9, yy - 4);
      c.quadraticCurveTo(48 + direction * 2, yy - 2, 48, yy + 4);
      c.fillStyle = i % 2 ? "#4d6665" : "#3a505c"; c.fill();
      c.strokeStyle = "#b0b8a43a"; c.lineWidth = .6; c.stroke();
    }
    const shell = c.createLinearGradient(25, 21, 71, 57);
    shell.addColorStop(0, active ? "#5f9b88" : "#6f4b73");
    shell.addColorStop(.42, hue);
    shell.addColorStop(1, active ? "#265b55" : "#412d54");
    c.beginPath(); c.moveTo(29, 26);
    c.bezierCurveTo(17, 43, 30, 61, 47, 61);
    c.bezierCurveTo(66, 60, 77, 43, 67, 26);
    c.quadraticCurveTo(48, 31, 29, 26);
    c.fillStyle = shell; c.fill();
    c.strokeStyle = "#c9d6bc55"; c.lineWidth = .8; c.stroke();
    c.strokeStyle = "#dce8c77a"; c.lineWidth = 1.3;
    c.beginPath(); c.moveTo(30, 34); c.quadraticCurveTo(25, 43, 32, 49); c.stroke();
    ellipse(c, 48, 25, 20, 6, active ? "#245849" : "#39253f");
    c.beginPath(); c.ellipse(48, 25, 20, 6, 0, 0, Math.PI * 2);
    c.strokeStyle = hue; c.lineWidth = 1.8; c.stroke();
    ellipse(c, 43, 23, 9, 1.2, "#e1e8ca85");
    for (let i = 0; i < 7; i++) ellipse(c, 37 + noise(i) * 20, 35 + noise(i + 9) * 18, .8, .8, "#d8e6b840");
  }
  function create(scene) {
    for(let i=1;i<=3;i++){const raft=scene.textures.createCanvas("lagoon-painted-raft-"+i,256,64);
    // Match the kit landing line (22..234, y=33) to the existing physics.
    raft.context.drawImage(source(scene,"lagoon-raft-v5-"+i),22,33,212,50,0,0,256,64);
    raft.refresh();}
    for (const active of [true, false]) {
      const valve = scene.textures.createCanvas(`lagoon-valve-${active ? "active" : "dormant"}`, 96, 112);
      paintValve(valve.context, active); valve.refresh();
    }
    const water = scene.textures.createCanvas("lagoon-water", 64, 256);
    const c = water.context, fill = c.createLinearGradient(0, 0, 0, 256);
    fill.addColorStop(0, "rgba(29,94,107,0.78)");
    fill.addColorStop(0.18, "rgba(14,63,83,0.83)");
    fill.addColorStop(0.48, "rgba(8,39,62,0.9)");
    fill.addColorStop(1, "rgba(3,16,29,0.98)");
    c.fillStyle = fill; c.fillRect(0, 0, 64, 256); water.refresh();
    // Broad, soft reflected light replaces the old scattered zig-zag strokes.
    const light = scene.textures.createCanvas("lagoon-water-light", 256, 128), lc = light.context;
    const halo = lc.createRadialGradient(128, 26, 0, 128, 26, 122);
    halo.addColorStop(0, "rgba(130,199,173,0.28)");
    halo.addColorStop(0.4, "rgba(76,154,150,0.12)");
    halo.addColorStop(1, "rgba(40,104,117,0)");
    lc.save(); lc.scale(1, 0.52); lc.fillStyle = halo; lc.fillRect(0, 0, 256, 246); lc.restore();
    for (let i = 0; i < 22; i++) {
      const yy = 5 + i * 4.7, xx = 128 + Math.sin(i * 2.1) * 16;
      const width = (86 - i * 2.5) * (0.3 + noise(i + 63) * 0.7);
      const band = lc.createLinearGradient(xx - width, 0, xx + width, 0);
      band.addColorStop(0, "rgba(132,205,182,0)");
      band.addColorStop(0.5, `rgba(132,205,182,${0.16 * (1 - i / 23)})`);
      band.addColorStop(1, "rgba(132,205,182,0)");
      lc.fillStyle = band; lc.fillRect(xx - width, yy, width * 2, i % 3 ? 1 : 2);
    }
    light.refresh();
    const shore = root.NoxBackdrop.surface(scene,"lagoon-shore",1440,810);
    scene.lagoonArt = {
      background: null, key: null, floats: [], mobs: [],
      axolote: scene.add.image(0, 0, "axo-idle-01").setDepth(31).setVisible(false),
      axoEffects: Array.from({ length: 8 }, () => scene.add.image(0, 0, "axo-effect-wave-01").setDepth(34).setVisible(false)),
      bubbles: scene.add.graphics().setDepth(33),
      water: scene.add.image(0, 0, "lagoon-water").setOrigin(0).setDepth(28).setVisible(false),
      shore: scene.add.image(0, 0, "lagoon-shore").setOrigin(0).setDepth(30).setVisible(false),
      shoreTexture: shore,
      foam: scene.add.graphics().setDepth(29),
      surface: scene.add.graphics().setDepth(28.1),
      mechanism: scene.add.graphics().setDepth(18),
      valve: scene.add.image(0, 0, "lagoon-valve-dormant").setOrigin(.5, 40 / 112).setDepth(19).setVisible(false),
      extraValve: scene.add.image(0, 0, "lagoon-valve-dormant").setOrigin(.5, 40 / 112).setDepth(19).setVisible(false),
      passage: scene.add.image(0, 0, "lagoon-tunnel-blocked").setOrigin(0).setDepth(7).setVisible(false),
      reflections: Array.from({ length: 5 }, () => scene.add.image(0, 0, "lagoon-water-light")
        .setOrigin(0.5, 0).setDepth(28.2).setVisible(false)),
    };
  }
  // The grotto is painted in layers, with the playable silhouettes kept separate
  // from the low-contrast distant rock.
  function paintBossCavern(c, scene) {
    const darkness = c.createLinearGradient(0, 0, 0, 810);
    darkness.addColorStop(0, "#040d19"); darkness.addColorStop(.55, "#102a3a");
    darkness.addColorStop(1, "#06151f"); c.fillStyle = darkness; c.fillRect(0, 0, 1440, 810);
    const illustrated = root.NoxBackdrop?.source(scene,"lagoon");
    if(illustrated){c.save();c.globalAlpha=.38;root.NoxBackdrop.cover(c,illustrated,1440,810,1.12);c.restore();}
    glow(c, 720, 400, 540, "#34859455");
    // A broken monolithic arch frames a submerged, ancient sanctuary.
    c.save(); c.fillStyle = "#081522"; c.strokeStyle = "#385466"; c.lineWidth = 9;
    c.beginPath(); c.moveTo(215, 760); c.lineTo(255, 365);
    c.bezierCurveTo(270, 175, 480, 42, 720, 10);
    c.bezierCurveTo(960, 42, 1170, 175, 1185, 365);
    c.lineTo(1225, 760); c.lineTo(1070, 760); c.lineTo(1050, 375);
    c.bezierCurveTo(1030, 250, 885, 157, 720, 126);
    c.bezierCurveTo(555, 157, 410, 250, 390, 375);
    c.lineTo(370, 760); c.closePath(); c.fill(); c.stroke();
    c.save(); c.clip(); c.globalAlpha = .32; c.fillStyle = rockPattern(c, scene, 1.1);
    c.fillRect(200, 0, 1040, 810); c.restore();
    c.strokeStyle = "#86a6a2"; c.globalAlpha = .25; c.lineWidth = 3;
    c.beginPath(); c.moveTo(340, 730); c.lineTo(365, 365);
    c.bezierCurveTo(390, 220, 550, 115, 720, 75);
    c.bezierCurveTo(890, 115, 1050, 220, 1075, 365); c.lineTo(1100, 730); c.stroke();
    // Rib-like masonry and broken stalactites remain in the background.
    for (const side of [-1, 1]) {
      for (let i = 0; i < 5; i++) {
        const x = 720 + side * (230 + i * 76), y = 140 + i * 42;
        c.strokeStyle = i % 2 ? "#203b4b" : "#29495a"; c.lineWidth = 25 - i * 2; c.globalAlpha = .65;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - side * 22, y + 125, x + side * 14, 610); c.stroke();
        c.strokeStyle = "#81b9ba"; c.lineWidth = 2; c.globalAlpha = .28;
        c.stroke();
      }
    }
    c.globalAlpha = .8;
    for (let i = 0; i < 13; i++) {
      const x = i * 125 - 30, length = 80 + noise(i + 440) * 170;
      c.fillStyle = i % 2 ? "#07141f" : "#102330";
      c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 92, 0); c.lineTo(x + 40, length); c.closePath(); c.fill();
    }
    for (const x of [295, 370, 470, 545, 895, 970, 1070, 1145]) {
      const length = 160 + noise(x + 30) * 130;
      tendril(c, x, 25, length, x, "#365d69", 4);
      if (x === 370 || x === 545 || x === 895 || x === 1070) {
        glow(c, x, 25 + length, 50, "#4bb2bf55");
        ellipse(c, x, 25 + length, 5, 11, "#9bd3c7");
      }
    }
    c.restore();
    const mist = c.createLinearGradient(0, 410, 0, 810);
    mist.addColorStop(0, "#1d677000"); mist.addColorStop(1, "#030e1bd9");
    c.fillStyle = mist; c.fillRect(0, 410, 1440, 400);
  }
  function paintGrotto(c, scene, roomIndex) {
    if (roomIndex === 16) { paintBossCavern(c, scene); return; }
    const illustrated=root.NoxBackdrop?.source(scene,"lagoon");
    if(illustrated){
      root.NoxBackdrop.cover(c,illustrated,1440,810,1+(roomIndex%4)*.035,roomIndex%2===1);
      // Keep the existing room-specific color rhythm, even with the new art.
      const tone=["#101d3020","#27203d26","#152e3c14","#1e394322"][roomIndex%4];c.fillStyle=tone;c.fillRect(0,0,1440,810);
      const shade=c.createRadialGradient(720,425,360,720,425,850);shade.addColorStop(0,"#00101900");shade.addColorStop(1,"#00091275");c.fillStyle=shade;c.fillRect(0,0,1440,810);return;
    }
    const base = c.createLinearGradient(0, 0, 0, 810);
    const palette = [
      ["#0b192c", "#24485a", "#0c2938"],
      ["#0b172d", "#294560", "#112b3d"],
      ["#161a31", "#35445b", "#102c40"],
      ["#0c2030", "#31545a", "#102c37"],
      ["#171c32", "#36475b", "#102e3a"],
      ["#102534", "#35575b", "#152f37"],
      ["#111d31", "#31515c", "#102b39"],
      ["#111a30", "#304759", "#112c36"],
    ][roomIndex % 8];
    base.addColorStop(0, palette[0]); base.addColorStop(.48, palette[1]);
    base.addColorStop(1, palette[2]); c.fillStyle = base; c.fillRect(0, 0, 1440, 810);
    const offset = [0, 115, -105, 35, -65, 80, -35, 100][roomIndex % 8];
    glow(c, 700 + offset, 430, 525, "#80c3c44c");
    glow(c, 335 + offset, 470, 280, "#778ec63b");
    // Rock formations join ceiling and lake in layered, irregular arches.
    function mass(points, tint, opacity, scale) {
      c.save(); c.beginPath(); c.moveTo(points[0][0], points[0][1]);
      for (let i = 1; i < points.length - 1; i++) {
        const a = points[i], b = points[i + 1];
        c.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
      }
      c.lineTo(...points[points.length - 1]); c.closePath(); c.clip();
      c.fillStyle = tint; c.fillRect(0, 0, 1440, 810);
      c.globalAlpha = opacity; c.fillStyle = rockPattern(c, scene, scale);
      c.fillRect(0, 0, 1440, 810); c.restore();
    }
    const pillar = (x, width, bend, seed) => {
      const left = [], right = [];
      for (let i = 0; i <= 12; i++) {
        const y = i * 74 - 30, t = i / 12;
        const center = x + Math.sin(t * 3.8 + seed) * bend;
        const radius = width * (.55 + .24 * Math.cos(t * 6 + seed) + noise(i + seed) * .25);
        left.push([center - radius, y]); right.unshift([center + radius, y]);
      }
      return [...left, ...right, left[0]];
    };
    for (const [x, w, bend, seed] of [[80, 154, 49, 4], [390, 96, 55, 7], [835, 120, 85, 11], [1320, 155, 60, 26]]) {
      mass(pillar(x + offset * .5, w, bend, seed), "#1c3549", .27, 1.35);
    }
    const arches = [
      [[260, 770, 235, 420], [560, 770, 250, 500], [960, 770, 210, 365]],
      [[410, 810, 290, 560], [750, 810, 290, 560], [1100, 810, 240, 470]],
      [[260, 810, 215, 400], [700, 810, 360, 650], [1170, 810, 260, 470]],
      [[280, 810, 230, 410], [710, 810, 320, 540], [1150, 810, 220, 400]],
      [[330, 810, 240, 440], [760, 810, 320, 590], [1180, 810, 210, 430]],
      [[260, 810, 220, 390], [720, 810, 300, 490], [1170, 810, 220, 390]],
      [[300, 810, 220, 430], [715, 810, 310, 560], [1150, 810, 220, 430]],
      [[260, 810, 235, 420], [760, 810, 330, 580], [1180, 810, 225, 420]],
    ][roomIndex % 8];
    arches.forEach(([x, y, w, h], i) => ruin(c, scene, x, y, w, h, .40 + i % 2 * .08, i + roomIndex * 13));
    // Fungal lantern clusters hang vertically from the cavern walls. Never use a
    // playable shelf sprite in the background (even at low opacity).
    const lanterns = [[210, 315], [480, 275], [930, 300], [1190, 340]];
    for (let i = 0; i < lanterns.length; i++) {
      const [x, y] = lanterns[i], xx = x + offset * .55, yy = y + roomIndex * 19;
      c.save(); c.globalAlpha = .63;
      for (let j = 0; j < 3; j++) {
        const xj = xx + (j - 1) * 14, yj = yy + (j === 1 ? 22 : 0);
        c.strokeStyle = "#395b6e"; c.lineWidth = 1.8; c.beginPath();
        c.moveTo(xj + 14, 85); c.bezierCurveTo(xj - 14, 165, xj + 17, yj - 32, xj, yj); c.stroke();
        glow(c, xj, yj, 52, "#66bcca39");
        ellipse(c, xj, yj, 4 + j, 9 + j * 2, "#6fa9b1", .14);
        ellipse(c, xj - 1, yj - 1, 2, 5, "#b3d6cc", .14);
      }
      c.restore();
    }
    const haze = c.createLinearGradient(0, 220, 0, 765);
    haze.addColorStop(0, "#132f3c00"); haze.addColorStop(.55, "#254b5b34"); haze.addColorStop(1, "#0a2433a0");
    c.fillStyle = haze; c.fillRect(0, 220, 1440, 545);
    // Closer cave walls frame the view rather than filling the center with flat polygons.
    mass(pillar(-45, 180, 45, 33), "#0b202c", .64, 1.1);
    mass(pillar(1485, 185, 65, 47), "#0b202c", .64, 1.1);
    const roof = [[0, -180], [1620, -180], [1440, 190], [1350, 160], [1280, 225], [1200, 115],
      [1100, 155], [1030, 90], [935, 138], [850, 105], [798, 182], [730, 105], [625, 85],
      [530, 155], [460, 105], [400, 175], [320, 125], [240, 175], [160, 240], [75, 150], [0, 230], [-180, 0]];
    mass(roof, "#0b202e", .65, 1.32);
    // Irregular, textured outcrops merge into the roof rather than forming a
    // row of identical triangular teeth.
    for (let i = 0; i < 9; i++) {
      const x = 45 + i * 172 + (noise(i + 19) - .5) * 64, y = 55;
      const length = 110 + noise(i + 86) * 138, w = 24 + noise(i + 55) * 40;
      mass([[x-w,y],[x+w,y],[x+w*.72,y+length*.34],[x+w*.33,y+length*.65],
        [x+5,y+length],[x-9,y+length*.79],[x-w*.62,y+length*.4],[x-w,y]], "#0c2130", .79, .90);
    }
    for (const [x, y, w, h] of [[125, 153, 120, 200], [395, 94, 95, 135], [770, 110, 100, 170], [1110, 105, 115, 180], [1320, 160, 145, 205]]) {
      c.save(); c.globalAlpha = .56;
      c.drawImage(source(scene, "lagoon-hanging-root"), x - w / 2, y - 28, w, h); c.restore();
    }
    // Soft light through cracks, plus a small number of atmospheric spores.
    for (const [x, y] of [[470 + offset, 200], [980 + offset, 170]]) {
      c.save(); c.filter = "blur(17px)";
      const shaft = c.createLinearGradient(0, y, 0, 700);
      shaft.addColorStop(0, "#91bfce18"); shaft.addColorStop(1, "#81bace00");
      polygon(c, [[x-12,y], [x+15,y], [x+160,700], [x-55,700]], shaft); c.restore();
    }
    for (let i = 0; i < 88; i++) {
      const x = noise(i + roomIndex * 121 + 700) * 1440, y = 160 + noise(i + 850) * 520;
      ellipse(c, x, y, i % 9 ? .75 : 1.6, i % 9 ? .75 : 1.6, i % 4 ? "#b9dadd36" : "#aeb8e367");
    }
    const shade = c.createRadialGradient(720, 425, 325, 720, 425, 850);
    shade.addColorStop(0, "#00101900"); shade.addColorStop(1, "#000912b0");
    c.fillStyle = shade; c.fillRect(0, 0, 1440, 810);
  }
  function bankContour(c, p, surfaces) {
    const right = p.x + p.width;
    const leftJoin = surfaces.find(f => f.solid && f !== p && f.x + f.width === p.x);
    const rightJoin = surfaces.find(f => f.solid && f !== p && f.x === right);
    const inset = (yy, side) => {
      const join = side ? rightJoin : leftJoin;
      if (join && yy >= join.y || (side ? right >= 1440 : p.x <= 0)) return 0;
      return 2 + noise(Math.floor(yy / 18) * 11 + p.x + side * 73) * 5;
    };
    c.beginPath(); c.moveTo(p.x, p.y + 9);
    c.quadraticCurveTo(p.x, p.y + 1, p.x + 7, p.y + 1);
    for (let xx = p.x + 12; xx < right - 9; xx += 14) {
      c.lineTo(xx, p.y + noise(xx + p.y) * 1.8);
    }
    c.lineTo(right - 7, p.y + 1);
    c.quadraticCurveTo(right - 1, p.y + 2, right, p.y + 8);
    for (let yy = p.y + 14; yy < 810; yy += 12) c.lineTo(right - inset(yy, 1), yy);
    c.lineTo(right, 810); c.lineTo(p.x, 810);
    for (let yy = 810; yy > p.y + 10; yy -= 12) c.lineTo(p.x + inset(yy, 0), yy);
    c.closePath();
  }
  function paintBankLip(c, p) {
    // Weathered horizontal strata, rather than a luminous rectangle around the collider.
    c.strokeStyle = "#a6b5a07a"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(p.x + 7, p.y + 2);
    for (let xx = p.x + 12; xx < p.x + p.width - 9; xx += 12) {
      c.lineTo(xx, p.y + 2 + noise(xx + p.y) * 1.7);
    }
    c.stroke();
    for (let i = 0; i < Math.ceil(p.width / 19); i++) {
      const x = p.x + 8 + noise(i * 7 + p.x) * Math.max(1, p.width - 18);
      ellipse(c, x, p.y + 3 + noise(i + 71) * 3, 3 + noise(i + p.x) * 9, 1 + noise(i) * 2,
        i % 3 ? "#78917c65" : "#a0ad815a", (noise(i + 91) - .5) * .15);
    }
  }
  function bankPlants(c, scene, p) {
    const count = Math.max(1, Math.floor(p.width / 86));
    for (let i = 0; i < count; i++) {
      const x = p.x + (i + .5) * p.width / count + (noise(i + p.x) - .5) * 20;
      // Low, irregular moss tufts hugging the stone surface, never a second platform.
      for (let k = 0; k < 5; k++) {
        const xx = x + (k - 2) * 5, h = 2 + noise(i * 8 + k + p.x) * 5;
        ellipse(c, xx, p.y + 3, 5 + noise(k + i) * 6, h, k % 2 ? "#597b79" : "#374d53", -.15);
      }
      if (i % 2 === 0 && p.width > 70) {
        glow(c, x, p.y - 15, 54, "#70d1dc30");
        decorate(c, scene, x, p.y + 2, i + p.x, .32 + noise(i + p.x) * .15);
      }
      if ((i + p.x) % 3 !== 1) tendril(c, x, p.y + 6, 17 + noise(x) * 35, i + p.x, "#446565", 1.25);
    }
  }
  function paintGrottoTerrain(c, room, scene) {
    let shelfIndex = 0;
    // Paint submerged stalks first so the opaque bed and banks occlude roots
    // naturally. The order never changes the shared physics geometry.
    const surfaces = [...room.surfaces.filter(p => !p.solid), ...room.surfaces.filter(p => p.solid)];
    for (const p of surfaces) {
      if (!p.solid) {
        const i = shelfIndex++, scale = p.width / 212, variant = ["a", "b", "c"][i % 3];
        const stalkHeight = Math.max(100, 810 - p.y + 24);
        c.save(); c.globalAlpha = .90;
        const attach = [128, 90, 70][i % 3];
        const anchorX = p.x + (attach - 22) * scale;
        const anchorY = p.y - 8 + ([77, 70, 77][i % 3] - 33) * scale;
        const stalkW = p.width * .92;
        c.drawImage(source(scene, i % 2 ? "lagoon-stalk-thick" : "lagoon-stalk-thin"), anchorX - stalkW / 2, anchorY - stalkHeight * 22 / 320, stalkW, stalkHeight);
        if (i % 3 === 1 && p.width > 120) {
          const otherX = p.x + (180 - 22) * scale;
          c.drawImage(source(scene, "lagoon-stalk-thin"), otherX - stalkW * .30, anchorY - stalkHeight * 22 / 320, stalkW * .60, stalkHeight);
        }
        c.restore();
        glow(c, p.x + p.width * .5, p.y + 18, 62, "#63babe1f");
        c.drawImage(source(scene, "lagoon-shelf-" + variant),
          p.x - 22 * scale, p.y - 33 * scale, 256 * scale, 160 * scale);
        decorate(c, scene, p.x + p.width * .24, p.y + 1, i + 1, .24);
        continue;
      }
      const submerged = p.id === "bed" || p.id === "shoal";
      c.save(); bankContour(c, p, room.surfaces); c.clip();
      c.fillStyle = "#132a37"; c.fillRect(p.x, p.y, p.width, 810 - p.y);
      c.fillStyle = rockPattern(c, scene, .96); c.fillRect(p.x, p.y, p.width, 810 - p.y);
      const shade = c.createLinearGradient(0, p.y, 0, 810);
      shade.addColorStop(0, "#6c9ba31a"); shade.addColorStop(.23, "#0a202d10"); shade.addColorStop(1, "#071520b0");
      c.fillStyle = shade; c.fillRect(p.x, p.y, p.width, 810 - p.y);
      paintBankLip(c, p); c.restore();
      if (!submerged) {
        c.save(); c.beginPath(); c.rect(p.x, 0, p.width, 810); c.clip();
        bankPlants(c, scene, p); c.restore();
      }
    }
  }
  function paintShore(scene, room) {
    const c = scene.lagoonArt.shoreTexture.context;
    c.clearRect(0, 0, 1440, 810);
    // The basin floor is opaque. Water cannot continue through solid rock below it.
    for (const floor of room.surfaces.filter(p => p.solid && (p.id === "bed" || p.id === "shoal"))) {
      const top = floor.y, height = 810 - top;
      c.save(); bankContour(c, floor, room.surfaces); c.clip();
      c.drawImage(scene.platformSurface.canvas, floor.x, top, floor.width, height,
        floor.x, top, floor.width, height);
      c.fillStyle = "rgba(5,29,40,0.48)"; c.fillRect(floor.x, top, floor.width, height);
      c.restore();
    }
    for (const bank of room.surfaces.filter(p => p.solid &&
      (p.x + p.width === room.water.x || p.x === room.water.x + room.water.width))) {
      const isLeft = bank.x + bank.width === room.water.x;
      const x = isLeft ? bank.x + bank.width : bank.x;
      // One continuous weathered face: avoid a column of repeated round stones.
      const inward = isLeft ? -1 : 1;
      c.beginPath(); c.moveTo(x + inward * 13, bank.y + 8);
      c.quadraticCurveTo(x + inward * 3, bank.y + 7, x + inward * 2, bank.y + 18);
      for (let yy = bank.y + 18; yy < 810; yy += 38) {
        const next = Math.min(810, yy + 38), bend = (noise(yy + x) - .5) * 8;
        c.bezierCurveTo(x + inward * bend, yy + 12,
          x + inward * (bend + 5), next - 9, x + inward * (1 + noise(yy + 91) * 4), next);
      }
      c.lineTo(x + inward * 17, 810); c.closePath();
      const face = c.createLinearGradient(x - 19, 0, x + 19, 0);
      face.addColorStop(0, isLeft ? "#263d5177" : "#0b222b");
      face.addColorStop(.5, "#294154d9");
      face.addColorStop(1, isLeft ? "#0b222b" : "#263d5177");
      c.fillStyle = face; c.fill();
      c.save(); c.clip();
      for (let i = 0; i < 9; i++) {
        const yy = bank.y + 19 + noise(i + x + 183) * (810 - bank.y);
        c.strokeStyle = i % 2 ? "#82988426" : "#071b2570"; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x + inward * 18, yy - 7);
        c.lineTo(x + inward * 6, yy); c.lineTo(x + inward * 3, yy + 13); c.stroke();
      }
      c.restore();
    }
    scene.lagoonArt.shoreTexture.refresh();
  }
  function waveHeight(x, t, w) {
    // Contact points stay attached to the banks; the interior carries two gentle swells.
    const u = (x - w.x) / w.width;
    const edge = Math.min(1, u * 18, (1 - u) * 18);
    return edge * (Math.sin(x * 0.018 - t * 1.2) * 2.2 +
      Math.sin(x * 0.041 + t * 0.75) * 0.7);
  }
  function renderWater(art, s, room, reduced) {
    const w = room.water, y = L.waterY(s), t = reduced ? 0 : s.lagoon.time;
    const end = w.x + w.width, segments = 80;
    const profile = art.profile ||= new Float64Array(segments + 1);
    art.water.setVisible(true).setPosition(w.x, y + 11).setDisplaySize(w.width, 810 - y - 11);
    const surface = art.surface, foam = art.foam;
    surface.clear(); foam.clear();
    // The water itself follows the moving contour, not just a line above a rectangle.
    surface.fillStyle(0x205c69, 0.78);
    surface.beginPath(); surface.moveTo(w.x, y + 12);
    for (let i = 0; i <= segments; i++) {
      const x = w.x + w.width * i / segments;
      profile[i] = y + waveHeight(x, t, w);
      surface.lineTo(x, profile[i]);
    }
    surface.lineTo(end, y + 12); surface.closePath(); surface.fillPath();
    // A dark meniscus and a narrow, broken silver rim give the surface thickness.
    for (let pass = 0; pass < 2; pass++) {
      foam.lineStyle(pass ? 1 : 3, pass ? 0x9ec4b6 : 0x071e29, pass ? 0.5 : 0.6);
      foam.beginPath();
      for (let i = 0; i <= segments; i++) {
        const x = w.x + w.width * i / segments;
        const yy = profile[i] + (pass ? 0 : 1.5);
        if (i === 0) foam.moveTo(x, yy); else foam.lineTo(x, yy);
      }
      foam.strokePath();
    }
    for (let i = 0; i < 23; i++) {
      const span = 9 + noise(i + 8) * 27;
      const x = w.x + 12 + noise(i + 38) * (w.width - span - 24);
      const yy = y + 5 + noise(i + 74) * 11;
      const drift = w.current ? Math.sin(t * .7 + i) * 4 : 0;
      foam.lineStyle(1, 0x9ad7d1, 0.12 + noise(i + 31) * 0.24);
      foam.lineBetween(x + drift, yy + Math.sin(t + i) * 0.8, x + span + drift, yy);
    }
    art.reflections.forEach((image, i) => {
      const width = Math.min(180, w.width * 0.26) * (0.65 + noise(i + 119) * 0.5);
      const x = w.x + width * 0.5 + (w.width - width) * (i + 0.5) / art.reflections.length;
      image.setVisible(true).setPosition(x + Math.sin(t * 0.6 + i) * 3, y + 4)
        .setDisplaySize(width, Math.min(150, 804 - y))
        .setAlpha(0.45 + Math.sin(t * 0.7 + i * 2) * 0.1);
    });
    // Small elliptical wakes follow feet and moving rafts instead of random lines at depth.
    const player = s.player;
    if (player.x > w.x + 22 && player.x < end - 22 && player.y > y - 8 && player.y < y + 85) {
      for (let i = 0; i < 3; i++) {
        const phase = (t * 1.3 + i / 3) % 1, radius = 8 + phase * 31;
        foam.lineStyle(1, 0xb3d6c5, (1 - phase) * 0.3);
        foam.strokeEllipse(player.x, y + 5, radius * 2, 3 + phase * 5);
      }
    }
    for (const f of s.lagoon.floats) {
      foam.lineStyle(1, 0xb3d6c5, 0.32);
      for (const x of [f.x - 6, f.x + f.width + 6]) {
        foam.strokeEllipse(Math.max(w.x + 12, Math.min(end - 12, x)), y + 3, 22, 4);
      }
    }
    for (const x of [w.x + 2, end - 2]) {
      foam.lineStyle(1, 0x9bbdb1, 0.28);
      foam.lineBetween(x, y - 2, x, y + 7);
    }
  }
  function render(scene, s, reduced) {
    const art = scene.lagoonArt;
    if (!s.lagoon && art.key === null) return;
    if (!s.lagoon) {
      art.axolote.setVisible(false);
      art.axoEffects.forEach(image => image.setVisible(false));
      art.water.setVisible(false); art.foam.clear(); art.mechanism.clear(); art.bubbles.clear(); art.mobs.forEach(image => image.setVisible(false));
      art.valve.setVisible(false); art.extraValve.setVisible(false);
      art.surface.clear();
      art.shore.setVisible(false);
      art.reflections.forEach(image => image.setVisible(false)); art.floats.forEach(image => image.setVisible(false));
      art.passage.setVisible(false);
      art.grottoShotHistory = null; art.grottoSplashes = []; art.grottoShotRoom = null;
      if (art.key !== null) {
        art.key = null; scene.journeyRoom = null;
        scene.arenaBackground.setTexture("arena-background").clearTint();
        scene.arenaForeground.setVisible(true); scene.corruptionImage.setVisible(true);
        document.getElementById("chapter-label").textContent = "CAPÍTULO UM · 01";
      }
      return;
    }
    const q = s.lagoon, room = L.room(s), key = q.room;
    const boss = q.axolote;
    art.axolote.setVisible(!!boss && boss.action !== "defeated");
    if (boss && boss.action !== "defeated") {
      const sequence = ({ intro: "emerge", submerged: "swim", ripple: "swim", emerge: "emerge",
        windup: "tail-windup", tail: "tail-strike", bubble: "bubble-attack",
        recover: "recovery", enrage: "enrage", death: "death" })[boss.action] || "idle";
      const frame = ["death", "enrage", "emerge", "tail", "bubble"].includes(boss.action)
        ? Math.min(AXO[sequence], 1 + Math.floor(boss.age * 5))
        : 1 + Math.floor(boss.age * 5) % AXO[sequence];
      const [left, right, bottom] = AXO_BOUNDS[sequence][frame - 1];
      art.axolote.setTexture(`axo-${sequence}-${String(frame).padStart(2, "0")}`)
        .setFlipX(boss.facing > 0)
        .setOrigin(boss.facing > 0 ? 1 - (left + right) / 2048 : (left + right) / 2048, bottom / 512)
        .setPosition(boss.x, ["submerged", "ripple"].includes(boss.action) ? q.level + 100 : boss.y)
        .setScale(L.AXO_WIDTH / (right - left)*root.NoxMobileArt.factor(art.axolote.texture.key))
        .setAlpha(boss.action === "intro" && !boss.revealed ? .18 : ["submerged", "ripple"].includes(boss.action) ? .22 : 1);
    }
    const waveCount = boss ? q.groundWaves.length : 0;
    art.axoEffects.forEach((image, i) => {
      const wave = i < waveCount;
      const effect = boss && (wave ? q.groundWaves[i] : q.shots[i-waveCount]);
      image.setVisible(!!effect);
      if (!effect) return;
      const count = wave ? 4 : 3;
      const n = String(1 + Math.floor(q.time * 8) % count).padStart(2, "0");
      image.setTexture(`axo-effect-${wave ? "wave" : "hostile-bubble"}-${n}`)
        .setPosition(effect.x, wave ? effect.y - 10 : effect.y)
        .setDisplaySize(wave ? 102 : 55, wave ? 51 : 55);
    });
    if (!art.background) art.background = root.NoxBackdrop.surface(scene,"lagoon-background",1440,810);
    scene.arenaForeground.setVisible(false); scene.corruptionImage.setVisible(false);
    scene.exitDoor.setVisible(false);
    if (art.key !== key) {
      scene.arenaBackground.setTexture("lagoon-background").clearTint();
      art.key = key;
      const c = scene.platformSurface.context; c.clearRect(0, 0, 1440, 810);
      paintGrotto(art.background.context, scene, key); art.background.refresh();
      paintGrottoTerrain(c, room, scene);
      scene.platformSurface.refresh();
      paintShore(scene, room);
      document.getElementById("chapter-label").textContent = `CAPÍTULO DOIS · ${key + 1} / ${L.PLAN.length}`;
    }
    scene.roomLabel.setText(room.name);
    const objectives = [];
    if (q.mobs.length) objectives.push(`INIMIGOS ${q.mobs.filter(e => e.hp <= 0).length}/${q.mobs.length}`);
    if (room.bubbleSequence) objectives.push(`BOLHAS ${q.bubbleProgress}/${q.bubbles.length}`);
    if(q.reserve) objectives.push("RECARGA NA ENTRADA");
    if (q.valves.length) objectives.push(`SIFÕES ${q.valves.filter(v => v.active).length}/${q.valves.length}`);
    scene.puzzleLabel.setText(objectives.join("   ·   "));
    scene.routeLabel.setText(q.complete ? `FIM DO TRECHO DE TESTE — ${L.ROOMS.length} / ${L.PLAN.length} SALAS` :
      room.checkpoint && q.mobs.length===0 && q.valves.length===0 ? "ABRIGO - PONTO DE DESCANSO" : boss && boss.action !== "defeated" ? "" : M.exitOpen(s) ? "PASSAGEM ABERTA" : room.checkpoint ? "CHECKPOINT ATIVADO · PASSAGEM BLOQUEADA" : "PASSAGEM BLOQUEADA");
    renderWater(art, s, room, reduced);
    art.shore.setVisible(true);
    while (art.floats.length < q.floats.length) {
      const image = scene.add.image(0, 0, "lagoon-painted-raft-1").setOrigin(0).setDepth(8);
      art.floats.push(image); scene.worldLayer.add(image); scene.worldLayer.sort("depth");
    }
    art.floats.forEach((image, i) => {
      const f = q.floats[i];
      image.setVisible(!!f);
      if (f) {
        image.setTexture("lagoon-painted-raft-"+(reduced?1:[1,2,3,2][Math.floor(q.time*2)%4])).setPosition(f.x, f.y).setDisplaySize(f.width, 64);
      }
    });
    while (art.mobs.length < q.mobs.length) {
      const image = scene.add.image(0, 0, "grotto-armored-snail-idle-01").setDepth(31);
      art.mobs.push(image); scene.worldLayer.add(image); scene.worldLayer.sort("depth");
    }
    art.mobs.forEach((image, i) => {
      const e = q.mobs[i]; image.setVisible(!!e && (e.hp > 0 || e.deathTime < .65));
      if (!e || (e.hp <= 0 && e.deathTime >= .65)) return;
      const fish = e.kind === "fungal-fish", bat = e.kind === "spore-bat",
        spider = e.kind === "mycelium-spider", toad = e.kind === "fungal-toad";
      const reactive = ["sentinel", "parasite", "artillery"].includes(e.kind);
      const cycle = Math.floor(q.time * 3) % 2 + 1;
      const exposedFrame = e.action === "recover" && e.hurt <= 0;
      const reactiveFrame = e.kind === "sentinel" ?
        e.armorBreakTime > 0 ? "shield-break-01" :
        exposedFrame ? "exposed-01" :
        e.action === "windup" ? "windup-01" : e.action === "attack" || e.action === "leap" ? "charge-01" :
        e.action === "recoil" ? "recovery-01" : `walk-0${cycle}` :
        e.kind === "parasite" ? exposedFrame ? e.age < .25 ? "crystal-break-01" : "disabled-01" :
        e.action === "windup" || e.action === "pulse" ? "pulse-01" :
        Math.floor(q.time * 2) % 4 === 0 ? "idle-01" : "shield-active-01" :
        exposedFrame ? e.age < .25 ? "interrupted-01" : "recovery-01" :
        e.action === "windup" ? e.timer < .45 ? "inflated-01" : "windup-01" :
        e.action === "attack" ? "shoot-01" : e.action === "recoil" ? "interrupted-01" : `walk-0${cycle}`;
      const frame = reactive ? reactiveFrame : spider ? e.action === "windup" ? "windup-01" : e.action === "drop" ? "drop-01" :
        e.action === "recover" || e.action === "recoil" ? "recovery-01" : e.action === "ascend" ? "ascend-01" :
        `idle-0${1 + Math.floor(q.time * 3) % 2}` :
        toad ? e.action === "windup" ? "windup-01" : e.action === "leap" ? "jump-01" :
        e.action === "recover" && e.age < .25 ? "landing-01" : e.action === "recover" || e.action === "recoil" ? "recovery-01" :
        `idle-0${1 + Math.floor(q.time * 3) % 2}` : bat ? e.action === "windup" ? "windup-01" : e.action === "dive" ? "dive-01" :
        e.action === "recover" || e.action === "recoil" ? `recovery-0${1 + Math.min(1, Math.floor(e.age * 3))}` :
          `flight-0${1 + Math.floor(q.time * 5) % 2}` :
        e.action === "windup" ? "windup-01" : e.action === "attack" ? "attack-01" :
        e.action === "recover" || e.action === "recoil" ? `idle-0${1 + Math.floor(e.age * 3) % 2}` :
        `${fish ? "swim" : "walk"}-0${1 + Math.floor(q.time * (fish ? 5 : 3)) % 2}`;
      // Different poses have different transparent margins; keep the foot/body
      // baseline stable instead of letting the bat jump on every frame change.
      const batBottom = { "flight-01": 417, "flight-02": 479, "windup-01": 444,
        "dive-01": 424, "recovery-01": 421, "recovery-02": 417 };
      const spiderBottom = { "idle-01": 441, "idle-02": 445, "windup-01": 417, "drop-01": 485, "recovery-01": 446, "ascend-01": 390 };
      const toadBottom = { "idle-01": 424, "idle-02": 429, "windup-01": 429, "jump-01": 378, "landing-01": 424, "recovery-01": 419 };
      const reactiveBottom = {
        sentinel: { "idle-01": 422, "idle-02": 419, "walk-01": 419, "walk-02": 419, "windup-01": 420,
          "charge-01": 419, "shield-break-01": 411, "exposed-01": 414, "recovery-01": 411 },
        parasite: { "idle-01": 443, "idle-02": 445, "pulse-01": 443, "shield-active-01": 441,
          "exposed-01": 444, "crystal-break-01": 441, "disabled-01": 427 },
        artillery: { "idle-01": 385, "idle-02": 385, "walk-01": 385, "walk-02": 378, "windup-01": 379,
          "inflated-01": 379, "shoot-01": 388, "interrupted-01": 382, "recovery-01": 384 },
      };
      image.setTexture(`grotto-${e.kind}-${frame}`).setPosition(e.x, e.y)
        .setOrigin(.5, (reactive ? reactiveBottom[e.kind][frame] : spider ? spiderBottom[frame] : toad ? toadBottom[frame] : bat ? batBottom[frame] : fish ? 358.4 : 450) / 512)
        .setScale((reactive ? e.kind === "sentinel" ? .35 : e.kind === "parasite" ? .26 : .30 : spider ? .17 : toad ? .20 : bat ? .17 : fish ? .18 : .22)*root.NoxMobileArt.factor(image.texture.key)).setFlipX(e.facing > 0)
        .setAlpha(e.hp <= 0 ? Math.max(0, 1 - e.deathTime / .65) : e.hurt > 0 ? .65 : 1);
    });
    const bubbles = art.bubbles; bubbles.clear();
    if (boss && boss.action !== "defeated") {
      if (boss.action === "windup") {
        const fx=root.NoxCombatFX;
        if (L.axoTailNext(boss)) {
          const ledge=L.axoSupport(q,boss);
          if (ledge) for (const edge of [ledge.x,ledge.x+ledge.width])
            fx.warn(bubbles,boss.x,ledge.y-12,edge,ledge.y-12,.84);
        } else {
          const y=boss.y-110;
          for(const angle of L.axoFan(boss,s.player))
            fx.warn(bubbles,boss.x,y,boss.x+185*Math.cos(angle),y+185*Math.sin(angle),.68);
        }
      }
      if (boss.action === "ripple") {
        bubbles.lineStyle(4, 0x8bd5d2, .8); bubbles.strokeEllipse(boss.x, q.level, 120 + boss.age * 70, 22);
      }
      if (L.bloodShield(boss) && !["submerged", "ripple"].includes(boss.action)) {
        bloodAura(bubbles, boss.x, boss.y - 62, 270, 152, q.time, reduced);
      }
      if (boss.action === "recover" && !boss.shield && boss.hurt <= 0) {
        root.NoxArena.openingRing(bubbles,L.axoHeadX(boss),boss.y-L.AXO_HEAD,150,20);
      }
    }
    // Same head rings and health dots as the first chapter: gold means open,
    // purple with a cross means protected. Warning lines show the locked attack.
    for (const e of q.mobs) {
      if (e.hp <= 0) continue;
      const fish = e.kind === "fungal-fish", bat = e.kind === "spore-bat",
        spider = e.kind === "mycelium-spider", toad = e.kind === "fungal-toad",
        head = L.mobHead(e), open = L.mobOpen(e);
      if (open) root.NoxArena.openingRing(bubbles, e.x, head, (L.stompHalf(e) - 15) * 2);
      else root.NoxCombatFX.closed(bubbles,e.x,head,57,26);
      if(["attack","leap","dive","drop","pulse"].includes(e.action)&&e.age<.32) root.NoxCombatFX.action(bubbles,"slash",e.x+e.facing*27,e.y-30,65,53,.78,e.facing<0);
      if(e.action==="recover"&&e.age<.18&&(bat||spider||toad))root.NoxCombatFX.target(bubbles,e.x,e.y-3,95,22,1-e.age/.18);
      if (["sentinel", "parasite", "artillery"].includes(e.kind)) {
        const core = L.reactiveCore(e);
        if (L.bloodShield(e)) {
          const sentinel = e.kind === "sentinel";
          bloodAura(bubbles, e.x, e.y - (sentinel ? 59 : L.mobHeight(e) / 2), sentinel ? 153 : L.mobHalf(e) * 2 + 16,
            sentinel ? 115 : L.mobHeight(e) + 10, q.time, reduced);
        }
        if (e.kind === "parasite" && !open && e.breakTime <= 0 && e.action !== "recoil") {
          for (const ally of q.mobs.filter(a => a.shielded && a.hp > 0)) {
            bubbles.lineStyle(1.5, 0xc58acb, .45);
            bubbles.lineBetween(core.x, core.y, ally.x, ally.y - 55);
          }
        }
        const top = e.y - (e.kind === "sentinel" ? 145 : 110);
        for (let h = 0; h < e.maxHP; h++) {
          bubbles.fillStyle(h < e.hp ? 0xc6adcf : 0x3b3448, .9);
          bubbles.fillCircle(e.x - (e.maxHP - 1) * 5 + h * 10, top, 3);
        }
        if (e.action === "windup" && e.kind === "sentinel") {
          bubbles.lineStyle(2, 0xe0ad9c, reduced ? .65 : .55 + Math.sin(e.age * 18) * .2);
          root.NoxCombatFX.target(bubbles,e.jumpX,e.jumpY-3,130,22,.82);
          root.NoxCombatFX.warn(bubbles,e.x,e.y-40,e.jumpX,e.jumpY-3,.72);
        }
        if(e.kind==="sentinel"&&e.action==="leap")root.NoxCombatFX.target(bubbles,e.jumpX,e.jumpY,130,22,.9);
        if(e.kind==="artillery"&&e.action==="windup"){
          const angle=Math.atan2(e.aimY-38-(e.y-45),e.aimX-e.x),x=e.x+e.facing*26,y=e.y-40;
          for(const off of [0,-.09,.09])root.NoxCombatFX.warn(bubbles,x,y,x+Math.cos(angle+off)*265,y+Math.sin(angle+off)*265,off?.48:.9);
        }
        if(!open&&!e.shielded&&((e.kind==="artillery"&&e.action==="windup")||
            (e.kind==="parasite"&&e.action!=="recoil"))){
          bubbles.lineStyle(2,0xffadd6,.92);bubbles.strokeCircle(core.x,core.y,core.r);
        }
        if(e.kind==="parasite"&&e.action==="windup")root.NoxCombatFX.action(bubbles,"aura",core.x,core.y,63,63,.77);
        continue;
      }
      if (spider) {
        bubbles.lineStyle(2, 0x99c8b6, .65);
        bubbles.lineBetween(e.x, 65, e.x, e.y - 67);
      }

      for (let h = 0; h < e.maxHP; h++) {
        bubbles.fillStyle(h < e.hp ? 0xc6adcf : 0x3b3448, .9);
        bubbles.fillCircle(e.x - (e.maxHP - 1) * 5 + h * 10, head - 23, 3);
      }
      if (e.action === "windup") {
        bubbles.lineStyle(2, 0xe0ad9c, reduced ? .8 : .6 + Math.sin(e.age * 22) * .3);
        if (bat) {
          root.NoxCombatFX.warn(bubbles,e.x,e.y-20,e.targetX,e.targetY-12,.9);
          root.NoxCombatFX.target(bubbles,e.targetX,e.targetY-2,70,16);
        } else if (spider) {
          root.NoxCombatFX.warn(bubbles,e.x,e.y,e.x,e.targetY-5,.9);
          root.NoxCombatFX.target(bubbles,e.x,e.targetY-2,65,16);
        } else if (toad) {
          root.NoxCombatFX.warn(bubbles,e.x,e.y-10,e.targetX,e.targetY-10,.9);
          root.NoxCombatFX.target(bubbles,e.targetX,e.targetY-2,75,18);
        } else if (fish) {
          for (const angle of [-.16, 0, .16]) {
            const dx = e.aimX * Math.cos(angle) - e.aimY * Math.sin(angle);
            const dy = e.aimX * Math.sin(angle) + e.aimY * Math.cos(angle);
            root.NoxCombatFX.warn(bubbles,e.x+e.facing*18,e.y-35,e.x+e.facing*18+dx*150,e.y-35+dy*150,.85);
          }
        }
        else {
          root.NoxCombatFX.warn(bubbles,e.x,e.y-4,e.chargeTarget ?? e.x,e.y-4,.85);

        }
      }
    }
    for (const [i, b] of q.bubbles.entries()) {
      const alpha = b.cooldown ? .35 : .85;
      const done = room.bubbleSequence && i < q.bubbleProgress;
      const next = room.bubbleSequence && i === q.bubbleProgress;
      root.NoxProps.draw(bubbles,"bubble",b.x,b.y,56,56,{alpha:next?.95:alpha,depth:33,tint:done?0xc2ebbd:0xffffff});
      if (room.bubbleSequence) for (let dot = 0; dot <= i; dot++) {
        bubbles.fillStyle(0xd8f5d9, .9); bubbles.fillCircle(b.x + (dot - i / 2) * 8, b.y - 37, 2.5);
      }

    }
    for (const h of q.hazards) {
      const live = h.delay <= 0;
      // The spore column can hit airborne feet up to 85 units above the ground.
      bubbles.fillStyle(0xe4a2bd,live?.19:.055);
      bubbles.fillRect(h.x-h.radius,h.y-85,h.radius*2,85);
      for(const x of [h.x-h.radius,h.x+h.radius]){
        bubbles.lineStyle(1.5,0xe4a2bd,live?.78:.38);
        bubbles.lineBetween(x,h.y-85,x,h.y);
      }
      bubbles.lineStyle(live ? 3 : 1.5, live ? 0xe4a2bd : 0xb986aa, live ? .9 : .65);
      root.NoxCombatFX.target(bubbles,h.x,h.y-3,h.radius*2,live?22:12,live?.95:.6);
      if(live){
        const frame=reduced?1:Math.max(1,Math.min(3,1+Math.floor((.35-h.life)*9)));
        root.NoxCombatFX.draw(bubbles,`grotto-spore-impact-${frame}`,h.x,h.y-42.5,h.radius*2,85,0,.84,32);
      }
    }
    for (const wave of boss ? [] : q.groundWaves) {
      bubbles.lineStyle(3, 0xa5ddd1, .9);
      if(root.NoxCombatFX.action(bubbles,"wave",wave.x,wave.y-12,60,29,.9,wave.vx<0))continue;
      bubbles.beginPath(); bubbles.arc(wave.x, wave.y, 17, Math.PI, Math.PI * 2); bubbles.strokePath();
      bubbles.lineStyle(1, 0xd3f6df, .7); bubbles.lineBetween(wave.x - 22, wave.y - 1, wave.x + 22, wave.y - 1);
    }
    if (room.checkpoint) {
      root.NoxProps.checkpoint(bubbles,190,660,reduced);
    }
    for (const shot of boss ? [] : q.shots) {
      const lob = !!shot.gravity;
      const frame=reduced?1:1+Math.floor(q.time*12)%3;
      if(root.NoxCombatFX.draw(bubbles,`grotto-${lob?"spore-shot":"water-shot"}-${frame}`,shot.x,shot.y,lob?48:42,lob?48:42,0,1,32))continue;
      bubbles.fillStyle(lob ? 0xc08abf : 0x82d5d5, .45); bubbles.fillCircle(shot.x, shot.y, lob ? 13 : 10);
      bubbles.lineStyle(2, lob ? 0xf1b3d9 : 0xc3f5e8, .9); bubbles.strokeCircle(shot.x, shot.y, lob ? 13 : 10);
    }
    // Purely visual impact of a travelling water glob; the game model still
    // decides collision, damage and removal. Clear on any room/boss change.
    if(art.grottoShotRoom!==key||art.grottoShotState!==q||boss||q.time<(art.grottoShotTime||0)){
      art.grottoShotHistory=new Set();art.grottoSplashes=[];art.grottoShotRoom=key;art.grottoShotState=q;
    }
    art.grottoShotTime=q.time;
    if(!boss){
      const current=new Set(q.shots);
      for(const shot of art.grottoShotHistory||[]){
        if(!current.has(shot)&&!shot.gravity&&shot.life<=0&&shot.x>0&&shot.x<1440&&shot.y>0&&shot.y<810)
          art.grottoSplashes.push({x:shot.x,y:shot.y,start:q.time});
      }
      art.grottoShotHistory=current;
      art.grottoSplashes=art.grottoSplashes.filter(splash=>q.time-splash.start<.21);
      for(const splash of art.grottoSplashes){
        const age=q.time-splash.start,frame=reduced?1:Math.min(3,1+Math.floor(age*14.5));
        root.NoxCombatFX.draw(bubbles,`grotto-water-impact-${frame}`,splash.x,splash.y,49,36,0,1-age/.24,32);
      }
    }

    art.mechanism.clear();
    if(q.reserve) root.NoxProps.reservoir(art.mechanism,152,room.spawn.y,q.wait>0);
    [art.valve, art.extraValve].forEach((image, i) => {
      const b = q.valves[i]; image.setVisible(false);
      if (!b) return;
      root.NoxProps.draw(art.mechanism,b.active?"siphon-active":"siphon-dormant",b.x,b.y+8,73,76,{depth:19,tint:b.active?0xffffff:i&&!q.valves[0].active?0x89929a:0xffffff});
      // Active state is authored, not a coloured disk.
      const anchor = q.floats[0] || room.surfaces.reduce((best,f) => {
        const dist = t => Math.hypot(Math.max(t.x-b.x,0,b.x-t.x-t.width),t.y-b.y-32);
        return dist(f)<dist(best)?f:best;
      });
      const ax = Math.max(anchor.x+14, Math.min(b.x,anchor.x+anchor.width-14));
      // The valve has two feet and an empty centre. Tie each foot to
      // the actual load, even while the water level is changing.
      for(const side of [-1,1]){
        const x=b.x+side*22, y=b.y+41;
        const end=Math.max(anchor.x+6,Math.min(ax+side*16,anchor.x+anchor.width-6));
        root.NoxProps.siphonRoot(art.mechanism,x,y,end,anchor.y+12,b.active,side);
      }
    });
    const bank = room.surfaces.find(p => p.id === "bank-right");
    art.passage.setVisible(true)
      .setTexture(`lagoon-tunnel-${M.exitOpen(s) ? "open" : "blocked"}`)
      // Both tunnel textures end at pixel 299; their canvas includes transparent
      // padding underneath. Anchor the visible stone to the bank, not the canvas.
      .setPosition(boss ? bank.x : 1120, boss ? bank.y - 250 * 299 / 320 : bank.y - 300)
      .setDisplaySize(boss ? 250 : 320, boss ? 250 : 320);
  }
  root.NoxLagoon = { preload, create, render, bloodAura };
})(globalThis);
