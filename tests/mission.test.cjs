"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/game/model.js");
const { C } = M;
function playing(checkpoint = false) { const s = M.createMission(checkpoint); M.start(s); return s; }
function advance(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds * 120); i++) M.step(s, input);
}
function fall(s, x, y) {
  Object.assign(s.player, { x, y: y - 3, vy: 500, vx: 0, grounded: false, dashTime: 0, knockback: 0 });
}
function exit(s) {
  s.player.x = C.right;
  M.step(s);
}
function clear(s) {
  for (const e of s.enemies) {
    while (e.hp > 0) {
      e.hurt = 0;
      e.action = "recover";
      e.timer = 2;
      e.vy = 0;
      fall(s, e.x, e.y - M.ENEMIES[e.kind].head);
      M.step(s);
    }
  }
}
function solve(s) {
  if (!s.puzzle) return;
  if (s.puzzle.type === "counterweight") {
    s.puzzle.crateX = M.COUNTERWEIGHT.plateX;
    advance(s, 2);
    fall(s, M.COUNTERWEIGHT.core.x, M.COUNTERWEIGHT.core.y); M.step(s);
    return;
  }
  for (const i of s.puzzle.order) {
    s.puzzle.cooldown = 0;
    fall(s, M.BULBS[i].x, M.BULBS[i].y); M.step(s);
  }
}

test("seta para baixo deixa Nox atravessar plataforma, mas não o chão", () => {
  const s = playing();
  Object.assign(s.player, { x: 320, y: 552, previousY: 552, vy: 0, grounded: true });
  M.step(s, { dropPressed: true });
  assert.equal(s.player.grounded, false);
  assert.ok(s.player.y > 552);
  advance(s, 0.5);
  assert.equal(s.player.y, C.ground);
  assert.equal(s.player.grounded, true);

  M.step(s, { dropPressed: true });
  assert.equal(s.player.grounded, true);
  assert.equal(s.player.y, C.ground);
});
function reach(s, room) {
  while (s.room < room) { clear(s); solve(s); exit(s); }
}

test("missão inicia no canteiro e não simula o boss fora da arena", () => {
  const s = playing();
  const boss = JSON.stringify(s.boss);
  advance(s, 8);
  assert.equal(s.room, 0);
  assert.equal(s.enemies[0].kind, "broto");
  assert.equal(M.inBossRoom(s), false);
  assert.equal(M.headOpen(s), false);
  assert.equal(JSON.stringify(s.boss), boss);
});

test("comporta de saída impede escapar por cima ou usando dash", () => {
  const s = playing();
  s.player.x = 1279;
  s.player.y = 300;
  advance(s, 0.3, { axis: 1, dashPressed: true });
  assert.equal(s.room, 0);
  assert.ok(s.player.x <= 1280);
  clear(s);
  assert.equal(M.exitOpen(s), true);
  exit(s);
  assert.equal(s.room, 1);
  assert.equal(s.player.x, 130);
  assert.equal(s.player.dashTime, 0);
  assert.equal(s.projectiles.length, 0);
});

test("broto bloqueia a cabeça fechada e recebe dois acertos na recuperação", () => {
  const s = playing(), e = s.enemies[0];
  e.action = "windup"; e.timer = 1;
  fall(s, e.x, e.y - 63);
  M.step(s);
  assert.equal(e.hp, 2);
  assert.equal(s.player.hp, C.playerHP);
  assert.ok(s.events.some(e => e.type === "enemyGuard"));
  assert.ok(s.player.vy < 0);
  e.action = "recover"; e.timer = 2;
  fall(s, e.x, e.y - 63);
  M.step(s);
  assert.equal(e.hp, 1);
  fall(s, e.x, e.y - 63);
  M.step(s);
  assert.equal(e.hp, 1, "hurt impede dano repetido");
  e.hurt = 0;
  e.action = "recover"; e.timer = 2;
  fall(s, e.x, e.y - 63);
  M.step(s);
  assert.equal(e.hp, 0);
  assert.equal(s.kills, 1);
  assert.equal(M.exitOpen(s), true);
});

test("broto anuncia, fixa direção, investe e abre a cabeça na recuperação", () => {
  const s = playing(), e = s.enemies[0];
  s.player.x = 590;
  s.player.invulnerable = 20;
  advance(s, 1);
  assert.equal(e.action, "windup");
  const facing = e.facing;
  s.player.x = 1200;
  advance(s, 0.6);
  assert.equal(e.action, "charge");
  assert.equal(e.facing, facing);
  advance(s, 0.5);
  assert.equal(e.action, "recover");
  assert.equal(M.enemyOpen(e), true);
});

test("contato lateral fere, dash protege e derrotado não causa dano", () => {
  const s = playing(), e = s.enemies[0];
  s.player.invulnerable = 0;
  s.player.x = e.x - 20;
  M.step(s);
  assert.equal(s.player.hp, 4);
  s.player.invulnerable = s.player.knockback = 0;
  s.player.x = e.x - 20;
  s.player.y = C.ground; s.player.vy = 0;
  M.step(s, { dashPressed: true });
  assert.equal(s.player.hp, 4);
  e.hp = 0;
  s.player.invulnerable = s.player.dashTime = 0;
  s.player.x = e.x;
  M.step(s);
  assert.equal(s.player.hp, 4);
});

test("mariposa mira antes do tiro e gosma tem impacto sem dano persistente", () => {
  const s = playing();
  clear(s); exit(s);
  const e = s.enemies[0];
  s.player.x = 600;
  s.player.invulnerable = 20;
  advance(s, 0.9);
  assert.equal(e.action, "shoot");
  const aim = [e.aimX, e.aimY];
  s.player.x = 1250;
  advance(s, 0.45);
  assert.deepEqual([e.aimX, e.aimY], aim);
  assert.equal(s.projectiles.length, 1);
  s.player.invulnerable = 0;
  s.projectiles = [{ x: s.player.x, y: 620, vx: 0, vy: 0, life: 4, impact: 0, age: 0 }];
  M.step(s);
  assert.equal(s.player.hp, 4);
  assert.ok(s.projectiles[0].impact > 0);
  s.player.invulnerable = 0;
  M.step(s);
  assert.equal(s.player.hp, 4);
  advance(s, 0.25);
  assert.equal(s.projectiles.length, 0);
});

test("salas têm percursos distintos e todas as superfícies ficam dentro da área jogável", () => {
  assert.equal(M.ROOM_PLATFORMS.length, M.ROOMS.length);
  assert.ok(new Set(M.ROOM_PLATFORMS.map(p => JSON.stringify(p))).size >= 6);
  const s = playing();
  for (let room = 0; room < M.ROOMS.length; room++) {
    reach(s, room);
    const staticFloors = M.roomPlatforms(s);
    for (const floor of staticFloors) {
      assert.ok(floor.x >= 60 && floor.x + floor.width <= 1280);
      assert.ok(floor.y >= 350 && floor.y < C.ground);
      assert.ok(M.platforms(s).includes(floor));
    }
    if ([1, 3, 5].includes(room)) assert.ok(staticFloors.length >= 3);
  }
  assert.deepEqual(M.roomPlatforms(M.create()), M.PLATFORMS, "arena isolada preservada");
});

test("mariposa percorre o ar, para para mirar e retoma sem teletransporte", () => {
  const s = playing(); reach(s, 1);
  const e = s.enemies[0];
  s.player.invulnerable = 100;
  s.player.x = 600;
  const xs = [], ys = [];
  let held = false, resumed = false;
  for (let i = 0; i < 1440; i++) {
    const x = e.x, y = e.y, action = e.action;
    M.step(s);
    assert.ok(Math.abs(e.x - x) <= 155 / 120 + 0.001);
    assert.ok(Math.abs(e.y - y) <= 65 / 120 + 0.001);
    if (action === "shoot") {
      held = true; assert.equal(e.x, x); assert.equal(e.y, y);
    }
    if (action === "recover" && Math.abs(e.x - x) > 0.01) resumed = true;
    xs.push(e.x); ys.push(e.y);
  }
  assert.ok(Math.max(...xs) - Math.min(...xs) > 230);
  assert.ok(Math.max(...ys) - Math.min(...ys) > 45);
  assert.ok(held && resumed);
});

test("ressonância aceita relés em qualquer ordem mas protege o núcleo enquanto houver inimigos", () => {
  const s = playing(); reach(s, 4);
  function hit(index) {
    s.puzzle.cooldown = 0;
    fall(s, M.BULBS[index].x, M.BULBS[index].y); M.step(s);
  }
  hit(1); assert.equal(s.gateOpen, false);
  hit(2); hit(0);
  assert.deepEqual(s.puzzle.active, [true, true]);
  hit(1); assert.equal(s.gateOpen, false, "a criatura ainda alimenta a proteção");
  clear(s); hit(1);
  assert.equal(s.gateOpen, true);
  assert.equal(M.exitOpen(s), true);
  advance(s, 25);
  assert.equal(s.gateOpen, true, "núcleo rompido permanece aberto");
});

test("circuito final expira, pode ser reativado e congela seus pulsos na pausa", () => {
  const s = playing(); reach(s, 8); clear(s);
  fall(s, M.BULBS[0].x, M.BULBS[0].y); M.step(s);
  assert.ok(s.puzzle.remaining > 21);
  M.pause(s);
  const remaining = s.puzzle.remaining;
  advance(s, 3);
  assert.equal(s.puzzle.remaining, remaining);
  M.start(s);
  advance(s, 23);
  assert.deepEqual(s.puzzle.active, [false, false]);
  assert.equal(s.puzzle.progress, 0);
  assert.equal(s.gateOpen, false);
  solve(s);
  assert.equal(s.gateOpen, true);
});

test("circuito exige ordem dos três bulbos e libera a passagem apenas uma vez", () => {
  const s = playing();
  clear(s); exit(s); clear(s); exit(s);
  assert.equal(s.room, 2);
  assert.equal(M.platforms(s).length, 3);
  assert.equal(M.exitOpen(s), false);
  s.player.x = M.BULB.x;
  s.player.y = 430;
  M.step(s);
  assert.equal(s.gateOpen, false);
  fall(s, M.BULB.x, M.BULB.y);
  M.step(s);
  assert.equal(s.gateOpen, false, "começar pelo selo II está errado");
  assert.equal(s.puzzle.progress, 0);
  solve(s);
  assert.equal(s.gateOpen, true);
  assert.ok(s.player.vy < 0);
  assert.ok(s.events.some(e => e.type === "gate"));
  M.step(s);
  assert.equal(s.events.filter(e => e.type === "gate").length, 0);
  exit(s);
  assert.equal(s.room, 3);
  assert.equal(s.enemies.length, 2);
});

test("rota completa ativa checkpoint e tentativa seguinte não repete os mobs", () => {
  const s = playing();
  reach(s, M.CHECKPOINT_ROOM - 1);
  clear(s);
  solve(s);
  s.player.hp = 1;
  exit(s);
  assert.equal(s.room, M.CHECKPOINT_ROOM);
  assert.equal(s.checkpoint, true);
  assert.equal(s.player.hp, C.playerHP);
  exit(s);
  assert.equal(s.room, M.BOSS_ROOM);
  assert.equal(M.inBossRoom(s), true);
  assert.equal(s.enemies.length, 0);
  s.mode = "lost";
  const retry = M.retry(s);
  assert.equal(retry.checkpoint, true);
  assert.equal(retry.room, M.CHECKPOINT_ROOM);
  assert.equal(retry.player.hp, C.playerHP);
  assert.equal(retry.boss.hp, C.bossHP);
  M.start(retry);
  advance(retry, 0.9, { axis: 1 });
  assert.equal(retry.room, M.BOSS_ROOM);
  retry.mode = "won";
  assert.equal(M.retry(retry).room, 0, "nova campanha após vitória");
});

test("morrer antes do checkpoint reinicia o caminho; pausa congela mobs e tiros", () => {
  const s = playing();
  clear(s); exit(s);
  s.mode = "lost";
  assert.equal(M.retry(s).room, 0);
  s.mode = "playing";
  advance(s, 2);
  M.pause(s);
  const snapshot = JSON.stringify({ ...s, events: [] });
  advance(s, 2, { axis: 1 });
  assert.equal(JSON.stringify(s), snapshot);
});

test("campanha inteira e cálice podem ser vencidos só com comandos, sem editar estado", () => {
  const mission = require("./helpers/mission-controller.cjs");
  const boss = require("./helpers/controller.cjs");
  const s = playing();
  const rooms = new Set([s.room]);
  for (let i = 0; i < 120 * 300 && ["playing", "dying"].includes(s.mode) && !s.player.bloodUnlocked; i++) {
    M.step(s, s.reward ? { axis: Math.abs(s.reward.x - s.player.x) > 8 ? Math.sign(s.reward.x - s.player.x) : 0,
      dropPressed: s.player.grounded && s.player.y < C.ground } : M.inBossRoom(s) ? boss(s) : mission(s));
    rooms.add(s.room);
  }
  assert.equal(s.reward?.stage, "claimed", JSON.stringify({ room: s.room, hp: s.player.hp }));
  assert.equal(s.player.bloodUnlocked, true);
  assert.equal(rooms.size, M.ROOMS.length);
  assert.equal(s.kills, 15);
  assert.equal(s.stomps, 8);
  assert.ok(s.player.hp > 0);
  assert.equal(s.checkpoint, true);
});

test("Fungo anuncia alvo, salta com física e só libera esporos ao pousar", () => {
  const s = playing(); reach(s, 4);
  const e = s.enemies[0];
  e.timer = 0; s.player.x = 600; s.player.invulnerable = 50;
  M.step(s);
  assert.equal(e.action, "windup");
  const target = e.targetX;
  advance(s, 0.8);
  assert.equal(e.action, "leap");
  assert.ok(e.y < C.ground);
  assert.equal(M.enemyOpen(e), false);
  s.player.x = 1200;
  assert.equal(e.targetX, target, "alvo não persegue depois do aviso");
  advance(s, 0.65);
  assert.equal(e.action, "recover");
  assert.equal(e.y, C.ground);
  assert.equal(s.projectiles.length, 2);
  assert.equal(M.enemyOpen(e), true);
});

test("Larva mantém a cabeça protegida nas duas investidas e abre depois", () => {
  const s = playing(); reach(s, 5);
  const e = s.enemies[0];
  e.timer = 0; s.player.x = 600; s.player.invulnerable = 50;
  let charges = 0, previous = "", warned = 0;
  for (let i = 0; i < 360; i++) {
    M.step(s);
    if (e.action === "charge" && previous !== "charge") charges++;
    if (["charge", "windup"].includes(e.action)) assert.equal(M.enemyOpen(e), false);
    warned += s.events.filter(e => e.type === "enemyWarning").length;
    previous = e.action;
  }
  assert.equal(charges, 2);
  assert.equal(warned, 2);
  assert.equal(e.hp, 3);
  assert.equal(e.action, "recover");
  assert.equal(M.enemyOpen(e), true);
});

test("Carcereiro arremessa três adagas por animação e abre a guarda", () => {
  const s = playing(); reach(s, 7);
  const e = s.enemies[0];
  e.timer = 0; s.player.x = 600; s.player.invulnerable = 50;
  let throws = 0, sawDagger = false;
  for (let i = 0; i < 300; i++) {
    M.step(s);
    throws += s.events.filter(e => e.type === "dagger").length;
    sawDagger ||= s.projectiles.some(q => q.kind === "dagger");
  }
  assert.equal(throws, 3);
  assert.equal(e.action, "recover");
  assert.equal(M.enemyOpen(e), true);
  assert.ok(sawDagger);
  fall(s, e.x, e.y - M.ENEMIES.carcereiro.head);
  M.step(s);
  assert.equal(e.hp, 3);
  assert.equal(e.maxHP, 4);
});

test("contrapeso exige a semente, move o elevador e só abre ao quebrar o núcleo", () => {
  const s = playing(); reach(s, 6);
  const q = s.puzzle, c = M.COUNTERWEIGHT;
  assert.equal(q.type, "counterweight");
  assert.equal(q.order, undefined, "não é outro puzzle de sequência");
  s.player.x = c.plateX;
  advance(s, 0.5);
  assert.equal(q.plateActive, false, "Nox sozinho é leve demais");
  assert.equal(q.liftY, c.liftBottom);
  q.crateX = c.plateX;
  advance(s, 0.5);
  assert.equal(q.plateActive, true);
  assert.ok(q.liftY < c.liftBottom);
  M.pause(s);
  const y = q.liftY;
  advance(s, 2);
  assert.equal(q.liftY, y);
  M.start(s);
  advance(s, 2);
  assert.equal(q.liftY, c.liftTop);
  assert.equal(s.gateOpen, false);
  fall(s, c.core.x, c.core.y); M.step(s);
  assert.equal(q.coreBroken, true);
  assert.equal(s.gateOpen, true);
});

test("corrupção cresce sem regressão e o alento salva o trecho intermediário", () => {
  const s = playing();
  let last = -1;
  for (const room of M.ROOMS) {
    assert.ok(room.corruption >= last && room.corruption <= 1);
    last = room.corruption;
  }
  reach(s, M.REST_ROOM);
  assert.equal(s.player.hp, C.playerHP);
  s.mode = "lost";
  const retry = M.retry(s);
  assert.equal(retry.room, M.REST_ROOM);
  assert.equal(retry.restReached, true);
  assert.equal(retry.player.hp, C.playerHP);
});

test("entrada do boss revela uma vez, não fere, pausa e encurta na nova tentativa", () => {
  const s = playing(); reach(s, M.BOSS_ROOM);
  const x = s.player.x, hp = s.player.hp;
  assert.equal(M.entranceActive(s), true);
  assert.equal(M.headOpen(s), false);
  advance(s, 0.5, { axis: 1, jumpPressed: true, dashPressed: true });
  assert.equal(s.player.x, x);
  assert.equal(s.player.hp, hp);
  M.pause(s);
  const time = s.entrance.time;
  advance(s, 1);
  assert.equal(s.entrance.time, time);
  M.start(s);
  let reveals = 0, ready = 0;
  for (let i = 0; i < 400; i++) {
    M.step(s);
    reveals += s.events.filter(e => e.type === "bossReveal").length;
    ready += s.events.filter(e => e.type === "bossReady").length;
  }
  assert.equal(reveals, 1); assert.equal(ready, 1);
  assert.equal(s.boss.hp, C.bossHP);
  assert.equal(s.player.hp, hp);
  s.mode = "lost";
  const retry = M.retry(s); M.start(retry);
  exit(retry);
  assert.ok(retry.entrance.duration < s.entrance.duration);
});

test("rebote parado não encadeia dano em nenhum mob com mais de uma vida", () => {
  for (const [room, kind] of [[0, "broto"], [4, "fungo"], [5, "larva"], [7, "carcereiro"]]) {
    for (const x of [160, 780, 1250]) {
      const s = playing(); reach(s, room);
      const e = s.enemies[0];
      e.x = e.homeX = x; e.action = "recover"; e.timer = 2; e.hurt = 0;
      fall(s, e.x, e.y - M.ENEMIES[kind].head);
      M.step(s);
      assert.equal(e.hp, M.ENEMIES[kind].hp - 1);
      assert.equal(e.action, "recoil");
      assert.equal(M.enemyOpen(e), false);
      advance(s, 0.65);
      assert.ok(Math.abs(e.x - x) > 140, `${kind} precisa sair debaixo do rebote`);
      advance(s, 6);
      assert.equal(e.hp, M.ENEMIES[kind].hp - 1, `${kind}: um salto sem input só causa um dano`);
    }
  }
});

test("nova abertura depois do recuo permite outro acerto e a reação pausa", () => {
  const s = playing(), e = s.enemies[0];
  e.action = "recover"; e.timer = 2;
  fall(s, e.x, e.y - M.ENEMIES.broto.head); M.step(s);
  M.pause(s);
  const snapshot = JSON.stringify(e);
  advance(s, 1);
  assert.equal(JSON.stringify(e), snapshot);
  M.start(s);
  s.player.x = 130;
  for (let i = 0; i < 600 && e.action !== "recover"; i++) M.step(s);
  assert.equal(e.action, "recover");
  assert.equal(M.enemyOpen(e), true);
  fall(s, e.x, e.y - M.ENEMIES.broto.head); M.step(s);
  assert.equal(e.hp, 0);
});

test("semente não atravessa o jogador no dash, pode ser empurrada e o elevador carrega Nox", () => {
  const s = playing(); reach(s, 6);
  const q = s.puzzle, c = M.COUNTERWEIGHT;
  s.player.x = q.crateX - 70;
  const initial = q.crateX;
  advance(s, 0.12, { axis: 1, dashPressed: true });
  assert.equal(q.crateX, initial, "dash não teleporta a semente");
  assert.ok(s.player.x <= q.crateX - 51);
  advance(s, 0.5, { axis: 1 });
  assert.ok(q.crateX > initial, "andar empurra a semente");
  q.crateX = c.plateX;
  Object.assign(s.player, { x: 950, y: q.liftY, vy: 0, vx: 0, grounded: true, dashTime: 0 });
  advance(s, 1);
  assert.ok(q.liftY < c.liftBottom);
  assert.equal(s.player.y, q.liftY);
  q.crateX = 850;
  advance(s, 2);
  assert.equal(q.plateActive, false);
  assert.equal(q.liftY, c.liftBottom);
  assert.equal(s.gateOpen, false);
});

test("boss vocaliza sem spammar por frame e pausa congela a cadência", () => {
  const s = M.create(); M.start(s);
  s.intro = 0; s.boss.timer = 20; s.boss.voiceCooldown = 0;
  M.step(s);
  assert.equal(s.events.filter(e => e.type === "bossGrowl").length, 1);
  M.pause(s);
  const remaining = s.boss.voiceCooldown;
  advance(s, 1);
  assert.equal(s.boss.voiceCooldown, remaining);
  M.start(s);
  let roars = 0;
  for (let i = 0; i < 120; i++) { M.step(s); roars += s.events.filter(e => e.type === "bossGrowl").length; }
  assert.equal(roars, 0);
});

test("dash em mob sobrevivente protege contra contato imediato na primeira fase", () => {
  let s, e;
  for (let room = 0; room < M.BOSS_ROOM && !e; room++) {
    const candidate = M.teleport(1, room); M.start(candidate);
    const target = candidate.enemies.find(m => m.hp > 1);
    if (target) { s = candidate; e = target; }
  }
  assert.ok(e); s.enemies = [e];
  Object.assign(e, { x: 700, y: 400, action: "recover", timer: 3, hurt: 0 });
  Object.assign(s.player, { x: 650, y: 400, facing: 1, dashCooldown: 0, grounded: false, invulnerable: 0 });
  const hp = e.hp; M.step(s, { dashPressed: true }); assert.equal(e.hp, hp - 1);
  Object.assign(s.player, { x: e.x, y: e.y, dashTime: 0, dashActive: false, invulnerable: 0 });
  M.step(s); assert.equal(s.hits, 0);
  e.dashContactGrace = 0;
  Object.assign(s.player, { x: e.x, y: e.y, invulnerable: 0 });
  M.step(s); assert.equal(s.hits, 1);
});

test("dash acerta mobs da primeira fase por ambos os lados e perto da cabeça", () => {
  const seen = new Set();
  for (let room = 0; room < M.BOSS_ROOM; room++) {
    const template = M.teleport(1, room);
    for (const initial of template.enemies) {
      if (seen.has(initial.kind)) continue;
      seen.add(initial.kind);
      for (const direction of [-1, 1]) for (const position of ["body", "head"]) {
        const s = M.teleport(1, room); M.start(s);
        const e = s.enemies.find(m => m.kind === initial.kind); s.enemies = [e];
        Object.assign(e, { x: 700, y: 400, homeX: 700, homeY: 400, hp: 3, action: "recover", timer: 5, hurt: 0 });
        const y = position === "head" ? e.y - M.ENEMIES[e.kind].head - 12 : e.y - 10;
        Object.assign(s.player, { x: 700 - direction * 110, y, facing: direction, grounded: false, dashCooldown: 0, invulnerable: 0 });
        M.step(s, { dashPressed: true }); advance(s, .16);
        assert.equal(e.hp, 2, `${e.kind} ${direction} ${position}`);
        assert.equal(s.hits, 0, `${e.kind} ${direction} ${position}: dano no Nox`);
      }
    }
  }
  assert.equal(seen.size, 5);
});

test("broto aceita as duas bordas do pisão e rejeita o espaço ao lado", () => {
  for (const dx of [-44, -43, 43, 44]) {
    const s = playing(), e = s.enemies[0];
    e.action = "recover"; e.timer = 2;
    fall(s, e.x + dx, e.y - 63);
    M.step(s);
    const touches = Math.abs(dx) === 43;
    assert.equal(e.hp, touches ? 1 : 2);
    assert.equal(s.player.vy < 0, touches);
  }
});

test("As duas salas pré-Jardineiro têm encontros distintos e a saída espera os três inimigos", () => {
  for(const [room,kinds] of [[M.CHECKPOINT_ROOM-2,["broto","fungo","mariposa"]],[M.CHECKPOINT_ROOM-1,["fungo","larva","mariposa"]]]){
    const s=M.teleport(1,room);M.start(s);
    assert.deepEqual(s.enemies.map(e=>e.kind),kinds);
    assert.equal(s.player.bloodUnlocked,false);
    assert.equal(M.exitOpen(s),false);
    s.enemies[0].hp=0;s.enemies[1].hp=0;
    assert.equal(M.exitOpen(s),false,"último inimigo ainda bloqueia a porta");
    s.enemies[2].hp=0;
    assert.equal(M.exitOpen(s),true);
  }
  assert.equal(M.ROOMS[0].enemies.length,1);
  assert.equal(M.ROOMS[1].enemies.length,1);
  assert.equal(M.ROOMS[M.CHECKPOINT_ROOM].enemies.length,0);
});
