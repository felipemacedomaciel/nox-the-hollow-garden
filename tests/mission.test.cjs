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
      fall(s, e.x, e.y - (e.kind === "broto" ? 63 : 67));
      M.step(s);
    }
  }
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

test("bulbo exige queda por cima e libera a passagem apenas uma vez", () => {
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
  clear(s); exit(s); clear(s); exit(s);
  fall(s, M.BULB.x, M.BULB.y); M.step(s); exit(s);
  clear(s);
  s.player.hp = 1;
  exit(s);
  assert.equal(s.room, 4);
  assert.equal(s.checkpoint, true);
  assert.equal(s.player.hp, C.playerHP);
  exit(s);
  assert.equal(s.room, 5);
  assert.equal(M.inBossRoom(s), true);
  assert.equal(s.enemies.length, 0);
  s.mode = "lost";
  const retry = M.retry(s);
  assert.equal(retry.checkpoint, true);
  assert.equal(retry.room, 4);
  assert.equal(retry.player.hp, C.playerHP);
  assert.equal(retry.boss.hp, C.bossHP);
  M.start(retry);
  advance(retry, 0.9, { axis: 1 });
  assert.equal(retry.room, 5);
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

test("campanha inteira pode ser vencida só com comandos, sem editar estado", () => {
  const mission = require("./helpers/mission-controller.cjs");
  const boss = require("./helpers/controller.cjs");
  const s = playing();
  const rooms = new Set([s.room]);
  for (let i = 0; i < 120 * 180 && ["playing", "dying"].includes(s.mode); i++) {
    M.step(s, s.room < 5 ? mission(s) : boss(s));
    rooms.add(s.room);
  }
  assert.equal(s.mode, "won", JSON.stringify({ room: s.room, hp: s.player.hp }));
  assert.equal(rooms.size, 6);
  assert.equal(s.kills, 4);
  assert.equal(s.stomps, 8);
  assert.ok(s.player.hp > 0);
  assert.equal(s.checkpoint, true);
});
