(function (root) {
  "use strict";
  class GardenSound {
    constructor() { this.enabled = false; this.context = null; this.master = null; this.ambient = null; }
    unlock() {
      if (!this.context) {
        const Audio = root.AudioContext || root.webkitAudioContext;
        if (!Audio) return false;
        this.context = new Audio();
        this.master = this.context.createGain();
        this.master.gain.value = this.enabled ? 0.16 : 0;
        this.master.connect(this.context.destination);
        // A quiet original, synthesized drone. No downloaded music.
        this.ambient = this.context.createGain();
        this.ambient.gain.value = 0.1;
        this.ambient.connect(this.master);
        for (const frequency of [73.416, 110, 146.832, 164.814]) {
          const oscillator = this.context.createOscillator();
          oscillator.type = "sine";
          oscillator.frequency.value = frequency;
          oscillator.connect(this.ambient);
          oscillator.start();
        }
      }
      this.context.resume().catch(() => {});
      return true;
    }
    toggle() {
      this.enabled = !this.enabled;
      if (!this.unlock()) { this.enabled = false; return false; }
      this.master.gain.setTargetAtTime(this.enabled ? 0.16 : 0, this.context.currentTime, 0.15);
      return this.enabled;
    }
    setActive(active) {
      if (this.master) this.master.gain.setTargetAtTime(this.enabled && active ? 0.16 : 0, this.context.currentTime, 0.12);
    }
    play(event) {
      if (!this.enabled || !this.context || this.context.state !== "running") return;
      const notes = {
        jump: [260, 410, 0.11, "sine"], dash: [210, 55, 0.16, "triangle"],
        stomp: [430, 95, 0.23, "triangle"], hurt: [125, 45, 0.3, "sawtooth"],
        telegraph: [90, 145, 0.3, "sine"], slam: [95, 25, 0.45, "triangle"],
        phase: [180, 90, 0.6, "triangle"], won: [440, 880, 0.9, "sine"],
        lost: [160, 50, 0.8, "sine"], charge: [120, 65, 0.2, "triangle"],
        guard: [240, 180, 0.12, "triangle"],
        bossDying: [150, 35, 0.7, "triangle"],
        deathBurst: [330, 660, 1.1, "sine"],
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
      gain.connect(this.master);
      oscillator.start(now);
      oscillator.stop(now + duration + 0.02);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    }
  }
  root.GardenSound = GardenSound;
})(globalThis);
