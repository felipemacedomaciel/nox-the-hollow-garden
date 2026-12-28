"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Sound = require("../src/audio/sound.js");

test("trilha do axolote tem graves e não repete a trilha do jardineiro", () => {
  const axo = Sound.score("axolote"), gardener = Sound.score("boss");
  assert.notDeepEqual(axo, gardener);
  assert.ok(axo.some(n => n.voice === "bass" && n.pitch < 30));
  const pcm = Sound.renderScore(8000, "axolote");
  assert.ok(pcm.some(x => Math.abs(x) > .01));
  assert.ok(pcm.every(Number.isFinite));
});

test("trilha tem oito compassos, melodia definida e camada de boss distinta", () => {
  assert.ok(Math.abs(Sound.duration - 26.6666667) < 0.001);
  const garden = Sound.score(), boss = Sound.score(true);
  assert.equal(garden.filter(n => n.voice === "bell").length, 16);
  assert.equal(boss.filter(n => n.voice === "pulse").length, 64);
  for (const note of [...garden, ...boss]) {
    assert.ok(note.at >= 0 && note.at < Sound.duration);
    assert.ok(note.pitch >= 20 && note.pitch <= 90);
    assert.ok(note.length > 0 && note.volume > 0);
  }
  assert.deepEqual(garden, Sound.score(), "composição determinística");
});

test("loops sintetizados são finitos, audíveis e sem corte brusco na emenda", () => {
  for (const tension of [false, true, "boss", "menu"]) {
    const data = Sound.renderScore(22050, tension);
    assert.equal(data.length, Math.round(22050 * Sound.duration));
    let peak = 0, energy = 0;
    for (const sample of data) {
      assert.ok(Number.isFinite(sample));
      peak = Math.max(peak, Math.abs(sample));
      energy += sample * sample;
    }
    assert.ok(peak < 0.8, `headroom para efeitos: ${peak}`);
    assert.ok(Math.sqrt(energy / data.length) > 0.012, "não é um loop silencioso");
    assert.ok(Math.abs(data[0] - data[data.length - 1]) < 0.025, "continuidade na emenda");
  }
});

test("boss tem composição própria, mais pulsação e não reutiliza a melodia de exploração", () => {
  const boss = Sound.score("boss");
  assert.equal(boss.filter(n => n.voice === "pulse").length, 96);
  assert.equal(boss.filter(n => n.voice === "drum").length, 32);
  assert.notDeepEqual(boss, Sound.score(true));
  assert.notDeepEqual(boss.filter(n => n.voice === "bell").map(n => n.pitch),
    Sound.score().filter(n => n.voice === "bell").map(n => n.pitch));
});

test("menu tem tema próprio, sem percussão e com melodia mais espaçada", () => {
  const menu = Sound.score("menu"), garden = Sound.score();
  assert.equal(menu.filter(n => n.voice === "drum" || n.voice === "pulse").length, 0);
  assert.equal(menu.filter(n => n.voice === "bell").length, 8);
  assert.notDeepEqual(menu, garden);
  assert.ok(menu.filter(n => n.voice === "pad").every(n => n.length > 6));
});

test("rugido original tem duração, sopro e dinâmica sem silêncio nem clipping", () => {
  const data = Sound.renderGrowl();
  assert.equal(data.length, Math.round(22050 * 1.85));
  let energy = 0, peak = 0;
  for (const v of data) {
    assert.ok(Number.isFinite(v));
    energy += v * v; peak = Math.max(peak, Math.abs(v));
  }
  assert.ok(Math.sqrt(energy / data.length) > 0.08);
  assert.ok(peak < 0.9);
  assert.equal(Math.abs(data[0]), 0);
  assert.ok(Math.abs(data[data.length - 1]) < 0.001);
  assert.deepEqual(data, Sound.renderGrowl(), "voz sintetizada sem samples externos");
  assert.ok(Sound.mix.effects > 0.4);
  assert.ok(Sound.mix.effectPeak > 0.4);
  assert.ok(Sound.mix.master > 0.65);
});

test("som não depende de AudioContext para carregar e falha de áudio não impede o jogo", () => {
  const sound = new Sound();
  assert.equal(sound.enabled, true);
  assert.equal(sound.context, null);
  assert.equal(sound.unlock(), false);
  assert.equal(sound.enabled, false);
  assert.doesNotThrow(() => {
    sound.setActive(true);
    sound.setMood("boss");
    sound.play("jump");
    sound.toggle();
  });
});
