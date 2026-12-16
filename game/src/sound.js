// Tiny WebAudio chimes — no audio files, everything is synthesised.

export class Chimes {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }
  wake() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) this.ctx = new AC();
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }
  tone(freq, at, dur, type = 'sine', gain = 0.16) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime + at;
    const osc = this.ctx.createOscillator();
    const amp = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    amp.gain.setValueAtTime(0, t0);
    amp.gain.linearRampToValueAtTime(gain, t0 + 0.015);
    amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(amp).connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }
  found(streak) {
    const base = 660 + Math.min(streak, 8) * 55;
    this.tone(base, 0, 0.22, 'triangle');
    this.tone(base * 1.5, 0.07, 0.3, 'triangle');
  }
  wrong() {
    this.tone(196, 0, 0.2, 'square', 0.06);
    this.tone(147, 0.08, 0.26, 'square', 0.06);
  }
  hint() {
    this.tone(1180, 0, 0.16, 'sine', 0.1);
    this.tone(1560, 0.1, 0.22, 'sine', 0.1);
  }
  fanfare() {
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, i * 0.11, 0.42, 'triangle', 0.15));
  }
  tick() {
    this.tone(980, 0, 0.06, 'sine', 0.05);
  }
}
