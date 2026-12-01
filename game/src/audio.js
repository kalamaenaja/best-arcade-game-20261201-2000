// All sound is synthesized with WebAudio: no audio files, no network.
// Every effect is a short oscillator or filtered-noise burst, and the
// collect blip climbs in pitch with the player's combo so a hot streak
// sounds like one. The context is created lazily on the first user gesture
// (browsers block audio before that) and every call is guarded so a
// headless or silent machine never throws.

export class SoundEngine {
  constructor() {
    this.context = null;
    this.master = null;
    this.muted = false;
  }

  unlock() {
    if (this.context) {
      if (this.context.state === 'suspended') this.context.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.context = new Ctor();
      this.master = this.context.createGain();
      this.master.gain.value = 0.32;
      this.master.connect(this.context.destination);
    } catch {
      this.context = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.32;
    return this.muted;
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.context || !this.master || this.muted) return;
    try {
      const t0 = this.context.currentTime;
      const osc = this.context.createOscillator();
      const gain = this.context.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, t0);
      if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      osc.connect(gain);
      gain.connect(this.master);
      osc.start(t0);
      osc.stop(t0 + dur + 0.02);
    } catch {
      // Sound is garnish; a failed blip never stops the game.
    }
  }

  noise(dur, vol, cutoff) {
    if (!this.context || !this.master || this.muted) return;
    try {
      const t0 = this.context.currentTime;
      const len = Math.max(1, Math.floor(this.context.sampleRate * dur));
      const buffer = this.context.createBuffer(1, len, this.context.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      const src = this.context.createBufferSource();
      src.buffer = buffer;
      const filter = this.context.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = cutoff;
      const gain = this.context.createGain();
      gain.gain.setValueAtTime(vol, t0);
      gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.master);
      src.start(t0);
    } catch {
      // See tone(): never let audio break play.
    }
  }

  collect(combo) {
    const step = Math.min(combo, 12);
    this.tone(520 * Math.pow(1.059, step), 0.12, 'sine', 0.5, 780 * Math.pow(1.059, step));
  }

  golden() {
    this.tone(660, 0.1, 'triangle', 0.5);
    setTimeout(() => this.tone(990, 0.16, 'triangle', 0.5), 70);
  }

  dash() {
    this.noise(0.18, 0.35, 2400);
    this.tone(300, 0.14, 'sawtooth', 0.12, 720);
  }

  dashKill() {
    this.tone(180, 0.12, 'square', 0.3, 90);
    this.noise(0.1, 0.3, 1800);
  }

  graze() {
    this.tone(1400, 0.05, 'sine', 0.18);
  }

  hit() {
    this.tone(220, 0.3, 'sawtooth', 0.5, 55);
    this.noise(0.25, 0.5, 900);
  }

  wave() {
    this.tone(392, 0.12, 'triangle', 0.4);
    setTimeout(() => this.tone(523, 0.18, 'triangle', 0.4), 110);
  }

  gameOver() {
    this.tone(392, 0.22, 'triangle', 0.45, 370);
    setTimeout(() => this.tone(311, 0.22, 'triangle', 0.45, 294), 200);
    setTimeout(() => this.tone(233, 0.5, 'triangle', 0.45, 175), 400);
  }

  start() {
    this.tone(523, 0.1, 'triangle', 0.4);
    setTimeout(() => this.tone(784, 0.14, 'triangle', 0.4), 90);
  }
}
