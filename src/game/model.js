(function (root) {
  "use strict";

  const C = Object.freeze({
    width: 1440, height: 810, ground: 660, left: 62, right: 1378,
    speed: 340, gravity: 2200, jump: 830, bounce: 760,
    dashSpeed: 1100, dashDuration: 0.2, dashCooldown: 0.8,
    playerHP: 5, bossHP: 8, bossHead: 132,
  });
  const PLATFORMS = Object.freeze([
    Object.freeze({ x: 250, y: 552, width: 190 }),
    Object.freeze({ x: 1000, y: 552, width: 190 }),
  ]);
  const approach = (value, target, amount) => value + Math.sign(target - value) * Math.min(Math.abs(target - value), amount);
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const emit = (s, type, x, y, extra = {}) => s.events.push({ type, x, y, ...extra });

  function create() {
    return {
      mode: "title", previousMode: "playing", time: 0, elapsed: 0,
      events: [], stomps: 0, hits: 0, waves: [], intro: 1.5,
      player: {
        x: 320, y: C.ground, previousY: C.ground, vx: 0, vy: 0, facing: 1,
        hp: C.playerHP, grounded: true, coyote: 0.11, jumpBuffer: 0,
        dashTime: 0, dashCooldown: 0, dashActive: false, invulnerable: 0, knockback: 0,
      },
      boss: {
        x: 1060, y: C.ground, previousY: C.ground, vx: 0, vy: 0,
        hp: C.bossHP, action: "idle", timer: 1.5, facing: -1,
        hurt: 0, cycle: 0, phase: 1, targetX: 0,
      },
    };
  }

  function start(s) {
    if (s.mode === "title") s.mode = "playing";
    else if (s.mode === "paused") s.mode = s.previousMode;
  }

  function pause(s) {
    if (s.mode !== "playing") return;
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
    if (b.hurt > 0 || b.hp <= 0) return false;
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
      s.mode = "won";
      s.waves = [];
      b.vx = 0;
      emit(s, "won", b.x, b.y - 80);
    } else if (b.hp === 4) {
      b.phase = 2;
      emit(s, "phase", b.x, b.y - 80);
      // Give the player room to read the transition.
      if (b.y === C.ground) setAction(s, "recover", 1.1);
    }
    return true;
  }

  function updateBoss(s, dt) {
    const b = s.boss, p = s.player;
    b.previousY = b.y;
    b.hurt = Math.max(0, b.hurt - dt);
    b.timer -= dt;
    const fast = b.phase === 2;
    if (b.action === "idle" || b.action === "recover") {
      b.vx = approach(b.vx, 0, 1900 * dt);
      b.facing = p.x < b.x ? -1 : 1;
      if (b.timer <= 0) {
        b.cycle++;
        if (b.cycle % 2 === 1) setAction(s, "chargeWindup", fast ? 0.75 : 1.0);
        else setAction(s, "leapWindup", fast ? 0.85 : 1.05);
      }
    } else if (b.action === "chargeWindup") {
      b.vx = 0;
      // Direction locks during the warning: attacks can be read and dodged.
      if (b.timer <= 0) {
        b.vx = b.facing * (fast ? 560 : 445);
        setAction(s, "charge", fast ? 1.25 : 1.45);
        emit(s, "charge", b.x, b.y - 40);
      }
    } else if (b.action === "charge") {
      if (b.timer <= 0 || b.x <= 180 || b.x >= 1260) setAction(s, "recover", fast ? 1.05 : 1.4);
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
        setAction(s, "recover", fast ? 1.25 : 1.65);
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
    p.previousY = p.y;
    p.invulnerable = Math.max(0, p.invulnerable - dt);
    p.knockback = Math.max(0, p.knockback - dt);
    p.dashCooldown = Math.max(0, p.dashCooldown - dt);
    p.coyote = p.grounded ? 0.11 : Math.max(0, p.coyote - dt);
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
    p.grounded = false;
    let surface = null;
    for (const floor of [{ x: 0, y: C.ground, width: C.width }, ...PLATFORMS]) {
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
  }

  function collisions(s, dt) {
    const p = s.player, b = s.boss;
    const head = b.y - C.bossHead;
    const previousHead = b.previousY - C.bossHead;
    // Swept feet test against the moving head. Side contact is not a stomp.
    if (Math.abs(p.x - b.x) < 76 && p.vy - b.vy > 0 &&
        p.previousY <= previousHead + 18 && p.y >= head - 2 && p.y <= head + 35 && b.hurt <= 0) {
      stomp(s);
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
    if (s.mode !== "playing" || !Number.isFinite(dt) || dt <= 0) return;
    dt = Math.min(dt, 1 / 30);
    s.time += dt;
    s.elapsed += dt;
    s.intro = Math.max(0, s.intro - dt);
    updatePlayer(s, input, dt);
    if (s.intro <= 0) updateBoss(s, dt);
    else s.boss.previousY = s.boss.y;
    collisions(s, dt);
  }

  const api = Object.freeze({ C, PLATFORMS, create, start, pause, step });
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.NoxModel = api;
})(globalThis);
