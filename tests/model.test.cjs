"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/game/model.js");
const { C } = M;
function playing() { const s = M.create(); M.start(s); return s; }
function advance(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds * 120); i++) M.step(s, input, 1 / 120);
}
function airborneAboveHead(s) {
  const { player: p, boss: b } = s;
  p.x = b.x;
  p.y = b.y - C.bossHead - 5;
  p.vy = 500;
  p.grounded = false;
}

test("inicia apenas por comando e pausa congela a simulação", () => {
  const s = M.create();
  M.step(s, { axis: 1 });
  assert.equal(s.player.x, 320);
  M.start(s);
  advance(s, 0.3, { axis: 1 });
  assert.ok(s.player.x > 390);
  M.pause(s);
  const snapshot = JSON.stringify({ ...s, events: [] });
  advance(s, 1, { axis: 1, dashPressed: true });
  assert.equal(JSON.stringify(s), snapshot);
  M.start(s);
  assert.equal(s.mode, "playing");
});

test("anda, acelera, freia, vira e respeita limites da arena", () => {
  const s = playing();
  advance(s, 0.85, { axis: -1 });
  assert.equal(s.player.x, C.left);
  assert.equal(s.player.facing, -1);
  advance(s, 0.15, { axis: 1 });
  assert.equal(s.player.facing, 1);
  assert.ok(s.player.vx > 0);
  advance(s, 0.2);
  assert.equal(s.player.vx, 0);
  s.player.x = C.right - 1;
  advance(s, 0.4, { axis: 1 });
  assert.equal(s.player.x, C.right);
});

test("salto tem gravidade, altura variável e não permite pulo duplo", () => {
  const s = playing();
  M.step(s, { jumpPressed: true });
  advance(s, 0.15);
  assert.ok(s.player.y < C.ground - 90);
  const previousVelocity = s.player.vy;
  M.step(s, { jumpPressed: true });
  assert.ok(s.player.vy > previousVelocity);
  M.step(s, { jumpReleased: true });
  assert.ok(s.player.vy >= -330);
  advance(s, 0.7);
  // Spawn fica sob uma plataforma: pode pousar nela, não atravessá-la descendo.
  assert.equal(s.player.y, 552);
  assert.equal(s.player.grounded, true);
});

test("salto completo alcança a flor a partir do chão", () => {
  const s = playing();
  s.player.x = 700;
  M.step(s, { jumpPressed: true });
  let highest = s.player.y;
  for (let i = 0; i < 110; i++) { M.step(s); highest = Math.min(highest, s.player.y); }
  assert.ok(highest < C.ground - C.bossHead - 10);
  assert.equal(s.player.y, C.ground);
});

test("plataformas são atravessadas subindo e sólidas descendo", () => {
  const s = playing();
  M.step(s, { jumpPressed: true });
  advance(s, 0.3);
  assert.ok(s.player.y < 552);
  assert.equal(s.player.grounded, false);
  advance(s, 0.4);
  assert.equal(s.player.y, 552);
  assert.equal(s.player.grounded, true);
});

test("coyote time permite salto logo depois de sair da plataforma", () => {
  const s = playing();
  s.player.x = 455;
  s.player.y = 552;
  s.player.vx = 340;
  advance(s, 0.035, { axis: 1 });
  assert.equal(s.player.grounded, false);
  M.step(s, { axis: 1, jumpPressed: true });
  assert.ok(s.player.vy < -700);
});

test("buffer aceita salto pouco antes do pouso", () => {
  const s = playing();
  s.player.x = 700;
  s.player.y = 648;
  s.player.vy = 200;
  s.player.grounded = false;
  s.player.coyote = 0;
  M.step(s, { jumpPressed: true });
  advance(s, 0.1);
  assert.ok(s.player.vy < -600);
});

test("dash atravessa ataques, tem duração e recarga", () => {
  const s = playing();
  s.player.x = 900;
  s.player.facing = 1;
  M.step(s, { dashPressed: true });
  const cooldown = s.player.dashCooldown;
  assert.equal(s.player.vx, C.dashSpeed);
  advance(s, 0.18);
  assert.equal(s.player.hp, C.playerHP);
  assert.ok(s.player.x > 1030);
  M.step(s, { dashPressed: true });
  assert.ok(s.player.dashCooldown < cooldown, "não reinicia durante cooldown");
  advance(s, 0.75, { axis: -1 });
  assert.equal(s.player.dashCooldown, 0);
  M.step(s, { dashPressed: true });
  assert.equal(s.player.dashCooldown, C.dashCooldown);
  assert.equal(s.player.facing, -1);
});

test("dash aéreo suspende a gravidade e depois volta a cair", () => {
  const s = playing();
  s.player.x = 550;
  M.step(s, { jumpPressed: true });
  advance(s, 0.13);
  M.step(s, { dashPressed: true });
  const y = s.player.y;
  advance(s, 0.1);
  assert.equal(s.player.y, y);
  advance(s, 0.14);
  assert.ok(s.player.y > y);
});

test("dash no chão não dispara aterrissagens falsas e protege até o último passo", () => {
  const s = playing();
  s.player.x = 500;
  let lands = 0;
  for (let i = 0; i < 28; i++) {
    M.step(s, { dashPressed: i === 0 });
    lands += s.events.filter(event => event.type === "land").length;
  }
  assert.equal(lands, 0);
  s.player.x = 700;
  s.player.y = C.ground;
  s.player.dashCooldown = 0;
  s.player.dashTime = 0.001;
  s.player.invulnerable = 0;
  s.waves = [{ x: 710, direction: -1, life: 1 }];
  M.step(s);
  assert.equal(s.player.dashTime, 0);
  assert.equal(s.player.hp, C.playerHP, "último deslocamento ainda é protegido");
});

test("pousar na flor causa um dano e rebate Nox para cima", () => {
  const s = playing();
  airborneAboveHead(s);
  advance(s, 0.025);
  assert.equal(s.boss.hp, C.bossHP - 1);
  assert.ok(s.player.vy < -600);
  assert.equal(s.player.hp, C.playerHP);
  assert.equal(s.stomps, 1);
  airborneAboveHead(s);
  advance(s, 0.025);
  assert.equal(s.boss.hp, C.bossHP - 1, "invulnerabilidade impede dano duplicado");
});

test("lateral causa dano, recuo e invulnerabilidade temporária", () => {
  const s = playing();
  s.player.x = s.boss.x - 70;
  s.player.y = C.ground;
  M.step(s);
  assert.equal(s.player.hp, C.playerHP - 1);
  assert.ok(s.player.vx < 0);
  assert.ok(s.player.vy < 0);
  assert.ok(s.player.invulnerable > 1);
  s.player.x = s.boss.x - 30;
  s.player.y = C.ground;
  M.step(s);
  assert.equal(s.player.hp, C.playerHP - 1);
});

test("boss anuncia ataques antes de avançar, salta e cria só ondas", () => {
  const s = playing();
  s.player.x = C.left;
  s.player.invulnerable = 1000;
  const actions = new Set(), events = new Set();
  let waves = false;
  for (let i = 0; i < 2400; i++) {
    M.step(s);
    actions.add(s.boss.action);
    s.events.forEach(event => events.add(event.type));
    if (s.waves.length) waves = true;
    assert.ok(s.boss.x >= 175 && s.boss.x <= 1265);
    assert.ok(s.boss.y <= C.ground);
  }
  for (const action of ["idle", "chargeWindup", "charge", "recover", "leapWindup", "leap"]) assert.ok(actions.has(action), action);
  assert.ok(events.has("telegraph"));
  assert.ok(events.has("slam"));
  assert.ok(waves);
});

test("ondas atingem no chão e podem ser puladas", () => {
  const ground = playing();
  ground.player.x = 700;
  ground.waves.push({ x: 700, direction: 1, life: 1 });
  M.step(ground);
  assert.equal(ground.player.hp, C.playerHP - 1);
  const air = playing();
  air.player.x = 700;
  air.player.y = C.ground - 65;
  air.player.grounded = false;
  air.waves.push({ x: 700, direction: 1, life: 1 });
  M.step(air);
  assert.equal(air.player.hp, C.playerHP);
});

test("metade da vida ativa segunda fase e oito acertos encerram a luta", () => {
  const s = playing();
  for (let i = 0; i < C.bossHP; i++) {
    s.boss.hurt = 0;
    s.boss.action = "recover";
    s.boss.timer = 2;
    airborneAboveHead(s);
    advance(s, 0.025);
    if (i === 3) assert.equal(s.boss.phase, 2);
  }
  assert.equal(s.boss.hp, 0);
  assert.equal(s.mode, "dying");
  assert.equal(s.waves.length, 0);
  advance(s, C.deathDuration + 0.1);
  assert.equal(s.mode, "won");
  assert.equal(s.stomps, 8);
  const elapsed = s.elapsed;
  M.step(s, { axis: 1, dashPressed: true });
  assert.equal(s.elapsed, elapsed);
});

test("cinco danos encerram a partida e criar outra restaura tudo", () => {
  const s = playing();
  for (let i = 0; i < C.playerHP; i++) {
    s.player.invulnerable = s.player.dashTime = 0;
    s.player.x = s.boss.x - 60;
    s.player.y = C.ground;
    s.player.vy = 0;
    M.step(s);
  }
  assert.equal(s.mode, "lost");
  assert.equal(s.player.hp, 0);
  const clean = M.create();
  assert.equal(clean.player.hp, C.playerHP);
  assert.equal(clean.boss.hp, C.bossHP);
  assert.equal(clean.mode, "title");
  assert.equal(clean.waves.length, 0);
});

test("20 mil passos aleatórios não geram NaN nem deixam escapar da arena", () => {
  let s = playing(), seed = 21;
  const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  for (let i = 0; i < 20000; i++) {
    if (["won", "lost"].includes(s.mode)) s = playing();
    M.step(s, { axis: Math.floor(random() * 3) - 1, jumpPressed: random() < 0.03, jumpReleased: random() < 0.02, dashPressed: random() < 0.02 });
    for (const key of ["x", "y", "vx", "vy"]) assert.ok(Number.isFinite(s.player[key]), key);
    assert.ok(s.player.x >= C.left && s.player.x <= C.right);
    assert.ok(s.player.y <= C.ground);
    assert.ok(s.player.hp >= 0 && s.boss.hp >= 0);
  }
});

test("combo antigo de seguir e pular não derrota mais o boss automaticamente", () => {
  const s = playing();
  for (let i = 0; i < 120 * 180 && s.mode === "playing"; i++) {
    const p = s.player, distance = s.boss.x - p.x;
    M.step(s, {
      axis: Math.abs(distance) > 12 ? Math.sign(distance) : 0,
      jumpPressed: p.grounded && (Math.abs(distance) < 180 || p.y === 552),
    });
  }
  assert.notEqual(s.mode, "won");
  assert.ok(s.boss.hp > 0);
});

test("boss pode ser derrotado lendo aberturas, desviando e usando dash", () => {
  const control = require("./helpers/controller.cjs");
  const s = playing();
  for (let i = 0; i < 120 * 180 && ["playing", "dying"].includes(s.mode); i++) M.step(s, control(s));
  assert.equal(s.mode, "won", JSON.stringify({ hp: s.player.hp, bossHP: s.boss.hp, time: s.elapsed }));
  assert.equal(s.stomps, C.bossHP);
  assert.ok(s.player.hp > 0);
});

test("após um acerto o boss recua e não aceita um segundo rebote parado", () => {
  const s = playing();
  s.intro = 0;
  s.player.x = 700;
  s.boss.x = 700;
  airborneAboveHead(s);
  advance(s, 0.025);
  const initialX = s.boss.x;
  assert.equal(s.boss.action, "recoil");
  advance(s, 1.1);
  assert.ok(Math.abs(s.boss.x - initialX) > 260);
  advance(s, 5);
  assert.equal(s.stomps, 1);
  assert.ok(s.boss.hp > 0);
});

test("flor protegida rebate para o lado sem perder vida; recuperação reabre", () => {
  const s = playing();
  s.boss.action = "chargeWindup";
  s.boss.timer = 1;
  assert.equal(M.headOpen(s), false);
  airborneAboveHead(s);
  advance(s, 0.025);
  assert.equal(s.boss.hp, C.bossHP);
  assert.ok(Math.abs(s.player.vx) > 200);
  assert.equal(s.player.hp, C.playerHP);
  s.boss.action = "recover";
  s.boss.timer = 1;
  assert.equal(M.headOpen(s), true);
});

test("animação de morte é inofensiva, pausa e emite cada evento uma vez", () => {
  const s = playing();
  s.boss.hp = 1;
  airborneAboveHead(s);
  advance(s, 0.025);
  assert.equal(s.mode, "dying");
  advance(s, 0.3);
  M.pause(s);
  const deathTime = s.boss.deathTime;
  advance(s, 1);
  assert.equal(s.boss.deathTime, deathTime);
  M.start(s);
  assert.equal(s.mode, "dying");
  let bursts = 0, wins = 0;
  const hp = s.player.hp, elapsed = s.elapsed;
  for (let i = 0; i < 360; i++) {
    M.step(s, { axis: 1, dashPressed: true });
    bursts += s.events.filter(e => e.type === "deathBurst").length;
    wins += s.events.filter(e => e.type === "won").length;
  }
  assert.equal(s.mode, "won");
  assert.equal(s.player.hp, hp);
  assert.equal(s.elapsed, elapsed);
  assert.equal(bursts, 1);
  assert.equal(wins, 1);
});

test("Nox uses original art until the first boss death ends, then keeps scars across later chapters", () => {
  assert.equal(M.noxWorn(M.createMission()), false);
  for(let room=0;room<M.ROOMS.length;room++)assert.equal(M.noxWorn(M.teleport(1,room)),false);
  const s=playing();s.rewards=true;s.boss.hp=1;airborneAboveHead(s);advance(s,0.025);
  assert.equal(s.mode,"dying");assert.equal(M.noxWorn(s),false);
  advance(s,C.deathDuration+0.1);
  assert.ok(s.reward);assert.equal(s.player.bloodUnlocked,false);assert.equal(M.noxWorn(s),true);
  assert.equal(M.noxWorn(M.createRewardPreview()),true);
  for(const chapter of [2,3]){
    const rooms=chapter===2?M.LAGOON.ROOMS:M.TOWER.ROOMS;
    for(let room=0;room<rooms.length;room++){const state=M.teleport(chapter,room);assert.equal(M.noxWorn(state),true);assert.equal(M.noxWorn(M.retry(state)),true);}
  }
  assert.equal(M.noxWorn(M.retry(M.teleport(1,M.BOSS_ROOM))),false);
});
