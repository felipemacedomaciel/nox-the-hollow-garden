"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const Sound = require("../src/audio/sound.js");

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
  for (const tension of [false, true]) {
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
