(function (root) {
  "use strict";
  // Seventeen-room grotto chapter with its own checkpoints and reward.
  const PLAN = Object.freeze([
    ["Margem das lanternas", "Água rasa e aproximação da gruta"],
    ["Canal da seiva fria", "Correnteza e travessia elevada"],
    ["Comporta das micorrizas", "Sangue, nível da água e subida"],
    ["Jardim de nenúfares", "Travessia entre apoios móveis"],
    ["Câmara dos sifões", "Desviar o fluxo para abrir rotas"],
    ["Abrigo das brânquias", "Refúgio e checkpoint"],
    ["Galeria das gotas", "Combate aéreo sobre a água"],
    ["Raízes de contracorrente", "Rotas contra e a favor do fluxo"],
    ["Cisterna partida", "Romper a couraça da Sentinela"],
    ["Espelho dos esporos", "Combate e mecanismo a distância"],
    ["Pulmão da gruta", "Interromper a rajada de seiva"],
    ["Alento sob as pedras", "Segundo refúgio"],
    ["Dutos afogados", "Sifão de entrada e combate sobre a água"],
    ["Cascata das vozes", "Correntes e sequência de patamares"],
    ["Bacia rubra", "Combinação de água, sangue e combate"],
    ["Última margem", "Checkpoint antes do encontro final"],
    ["Coração do lago", "Axolote ancestral e Contra-Maré"],
  ].map(([name, purpose]) => Object.freeze({ name, purpose })));
  const solid = (id, x, y, width) => Object.freeze({
    id, x: id === "bank-left" ? 0 : x, y,
    width: id === "bank-left" ? width + x : id === "bank-right" ? 1440 - x : width,
    solid: true,
  });
  const ledge = (id, x, y, width) => Object.freeze({ id, x, y, width });
  const ROOMS = Object.freeze([
    {
      ...PLAN[0], water: { x: 337, width: 613, level: 700, current: 0 },
      surfaces: [solid("bank-left", 62, 660, 275),
        ledge("shore-shelf-a", 410, 600, 150), ledge("shore-shelf-b", 650, 570, 150),
        ledge("shore-shelf-c", 870, 600, 120),
        solid("bank-right", 950, 660, 428)],
      floats: [], spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[1], water: { x: 315, width: 825, level: 700, current: -75 },
      // Deep channel: the elevated shelves are the only crossing. No submerged
      // shoal or decorative/moving raft may add collision here.
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 1140, 660, 238),
        ledge("channel-shelf-a", 380, 590, 140),
        ledge("channel-shelf-b", 650, 550, 140),
        ledge("channel-shelf-c", 920, 590, 140)],
      floats: [], mobs: [["spore-bat", 725, 435]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[2], water: { x: 490, width: 630, level: 710, raised: 600, current: 25 },
      surfaces: [solid("bank-left", 62, 660, 288), solid("step-left", 350, 560, 140),
        ledge("high-ledge", 900, 480, 220), solid("bank-right", 1120, 480, 188)],
      floats: [{ id: "lift-raft", x: 660, width: 190, offset: 21, drift: 0 }],
      valve: Object.freeze({ x: 620, y: 526 }), spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[3], water: { x: 315, width: 625, level: 700, current: 35 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 940, 660, 438),
        ledge("garden-shelf-a", 365, 600, 155), ledge("garden-shelf-b", 640, 550, 160),
        ledge("garden-shelf-c", 910, 590, 145)],
      floats: [], bubbles: [{ x: 565, y: 560 }, { x: 855, y: 535 }],
      bubbleSequence: true, mobs: [["fungal-fish", 680, 705], ["armored-snail", 1080, 660]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[4], water: { x: 315, width: 635, level: 700, current: -65 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 950, 660, 428),
        ledge("siphon-shelf-a", 375, 600, 155), ledge("siphon-shelf-b", 650, 550, 155),
        ledge("siphon-shelf-c", 910, 590, 145)],
      floats: [], valves: [{ x: 340, y: 627 }, { x: 1100, y: 557 }],
      mobs: [["fungal-fish", 750, 705], ["armored-snail", 1090, 660]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[5], water: { x: 440, width: 560, level: 700, current: 0 },
      surfaces: [solid("bank-left", 62, 660, 378),
        ledge("shelter-shelf-a", 490, 600, 150), ledge("shelter-shelf-b", 730, 600, 150),
        solid("bank-right", 1000, 660, 378)],
      floats: [], checkpoint: true, spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[6], water: { x: 315, width: 810, level: 700, current: 20 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 1125, 660, 253),
        ledge("drop-shelf-a", 375, 610, 150), ledge("drop-shelf-b", 640, 530, 170),
        ledge("drop-shelf-c", 910, 600, 145)],
      floats: [], mobs: [["mycelium-spider", 710, 345], ["fungal-fish", 890, 705]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[7], water: { x: 315, width: 810, level: 700, current: -55 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 1125, 660, 253),
        ledge("root-shelf-a", 365, 605, 145), ledge("root-shelf-b", 625, 565, 160),
        ledge("root-shelf-c", 910, 620, 145)],
      floats: [], bubbles: [{ x: 850, y: 620 }], mobs: [["fungal-toad", 1250, 660]], spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[8], checkpoint: true, water: { x: 315, width: 320, level: 700, current: -20 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 635, 660, 743),
        ledge("citadel-shelf-a", 370, 600, 145), ledge("citadel-shelf-b", 535, 625, 100)],
      floats: [], reactiveGate: true, mobs: [["sentinel", 1050, 660]], spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[9], water: { x: 315, width: 350, level: 700, current: 20 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 665, 660, 713),
        ledge("mirror-shelf-a", 370, 600, 145), ledge("mirror-shelf-b", 545, 610, 120)],
      floats: [], reactiveGate: true, mobs: [["parasite", 1050, 660]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[10], water: { x: 315, width: 300, level: 700, current: -25 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 615, 660, 763),
        ledge("lung-shelf-a", 365, 605, 150), ledge("lung-shelf-b", 520, 620, 95)],
      floats: [], reactiveGate: true, mobs: [["artillery", 1050, 660]], spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[11], water: { x: 440, width: 560, level: 700, current: 0 },
      surfaces: [solid("bank-left", 62, 660, 378),
        ledge("alento-shelf-a", 490, 600, 150), ledge("alento-shelf-b", 730, 600, 150),
        solid("bank-right", 1000, 660, 378)],
      floats: [], checkpoint: true, spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[12], water: { x: 315, width: 810, level: 700, current: 45 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 1125, 660, 253),
        ledge("duct-shelf-a", 375, 600, 155), ledge("duct-shelf-b", 640, 555, 160),
        ledge("duct-shelf-c", 910, 595, 150)],
      floats: [], valve: { x: 340, y: 627 }, mobs: [["spore-bat", 700, 430], ["fungal-fish", 850, 705]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[13], water: { x: 315, width: 810, level: 700, current: -65 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 1125, 660, 253),
        ledge("cascade-shelf-a", 365, 600, 160), ledge("cascade-shelf-b", 640, 550, 165),
        ledge("cascade-shelf-c", 910, 595, 150)],
      floats: [], bubbles: [{ x: 565, y: 560 }, { x: 855, y: 535 }],
      bubbleSequence: true, mobs: [["mycelium-spider", 710, 345], ["fungal-toad", 1250, 660]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[14], water: { x: 315, width: 320, level: 700, current: -20 },
      surfaces: [solid("bank-left", 62, 660, 253), solid("bank-right", 635, 660, 743),
        ledge("basin-shelf-a", 370, 600, 145), ledge("basin-shelf-b", 535, 625, 100)],
      // Keep the first bulb in front of the shelf so a shot from the bank
      // reaches it before the projectile meets the shelf underside.
      floats: [], valves: [{ x: 345, y: 627 }, { x: 820, y: 610 }],
      reactiveGate: true, mobs: [["parasite", 900, 650], ["artillery", 1120, 660]],
      spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[15], water: { x: 440, width: 560, level: 700, current: 0 },
      surfaces: [solid("bank-left", 62, 660, 378),
        ledge("last-shelf-a", 490, 600, 150), ledge("last-shelf-b", 730, 600, 150),
        solid("bank-right", 1000, 660, 378)],
      floats: [], checkpoint: true, spawn: { x: 130, y: 660 },
    },
    {
      ...PLAN[16], water: { x: 250, width: 940, level: 720, current: 0 },
      surfaces: [solid("bank-left", 0, 660, 250), solid("bank-right", 1190, 660, 250),
        ledge("heart-shelf-a", 260, 630, 280), ledge("heart-shelf-b", 580, 610, 280),
        ledge("heart-shelf-c", 900, 630, 280)],
      floats: [], mobs: [], spawn: { x: 130, y: 660 },
    },
  ].map(room => Object.freeze({ ...room, water: Object.freeze(room.water),
    surfaces: Object.freeze(room.surfaces), floats: Object.freeze(room.floats.map(Object.freeze)) })));
  const approach = (v, target, amount) => v + Math.sign(target - v) * Math.min(Math.abs(target - v), amount);
  const AXO_HEAD = 120, AXO_WIDTH = 300, EXIT_GATE_X = 1280;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const emit = (s, type, x, y, extra = {}) => s.events.push({ type, x, y, ...extra });

  const EXTRA_SHIELD_DELAY = 14;
  function consumeShield(p) {
    if (p.bloodUnlocked && p.extraShield) p.extraShield = false;
    else p.hp--;
    if (p.bloodUnlocked) p.extraShieldCooldown = EXTRA_SHIELD_DELAY;
  }

  function enter(s, index = 0) {
    const firstUnlock = !s.player.bloodUnlocked;
    const room = ROOMS[index];
    if (!room) throw new Error(`Sala da gruta ainda não implementada: ${index + 1}`);
    const floats = room.floats.map(f => ({ ...f, homeX: f.x, y: room.water.level - f.offset }));
    const definitions = room.mobs || (index === 0 ? [["armored-snail", 1075, 660], ["fungal-fish", 600, 705]] : []);
    const bank = room.surfaces.find(f => f.id === "bank-right");
    const mobs = definitions.map(([kind, x, y]) => {
      const maxX = kind === "armored-snail" ? EXIT_GATE_X - 90 : room.reactiveGate ? 1310 : 1360;
      const spawnX = kind === "armored-snail" ? Math.min(x, maxX) : x;
      return { kind, x: spawnX, y, home: spawnX, homeY: y,
        minX: bank.x + (kind === "armored-snail" ? 53 : room.reactiveGate ? 70 : 23), maxX,
        patrolDir: -1, armorBroken: false, bloodSealed: kind === "parasite" || kind === "artillery", hp: ({ sentinel: 4, parasite: 4, artillery: 5, "armored-snail": 3 })[kind] || 2,
        maxHP: ({ sentinel: 4, parasite: 4, artillery: 5, "armored-snail": 3 })[kind] || 2, hurt: 0, age: 0, deathTime: 0,
        facing: -1, reacted: false, breakTime: 0, shielded: false, action: "patrol", timer: kind === "fungal-fish" ? 1.5 : 1 };
    });
    const bubbles = (room.bubbles || (index === 1 ? [{ x: 565, y: 525 }] : []))
      .map(b => ({ ...b, cooldown: 0 }));
    const valves = (room.valves || (room.valve ? [room.valve] : [])).map(v => ({ ...v, active: false }));
    s.lagoon = { room: index, time: 0, level: room.water.level, target: room.water.level,
      current: room.water.current, valveActive: false, valves, bubbleProgress: 0,
      floats, bubbles, mobs, shots: [], groundWaves: [], hazards: [], surfaces: [...room.surfaces, ...floats],
      safe: { x: room.spawn.x, y: room.spawn.y, id: "bank-left" }, wasWet: false, complete: false };
    if (index === 16) s.lagoon.axolote = { x: 720, y: 610, hp: 12, maxHP: 12,
      phase: 1, action: "intro", timer: 3.6, age: 0, cycle: 0, shield: false, hurt: 0, revealed: false, facing: -1 };
    if (firstUnlock || room.checkpoint) { s.player.extraShield = true; s.player.extraShieldCooldown = 0; }
    s.lagoonCheckpoint = room.checkpoint ? index : (s.lagoonCheckpoint || 0);
    if (room.checkpoint) {
      // An explicit refuge restores resources once on entry and anchors retry.
      s.player.hp = 5; s.player.blood = 100;
      s.player.dashCooldown = s.player.spitCooldown = 0;
      emit(s, "lagoonCheckpoint", room.spawn.x, room.spawn.y);
    }
    s.journey = false; s.reward = null;s.abilityReward=null; s.puzzle = null; s.entrance = null;
    s.enemies = []; s.projectiles = []; s.bloodShots = []; s.waves = []; s.intro = 0;
    s.boss.hp = 0; s.boss.action = "dying"; s.boss.deathTime = 2.3;
    Object.assign(s.player, { x: room.spawn.x, y: room.spawn.y, previousY: room.spawn.y,
      vx: 0, vy: 0, facing: 1, grounded: true, coyote: 0.11, jumpBuffer: 0,
      dropThroughY: null, dashTime: 0, dashActive: false, knockback: 0, invulnerable: 0.8,
      stepDistance: 0, spitTime: 0, wet: false, bloodUnlocked: true,parryTime:0,parryPoseTime:0,airJumpUsed:false });
    emit(s, "lagoonRoom", room.spawn.x, room.spawn.y, { room: index });
  }
  const room = s => ROOMS[s.lagoon.room];
  const platforms = s => s.lagoon.surfaces;
  const roomPlatforms = s => room(s).surfaces;
  const waterY = s => s.lagoon.level;
  const exitOpen = s => (!s.lagoon.axolote || s.lagoon.axolote.action === "defeated" && s.player.parryUnlocked) && s.lagoon.mobs.every(e => e.hp <= 0) &&
    (!s.lagoon.valves.length || s.lagoon.valveActive &&
    Math.abs(s.lagoon.level - s.lagoon.target) < 1) &&
    (!room(s).bubbleSequence || s.lagoon.bubbleProgress >= s.lagoon.bubbles.length);
  function contact(s, p) {
    const w = room(s).water;
    return p.x > w.x && p.x < w.x + w.width && p.y > waterY(s) + 8
      ? { current: s.lagoon.current, depth: p.y - waterY(s) } : null;
  }
  function before(s, dt) {
    const q = s.lagoon, p = s.player;
    // One emergency shot at the dry entrance, only while a lock needs it.
    q.reserve = p.blood <= 25 && (q.valves.some(v => !v.active) || q.mobs.some(bloodShield));
    if (q.reserve && p.grounded && p.x < 215 && p.y === room(s).spawn.y && !p.spitTime) {
      q.wait = (q.wait || 0) + dt;
      if (q.wait >= 1) { p.blood = 26; q.wait = 0; emit(s,"towerRefill",p.x,p.y-32); }
    } else q.wait = 0;
    q.time += dt; q.level = approach(q.level, q.target, 55 * dt);
    for (const b of q.bubbles) b.cooldown = Math.max(0, b.cooldown - dt);
    q.floats.forEach((f, i) => {
      const x = f.x, y = f.y;
      f.previousY = y;
      f.x = f.homeX + Math.sin(q.time * 0.7 + i * 1.4) * f.drift;
      f.y = q.level - f.offset + Math.sin(q.time * 1.1 + i) * 2;
      if (p.grounded && Math.abs(p.y - y) < 0.25 && p.x + 19 > x && p.x - 19 < x + f.width) {
        p.x += f.x - x; p.y += f.y - y;
        f.previousY = f.y; // rider is already in the new reference frame
      }
    });
  }
  // Blood can interrupt a pattern. Each creature also opens after its own attack cycle.
  const REACTIVE = ["sentinel", "parasite", "artillery"];
  const mobOpen = e => e.hp > 0 && e.hurt <= 0 && !e.shielded &&
    (e.kind !== "sentinel" || e.armorBroken) && !e.bloodSealed && e.action === "recover";
  const stompReach = { sentinel: 80, parasite: 56, artillery: 56, "spore-bat": 55,
    "mycelium-spider": 44, "fungal-toad": 53, "fungal-fish": 51, "armored-snail": 58 };
  const stompHalf = e => stompReach[e.kind] ?? 43;
  const mobHeight = e => e.kind === "spore-bat" && ["recover","recoil"].includes(e.action) ? 43 : ({ sentinel: 115, parasite: 90, artillery: 78, "fungal-fish": 48, "armored-snail": 62 }[e.kind] || 55);
  const mobHead = e => e.y - mobHeight(e);
  const mobHalf = e => ({sentinel:68,parasite:44,artillery:38,"spore-bat":40,"mycelium-spider":35,"fungal-toad":43,"fungal-fish":36,"armored-snail":43}[e.kind] || 43);
  const axoHeadX = b => b.x + b.facing * 45;
  // This visual marks protection that needs a direct blood shot.
  const bloodShield = e => !!e && e.hp > 0 &&
    (e.kind === "sentinel" ? !e.armorBroken && !e.shielded : e.bloodSealed === true || e.shield === true);
  function dashTouches(p, e, half, height) {
    return p.dashActive && e.lastDashHit !== p.dashSerial &&
      Math.max(p.dashPreviousX, p.x) + 19 >= e.x - half &&
      Math.min(p.dashPreviousX, p.x) - 19 <= e.x + half &&
      // Include the visible head and Nox’s foot span, including an air dash
      // just above the enemy, while keeping misses above the marker harmless.
      p.y >= e.y - height - 24 && p.y - 88 <= e.y + 5;
  }
  // A damaging dash ends at the near edge of a surviving target. A lethal
  // strike leaves velocity and duration untouched, so Nox can pass through.
  function stopDashOnHit(p, x, half, remainingHP) {
    if (!p.dashActive || remainingHP <= 0) return false;
    const direction = Math.sign(p.vx) || p.facing || 1;
    const edge = x - direction * (half + 19);
    // Never move farther than the original movement segment, including when
    // the target moved into Nox or the dash started already overlapping it.
    p.x = direction > 0
      ? Math.min(p.x, Math.max(p.dashPreviousX, edge))
      : Math.max(p.x, Math.min(p.dashPreviousX, edge));
    p.vx = 0;
    p.dashTime = 0;
    p.dashActive = false;
    p.invulnerable = Math.max(p.invulnerable || 0, .25);
    return true;
  }
  // A gold boss opening is a narrow surface. Use the swept horizontal span
  // and the visible height of Nox, excluding passes entirely below the mark.
  function dashOpening(p, x, y, half) {
    return p.dashActive && p.y >= y - 12 && p.y - 75 <= y + 8 &&
      Math.max(p.dashPreviousX, p.x) + 19 >= x - half &&
      Math.min(p.dashPreviousX, p.x) - 19 <= x + half;
  }
  function reactiveCore(e) {
    if (e.kind === "sentinel") return { x: e.x + e.facing * 35, y: e.y - 50, r: 12 };
    if (e.kind === "parasite") return { x: e.x + e.facing * 24, y: e.y - 45, r: 19 };
    return { x: e.x - e.facing * 18, y: e.y - 56, r: 15 };
  }
  function sentinelPrepare(s, e, delay) {
    const p = s.player;
    const floors = s.lagoon.surfaces.filter(f => f.id !== "bed" && f.width >= 90);
    const choices = floors.map(f => {
      const margin = Math.min(55, f.width * .23);
      const x = clamp(p.x, f.x + margin, f.x + f.width - margin);
      const dy = f.y - e.y, disc = 740 ** 2 + 3000 * dy;
      const duration = disc >= 0 ? (740 + Math.sqrt(disc)) / 1500 : 0;
      return { x, y: f.y, duration, score: Math.abs(x - p.x) + Math.abs(f.y - p.y) * .65 + Math.abs(x - e.x) * .12 };
    }).filter(t => t.duration > 0 && Math.abs(t.x - e.x) <= 560 * t.duration);
    choices.sort((a, b) => a.score - b.score);
    const t = choices[0];
    if (!t) return false;
    e.jumpStartX = e.x; e.jumpStartY = e.y; e.jumpX = t.x; e.jumpY = t.y;
    e.jumpDuration = t.duration; e.facing = t.x < e.x ? -1 : 1;
    mobAction(e, "windup", delay);
    emit(s, "enemyWarning", e.x, e.y - 95);
    return true;
  }
  function updateSentinel(s, e, dt) {
    const p = s.player;
    e.armorBreakTime = Math.max(0, (e.armorBreakTime || 0) - dt);
    if (e.action === "leap") {
      const t = clamp(e.age / e.jumpDuration, 0, 1);
      const elapsed = t * e.jumpDuration;
      e.x = e.jumpStartX + (e.jumpX - e.jumpStartX) * t;
      e.y = e.jumpStartY - 740 * elapsed + 750 * elapsed ** 2;
      if (e.timer <= 0 || t >= 1) {
        e.x = e.jumpX; e.y = e.jumpY;
        if (++e.charges >= 2 || !sentinelPrepare(s, e, .3)) mobAction(e, "recover", 1.05);
        emit(s, "enemySlam", e.x, e.y);
      }
      return;
    }
    if (e.action === "recover" || e.action === "recoil") {
      if (e.timer <= 0) mobAction(e, "patrol", .18);
      return;
    }
    if (e.action === "windup") {
      if (e.timer <= 0) mobAction(e, "leap", e.jumpDuration);
      return;
    }
    // Walk on the current support while tracking Nox, then leap to a reachable platform.
    const floor = s.lagoon.surfaces.find(f => Math.abs(f.y - e.y) < 1 && e.x >= f.x && e.x <= f.x + f.width);
    if (floor) {
      const direction = Math.sign(p.x - e.x) || e.facing;
      const next = clamp(e.x + direction * 175 * dt, floor.x + 28, floor.x + floor.width - 28);
      e.x = next; e.facing = direction;
    }
    if (e.timer <= 0 && Math.abs(p.x - e.x) < 620 && Math.abs(p.y - e.y) < 320) {
      e.charges = 0; e.facing = p.x < e.x ? -1 : 1;
      if (!sentinelPrepare(s, e, .42)) mobAction(e, "recover", 1.05);
    }
  }
  function updateReactive(s, e, dt) {
    const q = s.lagoon, p = s.player;
    if (e.kind === "sentinel") { updateSentinel(s, e, dt); return; }
    e.breakTime = Math.max(0, e.breakTime - dt);
    if (e.breakTime > 0) {
      if (e.action === "recoil" && e.timer > 0) return;
      if (e.action !== "recover") mobAction(e, "recover", e.breakTime);
      return;
    }
    if (e.action === "recover" || e.action === "recoil") {
      if (e.timer <= 0) mobAction(e, "patrol", .65);
      return;
    }
    if (e.action === "patrol") {
      if (e.kind === "parasite") {
        e.x = e.home + Math.sin(q.time * .8) * 45;
        e.y = e.homeY + Math.sin(q.time * 1.6) * 8;
      } else {
        const left = Math.max(e.minX, e.home - 110);
        const right = Math.min(e.maxX, e.home + 110);
        e.x += e.patrolDir * 35 * dt;
        if (e.x <= left || e.x >= right) e.patrolDir *= -1;
        e.x = clamp(e.x, left, right);
        e.facing = Math.abs(p.x - e.x) < 440 ? (p.x < e.x ? -1 : 1) : e.patrolDir;
      }
      if (e.timer <= 0 && Math.abs(p.x - e.x) < (e.kind === "parasite" ? 420 : 380) && Math.abs(p.y - e.y) < 180) {
        e.facing = p.x < e.x ? -1 : 1;
        e.aimX = p.x; e.aimY = p.y;
        e.charges = 0; e.fired = 0;
        mobAction(e, "windup", 1.1);
        emit(s, "enemyWarning", e.x, e.y - 95);
      }
    } else if (e.action === "windup" && e.timer <= 0) {
      if (e.kind === "parasite") {
        // Two delayed eruptions threaten the landing area and its escape route.
        const floors = q.surfaces.filter(f => f.solid && f.width > 100);
        for (const offset of [-95, 95]) {
          const target = e.aimX + offset;
          const floor = floors.reduce((best, f) => !best ||
            Math.abs(clamp(target, f.x + 35, f.x + f.width - 35) - target) <
            Math.abs(clamp(target, best.x + 35, best.x + best.width - 35) - target) ? f : best, null);
          if (floor) q.hazards.push({
            x: clamp(target, floor.x + 35, floor.x + floor.width - 35),
            y: floor.y, delay: offset < 0 ? .65 : 1.05, life: .32, radius: 48,
          });
        }
        mobAction(e, "pulse", 1.25);
      } else {
        const dx = e.aimX - e.x, dy = e.aimY - 38 - (e.y - 45), n = Math.hypot(dx, dy) || 1;
        e.aimVX = dx / n; e.aimVY = dy / n;
        mobAction(e, "attack", 1.35);
      }
    } else if (e.action === "pulse" && e.timer <= 0) {
      mobAction(e, "recover", 1.5);
    } else if (e.action === "attack") {
      while (e.fired < 5 && e.age >= e.fired * .24) {
        if (e.fired < 3) {
          const angle = [0, -.09, .09][e.fired], c = Math.cos(angle), z = Math.sin(angle);
          q.shots.push({ x: e.x + e.facing * 26, y: e.y - 40,
            vx: (e.aimVX * c - e.aimVY * z) * 405,
            vy: (e.aimVX * z + e.aimVY * c) * 405, life: 2.4 });
        } else {
          const x = e.x + e.facing * 26, y = e.y - 40, duration = .94;
          const targetX = clamp(e.aimX + (e.fired === 3 ? -65 : 65), e.minX, e.maxX);
          q.shots.push({ x, y, vx: (targetX - x) / duration,
            vy: (e.y - y - .5 * 650 * duration ** 2) / duration, gravity: 650, life: 2.4 });
        }
        e.fired++;
      }
      if (e.timer <= 0) mobAction(e, "recover", 1.25);
    }
  }
  function mobAction(e, action, timer) { e.action = action; e.timer = timer; e.age = 0; }
  function woundMob(s, e, type, y) {
    e.hp--; e.hurt = .45;
    emit(s, type, e.x, y);
    e.dashContactGrace = Math.max(e.dashContactGrace || 0, .28);
    if (e.hp <= 0) { e.reacted = true; s.kills++; emit(s, "enemyDeath", e.x, y); }
    else {
      // A hit ends the opening, so a stationary player cannot chain stomps.
      mobAction(e, "recoil", .55);
      emit(s, "enemyRetreat", e.x, y);
    }
  }
  // The bat fixes a landing point on a real surface before diving. It returns
  // to flight continuously after an exposed recovery, never floating at impact.
  function updateBat(s, e, dt, damage, restore) {
    const p = s.player, previousY = e.y, previousHeight = mobHeight(e);
    if (e.action === "patrol") {
      const tx = e.home + Math.sin(s.lagoon.time * .8) * 85;
      const ty = e.homeY + Math.sin(s.lagoon.time * 1.5) * 10;
      e.x = approach(e.x, tx, 100 * dt); e.y = approach(e.y, ty, 45 * dt);
      e.facing = p.x < e.x ? -1 : 1;
      if (e.timer <= 0 && Math.abs(p.x - e.x) < 430) {
        const surfaces = platforms(s).filter(f => f.y >= e.y + 65);
        const floor = surfaces.reduce((best, f) => {
          const x = clamp(p.x, f.x + 22, f.x + f.width - 22);
          const score = Math.abs(x - p.x) + Math.abs(f.y - p.y) * .4;
          return !best || score < best.score ? { floor: f, x, score } : best;
        }, null);
        if (floor) {
          e.targetX = floor.x; e.targetY = floor.floor.y;
          e.startX = e.x; e.startY = e.y;
          e.facing = e.targetX < e.x ? -1 : 1;
          mobAction(e, "windup", .85); emit(s, "enemyWarning", e.x, e.y - 55);
        }
      }
    } else if (e.action === "windup" && e.timer <= 0) {
      e.diveDuration = clamp(Math.hypot(e.targetX - e.x, e.targetY - e.y) / 520, .35, .95);
      mobAction(e, "dive", e.diveDuration);
    } else if (e.action === "dive") {
      const t = clamp(e.age / e.diveDuration, 0, 1);
      e.x = e.startX + (e.targetX - e.startX) * t;
      e.y = e.startY + (e.targetY - e.startY) * t;
      if (t >= 1) { mobAction(e, "recover", 1.45); emit(s, "enemySlam", e.x, e.y); }
    } else if (e.action === "recover" && e.timer <= 0 || e.action === "recoil" && e.timer <= 0) {
      mobAction(e, "return", 0);
    } else if (e.action === "return") {
      e.x = approach(e.x, e.home, 170 * dt); e.y = approach(e.y, e.homeY, 160 * dt);
      if (Math.abs(e.x - e.home) < 1 && Math.abs(e.y - e.homeY) < 1) mobAction(e, "patrol", .65);
    }
    const head = mobHead(e), previousHead = previousY - previousHeight;
    if (Math.abs(p.x - e.x) <= stompHalf(e) && p.vy > 0 && p.previousY <= previousHead + 8 &&
        p.y >= head - 2 && p.y < head + 32) {
      const open = mobOpen(e);
      p.y = head - 2; p.vy = open ? -570 : -440; p.grounded = false;
      p.coyote = p.jumpBuffer = p.dashTime = 0; p.invulnerable = Math.max(p.invulnerable, .25);
      if (open) { restore(s); woundMob(s, e, "enemyStomp", head); }
      else { p.vx = (p.x < e.x ? -1 : 1) * 300; p.knockback = .2; emit(s, "enemyGuard", e.x, head); }
    } else if (e.dashContactGrace <= 0 && Math.abs(p.x - e.x) < 48 && p.y > head + 10 && p.y - 75 < e.y) damage(s, e.x);
  }
  function updateSpider(s, e, dt) {
    const p = s.player;
    if (e.action === "patrol") {
      if (e.timer <= 0 && Math.abs(p.x - e.x) < 105 && p.y > e.y) {
        const floor = platforms(s).filter(f => e.x >= f.x && e.x <= f.x + f.width && f.y > e.y + 40)
          .sort((a, b) => a.y - b.y)[0];
        if (floor) { e.targetY = floor.y; mobAction(e, "windup", .8); emit(s, "enemyWarning", e.x, e.y - 50); }
      }
    } else if (e.action === "windup" && e.timer <= 0) mobAction(e, "drop", 1);
    else if (e.action === "drop") {
      e.y = Math.min(e.targetY, e.y + 510 * dt);
      if (e.y >= e.targetY) { mobAction(e, "recover", 1.4); emit(s, "enemySlam", e.x, e.y); }
    } else if ((e.action === "recover" || e.action === "recoil") && e.timer <= 0) mobAction(e, "ascend", 0);
    else if (e.action === "ascend") {
      e.y = approach(e.y, e.homeY, 190 * dt);
      if (e.y === e.homeY) mobAction(e, "patrol", .8);
    }
  }
  function updateToad(s, e, dt) {
    const p = s.player;
    const q = s.lagoon;
    // Select a reachable landing on the actual platforms.
    if (e.action === "patrol" && e.timer <= 0 && Math.abs(p.x - e.x) < 580) {
      const options = platforms(s).filter(f => f.id !== "bed" && Math.abs(f.y - e.y) < 125)
        .map(f => ({ floor: f, x: clamp(p.x, f.x + 25, f.x + f.width - 25) }))
        .filter(t => {
          const disc = 520 ** 2 + 2600 * (t.floor.y - e.y);
          return disc > 0 && Math.abs(t.x - e.x) > 55 &&
            Math.abs(t.x - e.x) <= 420 * (520 + Math.sqrt(disc)) / 1300;
        }).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      if (options.length) {
        e.targetX = options[0].x; e.targetY = options[0].floor.y;
        e.facing = e.targetX < e.x ? -1 : 1;
        mobAction(e, "windup", .7); emit(s, "enemyWarning", e.x, e.y - 55);
      }
      return;
    }
    if (e.action === "windup" && e.timer <= 0) {
      const duration = (520 + Math.sqrt(520 ** 2 + 2600 * (e.targetY - e.y))) / 1300;
      e.vy = -520; e.vx = (e.targetX - e.x) / duration;
      mobAction(e, "leap", duration);
    } else if (e.action === "leap") {
      e.vy += 1300 * dt; e.y += e.vy * dt; e.x += e.vx * dt;
      if (e.timer <= 0) {
        e.x = e.targetX; e.y = e.targetY; e.vy = e.vx = 0;
        const floor = platforms(s).find(f => f.y === e.y && e.x >= f.x && e.x <= f.x + f.width);
        if (floor) for (const direction of [-1, 1]) q.groundWaves.push({ x: e.x, y: e.y, vx: direction * 240, life: .9, minX: floor.x, maxX: floor.x + floor.width });
        mobAction(e, "recover", 1.15); emit(s, "enemySlam", e.x, e.y);
      }
    } else if ((e.action === "recover" || e.action === "recoil") && e.timer <= 0) mobAction(e, "patrol", .65);
  }
  function contactNewMob(s, e, previousY, damage, restore) {
    const p = s.player, head = e.y - 55, previousHead = previousY - 55;
    if (Math.abs(p.x - e.x) <= stompHalf(e) && p.vy > 0 && p.previousY <= previousHead + 8 &&
        p.y >= head - 2 && p.y < head + 32) {
      const open = mobOpen(e);
      p.y = head - 2; p.vy = open ? -570 : -440; p.grounded = false;
      p.coyote = p.jumpBuffer = p.dashTime = 0; p.invulnerable = Math.max(p.invulnerable, .25);
      if (open) { restore(s); woundMob(s, e, "enemyStomp", head); }
      else { p.vx = (p.x < e.x ? -1 : 1) * 300; p.knockback = .2; emit(s, "enemyGuard", e.x, head); }
    } else if (e.dashContactGrace <= 0 && Math.abs(p.x - e.x) < (e.kind === "mycelium-spider" ? 35 : 46) && p.y > head + 10 && p.y - 75 < e.y) damage(s, e.x);
  }
  // Three authored rhythms: one long lunge to introduce the enemy, a returning
  // pair at the lilies, and alternating delayed charges at the siphons.
  function snailPattern(q,e) {
    if (q.room === 0) return { count:1, windup:.79, next:.56, speed:350, recovery:1.58 };
    if (q.room === 3) return { count:2, windup:.66, next:.6, speed:405, recovery:1.4 };
    return { count:e.snailCycle % 2 === 0 ? 1 : 2, windup:1.04, next:.48, speed:465, recovery:1.38 };
  }
  function snailCharge(s,e,direction,pattern,windup) {
    e.facing=direction;
    e.chargeTarget=direction<0?e.minX:e.maxX;
    e.chargeSpeed=pattern.speed;
    mobAction(e,"windup",windup);
    emit(s,"enemyWarning",e.x,e.y-62);
  }
  function updateSnail(s,e,dt) {
    const p=s.player,q=s.lagoon;
    e.snailCycle=e.snailCycle||0;
    const pattern=snailPattern(q,e);
    if(e.action==="patrol") {
      const direction=p.x<e.x?-1:1;
      const distance=direction<0?e.x-e.minX:e.maxX-e.x;
      if(e.timer<=0&&Math.abs(p.x-e.x)<300) {
        if(distance<155) {
          e.facing=-direction;
          e.x=approach(e.x,direction<0?e.maxX:e.minX,100*dt);
        } else {
          e.charges=pattern.count;
          snailCharge(s,e,direction,pattern,pattern.windup);
        }
      } else {
        e.x=clamp(e.x+e.facing*34*dt,e.minX,e.maxX);
        if(e.x<=e.minX)e.facing=1;else if(e.x>=e.maxX)e.facing=-1;
      }
    } else if(e.action==="windup"&&e.timer<=0) {
      mobAction(e,"attack",Math.abs(e.chargeTarget-e.x)/e.chargeSpeed);
    } else if(e.action==="attack") {
      if(!Number.isFinite(e.chargeTarget))e.chargeTarget=e.facing<0?e.minX:e.maxX;
      if(!Number.isFinite(e.chargeSpeed))e.chargeSpeed=pattern.speed;
      e.x=approach(e.x,e.chargeTarget,e.chargeSpeed*dt);
      if(e.x===e.chargeTarget||e.timer<=0) {
        e.x=e.chargeTarget;
        if(--e.charges>0) snailCharge(s,e,-e.facing,pattern,pattern.next);
        else { e.snailCycle++; mobAction(e,"recover",pattern.recovery); }
      }
    } else if(e.action==="recoil") {
      e.x=clamp(e.x-e.facing*75*dt,e.minX,e.maxX);
      if(e.timer<=0)mobAction(e,"patrol",.3);
    } else if(e.action==="recover"&&e.timer<=0)mobAction(e,"patrol",.55);
  }
  function updateMobs(s, dt, damage, restore) {
    const q = s.lagoon, p = s.player;
    if (q.axolote) updateAxolote(s, dt, damage, restore);
    for (const [i, b] of q.bubbles.entries()) {
      if (!b.cooldown && p.vy > 0 && Math.abs(p.x - b.x) < 35 &&
          p.previousY <= b.y - 23 && p.y >= b.y - 23) {
        p.y = b.y - 23; p.vy = -760; p.grounded = false; p.coyote = 0; p.jumpBuffer = 0;
        b.cooldown = .7; emit(s, "waterSplash", b.x, b.y);
        if (room(s).bubbleSequence && i === q.bubbleProgress) {
          q.bubbleProgress++; emit(s, "lagoonBubbleProgress", b.x, b.y, { progress: q.bubbleProgress });
        }
      }
    }
    // A living parasite links nearby allies until its crystal is interrupted.
    const parasites = q.mobs.filter(e => e.kind === "parasite" && e.hp > 0 &&
      e.breakTime <= 0 && e.action !== "recover" && e.action !== "recoil");
    for (const e of q.mobs) e.shielded = e.kind !== "parasite" &&
      parasites.some(p => Math.hypot(p.x - e.x, p.y - e.y) < 260);
    for (const e of q.mobs) {
      const half = mobHalf(e);
      const height = e.y - mobHead(e);
      if (mobOpen(e) && dashTouches(p, e, half, height)) {
        e.lastDashHit = p.dashSerial;
        e.dashContactGrace = p.dashTime + .55;
        woundMob(s, e, "enemyStomp", e.y - height);
        stopDashOnHit(p, e.x, half, e.hp);
      }
      e.dashContactGrace = Math.max(0, (e.dashContactGrace || 0) - dt);
      e.age += dt;
      if (e.hp <= 0) { e.deathTime += dt; continue; }
      e.timer -= dt; e.hurt = Math.max(0, e.hurt - dt);
      if (REACTIVE.includes(e.kind)) {
        const previousY = e.y;
        updateReactive(s, e, dt);
        const height = mobHeight(e);
        const half = mobHalf(e);
        const head = e.y - height, oldHead = previousY - height;
        if (Math.abs(p.x - e.x) <= stompHalf(e) && p.vy > 0 && p.previousY <= oldHead + 8 &&
            p.y >= head - 2 && p.y < head + 32) {
          const open = mobOpen(e);
          p.y = head - 2; p.vy = open ? -570 : -440; p.grounded = false;
          p.coyote = p.jumpBuffer = p.dashTime = 0; p.invulnerable = Math.max(p.invulnerable, .25);
          if (open) { restore(s); woundMob(s, e, "enemyStomp", head); }
          else { p.vx = (p.x < e.x ? -1 : 1) * 300; p.knockback = .2; emit(s, "enemyGuard", e.x, head); }
        } else if (e.dashContactGrace <= 0 && Math.abs(p.x - e.x) < half && p.y > head + 10 && p.y - 75 < e.y) damage(s, e.x);
        continue;
      }
      if (e.kind === "spore-bat") { updateBat(s, e, dt, damage, restore); continue; }
      if (e.kind === "mycelium-spider" || e.kind === "fungal-toad") {
        const previousY = e.y;
        if (e.kind === "mycelium-spider") updateSpider(s, e, dt); else updateToad(s, e, dt);
        contactNewMob(s, e, previousY, damage, restore); continue;
      }
      const fish = e.kind === "fungal-fish", previousY = e.y;
      if (fish) e.y = approach(e.y, e.homeY + Math.sin(q.time * 1.4) * 7, 25 * dt);
      const head = e.y - (fish ? 48 : 62);
      if (!fish) updateSnail(s,e,dt);
      else if (e.action === "patrol") {
        const water = room(s).water;
        const min = fish ? water.x + 36 : e.minX;
        const max = fish ? water.x + water.width - 36 : e.maxX;
        e.home = clamp(e.home, min, max);
        const left = Math.max(min, e.home - (fish ? 75 : 55));
        const right = Math.min(max, e.home + (fish ? 75 : 55));
        e.x = clamp(e.x + e.facing * (fish ? 42 : 28) * dt, left, right);
        if (e.x <= left) e.facing = 1;
        else if (e.x >= right) e.facing = -1;
        if (e.timer <= 0 && Math.abs(p.x - e.x) < (fish ? 320 : 210)) {
          e.facing = p.x < e.x ? -1 : 1;
          const dx = p.x - e.x, dy = p.y - 40 - (e.y - 35), length = Math.hypot(dx, dy) || 1;
          e.aimX = dx / length; e.aimY = dy / length;
          e.charges = fish ? 0 : 2;
          mobAction(e, "windup", fish ? .85 : .75); emit(s, "enemyWarning", e.x, head);
        }
      } else if (e.action === "windup" && e.timer <= 0) {
        e.fired = 0;
        mobAction(e, "attack", fish ? .8 : .55);
      } else if (e.action === "attack") {
        if (fish) {
          // Three readable, separated shots around the locked aim; no homing.
          while (e.fired < 3 && e.age >= e.fired * .24) {
            const angle = (e.fired - 1) * .16, cos = Math.cos(angle), sin = Math.sin(angle);
            q.shots.push({ x: e.x + e.facing * 18, y: e.y - 35,
              vx: (e.aimX * cos - e.aimY * sin) * 355,
              vy: (e.aimX * sin + e.aimY * cos) * 355, life: 2.4 });
            e.fired++;
          }
        } else e.x = clamp(e.x + e.facing * 420 * dt, e.minX, e.maxX);
        if (e.timer <= 0 || (!fish && (e.x <= e.minX || e.x >= e.maxX))) {
          if (!fish && --e.charges > 0) {
            e.facing = p.x < e.x ? -1 : 1;
            // Turn away from the edge if Nox is already beyond the bank.
            if (e.x <= e.minX && e.facing < 0 || e.x >= e.maxX && e.facing > 0) e.facing *= -1;
            mobAction(e, "windup", .55); emit(s, "enemyWarning", e.x, head);
          } else mobAction(e, "recover", fish ? 1.7 : 1.35);
        }
      } else if (e.action === "recoil") {
        if (!fish) e.x = clamp(e.x - e.facing * 75 * dt, e.minX, e.maxX);
        if (e.timer <= 0) { e.home = e.x; mobAction(e, "patrol", .3); }
      } else if (e.action === "recover" && e.timer <= 0) { e.home = e.x; mobAction(e, "patrol", .55); }
      // Use the player's foot span against the visible sprite width, not only
      // its centre. Swept vertical contact also covers the fish's bobbing.
      const previousHead = previousY - (fish ? 48 : 62);
      if (Math.abs(p.x - e.x) <= stompHalf(e) && p.vy > 0 &&
          p.previousY <= previousHead + 8 && p.y >= head - 2 && p.y < head + 32) {
        const open = mobOpen(e);
        p.y = head - 2; p.vy = open ? (fish ? -760 : -570) : fish ? -600 : -440; p.grounded = false;
        p.coyote = p.jumpBuffer = p.dashTime = 0; p.invulnerable = Math.max(p.invulnerable, .25);
        if (open) { restore(s); woundMob(s, e, "enemyStomp", head); }
        else { p.vx = (p.x < e.x ? -1 : 1) * 300; p.knockback = .2; emit(s, "enemyGuard", e.x, head); }
      } else if (e.dashContactGrace <= 0 && Math.abs(p.x - e.x) < (fish ? 43 : 50) && p.y > head + 10 && p.y - 75 < e.y) damage(s, e.x);
    }
    for (const h of q.hazards) {
      h.delay -= dt;
      if (h.delay > 0) continue;
      h.life -= dt;
      if (h.life <= 0) continue;
      if (Math.abs(p.x - h.x) < h.radius && p.y > h.y - 85 && p.y <= h.y + 12) damage(s, h.x);
    }
    q.hazards = q.hazards.filter(h => h.life > 0);
    for (const shot of q.shots) {
      const previousY = shot.y, previousX = shot.x;
      shot.x += shot.vx * dt; shot.y += shot.vy * dt; shot.life -= dt;
      if (shot.life <= 0) continue;
      if (shot.gravity) shot.vy += shot.gravity * dt;

      const floor = platforms(s).find(f => shot.x >= f.x && shot.x <= f.x + f.width &&
        (shot.gravity ? previousY <= f.y && shot.y >= f.y : shot.y >= f.y && shot.y <= f.y + 18));
      if (floor) {
        if (shot.gravity) q.hazards.push({ x: clamp(shot.x,floor.x+40,floor.x+floor.width-40), y: floor.y, delay: .45, life: .35, radius: 48 });
        shot.life = 0;
      } else if (Math.min(previousX,shot.x)<p.x+25 && Math.max(previousX,shot.x)>p.x-25 &&
          Math.max(previousY,shot.y)>p.y-80 && Math.min(previousY,shot.y)<p.y) {
        damage(s,shot.x); shot.life=0;
      }
    }
    q.shots = q.shots.filter(shot => shot.life > 0 && shot.x > 0 && shot.x < 1440 && shot.y > 0 && shot.y < 810);
    for (const wave of q.groundWaves) {
      wave.x += wave.vx * dt; wave.life -= dt;
      if (wave.life <= 0 || wave.x < wave.minX || wave.x > wave.maxX) continue;
      if (Math.abs(p.x - wave.x) < 28 && p.y > wave.y - 22 && p.y <= wave.y + 8) {
        damage(s, wave.x); wave.life = 0;
      }
    }
    q.groundWaves = q.groundWaves.filter(w => w.life > 0 && w.x >= w.minX && w.x <= w.maxX);
  }
  function hurtAxolote(s, type) {
    const q = s.lagoon, b = q.axolote;
    b.hp--; b.hurt = .6;
    emit(s, type, b.x, b.y - AXO_HEAD);
    if (b.hp <= 0) {
      q.shots = []; q.groundWaves = [];
      Object.assign(b, { action: "death", timer: 2.4, age: 0 });
    } else if (b.phase === 1 && b.hp <= b.maxHP / 2) {
      b.phase = 2; q.shots = []; q.groundWaves = [];
      Object.assign(b, { action: "enrage", timer: 2, age: 0 });
      emit(s, "axoloteEnrage", b.x, b.y);
    } else {
      b.cycle++; q.target = b.cycle % 2 ? 690 : 720;
      if (b.phase === 2) s.player.blood = Math.max(s.player.blood, 50);
      Object.assign(b, { action: "submerged", timer: b.phase === 2 ? 1.05 : 1.45, age: 0 });
    }
  }
  const axoTailNext = b => b.cycle % 2 === 0 && !b.followup;
  const axoSupport = (q,b) => q.surfaces.find(f => f.id.startsWith("heart-shelf-") && b.x >= f.x && b.x <= f.x + f.width);
  function axoFan(b,p) {
    const angle = Math.atan2(p.y - 40 - (b.y - 110),p.x - b.x);
    return (b.phase === 2 ? [-.24, -.12, 0, .12, .24] : [-.16, 0, .16]).map(offset => angle + offset);
  }
  function updateAxolote(s, dt, damage, restore) {
    const q = s.lagoon, b = q.axolote, p = s.player;
    b.age += dt; b.timer -= dt; b.hurt = Math.max(0, b.hurt - dt);
    const change = (action, time) => { b.action = action; b.timer = time; b.age = 0; };
    if (b.action === "intro") {
      if (!b.revealed && b.age >= 1.1) { b.revealed = true; emit(s, "axoloteReveal", b.x, b.y); }
      if (b.timer <= 0) { change("submerged", 1.5); emit(s, "axoloteReady", b.x, b.y); }
      return;
    }
    if (b.action === "defeated") return;
    if (b.action === "death") {
      if (b.timer <= 0) { change("defeated", 0); emit(s, "enemyDeath", b.x, b.y); }
      return;
    }
    if (b.action === "enrage") {
      if (b.timer <= 0) change("submerged", .85);
      return;
    }
    if (b.action === "submerged" && b.timer <= 0) {
      const support = q.surfaces.filter(f => f.id.startsWith("heart-shelf-"))[b.cycle % 3];
      b.x = support.x + support.width / 2; b.y = support.y;
      b.facing = p.x < b.x ? -1 : 1;
      b.followup = false;
      change("ripple", b.phase === 2 ? .65 : 1.1);
    } else if (b.action === "ripple" && b.timer <= 0) {
      change("emerge", b.phase === 2 ? .45 : .65); emit(s, "axoloteEmerge", b.x, b.y);
    } else if (b.action === "emerge" && b.timer <= 0) {
      b.shield = b.shield || b.phase === 2 && b.cycle % 2 === 0;
      change("windup", b.phase === 2 ? .65 : 1);
    } else if (b.action === "windup" && b.timer <= 0) {
      if (axoTailNext(b)) {
        const support = axoSupport(q,b);
        if (support) for (const dir of [-1, 1]) q.groundWaves.push({ x: b.x, y: support.y, vx: dir * (b.phase === 2 ? 340 : 250), life: 3, minX: support.x, maxX: support.x + support.width });
        change("tail", .8); emit(s, "axoloteTail", b.x, b.y);
      } else {
        for (const angle of axoFan(b,p)) {
          const speed = b.phase === 2 ? 320 : 240;
          q.shots.push({ x: b.x, y: b.y - 110, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 3 });
        }
        change("bubble", .8); emit(s, "axoloteBubbles", b.x, b.y);
      }
    } else if ((b.action === "tail" || b.action === "bubble") && b.timer <= 0) {
      if (b.phase === 2 && b.action === "tail" && !b.followup) {
        b.followup = true; change("windup", .5);
      } else change("recover", b.shield ? 3.2 : b.phase === 2 ? 1.65 : 2.4);
    } else if (b.action === "recover" && b.timer <= 0) {
      b.cycle++; q.target = b.cycle % 2 ? 690 : 720;
      if (b.phase === 2) p.blood = Math.max(p.blood, 50);
      change("submerged", b.phase === 2 ? .7 : 1.75);
    }
    const visible = !["submerged", "ripple"].includes(b.action);
    if (!visible) return;
    const head = b.y - AXO_HEAD;
    const open = b.action === "recover" && !b.shield && b.hurt <= 0;
    if (open && dashOpening(p, axoHeadX(b), head, 84)) {
      hurtAxolote(s, "enemyStomp");
      stopDashOnHit(p, axoHeadX(b), 84, b.hp);
      return;
    }
    if (Math.abs(p.x - axoHeadX(b)) < 90 && p.vy > 0 && p.previousY <= head + 8 && p.y >= head - 2 && p.y < head + 32) {
      p.y = head - 2; p.vy = open ? -650 : -440; p.grounded = false;
      p.invulnerable = Math.max(p.invulnerable, .3);
      if (open) {
        restore(s); hurtAxolote(s, "enemyStomp");
      } else emit(s, "enemyGuard", b.x, head);
    } else if (Math.abs(p.x - b.x) < 95 && p.y > head + 25 && p.y - 75 < b.y) damage(s, b.x);
  }
  // Breaking a sentinel's armor must not cancel an active ballistic landing.
  // Finish the current leap, then expose the head on its assigned platform.
  function breakSentinelArmor(s,e) {
    e.armorBroken=true; e.reacted=true; e.armorBreakTime=.3;
    if(e.action==="leap") e.charges=1;
    else mobAction(e,"recover",1.05);
    emit(s,"bloodHit",e.x,e.y-50);emit(s,"bloodGuardBreak",e.x,e.y-50,{kind:e.kind});
  }
  // The first successful blood interruption fractures a reactive creature's own
  // protection permanently. Parasites keep their timed ally-link; artillery
  // exposes its shell only while preparing or recovering from a salvo.
  function breakReactiveSeal(s,e) {
    if (e.shielded || e.kind === "artillery" && !["windup", "recover"].includes(e.action)) {
      emit(s, "enemyGuard", e.x, e.y - 50); return false;
    }
    e.bloodSealed = false; e.reacted = true; e.hurt = 0;
    e.breakTime = e.kind === "parasite" ? 3.6 : 2.6;
    mobAction(e, "recover", e.breakTime);
    emit(s, "bloodHit", e.x, e.y - 50); emit(s,"bloodGuardBreak",e.x,e.y-50,{kind:e.kind}); return true;
  }
  function shootMob(s, overlaps, shot) {
    const b = s.lagoon.axolote;
    if (b && !["intro", "submerged", "ripple", "death", "defeated"].includes(b.action) &&
        overlaps(b.x - 120, b.y - AXO_HEAD, 240, AXO_HEAD)) {
      if (b.shield) {
        b.shield = false; b.action = "recover"; b.timer = 3; b.age = 0;
        emit(s, "bloodHit", b.x, b.y - 70);
      } else if (b.action === "recover" && b.hurt <= 0) hurtAxolote(s, "bloodHit");
      else emit(s, "enemyGuard", b.x, b.y - 70);
      return true;
    }
    // Check crystals first so a linked shield cannot intercept its own core.
    const reactive = s.lagoon.mobs.find(e => {
      if (e.hp <= 0 || !REACTIVE.includes(e.kind)) return false;
      const c = reactiveCore(e);
      return overlaps(c.x - c.r, c.y - c.r, c.r * 2, c.r * 2);
    });
    if (reactive) {
      const e = reactive;
      if (e.kind === "sentinel") {
        if (!e.armorBroken && !e.shielded) {
          breakSentinelArmor(s,e);
        } else if (mobOpen(e)) {
          woundMob(s, e, "bloodHit", e.y - 50);
        } else emit(s, "enemyGuard", e.x, e.y - 50);
        return true;
      }
      if (e.bloodSealed) { breakReactiveSeal(s,e); return true; }
      if (e.shielded || e.kind === "artillery" && !["windup", "recover"].includes(e.action)) {
        emit(s, "enemyGuard", e.x, e.y - 50); return true;
      }
      e.reacted = true;
      if (mobOpen(e)) {
        e.breakTime = 0;
        woundMob(s, e, "bloodHit", e.y - 50);
        return true;
      }
      if (e.action === "recoil" || e.breakTime > 0) return true;
      e.breakTime = e.kind === "parasite" ? 3.6 : 2.6; e.hurt = 0;
      mobAction(e, "recover", e.breakTime);
      emit(s, "bloodHit", e.x, e.y - 50);
      return true;
    }
    const body = s.lagoon.mobs.find(e => {
      if (REACTIVE.includes(e.kind)) {
        const half = mobHalf(e);
        const height = mobHeight(e);
        if (e.hp <= 0) return false;
        if (mobOpen(e)) return overlaps(e.x - half, e.y - height, half * 2, height);
        if (bloodShield(e)) return overlaps(e.x - half, e.y - height, half * 2, height);
        const core = reactiveCore(e);
        if (shot && Math.abs(shot.y - core.y) <= core.r + 10) return false;
        if (e.hp > 0 && overlaps(e.x - half, e.y - height, half * 2, height)) {
          return true;
        }
        return false;
      }
      return false;
    });
    if (body) {
      if (bloodShield(body)) {
        if (body.kind === "sentinel") breakSentinelArmor(s,body);
        else breakReactiveSeal(s,body);
      } else if (mobOpen(body)) {
        body.breakTime = 0;
        woundMob(s, body, "bloodHit", body.y - 50);
      } else emit(s, "enemyGuard", body.x, body.y - 50);
      return true;
    }
    const e = s.lagoon.mobs.find(e => {
      if (REACTIVE.includes(e.kind)) return false;
      const half = mobHalf(e);
      const height = mobHeight(e);
      return e.hp > 0 && overlaps(e.x - half, e.y - height, half * 2, height);
    });
    if (!e) return false;
    if (mobOpen(e)) {
      woundMob(s, e, "bloodHit", e.y - 35);
    } else emit(s, "enemyGuard", e.x, e.y - 35);
    return true;
  }
  function shootValve(s, shot, previousX) {
    const q = s.lagoon;
    const valve = q.valves.find((v,i) => (!i || q.valves[i-1].active) && !v.active && Math.abs(shot.y - v.y) <= 26 &&
      Math.max(previousX, shot.x) >= v.x - 24 && Math.min(previousX, shot.x) <= v.x + 24);
    if (!valve) return false;
    valve.active = true;
    q.valveActive = q.valves.every(v => v.active);
    if (room(s).valves && q.valves[0].active) q.current = 75;
    if (q.valveActive && room(s).water.raised != null) q.target = room(s).water.raised;
    emit(s, "waterValve", valve.x, valve.y, { progress: q.valves.filter(v => v.active).length, total: q.valves.length });
    return true;
  }
  function rescue(s) {
    const q = s.lagoon, p = s.player;
    const safe = platforms(s).find(f => f.id === q.safe.id) || room(s).surfaces[0];
    const x = clamp(q.safe.x, safe.x + 22, safe.x + safe.width - 22);
    emit(s, "waterSplash", p.x, waterY(s));
    consumeShield(p); s.hits++;
    Object.assign(p, { x, y: safe.y, previousY: safe.y, vx: 0, vy: 0, grounded: true,
      coyote: 0.11, dashTime: 0, dashActive: false, knockback: 0, invulnerable: 1.2,
      spitTime: 0, jumpBuffer: 0, dropThroughY: null, dropThroughId: null, wet: false });
    s.bloodShots = []; q.wasWet = false;
    emit(s, "waterRescue", x, safe.y);
    if (p.hp <= 0) { s.mode = "lost"; emit(s, "lost", x, safe.y); }
  }
  function after(s) {
    if (s.mode !== "playing") return;
    const q = s.lagoon, p = s.player, wet = contact(s, p);
    if ((wet && wet.depth > (q.room === 0 ? 0 : 82)) || p.y > 830) { rescue(s); return; }
    if (!!wet !== q.wasWet) emit(s, "waterSplash", p.x, waterY(s));
    q.wasWet = !!wet; p.wet = !!wet;
    if (p.grounded) {
      const floor = platforms(s).find(f => Math.abs(f.y - p.y) < 0.5 && p.x > f.x && p.x < f.x + f.width);
      if (floor && floor.y < q.level) q.safe = { x: p.x, y: p.y, id: floor.id };
    }
    // The reservoir is only activated by shootValve, never by player contact.
    if (!exitOpen(s)) p.x = Math.min(p.x, EXIT_GATE_X);
    if (p.x >= 1374 && p.grounded && p.y === room(s).surfaces.find(f => f.id === "bank-right").y) {
      if (q.room + 1 < ROOMS.length) enter(s, q.room + 1);
      else if (!q.complete) {
        q.complete = true;
        if (s.campaign) {
          s.mode = "won";
          emit(s, "won", p.x, p.y, { chapter: 2 });
        } else emit(s, "lagoonPreviewComplete", p.x, p.y);
      }
    }
  }
  const api = { EXTRA_SHIELD_DELAY, consumeShield, dashTouches, dashOpening, stopDashOnHit, PLAN, ROOMS, AXO_HEAD, AXO_WIDTH, axoHeadX, axoSupport, axoFan, axoTailNext, mobHalf, mobHeight, enter, room, platforms, roomPlatforms, waterY, exitOpen, contact, before, after, shootValve, shootMob, updateMobs, mobOpen, mobHead, stompHalf, bloodShield, reactiveCore };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NoxLagoonModel = api;
})(globalThis);
