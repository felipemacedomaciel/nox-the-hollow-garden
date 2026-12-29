(function (root) {
  "use strict";

  // Original eight-bar miniature in D minor, 72 BPM. No samples, downloads,
  // scheduler timers or random notes. Tails wrap into the start for a true loop.
  const BEAT = 60 / 72, DURATION = BEAT * 32;
  const MIX = Object.freeze({ master: 0.85, effects: 0.9, effectPeak: 0.55 });
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);
  let preparedAudio = null, preparingAudio = null;
  function score(tension = false) {
    const notes = [];
    const chords = [[50, 57, 62, 65], [46, 53, 57, 62], [43, 50, 57, 58], [45, 52, 55, 61]];
    const melody = [[74, 77], [76, 69], [72, 70], [69, 73], [74, 81], [77, 76], [74, 70], [73, 69]];
    for (let bar = 0; bar < 8; bar++) {
      const start = bar * BEAT * 4;
      if (tension === "menu") {
        // Slow, sparse variation of the garden's harmonic language. No drums.
        if (bar % 2) continue;
        const phrase = bar / 2, chord = chords[phrase];
        for (const pitch of chord) notes.push({ at: start, pitch, length: BEAT * 9, volume: 0.025, voice: "pad" });
        const motif = [[69, 74], [72, 65], [67, 70], [69, 73]][phrase];
        motif.forEach((pitch, i) => notes.push({
          at: start + BEAT * (0.5 + i * 4), pitch, length: BEAT * 5, volume: 0.085, voice: "bell",
        }));
        notes.push({ at: start, pitch: chord[0] - 12, length: BEAT * 7.8, volume: 0.035, voice: "bass" });
      } else if (tension === "axolote") {
        const root = [38, 41, 36, 43, 39, 34, 41, 33][bar];
        for (let i = 0; i < 8; i++) notes.push({
          at: start + i * BEAT / 2, pitch: root + [0, 7, 12, 3, 10, 15, 7, 5][i],
          length: BEAT * .65, volume: i % 2 ? .055 : .085, voice: "pulse",
        });
        for (const pitch of [root + 24, root + 31, root + 39]) notes.push({
          at: start, pitch, length: BEAT * 4.5, volume: .038, voice: "strings",
        });
        for (let i = 0; i < 4; i++) notes.push({
          at: start + i * BEAT, pitch: 32, length: .65, volume: i === 0 ? .14 : .07, voice: "drum",
        });
        notes.push({ at: start, pitch: root - 12, length: BEAT * 3.6, volume: .11, voice: "bass" });
      } else if (tension === "boss") {
        // Separate score, not the exploration tune louder.
        const root = [38, 34, 31, 33][bar % 4];
        for (let i = 0; i < 12; i++) notes.push({
          at: start + i * BEAT / 3, pitch: root + [0, 12, 7, 0, 13, 7][i % 6],
          length: BEAT * 0.6, volume: i % 3 ? 0.075 : 0.11, voice: "pulse",
        });
        for (const pitch of [root + 24, root + 31, root + 36]) notes.push({
          at: start, pitch, length: BEAT * 4.6, volume: 0.046, voice: "strings",
        });
        for (let i = 0; i < 4; i++) notes.push({
          at: start + BEAT * i, pitch: 34, length: 0.72, volume: i % 2 ? 0.09 : 0.15, voice: "drum",
        });
        notes.push({ at: start + BEAT * 2, pitch: [74, 70, 68, 73][bar % 4], length: BEAT * 2.8, volume: 0.075, voice: "bell" });
      } else if (!tension) {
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

  // Original creature voice: unstable vocal pulses, breath and a rough throat.
  // No game samples or recorded voices. Native formant filters shape it below.
  function renderGrowl(sampleRate = 22050) {
    const duration = 1.85, data = new Float32Array(Math.round(duration * sampleRate));
    let phase = 0, breath = 0, seed = 7301;
    for (let i = 0; i < data.length; i++) {
      const t = i / sampleRate, u = t / duration;
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const noise = seed / 2147483648 - 1;
      breath += (noise - breath) * 0.16;
      const hz = 86 - u * 37 + Math.sin(t * 21) * 4.5 + Math.sin(t * 43) * 2;
      phase += hz / sampleRate;
      const saw = 2 * (phase % 1) - 1;
      const throat = Math.sin(phase * Math.PI * 2) * 0.44 + saw * 0.36 + breath * 0.38;
      const envelope = Math.min(1, t / 0.12) * Math.min(1, (duration - t) / 0.34);
      const rasp = 0.7 + 0.18 * Math.sin(t * 34) + 0.1 * Math.sin(t * 11 + 0.7);
      data[i] = Math.tanh(throat * 1.9) * envelope * rasp * 0.72;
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
      this.bossMusic = null;
      this.menuMusic = null;
      this.sources = [];
      this.roarBuffer = null;
      this.roarVoice = null;
      this.roarCount = 0;
    }
    unlock() {
      if (!this.context) {
        const Audio = root.AudioContext || root.webkitAudioContext;
        if (!Audio) { this.enabled = false; return false; }
        try {
          this.context = new Audio();
          this.master = this.context.createGain();
          this.master.gain.value = 0;
          this.limiter = this.context.createDynamicsCompressor();
          this.limiter.threshold.value = -8;
          this.limiter.knee.value = 5;
          this.limiter.ratio.value = 10;
          this.limiter.attack.value = 0.003;
          this.limiter.release.value = 0.2;
          this.master.connect(this.limiter);
          this.limiter.connect(this.context.destination);
          this.effects = this.context.createGain();
          this.effects.gain.value = MIX.effects;
          this.effects.connect(this.master);
          this.music = this.context.createGain();
          this.tension = this.context.createGain();
          this.bossMusic = this.context.createGain();
          this.axoloteMusic = this.context.createGain();
          this.menuMusic = this.context.createGain();
          this.music.gain.value = ["boss", "axolote", "silence", "menu"].includes(this.mood) ? 0 : 0.48;
          this.tension.gain.value = this.mood === "corruption" ? 0.16 : 0;
          this.bossMusic.gain.value = this.mood === "boss" ? 0.62 : 0;
          this.axoloteMusic.gain.value = this.mood === "axolote" ? 0.60 : 0;
          this.menuMusic.gain.value = this.mood === "menu" ? 0.55 : 0;
          this.music.connect(this.master);
          this.tension.connect(this.master);
          this.bossMusic.connect(this.master);
          this.axoloteMusic.connect(this.master);
          this.menuMusic.connect(this.master);
          const start = this.context.currentTime + 0.08;
          // Render once, then let native buffer sources loop without JS timers.
          const buffers = [false, true, "boss", "menu", "axolote"].map((tense, index) => {
            const data = preparedAudio ? preparedAudio.music[index] : renderScore(22050, tense);
            const buffer = this.context.createBuffer(1, data.length, 22050);
            buffer.copyToChannel(data, 0);
            return buffer;
          });
          const when = Math.max(start, this.context.currentTime + 0.03);
          buffers.forEach((buffer, i) => {
            const source = this.context.createBufferSource();
            source.buffer = buffer;
            source.loop = true;
            source.connect([this.music, this.tension, this.bossMusic, this.menuMusic, this.axoloteMusic][i]);
            source.start(when);
            this.sources.push(source);
          });
          const voice = preparedAudio ? preparedAudio.roar : renderGrowl();
          this.roarBuffer = this.context.createBuffer(1, voice.length, 22050);
          this.roarBuffer.copyToChannel(voice, 0);
          // AudioBuffer owns its copies now; release the worker's PCM arrays.
          preparedAudio = null;
        } catch {
          this.enabled = false;
          this.context?.close().catch(() => {});
          this.context = null;
          this.master = this.music = this.tension = this.bossMusic = this.menuMusic = this.effects = this.limiter = null;
          this.roarBuffer = null;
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
      this.master.gain.setTargetAtTime(this.enabled && this.active ? MIX.master : 0, this.context.currentTime, 0.08);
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
      const axolote = mood === "axolote", boss = mood === "boss", silence = mood === "silence", menu = mood === "menu";
      const fade = silence ? 0.07 : boss || axolote ? 0.22 : 0.8;
      this.music.gain.setTargetAtTime(boss || axolote || silence || menu ? 0 : 0.48, this.context.currentTime, fade);
      this.tension.gain.setTargetAtTime(mood === "corruption" ? 0.16 : 0, this.context.currentTime, fade);
      this.bossMusic.gain.setTargetAtTime(boss ? 0.62 : 0, this.context.currentTime, fade);
      this.axoloteMusic.gain.setTargetAtTime(axolote ? 0.60 : 0, this.context.currentTime, fade);
      this.menuMusic.gain.setTargetAtTime(menu ? 0.55 : 0, this.context.currentTime, fade);
    }
    growl(rate = 1, volume = 1) {
      if (!this.enabled || !this.active || !this.roarBuffer || this.context.state !== "running") return;
      const ctx = this.context, now = ctx.currentTime, duration = this.roarBuffer.duration / rate;
      if (this.roarVoice) {
        this.roarVoice.gain.gain.setTargetAtTime(0, now, 0.012);
        this.roarVoice.source.stop(now + 0.05);
      }
      const source = ctx.createBufferSource(), gain = ctx.createGain(), nodes = [];
      source.buffer = this.roarBuffer; source.playbackRate.value = rate;
      gain.gain.setValueAtTime(volume, now); gain.connect(this.effects);
      // Low chest resonance and two moving vowel bands: aaah → uugh.
      for (const [type, from, to, amount] of [
        ["lowpass", 220, 150, 0.65], ["bandpass", 570, 310, 1.15], ["bandpass", 1250, 740, 0.65],
      ]) {
        const filter = ctx.createBiquadFilter(), band = ctx.createGain();
        filter.type = type; filter.Q.value = type === "bandpass" ? 1.2 : 0.7;
        filter.frequency.setValueAtTime(from, now);
        filter.frequency.exponentialRampToValueAtTime(to, now + duration * 0.85);
        band.gain.value = amount;
        source.connect(filter); filter.connect(band); band.connect(gain);
        nodes.push(filter, band);
      }
      const voice = { source, gain };
      this.roarVoice = voice;
      this.roarCount++;
      source.onended = () => {
        source.disconnect(); gain.disconnect(); nodes.forEach(node => node.disconnect());
        if (this.roarVoice === voice) this.roarVoice = null;
      };
      source.start(now);
    }
    play(event) {
      if (!this.enabled || !this.active || !this.context || this.context.state !== "running") return;
      if (event === "bossReveal") { this.growl(0.9, 1); return; }
      if (event === "bossGrowl") { this.growl(1.05, 0.48); return; }
      if (event === "charge") this.growl(1.5, 0.62);
      if (event === "phase") this.growl(0.8, 1);
      if (event === "bossDying") this.growl(0.72, 0.7);
      if (event === "axoloteReveal") this.growl(0.58, 0.72);
      const notes = {
        axoloteReveal: [[90, 42, .9, "sawtooth", .24], [430, 155, .65, "sine", .20], [180, 85, 1.1, "triangle", .23]],
        axoloteEmerge: [[280, 95, .35, "sine", .18], [120, 50, .3, "triangle", .16]],
        axoloteTail: [[125, 38, .38, "triangle", .25]],
        axoloteBubbles: [[540, 230, .3, "sine", .16], [310, 125, .35, "triangle", .14]],
        axoloteEnrage: [[110, 50, .9, "sawtooth", .22], [350, 110, .75, "sine", .2]],
        waterSplash: [[320, 95, 0.18, "sawtooth", 0.08], [140, 48, 0.24, "triangle", 0.17]],
        waterStep: [[280, 110, 0.1, "sine", 0.12], [90, 42, 0.13, "triangle", 0.12]],
        waterValve: [[120, 260, 0.5, "triangle", 0.21]],
        waterRescue: [[160, 75, 0.25, "sine", 0.2]],
        bloodSpit: [[165, 52, 0.15, "sawtooth", 0.2], [510, 125, 0.09, "triangle", 0.24]],
        bloodImpact: [[110, 38, 0.13, "triangle", 0.23], [380, 85, 0.06, "sawtooth", 0.08]],
        bloodHit: [[340, 90, 0.15, "triangle", 0.3]],
        bloodLow: [[330, 220, 0.3, "sine", 0.25]],
        bloodBlocked: [[150, 115, 0.14, "triangle", 0.2]],
        bloodSacrifice: [[105, 40, 0.32, "triangle", 0.3], [390, 130, 0.18, "sine", 0.18]],
        bloodRestore: [[240, 380, 0.14, "sine", 0.12]],
        chaliceDrop: [[420, 610, 0.6, "sine", 0.22]],
        chalicePickup: [[85, 190, 0.8, "triangle", 0.18], [280, 430, 0.8, "sine", 0.14]],
        bloodAwaken: [[330, 660, 0.7, "sine", 0.25], [165, 330, 0.7, "triangle", 0.16]],
        jump: [210, 330, 0.11, "sine"],
        footstep: [[105, 48, 0.11, "triangle", 0.24], [720, 210, 0.045, "sawtooth", 0.065]],
        land: [[95, 42, 0.14, "triangle", 0.3], [510, 180, 0.06, "sine", 0.08]],
        dash: [[240, 55, 0.2, "triangle", 0.32], [1050, 170, 0.13, "sawtooth", 0.11]],
        stomp: [[430, 95, 0.23, "triangle", 0.42], [980, 280, 0.07, "sawtooth", 0.16]],
        hurt: [[125, 45, 0.3, "sawtooth", 0.4], [72, 31, 0.2, "triangle", 0.26]],
        crabArrival: [[47, 24, 1.8, "sine", .5], [128, 71, 1.5, "triangle", .3], [345, 230, 1.1, "sine", .17]], crabBell: [[84, 57, 1.7, "triangle", .4], [210, 182, 1.8, "sine", .24], [425, 360, 1.2, "sine", .13]], telegraph: [90, 145, 0.3, "sine"], slam: [95, 25, 0.45, "triangle"],
        phase: [180, 90, 0.6, "triangle"], won: [440, 880, 0.9, "sine"],
        lost: [160, 50, 0.8, "sine"], charge: [120, 65, 0.2, "triangle"],
        guard: [240, 180, 0.12, "triangle"],
        bossDying: [150, 35, 0.7, "triangle"], deathBurst: [330, 660, 1.1, "sine"],
        enemyWarning: [130, 210, 0.24, "sine"], enemyGuard: [240, 180, 0.12, "triangle"],
        enemyDeath: [290, 75, 0.28, "triangle"], spore: [310, 150, 0.18, "sine"],
        sporeImpact: [170, 65, 0.12, "sine"], gate: [220, 490, 0.6, "triangle"],
        checkpoint: [330, 660, 0.8, "sine"],
        relay: [290, 540, 0.25, "sine"], puzzleReset: [150, 95, 0.28, "triangle"],
        dagger: [510, 160, 0.21, "triangle"], enemySlam: [90, 35, 0.25, "triangle"],
        bossEntrance: [70, 42, 1.2, "sine"],
        push: [95, 48, 0.14, "triangle", 0.2], pressureOn: [170, 310, 0.35, "triangle"],
        pressureOff: [150, 80, 0.2, "triangle"], coreBreak: [780, 100, 0.45, "triangle"],
        enemyRetreat: [155, 80, 0.13, "triangle", 0.22], bossJump: [130, 62, 0.25, "triangle"],
        menuSelect: [330, 440, 0.12, "sine", 0.12],
        openingWind: [95, 48, 1.6, "sine", 0.1],
        openingClick: [1800, 360, 0.12, "triangle", 0.18],
        openingSnatch: [880, 45, 0.5, "sawtooth", 0.2],
        openingRibbon: [330, 660, 1.4, "sine", 0.16],
      };
      const note = notes[event];
      if (!note) return;
      const layers = Array.isArray(note[0]) ? note : [note];
      const now = this.context.currentTime;
      for (const [from, to, duration, type, volume] of layers) {
        const oscillator = this.context.createOscillator(), gain = this.context.createGain();
        oscillator.type = type;
        oscillator.frequency.setValueAtTime(from, now);
        oscillator.frequency.exponentialRampToValueAtTime(to, now + duration);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.exponentialRampToValueAtTime(volume ?? MIX.effectPeak, now + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
        oscillator.connect(gain);
        gain.connect(this.effects);
        oscillator.start(now);
        oscillator.stop(now + duration + 0.02);
        oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
      }
    }
  }
  GardenSound.score = score;
  GardenSound.renderScore = renderScore;
  GardenSound.renderGrowl = renderGrowl;
  GardenSound.mix = MIX;
  GardenSound.duration = DURATION;
  GardenSound.prepare = function () {
    if (preparingAudio) return preparingAudio;
    if (!root.AudioContext && !root.webkitAudioContext) return Promise.resolve();
    preparingAudio = new Promise(resolve => {
      function fallback() {
        try {
          preparedAudio = { music: [false, true, "boss", "menu", "axolote"].map(mood => renderScore(22050, mood)),
            roar: renderGrowl() };
        } catch { preparedAudio = null; }
        resolve();
      }
      if (!root.Worker) { fallback(); return; }
      try {
        const worker = new Worker("src/audio/prepare.worker.js");
        worker.onmessage = event => { preparedAudio = event.data; worker.terminate(); resolve(); };
        worker.onerror = event => { event.preventDefault(); worker.terminate(); fallback(); };
      } catch { fallback(); }
    });
    return preparingAudio;
  };
  if (typeof module !== "undefined" && module.exports) module.exports = GardenSound;
  else root.GardenSound = GardenSound;
})(globalThis);
