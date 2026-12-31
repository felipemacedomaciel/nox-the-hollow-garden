"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const M = require("../src/game/model.js");
function advance(s, seconds, input = {}) {
  for (let i = 0; i < Math.round(seconds * 120); i++) M.step(s, input);
}
function claimed() {
  const s = M.createRewardPreview(); M.start(s);
  s.player.x = s.reward.x;
  advance(s, 3.5);
  assert.equal(s.reward.stage, "claimed");
  return s;
}
function shoot(s) {
  M.step(s, { shootPressed: true }); advance(s, 0.23); advance(s, 0.6);
}

test("projétil causa dano a cada tipo de mob da primeira fase quando aberto", () => {
  const kinds = new Set();
  for (let room = 0; room < M.BOSS_ROOM; room++) {
    const s = M.teleport(1, room); M.start(s);
    for (const enemy of [...s.enemies]) {
      if (kinds.has(enemy.kind)) continue;
      kinds.add(enemy.kind); s.enemies = [enemy];
      Object.assign(enemy, { x: 700, y: 300, homeX: 700, homeY: 300,
        action: "recover", timer: 5, hurt: 0 });
      const hp = enemy.hp;
      s.bloodShots = [{ x: 650, y: 270, vx: 720, vy: 0, facing: 1, age: 0, life: 1, impact: 0 }];
      advance(s, .1);
      assert.equal(enemy.hp, hp - 1, `${enemy.kind}: tiro não causou dano`);
    }
  }
  assert.deepEqual([...kinds].sort(), ["broto", "carcereiro", "fungo", "larva", "mariposa"]);
});
test("cálice cai, é absorvido uma vez e libera o sangue com alvos", () => {
  const s = M.createRewardPreview(); M.start(s);
  assert.equal(s.player.bloodUnlocked, false);
  advance(s, 1);
  assert.equal(s.reward.stage, "available");
  M.step(s, { shootPressed: true });
  assert.equal(s.bloodShots.length, 0);
  s.player.x = s.reward.x; M.step(s);
  assert.equal(s.reward.stage, "absorbing");
  advance(s, 3);
  assert.equal(s.reward.stage, "claimed");
  assert.equal(s.player.bloodUnlocked, true);
  assert.equal(s.reward.targets.length, 3);
  assert.equal(s.player.blood, 100);
});
test("pausa congela queda e absorção do cálice", () => {
  const s = M.createRewardPreview(); M.start(s);
  M.pause(s); const before = JSON.stringify(s.reward);
  advance(s, 2); assert.equal(JSON.stringify(s.reward), before);
  M.start(s); s.player.x = s.reward.x; advance(s, 1);
  assert.equal(s.reward.stage, "absorbing");
  M.pause(s); const time = s.reward.time;
  advance(s, 4); assert.equal(s.reward.time, time);
  M.start(s); advance(s, 3); assert.equal(s.player.bloodUnlocked, true);
});
test("quatro disparos consomem um escudo e reabastecem a barra", () => {
  const s = claimed();
  for (const blood of [75, 50, 25, 100]) { shoot(s); assert.equal(s.player.blood, blood); }
  assert.equal(s.player.hp, 5); assert.equal(s.player.extraShield, false);
});
test("último escudo é protegido e custa nada quando bloqueado", () => {
  const s = claimed(); s.player.hp = 1; s.player.blood = 25; s.player.extraShield = false; s.player.extraShieldCooldown = 10;
  M.step(s, { shootPressed: true });
  assert.ok(s.events.some(e => e.type === "bloodBlocked"));
  advance(s, 1);
  assert.equal(s.player.hp, 1); assert.equal(s.player.blood, 25);
  assert.equal(s.bloodShots.length, 0);
});
test("disparo é único no quadro de descarga; virar depois não troca a direção", () => {
  const s = claimed(); s.player.facing = -1;
  M.step(s, { shootPressed: true }); advance(s, 0.1, { axis: 1 });
  assert.equal(s.bloodShots.length, 0); assert.equal(s.player.blood, 100);
  advance(s, 0.12, { axis: 1 });
  assert.equal(s.bloodShots.length, 1); assert.ok(s.bloodShots[0].vx < 0);
  assert.equal(s.player.blood, 75);
  advance(s, 0.15); assert.equal(s.player.blood, 75);
});
test("dash cancela preparação sem gastar sangue; segurança é reavaliada ao disparar", () => {
  const s = claimed();
  M.step(s, { shootPressed: true }); advance(s, 0.08);
  M.step(s, { dashPressed: true }); advance(s, 0.4);
  assert.equal(s.player.blood, 100); assert.equal(s.bloodShots.length, 0);
  advance(s, 1); s.player.blood = 25;
  M.step(s, { shootPressed: true }); s.player.hp = 1; s.player.extraShield = false; s.player.extraShieldCooldown = 10;
  advance(s, 0.3);
  assert.equal(s.player.blood, 25); assert.equal(s.player.hp, 1);
});
test("alvos recebem impacto, renascem e saltos restauram sangue", () => {
  const s = claimed(), target = s.reward.targets[1];
  shoot(s); assert.equal(target.hp, 2);
  const before = s.player.blood;
  Object.assign(s.player, { x: target.x, y: target.y - 33, vy: 500, grounded: false, dashTime: 0 });
  M.step(s); assert.equal(s.player.blood, before + M.BLOOD.restore);
  target.hp = 0; target.respawn = 0.1; advance(s, 0.2);
  assert.equal(target.hp, 3);
});
test("sangue causa dano real em inimigos abertos sem devolver sangue pelo próprio tiro", () => {
  const s = M.createMission(); M.start(s);
  s.player.bloodUnlocked = true; s.player.x = 400;
  const e = s.enemies[0]; e.x = e.homeX = 600; e.action = "recover"; e.timer = 20;
  shoot(s);
  assert.equal(e.hp, 1); assert.equal(s.player.blood, 75); assert.equal(s.stomps, 0);
});
test("tiro no núcleo respeita proteção do boss e não rebate o jogador", () => {
  const s = M.create(); M.start(s); s.intro = 0; s.player.x = 100;
  function projectile() {
    s.bloodShots = [{ x: s.boss.x - 120, y: s.boss.y - M.C.bossHead, vx: 720,
      vy: -15, age: 0, life: 0.85, impact: 0, facing: 1 }];
  }
  s.boss.action = "recover"; s.boss.timer = 20;
  projectile(); advance(s, 0.05);
  assert.equal(s.boss.hp, 7); assert.equal(s.player.y, M.C.ground);
  s.boss.hurt = 0; s.boss.action = "chargeWindup"; s.boss.timer = 20;
  projectile(); advance(s, 0.05);
  assert.equal(s.boss.hp, 7);
});
test("habilidade persiste na nova tentativa, sem reutilizar projéteis ou sangue gasto", () => {
  const s = claimed(); shoot(s);
  const retry = M.retry(s);
  assert.equal(retry.player.bloodUnlocked, true); assert.equal(retry.player.blood, 100);
  assert.equal(retry.player.hp, 5); assert.deepEqual(retry.bloodShots, []);
});

test("escudo do cálice absorve dano e regenera depois de quatorze segundos sem perdas", () => {
  const s = claimed();
  assert.equal(s.player.extraShield, true);
  for (let i = 0; i < 4; i++) shoot(s);
  assert.equal(s.player.extraShield, false);
  assert.equal(s.player.hp, 5);
  advance(s, 12); assert.equal(s.player.extraShield, false);
  M.pause(s); advance(s, 4); assert.equal(s.player.extraShield, false); M.start(s);
  advance(s, 3); assert.equal(s.player.extraShield, true);
});

test("dash atinge cada mob da primeira fase uma vez apenas na abertura", () => {
  const seen = new Set();
  for (let room = 0; room < M.BOSS_ROOM; room++) {
    const s = M.teleport(1, room); M.start(s);
    for (const e of [...s.enemies]) {
      if (seen.has(e.kind)) continue;
      seen.add(e.kind); s.enemies = [e];
      Object.assign(e, { x: 700, y: 400, homeX: 700, homeY: 400, action: "recover", timer: 5, hurt: 0 });
      Object.assign(s.player, { x: 640, y: 400, facing: 1, grounded: false, dashCooldown: 0 });
      const hp = e.hp; M.step(s, { dashPressed: true }); advance(s, .12);
      assert.equal(e.hp, hp - 1, e.kind);
      advance(s, .1); assert.equal(e.hp, hp - 1, `${e.kind}: dano repetido`);
    }
  }
  assert.equal(seen.size, 5);
});


test("fractional refill precision cannot bypass the sacrifice threshold",()=>{
 const s=claimed();s.player.blood=25.00000000000003;shoot(s);assert.equal(s.player.blood,100);assert.equal(s.player.extraShield,false);
 const last=claimed();Object.assign(last.player,{blood:25.00000000000003,hp:1,extraShield:false,extraShieldCooldown:10});
 M.step(last,{shootPressed:true});assert.ok(last.events.some(e=>e.type==="bloodBlocked"));assert.equal(last.player.blood,25);assert.equal(last.player.hp,1);
});
test("blood remains fractional where intended and canonical across simulation steps",()=>{
 const s=claimed();s.player.blood=29.99999999999999;M.step(s);assert.equal(s.player.blood,30);
 s.player.blood=35.34999999999999;M.step(s);assert.equal(s.player.blood,35.35);
 s.player.blood=100.0000000000001;M.step(s);assert.equal(s.player.blood,100);
});

test("economy: a clean hit still restores blood, with a moderate 20 percent reduction",()=>{assert.equal(M.BLOOD.restore,8);assert.equal(M.BLOOD.cost,25);assert.equal(M.ABILITIES.parryBlood,15);assert.equal(M.LAGOON.EXTRA_SHIELD_DELAY,14);});
