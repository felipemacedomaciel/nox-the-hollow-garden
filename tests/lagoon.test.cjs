"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/game/model.js"), L = M.LAGOON;
function start(room = 0) { const s = M.createLagoonPreview(room); M.start(s); return s; }
function advance(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds * 120); i++) M.step(s, input);
}

test("cada mob da gruta recebe sangue na abertura e protege na guarda fechada", () => {
  const seen = new Set();
  for (let room = 0; room < L.ROOMS.length; room++) {
    const sample = start(room);
    for (const initial of sample.lagoon.mobs) {
      if (seen.has(initial.kind)) continue;
      seen.add(initial.kind);
      const s = start(room), e = s.lagoon.mobs.find(m => m.kind === initial.kind);
      s.lagoon.mobs = [e];
      Object.assign(e, { action: "patrol", armorBroken: true, shielded: false, bloodSealed: false, hurt: 0, breakTime: 0 });
      const hit = () => {
        const x = e.x, y = e.y - 15;
        return L.shootMob(s, (left, top, width, height) =>
          x >= left && x <= left + width && y >= top && y <= top + height, { x, y });
      };
      const hp = e.hp;
      assert.equal(hit(), true, `${e.kind}: tiro na guarda`);
      assert.equal(e.hp, hp, `${e.kind}: dano com guarda fechada`);
      Object.assign(e, { action: "recover", timer: 2, hurt: 0,
        breakTime: e.kind === "parasite" ? 2 : 0 });
      assert.equal(L.mobOpen(e), true, e.kind);
      assert.equal(hit(), true, `${e.kind}: tiro na abertura`);
      assert.equal(e.hp, hp - 1, `${e.kind}: sangue não causou dano`);
      assert.equal(L.mobOpen(e), false, `${e.kind}: abertura permaneceu ativa após dano`);
    }
  }
  assert.deepEqual([...seen].sort(), ["armored-snail", "artillery", "fungal-fish", "fungal-toad",
    "mycelium-spider", "parasite", "sentinel", "spore-bat"]);
});

test("projéteis reais acertam cada tipo de mob da gruta na abertura", () => {
  const seen = new Set();
  for (let room = 0; room < L.ROOMS.length; room++) {
    for (const initial of start(room).lagoon.mobs) {
      if (seen.has(initial.kind)) continue;
      seen.add(initial.kind);
      const s = start(room), e = s.lagoon.mobs.find(m => m.kind === initial.kind);
      s.lagoon.mobs = [e]; s.lagoon.valves = [];
      Object.assign(e, { x: 700, y: 400, home: 700, homeY: 400, action: "recover",
        timer: 5, armorBroken: true, shielded: false, bloodSealed: false, hurt: 0,
        breakTime: e.kind === "parasite" ? 2 : 0 });
      const hp = e.hp;
      s.bloodShots = [{ x: 625, y: 385, vx: 720, vy: 0, facing: 1, age: 0, life: 1, impact: 0 }];
      advance(s, .12);
      assert.equal(e.hp, hp - 1, `${e.kind}: projétil não causou dano`);
    }
  }
  assert.equal(seen.size, 8);
});

test("caracol não passa da porta fechada e pode ser pisado no limite", () => {
  for (const room of [0, 3, 4]) {
    const s = start(room), snail = s.lagoon.mobs.find(e => e.kind === "armored-snail");
    assert.ok(snail);
    assert.ok(snail.x <= snail.maxX);
    Object.assign(s.player, { x: 1280, y: 660, previousY: 660, hp: 999, invulnerable: 999 });
    for (let i = 0; i < 1400; i++) {
      M.step(s);
      assert.ok(snail.x <= 1230, `Sala ${room + 1}: caracol além da porta`);
    }
    Object.assign(snail, { x: snail.maxX, home: snail.maxX, action: "recover", timer: 4, hurt: 0, hp: 3 });
    Object.assign(s.player, { x: snail.x - 80, y: snail.y, previousY: snail.y, vx: 0, vy: 0,
      grounded: true, coyote: .11, knockback: 0, invulnerable: 1 });
    for (let i = 0; i < 120 && snail.hp === 3; i++) {
      M.step(s, { jumpPressed: i === 0, axis: s.player.x < snail.x - 15 ? 1 : 0 });
      assert.ok(s.player.x <= 1280);
    }
    assert.equal(snail.hp, 2, `Sala ${room + 1}: cabeça inalcançável`);
  }
});

test("patrulha de peixe e caracol permanece nos limites depois de ataques", () => {
  for (const room of [0, 3, 4, 6, 12]) {
    const s = start(room), water = L.room(s).water;
    for (const enemy of s.lagoon.mobs) {
      if (!["fungal-fish", "armored-snail"].includes(enemy.kind)) continue;
      const fish = enemy.kind === "fungal-fish";
      const minimum = fish ? water.x + 36 : enemy.minX;
      const maximum = fish ? water.x + water.width - 36 : enemy.maxX;
      for (const side of [-1, 1]) {
        Object.assign(enemy, { home: side < 0 ? minimum - 60 : maximum + 60,
          x: side < 0 ? minimum : maximum, facing: side, action: "patrol", timer: 100, hp: enemy.maxHP });
        for (let i = 0; i < 240; i++) {
          L.updateMobs(s, 1 / 120, () => {}, () => {});
          assert.ok(enemy.x >= minimum && enemy.x <= maximum, `Sala ${room + 1}, ${enemy.kind}: ${enemy.x}`);
        }
      }
    }
  }
});

test("apoios das salas fixas formam rotas alcançáveis com a física real", () => {
  // The lifting reservoir in room 3 has its own input-driven route test.
  for (let room = 0; room < L.ROOMS.length; room++) {
    if (room === 2) continue;
    const floors = M.createLagoonPreview(room).lagoon.surfaces;
    const reached = new Set(["bank-left"]);
    for (let round = 0; round < 8; round++) {
      const previous = reached.size;
      for (const id of [...reached]) {
        const source = floors.find(f => f.id === id);
        if (!source) continue;
        for (const distance of [20, 55, 90, 125]) for (const speed of [0, 340]) for (const jump of [true, false]) {
          const s = start(room);
          s.lagoon.mobs = []; s.lagoon.axolote = null;
          s.lagoon.valveActive = true; s.lagoon.bubbleProgress = 99;
          const floor = s.lagoon.surfaces.find(f => f.id === id);
          Object.assign(s.player, { x: floor.x + floor.width - Math.min(distance, floor.width / 2),
            y: floor.y, previousY: floor.y, vx: speed, vy: 0, grounded: true,
            coyote: .11, hp: 99, invulnerable: 99 });
          for (let i = 0; i < 180 && s.mode === "playing" && s.lagoon.room === room; i++) {
            M.step(s, { axis: 1, jumpPressed: jump && i === 0 });
            if (i > 6 && s.player.grounded) {
              const target = M.platforms(s).find(f => Math.abs(f.y - s.player.y) < 1 &&
                s.player.x >= f.x - 19 && s.player.x <= f.x + f.width + 19);
              if (target && target.id !== id) { reached.add(target.id); break; }
            }
          }
        }
      }
      if (reached.size === previous) break;
    }
    assert.ok(reached.has("bank-right"), `Sala ${room + 1} sem rota entre margens`);
  }
});

test("simulação prolongada mantém posições e física válidas em todas as salas", () => {
  let seed = 47123;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let room = 0; room < L.ROOMS.length; room++) {
    const s = start(room);
    s.player.hp = 1000; s.player.invulnerable = 1000;
    for (let i = 0; i < 3000 && s.lagoon.room === room && s.mode === "playing"; i++) {
      M.step(s, { axis: random() < .48 ? -1 : 1, jumpPressed: random() < .015,
        dashPressed: random() < .005, shootPressed: random() < .008, dropPressed: random() < .004 });
      for (const value of [s.player.x, s.player.y, s.player.vx, s.player.vy, s.lagoon.level,
        ...s.lagoon.mobs.flatMap(e => [e.x, e.y, e.hp])])
        assert.ok(Number.isFinite(value), `Valor inválido na sala ${room + 1}`);
      for (const e of s.lagoon.mobs) {
        assert.ok(e.x >= 0 && e.x <= M.C.width && e.y >= -100 && e.y <= 900,
          `${e.kind} fora da sala ${room + 1}`);
      }
    }
  }
});

test("axolote avisa antes de atacar e acelera o ciclo na segunda fase", () => {
  const times = [];
  for (const phase of [1, 2]) {
    const s = start(16), b = s.lagoon.axolote;
    Object.assign(b, { action: "submerged", timer: 0, cycle: 1, phase, shield: false });
    L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.action, "ripple");
    assert.ok(b.timer >= (phase === 2 ? .6 : .9));
    b.timer = 0; L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.action, "emerge");
    b.timer = 0; L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.action, "windup");
    assert.ok(b.timer >= (phase === 2 ? .6 : .85));
    times.push(b.timer);
    b.timer = 0; L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.action, "bubble");
    assert.equal(s.lagoon.shots.length, phase === 1 ? 3 : 5);
    assert.ok(Math.abs(Math.hypot(s.lagoon.shots[0].vx, s.lagoon.shots[0].vy) - (phase === 1 ? 240 : 320)) < .01);
  }
  assert.ok(times[1] < times[0]);
});

test("aura do axolote só desaparece ao receber sangue", () => {
  const s = start(16), b = s.lagoon.axolote;
  Object.assign(b, { phase: 2, action: "recover", timer: 0, cycle: 0, shield: true });
  L.updateMobs(s, .01, () => {}, () => {});
  assert.equal(b.action, "submerged");
  assert.equal(L.bloodShield(b), true);
  Object.assign(b, { action: "emerge", timer: 0 });
  L.updateMobs(s, .01, () => {}, () => {});
  assert.equal(L.bloodShield(b), true);
  const hp = b.hp;
  assert.equal(L.shootMob(s, () => true, { y: b.y - 70 }), true);
  assert.equal(L.bloodShield(b), false);
  assert.equal(b.hp, hp);
  assert.equal(b.action, "recover");
});

test("sangue rompe a aura da sentinela mesmo fora do núcleo", () => {
  const s = start(8), e = s.lagoon.mobs[0];
  e.timer = 10;
  assert.equal(L.bloodShield(e), true);
  s.bloodShots.push({ x: e.x - 80, y: e.y - 95, vx: 720, vy: 0,
    facing: 1, age: 0, life: 1, impact: 0 });
  advance(s, .15);
  assert.equal(e.armorBroken, true);
  assert.equal(L.bloodShield(e), false);
  assert.equal(e.hp, e.maxHP);
});

test("pisão alcança a abertura saindo da plataforma com comandos de salto", () => {
  const s = start(16), b = s.lagoon.axolote;
  Object.assign(b, { action: "recover", timer: 5, age: 0, shield: false, hurt: 0 });
  Object.assign(s.player, { x: b.x - 130, y: b.y, previousY: b.y, vx: 0, vy: 0,
    grounded: true, coyote: .11, knockback: 0 });
  for (let i = 0; i < 120 && b.hp === b.maxHP; i++)
    M.step(s, { jumpPressed: i === 0, axis: s.player.x < b.x - 25 ? 1 : 0 });
  assert.equal(b.hp, b.maxHP - 1);
});

test("tiro real causa dano só na abertura e escudo consome tiro sem ferir", () => {
  const s = start(16), b = s.lagoon.axolote;
  const readyShot = () => {
    Object.assign(s.player, { x: b.x - 235, y: b.y, previousY: b.y, vx: 0, vy: 0,
      facing: 1, grounded: true, coyote: .11, spitCooldown: 0, spitTime: 0, knockback: 0 });
  };
  Object.assign(b, { action: "recover", timer: 5, age: 0, shield: false, hurt: 0 });
  readyShot(); M.step(s, { shootPressed: true }); advance(s, .6);
  assert.equal(b.hp, b.maxHP - 1);
  Object.assign(b, { action: "windup", timer: 5, age: 0, shield: false, hurt: 0 });
  readyShot(); M.step(s, { shootPressed: true }); advance(s, .6);
  assert.equal(b.hp, b.maxHP - 1);
  Object.assign(b, { action: "recover", timer: 5, age: 0, shield: true, hurt: 0 });
  readyShot(); M.step(s, { shootPressed: true }); advance(s, .6);
  assert.equal(b.shield, false);
  assert.equal(b.hp, b.maxHP - 1);
});

test("axolote exige aberturas, transforma e libera a saída após a morte", () => {
  const s = start(16), q = s.lagoon, b = q.axolote;
  assert.equal(L.exitOpen(s), false);
  function stomp() {
    b.action = "recover"; b.timer = 2; b.hurt = 0; b.shield = false;
    const head = b.y - L.AXO_HEAD;
    Object.assign(s.player, { x: b.x, y: head, previousY: head - 8, vy: 300, grounded: false });
    L.updateMobs(s, 0, () => {}, () => {});
  }
  for (let i = 0; i < 6; i++) stomp();
  assert.equal(b.phase, 2); assert.equal(b.action, "enrage");
  b.shield = true; b.action = "recover";
  const hp = b.hp;
  L.shootMob(s, () => true, { y: b.y - 100 });
  assert.equal(b.shield, false); assert.equal(b.hp, hp);
  for (let i = 0; i < 6; i++) stomp();
  assert.equal(b.action, "death"); assert.equal(L.exitOpen(s), false);
  L.updateMobs(s, 3, () => {}, () => {});
  assert.equal(L.exitOpen(s), false);Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});for(let i=0;i<180;i++)M.step(s);assert.ok(s.player.parryUnlocked);
  assert.equal(L.exitOpen(s), true);
});

test("axolote anuncia entrada e alterna ataque após um pisão", () => {
  const s = start(16), b = s.lagoon.axolote;
  let revealed = 0;
  for (let i = 0; i < 450; i++) { M.step(s); revealed += s.events.filter(e => e.type === "axoloteReveal").length; }
  assert.equal(revealed, 1);
  assert.notEqual(b.action, "intro");
  b.action = "recover"; b.timer = 2; b.hurt = 0; b.shield = false;
  const head = b.y - L.AXO_HEAD;
  Object.assign(s.player, { x: b.x, y: head, previousY: head - 8, vy: 300, grounded: false });
  const cycle = b.cycle;
  L.updateMobs(s, 0, () => {}, () => {});
  assert.equal(b.cycle, cycle + 1);
  assert.equal(s.lagoon.target, 690);
});

test("axolote emerge sobre plataformas existentes e ondas seguem o apoio", () => {
  for (let cycle = 0; cycle < 3; cycle++) {
    const s = start(16), b = s.lagoon.axolote;
    b.action = "submerged"; b.timer = 0; b.cycle = cycle;
    L.updateMobs(s, .01, () => {}, () => {});
    const floor = s.lagoon.surfaces.find(f => f.id.startsWith("heart-shelf-") && b.x >= f.x && b.x <= f.x + f.width);
    assert.ok(floor);
    assert.equal(b.y, floor.y);
    b.cycle = 0; b.action = "windup"; b.timer = 0;
    L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(s.lagoon.groundWaves.length, 2);
    for (const wave of s.lagoon.groundWaves) {
      assert.equal(wave.y, floor.y);
      assert.equal(wave.minX, floor.x);
      assert.equal(wave.maxX, floor.x + floor.width);
    }
  }
});

test("axolote mira o jogador ao emergir e mantém a direção durante o ataque", () => {
  for (const [playerX, direction] of [[130, -1], [1300, 1]]) {
    const s = start(16), b = s.lagoon.axolote;
    Object.assign(s.player, { x: playerX, y: 660 });
    Object.assign(b, { action: "submerged", timer: 0, cycle: 1 });
    L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.facing, direction);
    s.player.x = direction < 0 ? 1300 : 130;
    b.action = "windup"; b.timer = .5;
    L.updateMobs(s, .01, () => {}, () => {});
    assert.equal(b.facing, direction);
  }
});

test("água do chefe sobe moderadamente sem cobrir os apoios", () => {
  const s = start(16), b = s.lagoon.axolote;
  Object.assign(b, { action: "recover", timer: 0, cycle: 0 });
  L.updateMobs(s, .01, () => {}, () => {});
  assert.equal(s.lagoon.target, 690);
  assert.ok(s.lagoon.surfaces.filter(f => f.id.startsWith("heart-shelf-")).every(f => f.y < s.lagoon.target));
});

test("todas as saidas exigem inimigos derrotados e mecanismos concluidos", () => {
  for (let room = 0; room < L.ROOMS.length; room++) {
    const s = start(room), q = s.lagoon;
    // Abertura de guarda e tiro no núcleo não equivalem a derrota.
    for (const e of q.mobs) e.reacted = true;
    if (q.mobs.length) {
      assert.equal(L.exitOpen(s), false, `Sala ${room + 1}`);
      for (const e of q.mobs) {
        e.hp = 0;
        if (q.mobs.some(m => m.hp > 0)) assert.equal(L.exitOpen(s), false);
      }
    }
    if (q.valves.length || L.room(s).bubbleSequence) {
      assert.equal(L.exitOpen(s), false);
      for (const v of q.valves) v.active = true;
      q.valveActive = true; q.level = q.target;
      q.bubbleProgress = q.bubbles.length;
    }
    if (q.axolote) {
      assert.equal(L.exitOpen(s), false);
      q.axolote.action = "defeated";assert.equal(L.exitOpen(s),false);Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});for(let i=0;i<180;i++)M.step(s);assert.ok(s.player.parryUnlocked);
    }
    assert.equal(L.exitOpen(s), true, `Sala ${room + 1}`);
  }
});

test("porta bloqueada impede salto e dash enquanto houver inimigo vivo", () => {
  const s = start();
  Object.assign(s.player, { x: 1380, y: 100, vy: 0, grounded: false, dashTime: .1 });
  L.after(s);
  assert.equal(s.lagoon.room, 0);
  assert.ok(s.player.x <= 1280);
  s.lagoon.mobs[0].hp = 0;
  assert.equal(L.exitOpen(s), false);
  s.lagoon.mobs[1].hp = 0;
  assert.equal(L.exitOpen(s), true);
});

test("teleporte prepara cada sala jogavel com recursos e checkpoints corretos", () => {
  for (const chapter of [1, 2]) {
    const rooms = chapter === 1 ? M.ROOMS : L.ROOMS;
    for (let room = 0; room < rooms.length; room++) {
      const s = M.teleport(chapter, room); M.start(s);
      assert.equal(s.campaign, true);
      assert.equal(chapter === 1 ? s.room : s.lagoon.room, room);
      assert.equal(s.player.bloodUnlocked, chapter === 2);
      assert.ok(s.player.hp > 0);
      M.step(s);
      assert.equal(s.mode, "playing");
    }
  }
  assert.throws(() => M.teleport(2, L.ROOMS.length), RangeError);
  assert.throws(() => M.teleport(5, 0), RangeError);
});

test("campanha liga o cenario inicial, o calice e a gruta", () => {
  const s = M.createMission(); M.start(s);
  assert.equal(s.campaign, true);
  assert.equal(s.player.bloodUnlocked, false);
  // Finish the boss cinematic, then collect the actual reward.
  s.mode = "dying"; s.boss.hp = 0; s.boss.deathTime = M.C.deathDuration;
  M.step(s);
  assert.equal(s.reward.stage, "falling");
  s.reward.stage = "available";
  Object.assign(s.player, { x: s.reward.x, y: M.C.ground, vy: 0 });
  M.step(s); advance(s, M.BLOOD.absorption + .1);
  assert.equal(s.player.bloodUnlocked, true);
  Object.assign(s.player, { x: M.C.right, y: M.C.ground, vx: 0 });
  M.step(s);
  assert.equal(s.lagoon.room, 0);
  assert.equal(s.campaign, true);
  assert.ok(s.events.some(e => e.type === "chapterEnter"));
});

test("fim da campanha e reinicio preservam o fluxo dos dois capitulos", () => {
  const s = M.createMission(); M.start(s); L.enter(s, 16);
  s.lagoon.axolote.action = "defeated";
  for (const e of s.lagoon.mobs) { e.hp = 0; e.reacted = true; }
  Object.assign(s.player,{x:1240,y:660,grounded:true,vx:0,vy:0});for(let i=0;i<180;i++)M.step(s);assert.ok(s.player.parryUnlocked);
  Object.assign(s.player, { x: 1380, y: 660 });
  L.after(s);
  assert.equal(s.mode, "won");
  assert.ok(s.events.some(e => e.type === "won" && e.chapter === 2));
  const fresh = M.retry(s);
  assert.equal(fresh.journey, true);
  assert.equal(fresh.room, 0);
  assert.equal(fresh.player.bloodUnlocked, false);
  const checkpoint = M.createMission(); L.enter(checkpoint, 5);
  const retry = M.retry(checkpoint);
  assert.equal(retry.campaign, true);
  assert.equal(retry.lagoon.room, checkpoint.lagoonCheckpoint);
});

test("gruta tem 17 salas jogáveis", () => {
  assert.equal(L.PLAN.length, 17); assert.equal(L.ROOMS.length, 17);
  const s = start();
  assert.equal(M.inBossRoom(s), false); assert.equal(s.player.bloodUnlocked, true);
  assert.equal(s.lagoon.room, 0);
  assert.throws(() => L.enter(s, 17), /ainda não implementada/);
});
test("reservatórios ficam contidos por paredes sólidas mesmo no nível mais alto", () => {
  for (const room of L.ROOMS) {
    const water = room.water, highest = Math.min(water.level, water.raised || water.level);
    const left = room.surfaces.find(p => p.solid && p.x + p.width === water.x && p.y <= highest);
    const right = room.surfaces.find(p => p.solid && p.x === water.x + water.width && p.y <= highest);
    assert.ok(left, `Falta contenção à esquerda: ${room.name}`);
    assert.ok(right, `Falta contenção à direita: ${room.name}`);
  }
});
test("margens externas continuam até os limites da tela, sem fendas para o vazio", () => {
  for (const room of L.ROOMS) {
    const left = room.surfaces.find(p => p.id === "bank-left");
    const right = room.surfaces.find(p => p.id === "bank-right");
    assert.equal(left.x, 0);
    assert.equal(right.x + right.width, M.C.width);
  }
});
test("prateleiras criam rotas elevadas; balsas ficam na água e saída não é obstruída", () => {
  const [shore, channel, gate] = L.ROOMS;
  assert.equal(shore.surfaces.filter(p => !p.solid).length, 3);
  assert.equal(channel.surfaces.filter(p => !p.solid).length, 3);
  assert.equal(channel.floats.length, 0);
  assert.equal(channel.surfaces.filter(p => p.solid).length, 2);
  assert.equal(gate.floats.length, 1);
  for (const raft of [...channel.floats, ...gate.floats]) assert.ok(raft.offset >= 15 && raft.offset <= 25);
  const exitBank = gate.surfaces.find(p => p.id === "bank-right");
  const exitLedge = gate.surfaces.find(p => p.id === "high-ledge");
  assert.equal(exitLedge.x + exitLedge.width, exitBank.x);
  assert.ok(exitLedge.x + exitLedge.width <= 1120);
  assert.ok(shore.water.level >= shore.surfaces.find(p => p.id === "bank-left").y + 32);
});
test("rotas elevadas das duas primeiras salas são percorríveis sem entrar na água", () => {
  for (const index of [0, 1]) {
    const s = start(index), visited = new Set();
    // Isolate geometry from the chapter's combat encounters.
    s.lagoon.mobs = [];
    const shelves = L.room(s).surfaces.filter(p => p.id.includes("shelf"));
    let wet = false;
    for (let i = 0; i < 120 * 20 && s.lagoon.room === index; i++) {
      const p = s.player;
      const shelf = shelves.find(f => p.grounded && p.y === f.y && p.x > f.x && p.x < f.x + f.width);
      if (shelf) visited.add(shelf.id);
      const jump = p.grounded && (p.y === 660 && p.x > L.room(s).water.x - 65 ||
        shelf && p.x > shelf.x + shelf.width - 105);
      const target = shelves[visited.size];
      const axis = !p.grounded && target && p.x > target.x + target.width / 2 - 35 ? 0 : 1;
      M.step(s, { axis, jumpPressed: !!jump });
      wet ||= p.wet;
    }
    assert.equal(s.lagoon.room, index + 1, `Sala ${index + 1}: ${JSON.stringify(s.player)}`);
    assert.equal(wet, false, `Sala ${index + 1}: percurso entrou na água`);
    assert.deepEqual([...visited], shelves.map(f => f.id));
  }
});
test("abrigos sem piso submerso resgatam Nox em terra firme", () => {
  for(const index of [5,11,15]){
    const s=start(index);
    assert.ok(!L.platforms(s).some(f=>f.y>=s.lagoon.level));
    Object.assign(s.player,{x:690,y:720,grounded:false});
    advance(s,.6);
    assert.equal(s.hits,1);assert.equal(s.player.y,660);assert.equal(s.player.wet,false);
  }
});
test("correnteza desloca Nox enquanto cai no canal, sem piso ou balsa fantasma", () => {
  const s = start(1);
  Object.assign(s.player, { x: 600, y: 710, grounded: false, vy: 0 });
  advance(s, 0.12);
  assert.ok(s.player.x < 600); assert.ok(s.player.y > 710);
  assert.equal(s.player.grounded, false); assert.equal(s.player.wet, true);
  assert.equal(s.lagoon.surfaces.length, 5);
});
test("canal não tem chão implícito nem os antigos apoios na água", () => {
  for (const x of [470, 610, 805, 915, 1020]) {
    const s = start(1);
    Object.assign(s.player, { x, y: 640, previousY: 640, grounded: false, vy: 350 });
    advance(s, .22);
    assert.ok(s.player.y > 740, `Colisão fantasma no canal em x=${x}`);
    assert.equal(s.player.grounded, false);
  }
});
test("raspar o topo do degrau não deixa Nox entrar na lateral", () => {
  for (const [index, id] of [[2, "step-left"]]) {
    const s = start(index), block = L.room(s).surfaces.find(p => p.id === id);
    Object.assign(s.player, { x: block.x - 20, y: block.y + 1, previousY: block.y + 1,
      vy: 0, vx: 340, grounded: false });
    M.step(s, { axis: 1, dashPressed: true });
    assert.ok(s.player.x + 19 <= block.x + 0.01, `${id}: entrou no bloco`);
    assert.equal(s.player.hp, 5);
  }
});
test("lateral sólida resolve sobreposição e permite subir ao saltar acima do degrau", () => {
  const s = start(2), block = L.room(s).surfaces.find(p => p.id === "step-left");
  Object.assign(s.player, { x: block.x - 17, y: 660, vy: 0, vx: 0, grounded: true });
  M.step(s, { axis: 1 });
  assert.ok(s.player.x + 19 <= block.x + 0.01);
  let landed = false;
  for (let i = 0; i < 100; i++) {
    M.step(s, { axis: s.player.x < 425 ? 1 : 0, jumpPressed: i === 0 });
    if (s.player.grounded && s.player.y === block.y) landed = true;
  }
  assert.ok(landed, "salto não alcançou o topo do degrau");
  assert.equal(s.player.hp, 5);
});
test("balsa transporta Nox sem descolar seus pés", () => {
  const s = start(2), f = s.lagoon.floats[0];
  s.lagoon.target = 600;
  Object.assign(s.player, { x: f.x + 70, y: f.y, grounded: true, vy: 0 });
  const before = s.player.y;
  advance(s, 1);
  assert.ok(s.player.y < before - 40);
  assert.ok(Math.abs(s.player.y - f.y) < 0.01); assert.equal(s.player.grounded, true);
});
test("água profunda devolve ao apoio seguro retirando um escudo", () => {
  const s = start(1);
  Object.assign(s.player, { x: 760, y: 795, vy: 500, grounded: false });
  M.step(s);
  assert.equal(s.player.hp, 5); assert.equal(s.player.extraShield, false); assert.equal(s.player.x, 130);
  assert.equal(s.player.y, 660); assert.ok(s.events.some(e => e.type === "waterRescue"));
});
test("primeira sala não tem piso sob a água e a queda consome escudo", () => {
  const s = start();
  assert.equal(L.platforms(s).some(f => f.id === "bed"), false);
  Object.assign(s.player, { x: 600, y: 695, vy: 500, grounded: false });
  advance(s, .05);
  assert.equal(s.player.hp, 5); assert.equal(s.player.extraShield, false);
  assert.equal(s.hits, 1);
  s.player.hp = 1;
  Object.assign(s.player, { x: 600, y: 710, vy: 500, grounded: false });
  M.step(s);
  assert.equal(s.mode, "lost");
});
test("sangue aciona o reservatório e o nível transporta a balsa", () => {
  const s = start(2);
  Object.assign(s.player, { x: 440, y: 560, grounded: true });
  M.step(s, { shootPressed: true }); advance(s, 0.5);
  assert.equal(s.lagoon.valveActive, true);
  assert.equal(s.player.blood, 75);
  const f = s.lagoon.floats[0];
  Object.assign(s.player, { x: f.x + 80, y: f.y, grounded: true, vy: 0 });
  advance(s, 3);
  assert.equal(s.lagoon.level, 600); assert.equal(M.exitOpen(s), true);
  assert.ok(Math.abs(s.player.y - f.y) < 0.01);
});
test("pular sobre o bulbo não aciona o reservatório nem abre a passagem", () => {
  const s = start(2), valve = L.room(s).valve;
  Object.assign(s.player, { x: valve.x, y: valve.y - 19, vy: 500, grounded: false });
  M.step(s);
  assert.equal(s.lagoon.valveActive, false);
  assert.equal(s.lagoon.target, s.lagoon.level);
  assert.equal(M.exitOpen(s), false);
  assert.ok(s.player.vy > 0);
  assert.ok(!s.events.some(e => e.type === "waterValve"));
});
test("disparo que erra o bulbo não aciona o reservatório", () => {
  const s = start(2);
  Object.assign(s.player, { x: 440, y: 560, grounded: true, facing: -1 });
  M.step(s, { shootPressed: true }); advance(s, .7);
  assert.equal(s.player.blood, 75);
  assert.equal(s.lagoon.valveActive, false);
  assert.equal(M.exitOpen(s), false);
});
test("sem sangue e com último escudo, o bulbo continua fechado e a nova tentativa restaura o sangue", () => {
  const s = start(2);
  Object.assign(s.player, { x: 440, y: 560, grounded: true, hp: 1, blood: 25, extraShield: false, extraShieldCooldown: 10 });
  M.step(s, { shootPressed: true });
  assert.ok(s.events.some(e => e.type === "bloodBlocked"));
  assert.equal(s.lagoon.valveActive, false);
  assert.equal(s.player.blood, 25); assert.equal(s.player.hp, 1);
  const next = M.retry(s);
  assert.equal(next.player.blood, 100);
  assert.equal(next.player.hp, 5);
});
test("pausa congela água e balsas; nova tentativa mantém capítulo e habilidade", () => {
  const s = start(2); s.lagoon.target = 600;
  M.pause(s); const before = JSON.stringify(s.lagoon);
  advance(s, 3); assert.equal(JSON.stringify(s.lagoon), before);
  s.mode = "lost"; const retry = M.retry(s);
  assert.equal(retry.lagoon.room, 0); assert.equal(retry.player.bloodUnlocked, true);
  assert.equal(retry.player.hp, 5); assert.equal(retry.player.blood, 100);
});
test("margens sólidas não são atravessadas por S e porta fechada bloqueia toda a altura", () => {
  const s = start();
  M.step(s, { dropPressed: true });
  assert.equal(s.player.y, 660); assert.equal(s.player.grounded, true);
  L.enter(s, 2);
  Object.assign(s.player, { x: 1378, y: 100, vy: 0, grounded: false });
  M.step(s);
  assert.ok(s.player.x <= 1280); assert.equal(s.lagoon.complete, false);
});
test("saída após o cálice conecta a segunda fase sem recarregar a página", () => {
  const s = M.createRewardPreview(); M.start(s);
  s.player.x = s.reward.x; advance(s, 3.5);
  assert.equal(s.player.bloodUnlocked, true);
  s.player.x = M.C.right; M.step(s);
  assert.equal(s.reward, null); assert.equal(s.lagoon.room, 0); assert.equal(s.player.hp, 5);
});
test("troca de salas substitui toda a lista de colisões; locais antigos ficam livres", () => {
  const s = start(1);
  assert.deepEqual(L.platforms(s).map(p => p.id), L.ROOMS[1].surfaces.map(p => p.id));
  L.enter(s, 2);
  assert.deepEqual(L.platforms(s).map(p => p.id), ["bank-left", "step-left", "high-ledge", "bank-right", "lift-raft"]);
  // The old middle shelf was at y=550; Nox must fall through its former position.
  Object.assign(s.player, { x: 700, y: 540, vy: 100, grounded: false });
  advance(s, 0.15);
  assert.ok(s.player.y > 550); assert.equal(s.player.grounded, false);
  L.enter(s, 1);
  assert.equal(L.platforms(s).some(p => p.id === "lift-raft"), false);
});

test("rotas das oito salas iniciais com combate resolvido na preparação", () => {
  const s = start(), control = require("./helpers/lagoon-controller.cjs"), rooms = new Set();
  for (let i = 0; i < 120 * 90 && s.mode === "playing" && s.lagoon.room < 8; i++) {
    if (!rooms.has(s.lagoon.room)) for (const e of s.lagoon.mobs) e.hp = 0;
    rooms.add(s.lagoon.room); M.step(s, control(s));
  }
  assert.equal(s.lagoon.room, 8);
  assert.equal(rooms.size, 8); assert.ok(s.player.hp > 0);
});

test("bolha rebate apenas ao cair sobre ela e não ativa o reservatório", () => {
  const s = start(1), b = s.lagoon.bubbles[0];
  Object.assign(s.player, { x: b.x, y: b.y - 25, previousY: b.y - 30, vy: 360, grounded: false });
  M.step(s, {});
  assert.ok(s.player.vy < -600); assert.ok(b.cooldown > 0);
  assert.equal(s.lagoon.valveActive, false);
});
test("mobs da gruta recebem dano e caracol protege o casco durante investida", () => {
  const s = start(), [snail, fish] = s.lagoon.mobs;
  const overlapSnail = x => Math.abs(x - (snail.x - 43)) < 1;
  snail.action = "attack";
  assert.equal(L.shootMob(s, overlapSnail), true); assert.equal(snail.hp, 3);
  snail.action = "recover"; L.shootMob(s, overlapSnail); assert.equal(snail.hp, 2);
  const overlapFish = x => Math.abs(x - (fish.x - 36)) < 1;
  fish.action = "recover"; L.shootMob(s, overlapFish); assert.equal(fish.hp, 1);
});

test("caracol só abre na recuperação e não salta de posição ao retomar patrulha", () => {
  const s = start(), snail = s.lagoon.mobs[0];
  for (const action of ["patrol", "windup", "attack"]) { snail.action = action; assert.equal(L.mobOpen(snail), false); }
  snail.action = "recover"; snail.timer = .001; snail.hurt = 0; assert.equal(L.mobOpen(snail), true);
  const before = snail.x; M.step(s, {}); M.step(s, {});
  assert.ok(Math.abs(snail.x - before) < 2);
  snail.hurt = .4; assert.equal(L.mobOpen(snail), false);
});
test("peixe fixa a direção do ataque durante o aviso", () => {
  const s = start(), fish = s.lagoon.mobs[1];
  Object.assign(s.player, { x: 500, y: 580, grounded: false }); fish.timer = 0;
  M.step(s, {}); assert.equal(fish.action, "windup");
  const aim = [fish.aimX, fish.aimY]; s.player.x = 750;
  for (let i = 0; i < 110; i++) M.step(s, {});
  assert.deepEqual([fish.aimX, fish.aimY], aim);
  assert.ok(s.lagoon.shots.length > 0);
});

test("pisão nas laterais visíveis acerta os dois mobs e a proteção rebate", () => {
  for (const kind of ["armored-snail", "fungal-fish"]) for (const side of [-1, 1]) {
    const s = start(), e = s.lagoon.mobs.find(e => e.kind === kind);
    s.lagoon.mobs = [e]; e.action = "recover"; e.timer = 1;
    const head = e.y - (kind === "fungal-fish" ? 48 : 62);
    const offset = kind === "fungal-fish" ? 47 : 54;
    Object.assign(s.player, { x: e.x + side * offset, y: head + 1, previousY: head - 8, vy: 300, grounded: false });
    const hp = e.hp; L.updateMobs(s, 0, () => {}, () => {});
    assert.equal(e.hp, hp - 1); assert.ok(s.player.vy < 0);
    assert.equal(e.action, "recoil"); assert.equal(L.mobOpen(e), false);
  }
  const s = start(), e = s.lagoon.mobs[0]; s.lagoon.mobs = [e]; e.action = "attack"; e.timer = 1;
  const head = e.y - 62;
  Object.assign(s.player, { x: e.x + 50, y: head, previousY: head - 8, vy: 300, grounded: false });
  L.updateMobs(s, 0, () => {}, () => {});
  assert.equal(e.hp, 3); assert.ok(s.player.vy < 0);
});
test("caracois anunciam investidas inteiras, ritmos distintos, e descansam longe da porta",()=>{
  for(const [room,expected] of [[0,1],[3,2],[4,1]]){
    const s=start(room),e=s.lagoon.mobs.find(e=>e.kind==="armored-snail");s.lagoon.mobs=[e];
    const bank=L.room(s).surfaces.find(f=>f.id==="bank-right");
    assert.ok(e.minX>=bank.x+43&&e.maxX<=1190&&e.maxX-e.minX>=185);
    Object.assign(s.player,{x:1000,y:400,previousY:400,vy:0});e.timer=0;
    let counts=0,last=e.action,startX,lockedTarget;
    for(let i=0;i<1000&&e.action!=="recover";i++){
      L.updateMobs(s,1/120,()=>{},()=>{});
      if(e.action==="windup"&&last!=="windup")lockedTarget=e.chargeTarget;
      if(e.action==="attack"&&last!=="attack"){counts++;startX=e.x;assert.equal(e.chargeTarget,lockedTarget);}
      if(e.action!=="attack"&&last==="attack")assert.ok(Math.abs(e.x-startX)>=150);
      if(e.action!=="recover")assert.equal(L.mobOpen(e),false);
      assert.ok(e.x>=e.minX&&e.x<=e.maxX);
      last=e.action;
    }
    assert.equal(counts,expected);assert.equal(L.mobOpen(e),true);
  }
});
test("peixe dispara três bolhas e abre janela para contra-ataque", () => {
  const s = start(), e = s.lagoon.mobs[1]; s.lagoon.mobs = [e];
  Object.assign(s.player, { x: 500, y: 500, previousY: 500, vy: 0 }); e.timer = 0;
  for (let i = 0; i < 350 && e.action !== "recover"; i++) L.updateMobs(s, 1 / 120, () => {}, () => {});
  assert.equal(e.action, "recover"); assert.equal(L.mobOpen(e), true);
  assert.equal(e.fired, 3);
  // Projectiles may already have struck a shelf by the end of the burst.
  assert.ok(s.lagoon.shots.length >= 1);
});

test("bolhas só abrem a passagem depois dos dois contatos na ordem", () => {
  const s = start(3); s.lagoon.mobs = [];
  const bounce = i => { const b = s.lagoon.bubbles[i];
    Object.assign(s.player, { x: b.x, y: b.y - 22, previousY: b.y - 30, vy: 300, grounded: false });
    L.updateMobs(s, 0, () => {}, () => {}); };
  assert.equal(L.exitOpen(s), false); bounce(1); assert.equal(s.lagoon.bubbleProgress, 0);
  bounce(0); assert.equal(s.lagoon.bubbleProgress, 1); assert.equal(L.exitOpen(s), false);
  s.lagoon.bubbles[1].cooldown = 0; bounce(1);
  assert.equal(s.lagoon.bubbleProgress, 2); assert.equal(L.exitOpen(s), true);
});
test("sifões precisam de dois tiros, invertem corrente e só então abrem a passagem", () => {
  const s = start(4), [a, b] = s.lagoon.valves;
  assert.equal(L.exitOpen(s), false); assert.equal(L.contact(s, { x: 600, y: 715 }).current, -65);
  assert.equal(L.shootValve(s, { x: a.x, y: a.y - 50 }, a.x - 20), false);
  assert.equal(L.shootValve(s, { x: a.x, y: a.y }, a.x - 20), true);
  assert.equal(L.exitOpen(s), false); assert.equal(L.contact(s, { x: 600, y: 715 }).current, 75);
  assert.equal(L.shootValve(s, { x: b.x, y: b.y }, b.x - 20), true);
  assert.equal(L.exitOpen(s), false);
  for (const e of s.lagoon.mobs) e.hp = 0;
  assert.equal(L.exitOpen(s), true);
});
test("abrigo restaura recursos e nova tentativa volta ao checkpoint", () => {
  const s = start(4); s.player.hp = 1; s.player.blood = 0;
  L.enter(s, 5); assert.equal(s.player.hp, M.C.playerHP); assert.equal(s.player.blood, M.BLOOD.max);
  s.player.hp = 1; const retry = M.retry(s);
  assert.equal(retry.lagoon.room, 5); assert.equal(retry.player.hp, M.C.playerHP);
});

test("morcego anuncia, fixa alvo, mergulha e pousa em plataforma antes de abrir guarda", () => {
  const s = start(1), bat = s.lagoon.mobs.find(e => e.kind === "spore-bat");
  assert.ok(bat); Object.assign(s.player, { x: 690, y: 550, previousY: 550, vy: 0, grounded: true });
  bat.timer = 0; L.updateMobs(s, 1 / 120, () => {}, () => {});
  assert.equal(bat.action, "windup"); assert.equal(L.mobOpen(bat), false);
  const target = { x: bat.targetX, y: bat.targetY }; s.player.x = 400;
  let sawDive = false;
  for (let i = 0; i < 350 && bat.action !== "recover"; i++) {
    L.updateMobs(s, 1 / 120, () => {}, () => {});
    sawDive ||= bat.action === "dive";
    assert.deepEqual({ x: bat.targetX, y: bat.targetY }, target);
  }
  assert.equal(sawDive, true); assert.equal(bat.action, "recover");
  assert.equal(bat.x, target.x); assert.equal(bat.y, target.y);
  assert.ok(L.platforms(s).some(f => f.y === bat.y && bat.x >= f.x && bat.x <= f.x + f.width));
  assert.equal(L.mobOpen(bat), true);
});
test("morcego protege durante voo, recebe pisão na recuperação e interrompe abertura", () => {
  const s = start(1), bat = s.lagoon.mobs[0];
  const hit = () => { const head = L.mobHead(bat);
    Object.assign(s.player, { x: bat.x + 50, y: head, previousY: head - 10, vy: 300, grounded: false });
    L.updateMobs(s, 0, () => {}, () => {}); };
  bat.action = "patrol"; bat.timer = 2; hit(); assert.equal(bat.hp, 2); assert.ok(s.player.vy < 0);
  bat.action = "recover"; bat.timer = 1; hit(); assert.equal(bat.hp, 1);
  assert.equal(bat.action, "recoil"); assert.equal(L.mobOpen(bat), false);
});
test("pausa congela preparação e mergulho do morcego", () => {
  const s = start(1), bat = s.lagoon.mobs[0];
  Object.assign(s.player, { x: 680, y: 550, previousY: 550, grounded: true });
  bat.timer = 0; M.step(s, {}); assert.equal(bat.action, "windup");
  M.pause(s); const before = JSON.stringify(bat); advance(s, 1); assert.equal(JSON.stringify(bat), before);
});

test("aranha avisa, desce até apoio real, abre guarda e sobe de volta", () => {
  const s = start(6), e = s.lagoon.mobs.find(m => m.kind === "mycelium-spider");
  s.lagoon.mobs = [e]; Object.assign(s.player, { x: e.x, y: 530, previousY: 530, vy: 0 }); e.timer = 0;
  L.updateMobs(s, 1 / 120, () => {}, () => {}); assert.equal(e.action, "windup"); assert.equal(L.mobOpen(e), false);
  s.player.x = 200;
  for (let i = 0; i < 600 && e.action !== "recover"; i++) L.updateMobs(s, 1 / 120, () => {}, () => {});
  assert.equal(e.action, "recover"); assert.equal(L.mobOpen(e), true);
  assert.ok(L.platforms(s).some(f => f.y === e.y && e.x >= f.x && e.x <= f.x + f.width));
  for (let i = 0; i < 600 && e.action !== "patrol"; i++) L.updateMobs(s, 1 / 120, () => {}, () => {});
  assert.equal(e.y, e.homeY); assert.equal(e.action, "patrol");
});
test("sapo anuncia salto, cria ondas no chão e oferece recuperação", () => {
  const s = start(7), e = s.lagoon.mobs[0];
  Object.assign(s.player, { x: 980, y: 620, previousY: 620, vy: 0 }); e.timer = 0;
  L.updateMobs(s, 1 / 120, () => {}, () => {}); assert.equal(e.action, "windup"); const target = e.targetX;
  s.player.x = 200; let jumped = false;
  for (let i = 0; i < 400 && e.action !== "recover"; i++) {
    L.updateMobs(s, 1 / 120, () => {}, () => {}); jumped ||= e.action === "leap";
    assert.equal(e.targetX, target);
  }
  assert.equal(jumped, true); assert.equal(e.y, e.targetY); assert.equal(e.action, "recover");
  assert.notEqual(e.y, e.homeY);
  assert.equal(L.mobOpen(e), true); assert.equal(s.lagoon.groundWaves.length, 2);
});
test("onda do sapo acerta no chão e pode ser pulada", () => {
  for (const airborne of [false, true]) {
    const s = start(7); s.lagoon.mobs = []; let hits = 0;
    s.lagoon.groundWaves = [{ x: 1200, y: 660, vx: 0, life: 1, minX: 1148, maxX: 1360 }];
    Object.assign(s.player, { x: 1200, y: airborne ? 620 : 660 });
    L.updateMobs(s, 1 / 120, () => hits++, () => {}); assert.equal(hits, airborne ? 0 : 1);
  }
});
test("aranha e sapo aceitam pisão na lateral somente durante recuperação", () => {
  for (const room of [6, 7]) {
    const s = start(room), e = s.lagoon.mobs[0]; s.lagoon.mobs = [e];
    e.action = "recover"; e.timer = 1; const head = e.y - 55;
    Object.assign(s.player, { x: e.x + (room === 6 ? 42 : 50), y: head, previousY: head - 10, vy: 300, grounded: false });
    L.updateMobs(s, 0, () => {}, () => {}); assert.equal(e.hp, 1); assert.equal(e.action, "recoil");
  }
});
const hitCore = (s, e) => {
  const c = L.reactiveCore(e);
  return L.shootMob(s, (x, y, w, h) => c.x >= x && c.x <= x + w && c.y >= y && c.y <= y + h,
    { x: c.x, y: c.y });
};
test("sentinel needs one blood hit to break its initial armor", () => {
  const s = start(8), e = s.lagoon.mobs[0];
  e.action = "recover"; assert.equal(L.mobOpen(e), false);
  assert.equal(hitCore(s, e), true); assert.equal(e.armorBroken, true);
  assert.equal(e.hp, 4); assert.equal(L.mobOpen(e), true);
  hitCore(s, e); assert.equal(e.hp, 3);
  assert.equal(L.exitOpen(s), false);
  for (let i = 0; i < 300; i++) L.updateMobs(s, 1 / 120, () => {}, () => {});
  assert.equal(e.armorBroken, true); assert.equal(L.mobOpen(e), false);
});
test("parasite protects nearby allies until its crystal is hit", () => {
  const s = start(14), [parasite, ally] = s.lagoon.mobs;
  parasite.x = ally.x - 120;
  L.updateMobs(s, 0, () => {}, () => {});
  assert.equal(ally.shielded, true);
  hitCore(s, ally); assert.equal(ally.reacted, false);
  hitCore(s, parasite); L.updateMobs(s, 0, () => {}, () => {});
  assert.equal(ally.shielded, false);
  assert.equal(L.exitOpen(s), false);
  parasite.breakTime = 0; parasite.action = "patrol";
  L.updateMobs(s, 0, () => {}, () => {});
  assert.equal(ally.shielded, true);
});
test("artillery can be interrupted during inflation and fires a locked burst otherwise", () => {
  const s = start(10), e = s.lagoon.mobs[0];
  hitCore(s, e); assert.equal(e.reacted, false);
  e.action = "windup"; e.timer = 1; hitCore(s, e);
  assert.equal(e.reacted, true); assert.equal(L.mobOpen(e), true);
  const t = start(10), a = t.lagoon.mobs[0]; a.timer = 0;
  Object.assign(t.player, { x: 1000, y: 660 });
  L.updateMobs(t, 0, () => {}, () => {}); assert.equal(a.action, "windup");
  const aim = [a.aimX, a.aimY]; t.player.x = 800;
  for (let i = 0; i < 250; i++) L.updateMobs(t, 1 / 120, () => {}, () => {});
  assert.deepEqual([a.aimX, a.aimY], aim); assert.equal(a.fired, 5);
  assert.ok(t.lagoon.shots.length > 0);
});
test("arenas reativas oferecem piso continuo e patrulhas sobre a margem", () => {
  for (const index of [8, 9, 10]) {
    const s = start(index), bank = L.room(s).surfaces.find(f => f.id === "bank-right");
    assert.ok(bank.width >= 700);
    const initial = s.lagoon.mobs.map(e => e.x);
    for (let i = 0; i < 240; i++) {
      L.before(s, 1 / 120);
      L.updateMobs(s, 1 / 120, () => {}, () => {});
    }
    s.lagoon.mobs.forEach((e, i) => {
      assert.ok(e.x >= bank.x + 35 && e.x <= bank.x + bank.width - 35);
      assert.notEqual(e.x, initial[i]);
    });
  }
});

test("sentinela salta por plataformas e recebe sangue e pisões na abertura", () => {
  const s = start(8), e = s.lagoon.mobs[0];
  assert.equal(e.hp, 4);
  hitCore(s, e);
  Object.assign(s.player, { x: 500, y: 600, previousY: 600, vy: 0 });
  e.action = "patrol"; e.timer = 0;
  let leaps = 0, last = e.action, airborne = false;
  for (let i = 0; i < 700 && e.action !== "recover"; i++) {
    L.updateMobs(s, 1 / 120, () => {}, () => {});
    if (e.action === "leap" && last !== "leap") leaps++;
    airborne ||= e.action === "leap" && e.y < e.jumpStartY - 20;
    last = e.action;
  }
  assert.equal(leaps, 2); assert.equal(airborne, true); assert.equal(L.mobOpen(e), true);
  hitCore(s, e); assert.equal(e.hp, 3);
  for (let i = 0; i < 3; i++) {
    e.action = "recover"; e.hurt = 0; e.timer = 1;
    const head = e.y - 115;
    Object.assign(s.player, { x: e.x, y: head, previousY: head - 10, vy: 300 });
    L.updateMobs(s, 0, () => {}, () => {});
    assert.equal(e.hp, 2 - i);
  }
  assert.equal(L.exitOpen(s), true);
});
test("parasita anuncia duas erupcoes e abre durante a recuperacao", () => {
  const s = start(14), e = s.lagoon.mobs[0];
  s.lagoon.mobs = [e];
  e.bloodSealed = false;
  Object.assign(s.player, { x: 780, y: 660 });
  e.timer = 0;
  let hazards = 0, opened = false;
  for (let i = 0; i < 350; i++) {
    L.before(s, 1 / 120);
    L.updateMobs(s, 1 / 120, () => {}, () => {});
    hazards = Math.max(hazards, s.lagoon.hazards.length);
    opened ||= L.mobOpen(e);
  }
  assert.equal(hazards, 2);
  assert.equal(opened, true);
});
test("artilheiro alterna tiro direto e granadas balisticas", () => {
  const s = start(10), e = s.lagoon.mobs[0];
  Object.assign(s.player, { x: 900, y: 660 });
  e.timer = 0;
  let direct = false, lob = false;
  for (let i = 0; i < 300; i++) {
    L.updateMobs(s, 1 / 120, () => {}, () => {});
    direct ||= s.lagoon.shots.some(p => !p.gravity);
    lob ||= s.lagoon.shots.some(p => !!p.gravity);
  }
  assert.equal(direct, true); assert.equal(lob, true);
  assert.equal(e.maxHP, 5);
});
test("tiro real rompe escudo e outro causa dano na abertura da sentinela", () => {
  const s = start(8), e = s.lagoon.mobs[0];
  Object.assign(s.player, { x: e.x - 170, y: 660, previousY: 660, grounded: true, facing: 1, invulnerable: 1 });
  e.timer = 10;
  M.step(s, { shootPressed: true });
  advance(s, .6);
  assert.equal(e.armorBroken, true);
  assert.equal(e.hp, 4);
  hitCore(s, e);
  assert.equal(e.hp, 3);
  assert.equal(L.exitOpen(s), false);
});

test("dash respeita a proteção e causa um dano na abertura de cada mob da gruta", () => {
  const seen = new Set();
  for (let room = 0; room < L.ROOMS.length; room++) {
    const s = start(room);
    for (const e of [...s.lagoon.mobs]) {
      if (seen.has(e.kind)) continue;
      seen.add(e.kind); s.lagoon.mobs = [e];
      Object.assign(e, { x: 700, y: 400, home: 700, homeY: 400, action: "patrol", timer: 5, hurt: 0, armorBroken: false, shielded: false });
      const hp = e.hp;
      Object.assign(s.player, { x: 650, y: 400, facing: 1, grounded: false, dashCooldown: 0 });
      M.step(s, { dashPressed: true }); advance(s, .1);
      assert.equal(e.hp, hp, `${e.kind}: protegido`);
      Object.assign(e, { x: 700, y: 400, action: "recover", timer: 5, hurt: 0, armorBroken: true, shielded: false, bloodSealed: false });
      Object.assign(s.player, { x: 650, y: 400, facing: 1, grounded: false, dashTime: 0, dashCooldown: 0, knockback: 0 });
      M.step(s, { dashPressed: true }); advance(s, .1);
      assert.equal(e.hp, hp - 1, `${e.kind}: abertura`);
      advance(s, .1); assert.equal(e.hp, hp - 1, `${e.kind}: dano repetido`);
    }
  }
  assert.equal(seen.size, 8);
});

test("mob sobrevivente não fere Nox imediatamente após o dash, mas volta a ferir depois", () => {
  const s = start(8), e = s.lagoon.mobs[0];
  s.lagoon.mobs = [e];
  Object.assign(e, { x: 700, y: 400, action: "recover", timer: 3, armorBroken: true, hurt: 0 });
  Object.assign(s.player, { x: 650, y: 400, facing: 1, dashCooldown: 0, grounded: false, invulnerable: 0 });
  M.step(s, { dashPressed: true });
  assert.equal(e.hp, 3);
  Object.assign(s.player, { x: e.x, y: e.y, dashTime: 0, dashActive: false, invulnerable: 0 });
  M.step(s);
  assert.equal(s.hits, 0);
  e.dashContactGrace = 0;
  Object.assign(s.player, { x: e.x, y: e.y, invulnerable: 0 });
  M.step(s);
  assert.equal(s.hits, 1);
});

test("dash acerta cada mob da gruta dos dois lados, pelo corpo e perto da cabeça", () => {
  const seen = new Set();
  for (let room = 0; room < L.ROOMS.length; room++) {
    const template = start(room);
    for (const initial of template.lagoon.mobs) {
      if (seen.has(initial.kind)) continue;
      seen.add(initial.kind);
      for (const direction of [-1, 1]) for (const position of ["body", "head"]) {
        const s = start(room), e = s.lagoon.mobs.find(m => m.kind === initial.kind);
        s.lagoon.mobs = [e];
        Object.assign(e, { x: 700, y: 400, home: 700, homeY: 400, hp: 3, action: "recover", timer: 5, hurt: 0, armorBroken: true, shielded: false, bloodSealed: false });
        const y = position === "head" ? L.mobHead(e) - 12 : e.y - 10;
        Object.assign(s.player, { x: 700 - direction * 110, y, facing: direction, grounded: false, dashCooldown: 0, invulnerable: 0 });
        M.step(s, { dashPressed: true }); advance(s, .16);
        assert.equal(e.hp, 2, `${e.kind} ${direction} ${position}`);
        assert.equal(s.hits, 0, `${e.kind} ${direction} ${position}: dano no Nox`);
      }
    }
  }
  assert.equal(seen.size, 8);
});

test("primeiro sifão da Bacia Rubra recebe sangue da margem sem cair na água", () => {
  for (const x of [210, 250, 285, 305]) {
    const s = start(14);
    Object.assign(s.player, { x, y: 660, previousY: 660, facing: 1, grounded: true, vx: 0, vy: 0, invulnerable: 3 });
    M.step(s, { shootPressed: true }); advance(s, .65);
    assert.equal(s.lagoon.valves[0].active, true, `margem x=${x}`);
    assert.equal(s.lagoon.valves[1].active, false);
    assert.equal(s.hits, 0);
    assert.ok(s.player.x < 315);
  }
});

test("salas da sentinela têm apenas ela e quatro vidas", () => {
  let rooms = 0;
  for (let i = 0; i < L.ROOMS.length; i++) {
    const mobs = start(i).lagoon.mobs;
    if (!mobs.some(e => e.kind === "sentinel")) continue;
    rooms++; assert.equal(mobs.length, 1); assert.equal(mobs[0].hp, 4);
  }
  assert.ok(rooms > 0);
});
test("axolote enfurecido combina cauda e rajada antes da abertura", () => {
  const s = start(16), b = s.lagoon.axolote;
  Object.assign(b, { phase: 2, cycle: 0, action: "windup", timer: 0, shield: false });
  L.updateMobs(s, .01, () => {}, () => {}); assert.equal(b.action, "tail");
  b.timer = 0; L.updateMobs(s, .01, () => {}, () => {}); assert.equal(b.action, "windup");
  b.timer = 0; L.updateMobs(s, .01, () => {}, () => {}); assert.equal(b.action, "bubble");
  assert.equal(s.lagoon.shots.length, 5);
  b.timer = 0; L.updateMobs(s, .01, () => {}, () => {});
  assert.equal(b.action, "recover"); assert.equal(b.timer, 1.65);
});

test("a balsa em subida encontra o pé de Nox entre dois passos de física", () => {
  const s = start(2), q = s.lagoon, raft = q.floats[0];
  q.target = 590;
  Object.assign(s.player, { x: raft.x + 90, y: raft.y - .2, grounded: false, vy: 190 });
  M.step(s);
  assert.equal(s.player.grounded, true);
  assert.equal(s.player.y, raft.y);
  advance(s, .5);
  assert.equal(s.player.y, raft.y);
});

test("uma onda que já saiu do apoio não acerta Nox", () => {
  const s = start(0);
  s.lagoon.mobs = [];
  const p = s.player;
  const wave = { x: p.x, y: p.y, vx: 340, life: 1, minX: 0, maxX: p.x + 1 };
  s.lagoon.groundWaves.push(wave);
  L.updateMobs(s, 1/120, () => assert.fail("onda fora do apoio"), () => {});
  assert.equal(s.lagoon.groundWaves.length, 0);
});


test("sentinela tem checkpoint de entrada e não aparece em salas consecutivas", () => {
  const indices = L.ROOMS.map((r,i) => r.mobs?.some(([kind]) => kind === "sentinel") ? i : -1).filter(i => i >= 0);
  assert.ok(indices.length);
  for (let i=0;i<indices.length;i++) {
    assert.notEqual(indices[i] - indices[i-1], 1);
    const s = start(indices[i]);
    assert.equal(s.lagoonCheckpoint, indices[i]);
    s.mode = "lost";
    assert.equal(M.retry(s).lagoon.room, indices[i]);
  }
});


test("proteções do Parasita e Artilheiro exigem sangue real antes de qualquer dano", () => {
  for (const room of [9,10,14]) {
    const s = start(room);
    for (const e of s.lagoon.mobs) {
      assert.equal(L.bloodShield(e), true, e.kind);
      e.action = "recover"; e.timer = 5;
      assert.equal(L.mobOpen(e), false, e.kind);
      const hp = e.hp, y = e.y - 40, x = e.x;
      Object.assign(s.player,{x:x-90,y:e.y,facing:1,grounded:true,dashCooldown:0,invulnerable:3});
      M.step(s,{dashPressed:true}); advance(s,.10);
      assert.equal(e.hp,hp,"dash não rompe proteção");
      e.action="recover"; e.timer=5;
      Object.assign(s.player,{x:x-180,dashTime:0,dashActive:false,vx:0});
      // Simulate the true moving blood projectile, not direct mutation of HP.
      s.bloodShots=[{x:x-70,y,vx:720,vy:0,facing:1,age:0,life:1,impact:0}];
      advance(s,.15);
      assert.equal(e.bloodSealed,false,e.kind);
      assert.equal(e.hp,hp,"rompe proteção, sem dano grátis");
      assert.equal(L.mobOpen(e),true,e.kind);
      assert.equal(L.exitOpen(s),false,"não abre porta ao romper proteção");
    }
  }
});
test("a reserva é acionada quando falta sangue para romper proteções reativas",()=>{
  for(const room of [9,10,14]){
    const s=start(room);s.lagoon.valves=[];
    s.player.blood=0;
    const guard=s.lagoon.mobs[0];
    assert.equal(L.bloodShield(guard),true);
    advance(s,2);
    assert.ok(s.player.blood>=25,"reserva alcançável, sala "+room);
  }
});


test("Sentinela locks the announced landing for each separate leap before attacking",()=>{const s=start(8),e=s.lagoon.mobs[0],p=s.player;Object.assign(p,{x:790,y:660,grounded:true,vx:0,vy:0});e.timer=0;L.updateMobs(s,1/120,()=>{},()=>{});assert.equal(e.action,"windup");let x=e.jumpX,y=e.jumpY;assert.ok(Number.isFinite(x)&&Number.isFinite(y));p.x=1200;for(let i=0;i<120&&e.action==="windup";i++){L.updateMobs(s,1/120,()=>{},()=>{});assert.equal(e.jumpX,x);assert.equal(e.jumpY,y);}assert.equal(e.action,"leap");for(let i=0;i<260&&e.action==="leap";i++)L.updateMobs(s,1/120,()=>{},()=>{});assert.equal(e.x,x);assert.equal(e.y,y);assert.equal(e.action,"windup");x=e.jumpX;y=e.jumpY;p.x=200;for(let i=0;i<120&&e.action==="windup";i++){L.updateMobs(s,1/120,()=>{},()=>{});assert.equal(e.jumpX,x);assert.equal(e.jumpY,y);}assert.equal(e.action,"leap");});


test("caracol dos sifões alterna corrida única e retorno duplo, sem redirecionar no aviso",()=>{
  const s=start(4),e=s.lagoon.mobs.find(e=>e.kind==="armored-snail");s.lagoon.mobs=[e];
  Object.assign(s.player,{x:970,y:400,previousY:400,vy:0});e.timer=0;
  const attacks=[];let n=0,previous=e.action,target=null;
  for(let tick=0;tick<1800&&attacks.length<2;tick++){
    L.updateMobs(s,1/120,()=>{},()=>{});
    if(e.action==="windup"&&previous!=="windup"){target=e.chargeTarget;s.player.x=e.facing<0?1200:960;}
    if(e.action==="attack"&&previous!=="attack"){assert.equal(e.chargeTarget,target);n++;}
    if(e.action==="recover"&&previous!=="recover"){attacks.push(n);n=0;s.player.x=970;}
    previous=e.action;
  }
  assert.deepEqual(attacks,[1,2]);
});
