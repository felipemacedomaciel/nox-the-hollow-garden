(function (root) {
  "use strict";
  const M = root.NoxModel;
  const KINDS = ["gosma-corrompida", "adaga-corrompida"];
  const texture = kind => M.ENEMIES[kind].texture;

  function paintDoor(c, open) {
    // Local 180×480 artwork; the inner left jamb meets the x=1280 barrier.
    const arch = () => {
      c.beginPath(); c.moveTo(24, 465); c.lineTo(24, 117);
      c.bezierCurveTo(24, 72, 54, 41, 88, 24);
      c.bezierCurveTo(122, 41, 152, 72, 152, 117); c.lineTo(152, 465);
    };
    c.save();
    arch(); c.closePath();
    const darkness = c.createLinearGradient(24, 0, 152, 0);
    darkness.addColorStop(0, "#020b10"); darkness.addColorStop(0.65, "#0b1e23");
    darkness.addColorStop(1, "#172c30");
    c.fillStyle = darkness; c.fill();
    c.save(); c.clip();
    if (open) {
      // Depth, distant threshold and indirect light replace the old UI arrow.
      for (let i = 0; i < 4; i++) {
        c.strokeStyle = `rgba(77,105,97,${0.19 - i * 0.035})`; c.lineWidth = 2;
        c.strokeRect(52 + i * 12, 115 + i * 28, 100, 350);
      }
      const light = c.createLinearGradient(0, 340, 0, 465);
      light.addColorStop(0, "rgba(140,165,130,0)");
      light.addColorStop(1, "rgba(140,165,130,0.18)");
      c.fillStyle = light; c.fillRect(26, 300, 125, 165);
    } else {
      // Heavy wrought iron with inset panels, rivets and a small central seal.
      const iron = c.createLinearGradient(24, 0, 152, 0);
      iron.addColorStop(0, "#15262c"); iron.addColorStop(0.48, "#293b3e");
      iron.addColorStop(0.52, "#14262b"); iron.addColorStop(1, "#24363a");
      c.fillStyle = iron; c.fillRect(24, 0, 128, 465);
      for (const left of [32, 96]) {
        for (const top of [139, 290]) {
          c.fillStyle = "#112329"; c.fillRect(left, top, 48, 130);
          c.strokeStyle = "#3b4e4d"; c.lineWidth = 1; c.strokeRect(left, top, 48, 130);
          c.beginPath(); c.moveTo(left + 5, top + 123);
          c.lineTo(left + 5, top + 6); c.lineTo(left + 41, top + 6);
          c.strokeStyle = "#0a1a20"; c.stroke();
        }
        for (let bar = 0; bar < 3; bar++) {
          c.strokeStyle = "#607168"; c.lineWidth = 1.5;
          c.beginPath(); c.moveTo(left + 10 + bar * 13, 52);
          c.lineTo(left + 10 + bar * 13, 124); c.stroke();
        }
      }
      c.fillStyle = "#101e24"; c.fillRect(84, 40, 6, 425);
      for (const y of [132, 280, 430]) {
        c.fillStyle = "#344547"; c.fillRect(25, y, 127, 8);
        for (const x of [33, 74, 100, 141]) {
          c.beginPath(); c.arc(x, y + 4, 1.7, 0, Math.PI * 2);
          c.fillStyle = "#6e7970"; c.fill();
        }
      }
      c.fillStyle = "#273038"; c.beginPath();
      c.moveTo(87, 242); c.lineTo(103, 260); c.lineTo(87, 280); c.lineTo(71, 260);
      c.closePath(); c.fill(); c.strokeStyle = "#796582"; c.lineWidth = 1; c.stroke();
      c.strokeStyle = "#b59bb8"; c.lineWidth = 1.3;
      c.beginPath(); c.moveTo(87, 252); c.lineTo(87, 267); c.stroke();
    }
    c.restore();
    arch(); c.strokeStyle = "#0a191e"; c.lineWidth = 24; c.stroke();
    arch(); c.strokeStyle = "#33464a"; c.lineWidth = 16; c.stroke();
    arch(); c.strokeStyle = "#53615b"; c.lineWidth = 1; c.stroke();
    // Individual arch stones, worn jamb blocks and moss tucked into joints.
    for (const side of [17, 145]) {
      for (let row = 0; row < 7; row++) {
        const y = 132 + row * 46;
        c.fillStyle = row % 3 ? "#293c40" : "#354648";
        c.fillRect(side, y, 14, 43);
        c.strokeStyle = "#101f25"; c.lineWidth = 1;
        c.beginPath(); c.moveTo(side, y); c.lineTo(side + 14, y + 1); c.stroke();
        if (row % 2 === 0) {
          c.fillStyle = "#3b5041";
          c.beginPath(); c.ellipse(side + 4, y + 3, 6, 2, -0.2, 0, Math.PI * 2); c.fill();
        }
      }
    }
    for (let stone = 0; stone < 9; stone++) {
      const angle = Math.PI + stone * Math.PI / 8;
      const x = 88 + Math.cos(angle) * 65, y = 115 + Math.sin(angle) * 81;
      c.strokeStyle = "#16282e"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - Math.cos(angle) * 7, y - Math.sin(angle) * 7);
      c.lineTo(x + Math.cos(angle) * 8, y + Math.sin(angle) * 8); c.stroke();
    }
    c.fillStyle = "#293e40"; c.fillRect(13, 460, 150, 6);
    c.strokeStyle = "#68796a"; c.lineWidth = 1;
    c.beginPath(); c.moveTo(14, 460); c.lineTo(163, 460); c.stroke();
    c.restore();
  }

  function preload(scene) {
    for (const def of Object.values(M.ENEMIES)) scene.load.spritesheet(def.texture, `assets/mobs/fase-1/${def.texture}/atlas.png`, {
      frameWidth: def.width, frameHeight: def.height,
    });
    for (const name of KINDS) scene.load.spritesheet(name, `assets/mobs/fase-1/${name}/atlas.png`, {
      frameWidth: name === KINDS[0] ? 416 : 480, frameHeight: name === KINDS[0] ? 272 : 480,
    });
  }

  function create(scene) {
    scene.platformSurface = root.NoxBackdrop.surface(scene,"room-platforms",1440,810);
    scene.add.image(0, 0, "room-platforms").setOrigin(0).setDepth(4);
    for (const open of [false, true]) {
      const key = open ? "journey-door-open" : "journey-door-closed";
      const canvas = scene.textures.createCanvas(key, 180, 480);
      paintDoor(canvas.context, open); canvas.refresh();
    }
    scene.exitDoor = scene.add.image(1256, 195, "journey-door-closed").setOrigin(0).setDepth(7);
    scene.roomAtmosphere = scene.add.graphics().setDepth(2);
    scene.corruptionCanvas = root.NoxBackdrop.surface(scene,"corruption-surface",1440,810);
    scene.corruptionImage = scene.add.image(0, 0, "corruption-surface").setOrigin(0).setDepth(3);
    scene.entranceGraphics = scene.add.graphics().setDepth(48);
    scene.journeyGraphics = scene.add.graphics().setDepth(8);
    scene.enemyGraphics = scene.add.graphics().setDepth(24);
    scene.roomLabel = scene.add.text(720, 62, "", root.NoxType.title()).setOrigin(0.5).setDepth(27);
    scene.routeLabel = scene.add.text(720, 748, "", root.NoxType.notice()).setOrigin(0.5).setDepth(45);
    scene.enemyImages = [];
    scene.shotImages = [];
    scene.puzzleLabel = scene.add.text(720, 98, "", root.NoxType.goal()).setOrigin(0.5).setDepth(27);
    scene.bulbLabels = M.BULBS.map((b, i) => scene.add.text(b.x, b.y - 31, ["I", "II", "III"][i], root.NoxType.hint("#e6d8ed","22px")).setOrigin(0.5).setDepth(27));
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
    if (s.lagoon) {
      scene.journeyGraphics.clear(); scene.enemyGraphics.clear(); scene.roomAtmosphere.clear();
      scene.entranceGraphics.clear();
      scene.enemyImages.forEach(image => image.setVisible(false));
      scene.shotImages.forEach(image => image.setVisible(false));
      scene.bulbLabels.forEach(label => label.setVisible(false));
      return;
    }
    const active = s.journey && !M.inBossRoom(s);
    scene.exitDoor.setPosition(1256, 195);
    scene.exitDoor.setVisible(active);
    const g = scene.journeyGraphics, markers = scene.enemyGraphics;
    g.clear(); markers.clear();
    scene.roomLabel.setText(active ? M.ROOMS[s.room].name : "");
    scene.routeLabel.setText(active && s.room !== M.CHECKPOINT_ROOM && M.exitOpen(s) ? "PASSAGEM ABERTA" : "");
    const room = active ? s.room : M.BOSS_ROOM;
    if (scene.journeyRoom !== room) {
      scene.journeyRoom = room;
      if (s.campaign) document.getElementById("chapter-label").textContent =
        `CAPÍTULO UM · ${room + 1} / ${M.ROOMS.length}`;
      const platforms = scene.platformSurface.context;
      platforms.clearRect(0, 0, 1440, 810);
      M.roomPlatforms(s).forEach((p, i) => root.NoxArena.paintPlatform(platforms, p, 34 + i * 23 + room * 7));
      scene.platformSurface.refresh();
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
      // The old floating decoration beam did not belong to the room architecture.
      // Sanctuary lighting is drawn by the shared bonfire prop.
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
      ? s.gateOpen ? "MECANISMO CONCLUÍDO" : q.plateActive ? "MECANISMO ATIVO" : ""
      : q ? `${q.progress}/3${s.gateOpen ? "   ·   ABERTA" : q.type === "resonance" && q.remaining > 0 ? `   ·   ${Math.ceil(q.remaining)}s` : ""}` : "");
    scene.bulbLabels.forEach(label => label.setVisible(q?.type === "sequence"));
    const enemies = active ? s.enemies : [];
    while (scene.enemyImages.length > enemies.length) scene.enemyImages.pop().destroy();
    enemies.forEach((e, i) => {
      if (!scene.enemyImages[i]) {
        scene.enemyImages[i] = scene.add.image(0, 0, texture(e.kind)).setDepth(20);
        scene.worldLayer.add(scene.enemyImages[i]); scene.worldLayer.sort("depth");
      }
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
        .setOrigin(0.5, 0.94).setScale(def.scale*root.NoxMobileArt.factor(texture(e.kind)))
        .setFlipX(e.facing > 0).setAlpha(alpha).setVisible(alpha > 0);
      if (dead) return;
      const headY = e.y - def.head;
      const open = M.enemyOpen(e);
      if (open) root.NoxArena.openingRing(markers, e.x, headY, Math.max(48,def.stompHalf*2-30));
      else root.NoxCombatFX.closed(markers,e.x,headY,Math.max(48,def.stompHalf*2-30),26);
      for (let h = 0; h < def.hp; h++) {
        markers.fillStyle(h < e.hp ? 0xc6adcf : 0x3b3448, 0.9);
        markers.fillCircle(e.x - (def.hp - 1) * 5 + h * 10, headY - 23, 3);
      }
      const fx=root.NoxCombatFX, pulse=reduced?.85:.73+Math.sin(e.age*15)*.13;
      if (e.action === "windup" && e.kind !== "fungo") {
        const range=e.kind==="larva"?620*.32:470*.5;
        fx.warn(markers,e.x,e.y-5,Math.max(160,Math.min(1250,e.x+e.facing*range)),e.y-5,pulse);
      }
      if (e.kind === "fungo" && ["windup","leap"].includes(e.action)) {
        fx.target(markers,e.targetX,658,100,18,pulse);
      }
      if (["shoot","throw"].includes(e.action) && !e.fired) {
        const x=e.x+e.facing*(elite?35:25), y=e.y-(elite?58:36);
        fx.warn(markers,x,y,x+e.aimX*300,y+e.aimY*300,pulse);
      }
      if(e.action==="charge")fx.action(markers,"slash",e.x+e.facing*35,e.y-34,75,58,.75,e.facing<0);
      if(e.kind==="fungo"&&e.action==="recover"&&e.age<.22)fx.target(markers,e.x,e.y-3,115,29,1-e.age/.22);
      if((e.action==="shoot"||e.action==="throw")&&e.fired&&e.age<.68)fx.action(markers,"slash",e.x+e.facing*35,e.y-(elite?58:36),39,27,.48,e.facing<0);
    });
    const shots = active ? s.projectiles : [];
    while (scene.shotImages.length > shots.length) scene.shotImages.pop().destroy();
    shots.forEach((q, i) => {
      const dagger = q.kind === "dagger", key = dagger ? KINDS[1] : KINDS[0];
      if (!scene.shotImages[i]) {
        scene.shotImages[i] = scene.add.image(0, 0, key).setDepth(22);
        scene.worldLayer.add(scene.shotImages[i]); scene.worldLayer.sort("depth");
      }
      const im=scene.shotImages[i];
      im.setPosition(q.x,q.y);
      if(q.impact){
        im.setTexture(key,dagger?Math.floor(q.age*12)%4:2+Math.min(1,Math.floor(q.impact*10))).setScale(.19*root.NoxMobileArt.factor(key))
          .setRotation(0).setFlipX(q.vx>0).setAlpha(Math.max(0,1-q.impact*4)).clearTint();
      }else{
        const pulse=1+.045*Math.sin(q.age*20);
        im.setTexture(dagger?"combat-dagger-shot":"combat-spore-shot").setDisplaySize(dagger?55:44*pulse,dagger?26:44*pulse)
          .setRotation(dagger?Math.atan2(q.vy,q.vx):q.age*.7).setFlipX(false).setOrigin(.5).setAlpha(1).setTint(dagger?0xe9dadc:0xe9d6ef);
      }
    });
    if (!active) return;
    // Exit architecture stays outside combat space; a closed gate spans the
    // full playable height and matches the model's x=1280 barrier.
    const open = M.exitOpen(s);
    scene.exitDoor.setTexture(open ? "journey-door-open" : "journey-door-closed");
    if (["sequence", "resonance"].includes(s.puzzle?.type)) {
      const f = M.PUZZLE_PLATFORM;
      root.NoxProps.conduit(g,[[M.BULB.x,f.y+17],[870,f.y+28],[1240,f.y+28],[1290,500]],s.gateOpen,.76);
      M.BULBS.forEach((b, i) => {
        const resonance = s.puzzle.type === "resonance";
        const ready = resonance && s.puzzle.active.every(Boolean) && s.enemies.every(e => e.hp <= 0);
        const lit = resonance ? i === 1 ? s.gateOpen || ready : s.puzzle.active[i === 0 ? 0 : 1]
          : s.puzzle.order.slice(0, s.puzzle.progress).includes(i);
        if (resonance) {
          root.NoxProps.conduit(g,[[b.x,b.y+22],[b.x+4,610],[M.BULB.x,610]],lit,.65);
          if (i === 1) {
            // The central relay shares the illustrated pod; its state remains explicit.
            if (!ready && !s.gateOpen) {
              g.lineStyle(1.5, 0x80608f, 0.5);
              for (const enemy of s.enemies.filter(e => e.hp > 0)) {
                root.NoxProps.conduit(g,[[b.x,b.y+22],[enemy.x,enemy.y-M.ENEMIES[enemy.kind].head]],false,.55);
              }
            }
          }
        }
        const floor=i===1?444:552, h=floor-b.y+7;
        root.NoxProps.draw(g,lit?"bulb-open":"bulb-closed",b.x,floor-h/2,Math.max(44,h*.81),h,{depth:12});
      });
    }
    if (s.puzzle?.type === "counterweight") renderCounterweight(g, s);
    if ([M.CHECKPOINT_ROOM, M.REST_ROOM].includes(s.room)) {
      const x = s.room === M.REST_ROOM ? 190 : 290;
      root.NoxProps.checkpoint(g,x,660,reduced);
    }
  }

  function renderCounterweight(g, s) {
    const q = s.puzzle, c = M.COUNTERWEIGHT;
    // One heavy seed, one pressure plate and an actual moving lift.
    root.NoxProps.draw(g,"plate",c.plateX,655,92,13,{depth:10,tint:q.plateActive?0xbce8b9:0xffffff});
    root.NoxProps.conduit(g,[[c.plateX,674],[850,674],[850,220],[c.liftX+c.liftWidth,220]],q.plateActive);
    for (const x of [c.liftX + 12, c.liftX + c.liftWidth - 12]) {
      g.lineStyle(2, 0x8a7a96, 0.7); root.NoxProps.conduit(g,[[x,220],[x,q.liftY]],q.plateActive,.85);
      g.strokeCircle(x, 220, 12);
    }
    root.NoxProps.draw(g,"plate",c.liftX+c.liftWidth/2,q.liftY+10,c.liftWidth,21,{depth:10,tint:q.plateActive?0xbce8b9:0xffffff});
    root.NoxProps.draw(g,"crate",q.crateX,619,64,82,{depth:12});
    const b = c.core;
    root.NoxProps.conduit(g,[[b.x,b.y+13],[b.x,c.ledge.y],[1250,c.ledge.y],[1290,490]],s.gateOpen,.8);
    if(!q.coreBroken)root.NoxProps.draw(g,"crystal",b.x,b.y+11,47,63,{depth:12});
  }

  root.NoxJourney = { preload, create, render };
})(globalThis);
