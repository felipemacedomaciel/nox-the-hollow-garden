(function (root) {
  "use strict";

  const C = Object.freeze({
    width: 1440, height: 810, ground: 660, left: 62, right: 1378,
    speed: 340, gravity: 2200, jump: 830, bounce: 760,
    dashSpeed: 1100, dashDuration: 0.2, dashCooldown: 0.8,
    playerHP: 5, bossHP: 8, bossHead: 132, deathDuration: 2.3,
  });
  const PLATFORMS = Object.freeze([
    Object.freeze({ x: 250, y: 552, width: 190 }),
    Object.freeze({ x: 1000, y: 552, width: 190 }),
  ]);
  const ROOMS = Object.freeze([
    { name: "Canteiro esquecido", corruption: 0, enemies: [["broto", 780, 660]] },
    { name: "Galeria dos esporos", corruption: 0.08, enemies: [["mariposa", 1030, 492]] },
    { name: "Comporta das raízes", corruption: 0.17, puzzle: "sequence", enemies: [] },
    { name: "Viveiro corrompido", corruption: 0.27, enemies: [["broto", 730, 660], ["mariposa", 1080, 492]] },
    { name: "Berçário afogado", corruption: 0.38, puzzle: "resonance", enemies: [["fungo", 820, 660]] },
    { name: "Raízes em alerta", corruption: 0.5, enemies: [["larva", 830, 660]] },
    { name: "Contrapeso das raízes", corruption: 0.63, puzzle: "counterweight", enemies: [] },
    { name: "Pátio do Carcereiro", corruption: 0.75, enemies: [["carcereiro", 880, 660]] },
    { name: "Coração do viveiro", corruption: 0.87, puzzle: "resonance", pulseDuration: 22, enemies: [["fungo", 720, 660], ["mariposa", 1080, 492]] },
    { name: "Última luz", corruption: 0.94, enemies: [] },
    { name: "Estufa das raízes", corruption: 1, enemies: [] },
  ]);
  const BOSS_ROOM = ROOMS.length - 1, CHECKPOINT_ROOM = BOSS_ROOM - 1;
  const REST_ROOM = 5;
  // Each room has its own route; puzzle supports are appended separately.
  const ROOM_PLATFORMS = Object.freeze([
    PLATFORMS,
    [{ x: 250, y: 552, width: 190 }, { x: 560, y: 480, width: 175 },
      { x: 810, y: 420, width: 150 }, { x: 1000, y: 552, width: 190 }],
    PLATFORMS,
    [{ x: 300, y: 552, width: 190 }, { x: 650, y: 465, width: 190 },
      { x: 1000, y: 552, width: 190 }],
    PLATFORMS,
    [{ x: 280, y: 552, width: 190 }, { x: 610, y: 490, width: 170 },
      { x: 1000, y: 552, width: 190 }],
    PLATFORMS,
    [{ x: 250, y: 552, width: 190 }, { x: 570, y: 450, width: 180 },
      { x: 810, y: 540, width: 150 }, { x: 1000, y: 552, width: 190 }],
    PLATFORMS,
    [{ x: 380, y: 570, width: 210 }, { x: 850, y: 510, width: 210 }],
    PLATFORMS,
  ].map(layout => Object.freeze(layout.map(p => Object.freeze(p)))));
  const ENEMIES = Object.freeze({
    broto: { texture: "broto-corrompido", hp: 2, head: 63, scale: 0.38, width: 384, height: 320 },
    mariposa: { texture: "mariposa-de-esporos", hp: 1, head: 67, scale: 0.35, width: 384, height: 320 },
    fungo: { texture: "fungo-oco", hp: 2, head: 86, scale: 0.38, width: 384, height: 320 },
    larva: { texture: "larva-espinhosa", hp: 3, head: 56, scale: 0.36, width: 448, height: 320 },
    carcereiro: { texture: "carcereiro-corrompido", hp: 4, head: 101, scale: 0.44, width: 384, height: 320 },
  });
  const BULB = Object.freeze({ x: 690, y: 396 });
  const BULBS = Object.freeze([{ x: 350, y: 520 }, BULB, { x: 1090, y: 520 }]);
  const PUZZLE_PLATFORM = Object.freeze({ x: 580, y: 444, width: 400 });
  const COUNTERWEIGHT = Object.freeze({
    plateX: 760, crateStart: 490, crateWidth: 64, crateTop: 592,
    liftX: 875, liftWidth: 155, liftBottom: 640, liftTop: 480,
    step: Object.freeze({ x: 630, y: 552, width: 180 }),
    ledge: Object.freeze({ x: 1080, y: 390, width: 170 }),
    core: Object.freeze({ x: 1160, y: 350 }),
  });
  const ROOM_FLOORS = ROOM_PLATFORMS.map((base, room) => ROOMS[room].puzzle === "counterweight"
    ? Object.freeze([...base, COUNTERWEIGHT.step, COUNTERWEIGHT.ledge])
    : ROOMS[room].puzzle ? Object.freeze([...base, PUZZLE_PLATFORM]) : base);
  const approach = (value, target, amount) => value + Math.sign(target - value) * Math.min(Math.abs(target - value), amount);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const emit = (s, type, x, y, extra = {}) => s.events.push({ type, x, y, ...extra });

  function create() {
    return {
      mode: "title", previousMode: "playing", time: 0, elapsed: 0,
      events: [], stomps: 0, hits: 0, waves: [], intro: 1.5,
      player: {
        x: 320, y: C.ground, previousY: C.ground, vx: 0, vy: 0, facing: 1,
        hp: C.playerHP, grounded: true, coyote: 0.11, jumpBuffer: 0, dropThroughY: null,
        dashTime: 0, dashCooldown: 0, dashActive: false, invulnerable: 0, knockback: 0, stepDistance: 0,
      },
      boss: {
        x: 1060, y: C.ground, previousY: C.ground, vx: 0, vy: 0,
        hp: C.bossHP, action: "idle", timer: 1.5, facing: -1,
        hurt: 0, cycle: 0, phase: 1, targetX: 0, escapeDirection: -1,
        deathTime: 0, deathBurst: false, voiceCooldown: 5,
      },
    };
  }

  function start(s) {
    if (s.mode === "title") s.mode = "playing";
    else if (s.mode === "paused") s.mode = s.previousMode;
  }

  // create() remains the isolated arena for logic consumers; the game uses
  // createMission(). Room-local coordinates keep physics and art at native size.
  function createMission(checkpoint = false, rest = false) {
    const s = create();
    s.journey = true;
    s.checkpoint = checkpoint;
    s.restReached = rest;
    s.kills = 0;
    s.shortEntrance = checkpoint;
    enterRoom(s, checkpoint ? CHECKPOINT_ROOM : rest ? REST_ROOM : 0);
    if (checkpoint) s.player.x = 1160;
    s.events = [];
    return s;
  }

  function retry(s) {
    return s.journey ? createMission(s.mode !== "won" && s.checkpoint, s.mode !== "won" && s.restReached) : create();
  }

  function enterRoom(s, room) {
    s.room = room;
    s.roomTime = 0;
    s.gateOpen = false;
    s.puzzle = ROOMS[room].puzzle === "counterweight" ? {
      type: "counterweight", crateX: COUNTERWEIGHT.crateStart, pushDistance: 0,
      liftY: COUNTERWEIGHT.liftBottom, plateActive: false, coreBroken: false,
    } : ROOMS[room].puzzle === "resonance" ? {
      type: "resonance", order: [0, 2, 1], progress: 0, cooldown: 0, last: -1,
      active: [false, false], remaining: 0,
    } : ROOMS[room].puzzle ? {
      type: "sequence", order: [0, 2, 1], progress: 0, cooldown: 0, last: -1,
    } : null;
    s.entrance = null;
    s.projectiles = [];
    s.waves = [];
    s.enemies = ROOMS[room].enemies.map(([kind, x, y], id) => ({
      id, kind, x, y, previousY: y, homeX: x, homeY: y,
      hp: ENEMIES[kind].hp, maxHP: ENEMIES[kind].hp, facing: -1, action: "patrol",
      timer: 0.8 + id * 0.5, age: 0, hurt: 0, vx: 0, vy: 0, deathTime: 0, bursts: 0,
      escapeDirection: 0, escapeX: x,
    }));
    Object.assign(s.player, {
      x: 130, y: C.ground, previousY: C.ground, vx: 0, vy: 0,
      facing: 1, grounded: true, coyote: 0.11, jumpBuffer: 0, dropThroughY: null,
      dashTime: 0, dashActive: false, knockback: 0, invulnerable: 0.5, stepDistance: 0,
    });
    emit(s, "room", 130, C.ground, { room });
    if (room === CHECKPOINT_ROOM) {
      s.checkpoint = true;
      s.player.hp = C.playerHP;
      s.player.dashCooldown = 0;
      emit(s, "checkpoint", 290, C.ground - 60);
    }
    if (room === REST_ROOM) {
      s.restReached = true;
      s.player.hp = C.playerHP;
      s.player.dashCooldown = 0;
      emit(s, "rest", 190, C.ground - 60);
    }
    s.intro = room === BOSS_ROOM ? 1.5 : 0;
    if (room === BOSS_ROOM) {
      s.entrance = { time: 0, duration: s.shortEntrance ? 1.5 : 3.6, revealAt: s.shortEntrance ? 0.35 : 1.25, revealed: false };
      emit(s, "bossEntrance", s.boss.x, s.boss.y);
    }
  }

  const inBossRoom = s => !s.journey || s.room === BOSS_ROOM;
  const entranceActive = s => !!s.entrance && s.entrance.time < s.entrance.duration;
  const corruption = s => s.journey ? ROOMS[s.room].corruption : 1;
  const exitOpen = s => s.journey && s.room < BOSS_ROOM &&
    s.enemies.every(e => e.hp <= 0) && (!s.puzzle || s.gateOpen);
  const roomPlatforms = s => s.journey ? ROOM_FLOORS[s.room] : PLATFORMS;
  const platforms = s => s.puzzle?.type === "counterweight" ? [
    ...roomPlatforms(s),
    { x: s.puzzle.crateX - 32, y: COUNTERWEIGHT.crateTop, width: 64 },
    { x: COUNTERWEIGHT.liftX, y: s.puzzle.liftY, width: COUNTERWEIGHT.liftWidth },
  ] : roomPlatforms(s);
  const enemyOpen = e => e.hp > 0 && e.hurt <= 0 &&
    (e.kind === "mariposa" || e.action === "recover" || e.kind === "fungo" && e.action === "patrol");

  function enemyAction(e, action, timer) {
    e.action = action;
    e.timer = timer;
    e.age = 0;
  }

  function enemyRecoil(s, e) {
    // A surviving enemy closes its head, changes position, then attacks again.
    // Merely increasing hurt time still lets an idle player chain rebounds.
    let direction = Math.abs(s.player.x - e.x) > 8 ? Math.sign(e.x - s.player.x) : e.x > 720 ? -1 : 1;
    const distance = e.kind === "larva" ? 230 : e.kind === "fungo" ? 220 : 190;
    if (e.x + direction * distance < 160 || e.x + direction * distance > 1250) direction *= -1;
    e.escapeDirection = direction;
    e.escapeX = clamp(e.x + direction * distance, 160, 1250);
    e.vx = e.vy = 0;
    enemyAction(e, "recoil", 0.14);
    emit(s, "enemyRetreat", e.x, e.y);
  }

  function updateRetreat(s, e, dt) {
    if (e.action === "recoil") {
      if (e.timer <= 0) enemyAction(e, "retreat", 0.55);
      return;
    }
    e.x = approach(e.x, e.escapeX, 560 * dt);
    if (Math.abs(e.x - e.escapeX) < 1 || e.timer <= 0) {
      e.x = e.homeX = e.escapeX;
      e.facing = s.player.x < e.x ? -1 : 1;
      if (e.kind === "carcereiro") enemyAction(e, "defend", 0.65);
      else {
        e.bursts = e.kind === "larva" ? 2 : 1;
        e.targetX = clamp(s.player.x, 180, 1240);
        enemyAction(e, "windup", e.kind === "larva" ? 0.85 : 0.72);
        emit(s, "enemyWarning", e.x, e.y - ENEMIES[e.kind].head);
      }
    }
  }

  function updateMission(s, dt) {
    const p = s.player;
    s.roomTime += dt;
    for (const e of s.enemies) {
      e.previousY = e.y;
      e.age += dt;
      if (e.hp <= 0) { e.deathTime += dt; continue; }
      e.hurt = Math.max(0, e.hurt - dt);
      e.timer -= dt;
      if (["recoil", "retreat"].includes(e.action)) {
        updateRetreat(s, e, dt);
      } else if (e.kind === "broto" || e.kind === "larva") {
        const larva = e.kind === "larva";
        if (e.action === "patrol") {
          e.x += e.facing * (larva ? 42 : 65) * dt;
          if (Math.abs(e.x - e.homeX) > 145) e.facing *= -1;
          if (Math.abs(p.x - e.x) < 365 && e.timer <= 0) {
            e.facing = p.x < e.x ? -1 : 1;
            e.bursts = larva ? 2 : 1;
            enemyAction(e, "windup", larva ? 0.85 : 0.7);
            emit(s, "enemyWarning", e.x, e.y - 65);
          }
        } else if (e.action === "windup" && e.timer <= 0) {
          enemyAction(e, "charge", larva ? 0.32 : 0.5);
        } else if (e.action === "charge") {
          e.x = clamp(e.x + e.facing * (larva ? 620 : 470) * dt, 160, 1250);
          if (e.timer <= 0 || e.x <= 160 || e.x >= 1250) {
            e.bursts--;
            if (e.bursts > 0) {
              e.facing = p.x < e.x ? -1 : 1;
              enemyAction(e, "windup", 0.42);
              emit(s, "enemyWarning", e.x, e.y - 60);
            } else enemyAction(e, "recover", larva ? 1.8 : 1.35);
          }
        } else if (e.action === "recover" && e.timer <= 0) {
          e.homeX = e.x;
          enemyAction(e, "patrol", 0.7);
        }
      } else if (e.kind === "fungo") {
        if (e.action === "patrol" && e.timer <= 0 && Math.abs(p.x - e.x) < 720) {
          e.facing = p.x < e.x ? -1 : 1;
          e.targetX = clamp(p.x, 180, 1240);
          enemyAction(e, "windup", 0.72);
          emit(s, "enemyWarning", e.x, e.y - 80);
        } else if (e.action === "windup" && e.timer <= 0) {
          e.vy = -500; e.vx = clamp((e.targetX - e.x) / 0.625, -330, 330);
          enemyAction(e, "leap", 1);
        } else if (e.action === "leap") {
          e.vy += 1600 * dt;
          e.y += e.vy * dt;
          e.x = clamp(e.x + e.vx * dt, 160, 1250);
          if (e.y >= C.ground && e.vy > 0) {
            e.y = C.ground; e.vy = e.vx = 0;
            enemyAction(e, "recover", 1.65);
            for (const direction of [-1, 1]) s.projectiles.push({
              kind: "spore", x: e.x + direction * 45, y: C.ground - 19,
              vx: direction * 175, vy: 0, life: 1.1, impact: 0, age: 0,
            });
            emit(s, "enemySlam", e.x, e.y);
          }
        } else if (e.action === "recover" && e.timer <= 0) enemyAction(e, "patrol", 0.55);
      } else if (e.kind === "carcereiro") {
        if (e.action === "patrol") {
          e.x += e.facing * 32 * dt;
          if (Math.abs(e.x - e.homeX) > 110) e.facing *= -1;
          if (e.timer <= 0 && Math.abs(p.x - e.x) < 850) {
            e.facing = p.x < e.x ? -1 : 1;
            enemyAction(e, "defend", 0.65);
          }
        } else if (e.action === "defend" && e.timer <= 0) {
          const dx = p.x - e.x, dy = p.y - 44 - (e.y - 58), length = Math.max(1, Math.hypot(dx, dy));
          e.aimX = dx / length; e.aimY = dy / length; e.fired = false;
          enemyAction(e, "throw", 0.85);
          emit(s, "enemyWarning", e.x, e.y - 100);
        } else if (e.action === "throw") {
          if (e.age >= 0.5 && !e.fired) {
            e.fired = true;
            s.projectiles.push({ kind: "dagger", x: e.x + e.facing * 35, y: e.y - 58, vx: e.aimX * 430, vy: e.aimY * 430, life: 3.2, impact: 0, age: 0 });
            emit(s, "dagger", e.x, e.y - 58);
          }
          if (e.timer <= 0) enemyAction(e, "recover", 1.9);
        } else if (e.action === "recover" && e.timer <= 0) enemyAction(e, "patrol", 0.55);
      } else {
        e.facing = p.x < e.x ? -1 : 1;
        // Patrol and recovery travel continuously; warning/fire hold position.
        // Bounded velocity avoids a snap when leaving the stationary windup.
        if (e.action !== "shoot") {
          const targetX = e.homeX + Math.sin(s.roomTime * 0.85 + e.id) * 185;
          const targetY = e.homeY + Math.sin(s.roomTime * 1.35 + e.id) * 42;
          e.x = approach(e.x, clamp(targetX, 180, 1235), 155 * dt);
          e.y = approach(e.y, targetY, 65 * dt);
        }
        if (e.action === "patrol") {
          if (e.timer <= 0 && Math.abs(p.x - e.x) < 850) {
            // Lock aim during the warning so movement can evade the shot.
            const dx = p.x - e.x, dy = p.y - 45 - (e.y - 36);
            const length = Math.max(1, Math.hypot(dx, dy));
            e.aimX = dx / length; e.aimY = dy / length;
            enemyAction(e, "shoot", 0.8);
            e.fired = false;
            emit(s, "enemyWarning", e.x, e.y - 70);
          }
        } else if (e.action === "shoot") {
          if (e.age >= 0.5 && !e.fired) {
            e.fired = true;
            s.projectiles.push({ kind: "spore", x: e.x + e.facing * 25, y: e.y - 36, vx: e.aimX * 320, vy: e.aimY * 320, life: 4, impact: 0, age: 0 });
            emit(s, "spore", e.x, e.y - 36);
          }
          if (e.timer <= 0) enemyAction(e, "recover", 1.5);
        } else if (e.timer <= 0) enemyAction(e, "patrol", 0.4);
      }
      const head = e.y - ENEMIES[e.kind].head;
      const previousHead = e.previousY - ENEMIES[e.kind].head;
      if (Math.abs(p.x - e.x) < 39 && p.vy > 0 && p.vy - e.vy > 0 &&
          p.previousY <= previousHead + 10 && p.y >= head - 2 && p.y < head + 30) {
        const open = enemyOpen(e);
        p.y = head - 2;
        p.vy = open ? -C.bounce : -440;
        p.grounded = false;
        p.coyote = p.jumpBuffer = p.dashTime = 0;
        p.invulnerable = Math.max(p.invulnerable, 0.22);
        if (open) {
          e.hp--; e.hurt = 0.45;
          emit(s, "enemyStomp", e.x, head);
          if (e.hp === 0) { s.kills++; emit(s, "enemyDeath", e.x, head); }
          else enemyRecoil(s, e);
        } else {
          p.vx = (p.x < e.x ? -1 : 1) * 300;
          p.knockback = 0.2;
          emit(s, "enemyGuard", e.x, head);
        }
      } else if (Math.abs(p.x - e.x) < 49 && p.y > head + 12 && p.y - 88 < e.y - 5) {
        damagePlayer(s, e.x);
      }
      if (s.mode !== "playing") return;
    }
    for (const shot of s.projectiles) {
      shot.age += dt;
      shot.life -= dt;
      if (shot.impact > 0) { shot.impact += dt; continue; }
      shot.x += shot.vx * dt; shot.y += shot.vy * dt;
      const hit = Math.abs(p.x - shot.x) < 28 && shot.y > p.y - 86 && shot.y < p.y;
      const wall = platforms(s).some(f => shot.x >= f.x && shot.x <= f.x + f.width && shot.y >= f.y && shot.y <= f.y + 18);
      if (hit || wall || shot.y >= C.ground) {
        if (hit) damagePlayer(s, shot.x);
        shot.impact = dt;
        emit(s, "sporeImpact", shot.x, shot.y);
      }
    }
    s.projectiles = s.projectiles.filter(q => q.life > 0 && q.impact < 0.2 && q.x > 0 && q.x < C.width && q.y > 0);
    if (s.mode !== "playing") return;
    updatePuzzle(s, dt);
    // A solid, full-height exit gate cannot be skipped by a dash or high jump.
    if (!exitOpen(s)) p.x = Math.min(p.x, 1280);
    if (exitOpen(s) && p.x >= C.right - 4) enterRoom(s, s.room + 1);
  }

  function updatePuzzle(s, dt) {
    const q = s.puzzle, p = s.player;
    if (!q) return;
    if (q.type === "counterweight") {
      const c = COUNTERWEIGHT;
      const wasActive = q.plateActive;
      // Nox alone is too light: the crate must remain on the pressure plate.
      q.plateActive = Math.abs(q.crateX - c.plateX) <= 28;
      const previousLift = q.liftY;
      q.liftY = approach(q.liftY, q.plateActive ? c.liftTop : c.liftBottom, 100 * dt);
      if (p.grounded && Math.abs(p.y - previousLift) < 0.1 &&
          p.x + 19 > c.liftX && p.x - 19 < c.liftX + c.liftWidth) {
        p.y += q.liftY - previousLift;
      }
      if (wasActive !== q.plateActive) emit(s, q.plateActive ? "pressureOn" : "pressureOff", c.plateX, C.ground);
      const b = c.core;
      if (!q.coreBroken && Math.abs(p.x - b.x) < 38 && p.vy > 0 && p.previousY <= b.y + 2 && p.y >= b.y) {
        p.y = b.y; p.vy = -540; p.grounded = false; p.coyote = 0;
        q.coreBroken = true;
        s.gateOpen = true;
        emit(s, "coreBreak", b.x, b.y);
        emit(s, "gate", b.x, b.y);
      }
      return;
    }
    if (s.gateOpen) return;
    q.cooldown = Math.max(0, q.cooldown - dt);
    if (q.type === "resonance") {
      if (q.remaining > 0) {
        q.remaining = Math.max(0, q.remaining - dt);
        if (q.remaining === 0) {
          q.active.fill(false); q.progress = 0;
          emit(s, "puzzleReset", BULB.x, BULB.y);
        }
      }
      for (const i of [0, 2, 1]) {
        const b = BULBS[i], relay = i === 0 ? 0 : 1;
        const lit = i !== 1 && q.active[relay];
        if (q.cooldown > 0 || lit || Math.abs(p.x - b.x) >= 38 || p.vy <= 0 ||
            p.previousY > b.y + 2 || p.y < b.y) continue;
        p.y = b.y; p.vy = -540; p.grounded = false; p.coyote = 0;
        q.cooldown = 0.45; q.last = i;
        if (i !== 1) {
          q.active[relay] = true;
          q.progress = q.active.filter(Boolean).length;
          if (q.remaining === 0) q.remaining = ROOMS[s.room].pulseDuration || 0;
          emit(s, "relay", b.x, b.y, { progress: q.progress });
        } else if (q.active.every(Boolean) && s.enemies.every(e => e.hp <= 0)) {
          q.progress = 3; s.gateOpen = true;
          emit(s, "coreBreak", b.x, b.y); emit(s, "gate", b.x, b.y);
        } else emit(s, "guard", b.x, b.y);
        break;
      }
      return;
    }
    for (let i = 0; i < BULBS.length; i++) {
      const b = BULBS[i];
      if (q.cooldown > 0 || q.order.slice(0, q.progress).includes(i)) continue;
      if (Math.abs(p.x - b.x) < 38 && p.vy > 0 && p.previousY <= b.y + 2 && p.y >= b.y) {
        p.y = b.y; p.vy = -540; p.grounded = false; p.coyote = 0;
        q.cooldown = 0.65; q.last = i;
        if (q.order[q.progress] !== i) {
          q.progress = 0;
          emit(s, "puzzleReset", b.x, b.y);
        } else {
          q.progress++;
          emit(s, "relay", b.x, b.y, { progress: q.progress });
          if (q.progress === q.order.length) {
            s.gateOpen = true;
            emit(s, "gate", b.x, b.y);
          }
        }
        break;
      }
    }
  }

  function pause(s) {
    if (s.mode !== "playing" && s.mode !== "dying") return;
    s.previousMode = s.mode;
    s.mode = "paused";
    s.player.jumpBuffer = 0;
  }

  function setAction(s, action, duration) {
    s.boss.action = action;
    s.boss.timer = duration;
    if (["chargeWindup", "leapWindup"].includes(action)) {
      emit(s, "telegraph", s.boss.x, s.boss.y, { action });
    }
  }

  // Only the resting flower is an opening. Telegraphs and attacks close it.
  function headOpen(s) {
    return inBossRoom(s) && !entranceActive(s) && s.boss.hp > 0 && s.boss.hurt <= 0 &&
      ["idle", "recover"].includes(s.boss.action);
  }

  function damagePlayer(s, sourceX) {
    const p = s.player;
    if (p.invulnerable > 0 || p.dashActive || s.mode !== "playing") return false;
    p.hp--;
    s.hits++;
    p.invulnerable = 1.45;
    p.knockback = 0.24;
    p.vx = (p.x < sourceX ? -1 : 1) * 390;
    p.vy = -340;
    p.grounded = false;
    p.jumpBuffer = 0;
    emit(s, "hurt", p.x, p.y - 50);
    if (p.hp <= 0) {
      s.mode = "lost";
      emit(s, "lost", p.x, p.y);
    }
    return true;
  }

  function stomp(s) {
    const p = s.player, b = s.boss;
    if (!headOpen(s)) return false;
    b.hp--;
    b.hurt = 0.58;
    p.y = b.y - C.bossHead;
    p.vy = -C.bounce;
    p.grounded = false;
    p.coyote = 0;
    p.dashTime = 0;
    p.dashCooldown = Math.min(p.dashCooldown, 0.15);
    p.invulnerable = Math.max(p.invulnerable, 0.26);
    s.stomps++;
    emit(s, "stomp", b.x, b.y - C.bossHead);
    if (b.hp <= 0) {
      s.mode = "dying";
      s.waves = [];
      b.vx = b.vy = 0;
      b.deathTime = 0;
      b.deathBurst = false;
      b.action = "dying";
      p.dashActive = false;
      emit(s, "bossDying", b.x, b.y - 80);
    } else {
      if (b.hp === C.bossHP / 2) {
        b.phase = 2;
        emit(s, "phase", b.x, b.y - 80);
      }
      // A hit forces a retreat longer/faster than Nox's rebound can follow.
      // Pick the side with room so the boss cannot be pinned against a wall.
      let direction = Math.abs(p.x - b.x) > 8 ? Math.sign(b.x - p.x) : b.x > C.width / 2 ? -1 : 1;
      if (b.x + direction * 330 < 180 || b.x + direction * 330 > 1260) direction *= -1;
      b.escapeDirection = direction;
      b.targetX = clamp(b.x + direction * (b.phase === 2 ? 350 : 300), 180, 1260);
      b.facing = direction;
      b.vx = 0;
      setAction(s, "recoil", 0.18);
    }
    return true;
  }

  function deflect(s) {
    const p = s.player, b = s.boss;
    p.y = b.y - C.bossHead - 2;
    p.vy = -430;
    p.vx = (p.x < b.x ? -1 : 1) * 320;
    p.knockback = 0.18;
    p.grounded = false;
    p.coyote = p.jumpBuffer = p.dashTime = 0;
    p.invulnerable = Math.max(p.invulnerable, 0.2);
    emit(s, "guard", b.x, b.y - C.bossHead);
  }

  function updateBoss(s, dt) {
    const b = s.boss, p = s.player;
    b.previousY = b.y;
    b.hurt = Math.max(0, b.hurt - dt);
    b.timer -= dt;
    b.voiceCooldown -= dt;
    if (b.voiceCooldown <= 0 && ["idle", "recover"].includes(b.action)) {
      b.voiceCooldown = 7;
      emit(s, "bossGrowl", b.x, b.y - 80);
    }
    const fast = b.phase === 2;
    if (b.action === "recoil") {
      if (b.timer <= 0) {
        b.vx = b.escapeDirection * (fast ? 820 : 700);
        setAction(s, "retreat", 0.6);
        emit(s, "retreat", b.x, b.y);
      }
    } else if (b.action === "retreat") {
      if ((b.targetX - b.x) * b.escapeDirection <= 0 || b.timer <= 0) {
        b.x = b.targetX;
        b.vx = 0;
        b.facing = p.x < b.x ? -1 : 1;
        b.cycle++;
        setAction(s, b.cycle % 2 ? "chargeWindup" : "leapWindup", fast ? 0.6 : 0.8);
      }
    } else if (b.action === "idle" || b.action === "recover") {
      b.vx = approach(b.vx, 0, 1900 * dt);
      b.facing = p.x < b.x ? -1 : 1;
      if (b.timer <= 0) {
        b.cycle++;
        if (b.cycle % 2 === 1) setAction(s, "chargeWindup", fast ? 0.6 : 0.85);
        else setAction(s, "leapWindup", fast ? 0.7 : 0.95);
      }
    } else if (b.action === "chargeWindup") {
      b.vx = 0;
      // Direction locks during the warning: attacks can be read and dodged.
      if (b.timer <= 0) {
        b.vx = b.facing * (fast ? 640 : 500);
        setAction(s, "charge", fast ? 1.25 : 1.45);
        emit(s, "charge", b.x, b.y - 40);
      }
    } else if (b.action === "charge") {
      if (b.timer <= 0 || b.x <= 180 || b.x >= 1260) setAction(s, "recover", fast ? 1.05 : 1.2);
    } else if (b.action === "leapWindup") {
      b.vx = 0;
      if (b.timer <= 0) {
        b.vy = -610;
        b.targetX = clamp(p.x, 215, 1225);
        b.vx = clamp((b.targetX - b.x) / 0.76, -430, 430);
        setAction(s, "leap", 1.2);
        emit(s, "bossJump", b.x, b.y);
      }
    } else if (b.action === "leap") {
      b.vy += 1600 * dt;
      b.y += b.vy * dt;
      if (b.y >= C.ground && b.vy > 0) {
        b.y = C.ground;
        b.vy = 0;
        b.vx = 0;
        setAction(s, "recover", fast ? 1.1 : 1.45);
        // Only two ground waves, never additional enemies.
        for (const direction of [-1, 1]) {
          s.waves.push({ x: b.x + direction * 95, direction, life: 2.7 });
        }
        emit(s, "slam", b.x, b.y);
      }
    }
    b.x = clamp(b.x + b.vx * dt, 175, 1265);
  }

  function updatePlayer(s, input, dt) {
    const p = s.player;
    const wasGrounded = p.grounded;
    const previousX = p.x;
    p.previousY = p.y;
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    p.knockback = Math.max(0, p.knockback - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.coyote = p.grounded ? 0.11 : Math.max(0, p.coyote - dt);
    if (input.dropPressed && p.grounded && p.y < C.ground - 0.1 &&
        platforms(s).some(floor => floor.y === p.y && p.x + 19 > floor.x && p.x - 19 < floor.x + floor.width)) {
      p.dropThroughY = p.y;
      p.grounded = false;
      p.coyote = 0;
      p.vy = 60;
    }
    p.jumpBuffer = input.jumpPressed ? 0.13 : Math.max(0, p.jumpBuffer - dt);
    if (input.axis && p.knockback <= 0 && p.dashTime <= 0) p.facing = Math.sign(input.axis);

    if (input.dashPressed && p.dashCooldown <= 0 && p.knockback <= 0) {
      p.dashTime = C.dashDuration;
      p.dashCooldown = C.dashCooldown;
      p.vy = 0;
      emit(s, "dash", p.x, p.y - 45, { direction: p.facing });
    }
    p.dashActive = p.dashTime > 0;
    if (p.dashActive) {
      p.dashTime = Math.max(0, p.dashTime - dt);
      p.vx = p.facing * C.dashSpeed;
      p.vy = 0;
      p.grounded = false;
      p.coyote = 0;
    } else {
      if (p.knockback <= 0) p.vx = approach(p.vx, (input.axis || 0) * C.speed, (p.grounded ? 3400 : 2400) * dt);
      if (p.jumpBuffer > 0 && p.coyote > 0 && p.knockback <= 0) {
        p.vy = -C.jump;
        p.grounded = false;
        p.coyote = 0;
        p.jumpBuffer = 0;
        emit(s, "jump", p.x, p.y);
      }
      if (input.jumpReleased && p.vy < -330) p.vy = -330;
      p.vy = Math.min(1100, p.vy + C.gravity * dt);
    }
    p.x = clamp(p.x + p.vx * dt, C.left, C.right);
    p.y += p.vy * dt;
    if (s.puzzle?.type === "counterweight") {
      const q = s.puzzle, half = COUNTERWEIGHT.crateWidth / 2;
      if (p.y > COUNTERWEIGHT.crateTop + 2 && p.y - 88 < C.ground &&
          p.x + 19 > q.crateX - half && p.x - 19 < q.crateX + half) {
        const direction = previousX < q.crateX ? 1 : -1, before = q.crateX;
        const overlap = direction > 0 ? p.x + 19 - (q.crateX - half) : q.crateX + half - (p.x - 19);
        if (wasGrounded && !p.dashActive && p.vy >= 0) q.crateX = clamp(q.crateX + direction * Math.min(overlap, 150 * dt), 390, 850);
        p.x = q.crateX - direction * (half + 19);
        q.pushDistance += Math.abs(q.crateX - before);
        if (q.pushDistance >= 22) { q.pushDistance = 0; emit(s, "push", q.crateX, C.ground); }
      }
    }
    p.grounded = false;
    let surface = null;
    for (const floor of [{ x: 0, y: C.ground, width: C.width }, ...platforms(s)]) {
      if (floor.y === p.dropThroughY && p.previousY < floor.y + 20) continue;
      if (p.vy >= 0 && p.previousY <= floor.y + 0.1 && p.y >= floor.y &&
          p.x + 19 > floor.x && p.x - 19 < floor.x + floor.width &&
          (!surface || floor.y < surface.y)) surface = floor;
    }
    if (surface) {
      p.y = surface.y;
      p.vy = 0;
      p.grounded = true;
      if (!wasGrounded) emit(s, "land", p.x, p.y);
    }
    if (p.dropThroughY !== null && p.y >= p.dropThroughY + 20) p.dropThroughY = null;
    if (p.grounded && !p.dashActive && Math.abs(p.vx) > 50) {
      p.stepDistance += Math.abs(p.x - previousX);
      if (p.stepDistance >= 94) { p.stepDistance = 0; emit(s, "footstep", p.x, p.y); }
    } else p.stepDistance = 0;
  }

  function collisions(s, dt) {
    const p = s.player, b = s.boss;
    const head = b.y - C.bossHead;
    const previousHead = b.previousY - C.bossHead;
    // Swept feet test against the moving head. Side contact is not a stomp.
    if (Math.abs(p.x - b.x) < 76 && p.vy - b.vy > 0 &&
        p.previousY <= previousHead + 18 && p.y >= head - 2 && p.y <= head + 35) {
      if (headOpen(s)) stomp(s);
      else deflect(s);
    } else if (Math.abs(p.x - b.x) < 104 && p.y > b.y - 111 && p.y - 88 < b.y - 8) {
      damagePlayer(s, b.x);
    }
    if (s.mode !== "playing") return;
    for (const wave of s.waves) {
      wave.x += wave.direction * (b.phase === 2 ? 410 : 335) * dt;
      wave.life -= dt;
      if (Math.abs(p.x - wave.x) < 38 && p.y > C.ground - 27 && p.y - 88 < C.ground) {
        damagePlayer(s, wave.x);
      }
    }
    s.waves = s.waves.filter(w => w.life > 0 && w.x > 30 && w.x < C.width - 30);
  }

  function step(s, input = {}, dt = 1 / 120) {
    s.events = [];
    if (!["playing", "dying"].includes(s.mode) || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    s.time += dt;
    if (s.mode === "dying") {
      // No attacks or damage during the farewell. Settle Nox naturally and
      // drive the entire animation with simulation time (pause-safe).
      updatePlayer(s, {}, dt);
      const b = s.boss;
      b.deathTime += dt;
      if (b.deathTime >= 0.7 && !b.deathBurst) {
        b.deathBurst = true;
        emit(s, "deathBurst", b.x, b.y - 80);
      }
      if (b.deathTime >= C.deathDuration) {
        s.mode = "won";
        emit(s, "won", b.x, b.y - 80);
      }
      return;
    }
    s.elapsed += dt;
    if (inBossRoom(s) && entranceActive(s)) {
      const e = s.entrance;
      e.time = Math.min(e.duration, e.time + dt);
      s.player.vx = s.player.dashTime = s.player.jumpBuffer = 0;
      s.player.dashActive = false;
      updatePlayer(s, {}, dt);
      if (!e.revealed && e.time >= e.revealAt) {
        e.revealed = true;
        emit(s, "bossReveal", s.boss.x, s.boss.y - 90);
      }
      if (!entranceActive(s)) {
        s.player.invulnerable = 0.6;
        emit(s, "bossReady", s.boss.x, s.boss.y);
      }
      return;
    }
    s.intro = Math.max(0, s.intro - dt);
    updatePlayer(s, input, dt);
    if (!inBossRoom(s)) {
      updateMission(s, dt);
      return;
    }
    if (s.intro <= 0) updateBoss(s, dt);
    else s.boss.previousY = s.boss.y;
    collisions(s, dt);
  }

  const api = Object.freeze({ C, PLATFORMS, ROOM_PLATFORMS, ROOMS, ENEMIES, BOSS_ROOM, CHECKPOINT_ROOM, REST_ROOM, BULB, BULBS, PUZZLE_PLATFORM, COUNTERWEIGHT, create, createMission, retry, start, pause, step, headOpen, inBossRoom, entranceActive, corruption, exitOpen, platforms, roomPlatforms, enemyOpen });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NoxModel = api;
})(globalThis);
