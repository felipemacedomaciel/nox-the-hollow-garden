(function (root) {
  "use strict";

  // Original eight-bar miniature in D minor, 72 BPM. No samples, downloads,
  // scheduler timers or random notes. Tails wrap into the start for a true loop.
  const BEAT = 60 / 72, DURATION = BEAT * 32;
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  function score(tension = false) {
    const notes = [];
    const chords = [[50, 57, 62, 65], [46, 53, 57, 62], [43, 50, 57, 58], [45, 52, 55, 61]];
    const melody = [[74, 77], [76, 69], [72, 70], [69, 73], [74, 81], [77, 76], [74, 70], [73, 69]];
    for (let bar = 0; bar < 8; bar++) {
      const start = bar * BEAT * 4;
      if (!tension) {
        for (const pitch of chords[bar % 4]) notes.push({ at: start, pitch, length: BEAT * 5.2, volume: 0.026, voice: "pad" });
        for (let i = 0; i < 2; i++) notes.push({
          at: start + BEAT * (i * 2 + 0.15), pitch: melody[bar][i],
          length: BEAT * 3.4, volume: i ? 0.092 : 0.12, voice: "bell",
        });
        notes.push({ at: start, pitch: chords[bar % 4][0] - 12, length: BEAT * 3.8, volume: 0.068, voice: "bass" });
      } else {
        for (let i = 0; i < 8; i++) notes.push({
          at: start + i * BEAT / 2, pitch: chords[bar % 4][i % 2] - 12,
          length: BEAT * 0.7, volume: i % 2 ? 0.044 : 0.075, voice: "pulse",
        });
        notes.push({ at: start + BEAT, pitch: melody[bar][0] - 12, length: BEAT * 4, volume: 0.045, voice: "strings" });
        for (let i = 0; i < 2; i++) notes.push({
          at: start + BEAT * i * 2, pitch: 38, length: 0.6, volume: 0.12, voice: "drum",
        });
      }
    }
    return notes;
  }

  function renderScore(sampleRate = 22050, tension = false) {
    const data = new Float32Array(Math.round(DURATION * sampleRate));
    for (const n of score(tension)) {
      const hz = frequency(n.pitch), offset = Math.round(n.at * sampleRate);
      const count = Math.round(n.length * sampleRate);
      for (let i = 0; i < count; i++) {
        const t = i / sampleRate, progress = i / count;
        let wave, envelope;
        const phase = Math.PI * 2 * hz * t;
        if (n.voice === "pad" || n.voice === "strings") {
          envelope = Math.sin(Math.PI * progress) ** 1.6;
          wave = Math.sin(phase) * 0.7 + Math.sin(phase * 2.001) * 0.2 + Math.sin(phase * 3) * 0.1;
          if (n.voice === "strings") wave *= 0.85 + Math.sin(t * 25) * 0.15;
        } else if (n.voice === "bell") {
          envelope = Math.min(1, t / 0.012) * Math.exp(-progress * 4) * (1 - progress);
          wave = Math.sin(phase) * 0.76 + Math.sin(phase * 2.003) * 0.17 + Math.sin(phase * 4.01) * 0.07;
        } else if (n.voice === "drum") {
          envelope = Math.min(1, t / 0.009) * Math.exp(-progress * 8) * (1 - progress);
          wave = Math.sin(Math.PI * 2 * (46 * t + 3.8 * (1 - Math.exp(-t * 18))));
        } else {
          envelope = Math.min(1, t / 0.025) * Math.exp(-progress * 3.5) * (1 - progress);
          wave = Math.sin(phase) * 0.85 + Math.sin(phase * 2) * 0.15;
        }
        data[(offset + i) % data.length] += wave * envelope * n.volume;
      }
    }
    return data;
  }

  class GardenSound {
    constructor() {
      this.enabled = true;
      this.active = false;
      this.mood = "garden";
      this.context = null;
      this.master = null;
      this.music = null;
      this.tension = null;
      this.sources = [];
    }
    unlock() {
      if (!this.context) {
        const Audio = root.AudioContext || root.webkitAudioContext;
        if (!Audio) { this.enabled = false; return false; }
        try {
          this.context = new Audio();
          this.master = this.context.createGain();
          this.master.gain.value = 0;
          this.master.connect(this.context.destination);
          this.effects = this.context.createGain();
          this.effects.gain.value = 0.4;
          this.effects.connect(this.master);
          this.music = this.context.createGain();
          this.tension = this.context.createGain();
          this.music.gain.value = this.mood === "boss" ? 0.38 : 0.48;
          this.tension.gain.value = this.mood === "boss" ? 0.52 : 0;
          this.music.connect(this.master);
          this.tension.connect(this.master);
          const start = this.context.currentTime + 0.08;
          // Render once, then let native buffer sources loop without JS timers.
          const buffers = [false, true].map(tense => {
            const data = renderScore(22050, tense);
            const buffer = this.context.createBuffer(1, data.length, 22050);
            buffer.copyToChannel(data, 0);
            return buffer;
          });
          const when = Math.max(start, this.context.currentTime + 0.03);
          buffers.forEach((buffer, i) => {
            const source = this.context.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            source.connect(i ? this.tension : this.music);
            source.start(when);
            this.sources.push(source);
          });
        } catch {
          this.enabled = false;
          this.context?.close().catch(() => {});
          this.context = null;
          this.master = this.music = this.tension = this.effects = null;
          this.sources = [];
          return false;
        }
      }
      this.context.resume().catch(() => {});
      this.applyMix();
      return true;
    }
    applyMix() {
      if (!this.context || !this.master) return;
      this.master.gain.setTargetAtTime(this.enabled && this.active ? 0.65 : 0, this.context.currentTime, 0.08);
    }
    toggle() {
      this.enabled = !this.enabled;
      if (!this.unlock()) return false;
      this.applyMix();
      return this.enabled;
    }
    setActive(active) {
      this.active = active;
      this.applyMix();
    }
    setMood(mood) {
      if (this.mood === mood) return;
      this.mood = mood;
      if (!this.context || !this.music) return;
      const boss = mood === "boss";
      this.music.gain.setTargetAtTime(boss ? 0.38 : 0.48, this.context.currentTime, 0.8);
      this.tension.gain.setTargetAtTime(boss ? 0.52 : 0, this.context.currentTime, 0.8);
    }
    play(event) {
      if (!this.enabled || !this.active || !this.context || this.context.state !== "running") return;
      const notes = {
        jump: [210, 330, 0.11, "sine"], dash: [210, 55, 0.16, "triangle"],
        stomp: [430, 95, 0.23, "triangle"], hurt: [125, 45, 0.3, "sawtooth"],
        telegraph: [90, 145, 0.3, "sine"], slam: [95, 25, 0.45, "triangle"],
        phase: [180, 90, 0.6, "triangle"], won: [440, 880, 0.9, "sine"],
        lost: [160, 50, 0.8, "sine"], charge: [120, 65, 0.2, "triangle"],
        guard: [240, 180, 0.12, "triangle"],
        bossDying: [150, 35, 0.7, "triangle"], deathBurst: [330, 660, 1.1, "sine"],
        enemyWarning: [130, 210, 0.24, "sine"], enemyGuard: [240, 180, 0.12, "triangle"],
        enemyDeath: [290, 75, 0.28, "triangle"], spore: [310, 150, 0.18, "sine"],
        sporeImpact: [170, 65, 0.12, "sine"], gate: [220, 490, 0.6, "triangle"],
        checkpoint: [330, 660, 0.8, "sine"],
      };
      const note = notes[event];
      if (!note) return;
      const [from, to, duration, type] = note, now = this.context.currentTime;
      const oscillator = this.context.createOscillator(), gain = this.context.createGain();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from, now);
      oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.4, now + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      oscillator.connect(gain);
      gain.connect(this.effects);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    }
  }
  GardenSound.score = score;
  GardenSound.renderScore = renderScore;
  GardenSound.duration = DURATION;
  if (typeof module !== "undefined" && module.exports) module.exports = GardenSound;
  else root.GardenSound = GardenSound;
})(globalThis);
