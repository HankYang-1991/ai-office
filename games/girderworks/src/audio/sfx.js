// Synthesised sound effects. No audio files: everything is oscillators and noise.
import { noise, tone } from './synth.js';

export class Sfx {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.recent = 0;
    this.motor = null;
  }

  /** Browsers only allow audio after a click or key press. */
  unlock() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext ?? window.webkitAudioContext;
      if (!AudioContext) return;
      this.ctx = new AudioContext();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 0.6;
      const limiter = this.ctx.createDynamicsCompressor();
      this.master.connect(limiter).connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.6;
    return this.muted;
  }

  play(name, power = 1, material = 'wood') {
    const ctx = this.ctx;
    if (!ctx || this.muted) return;
    const out = this.master;
    switch (name) {
      case 'impact': {
        if (this.recent > 6) return;
        this.recent++;
        const g = Math.min(0.5, 0.05 + power * 0.35);
        if (material === 'steel') {
          tone(ctx, out, { freq: 620, to: 540, type: 'triangle', gain: g * 0.5, decay: 0.28 });
          tone(ctx, out, { freq: 1480, to: 1420, gain: g * 0.25, decay: 0.2 });
        } else if (material === 'glass' || material === 'ice') {
          tone(ctx, out, { freq: 2100, to: 1900, gain: g * 0.3, decay: 0.12 });
        } else if (material === 'stone' || material === 'rock') {
          noise(ctx, out, { freq: 420, to: 160, type: 'lowpass', gain: g, decay: 0.18 });
        } else if (material === 'rubber' || material === 'canvas') {
          tone(ctx, out, { freq: 180, to: 90, gain: g * 0.8, decay: 0.12 });
        } else {
          tone(ctx, out, { freq: 230, to: 120, type: 'triangle', gain: g * 0.7, decay: 0.09 });
          noise(ctx, out, { freq: 900, q: 1.4, gain: g * 0.5, decay: 0.06 });
        }
        break;
      }
      case 'explosion':
        noise(ctx, out, { freq: 2600, to: 90, type: 'lowpass', gain: 0.9, decay: 1.1 });
        tone(ctx, out, { freq: 110, to: 28, gain: 0.8, decay: 0.8 });
        noise(ctx, out, { freq: 5000, to: 900, gain: 0.25, decay: 0.3 });
        break;
      case 'snap':
        noise(ctx, out, { freq: 2600, q: 3, gain: 0.45, decay: 0.07 });
        tone(ctx, out, { freq: 760, to: 140, type: 'sawtooth', gain: 0.2, decay: 0.12 });
        break;
      case 'shatter':
        for (let i = 0; i < 7; i++) tone(ctx, out, { freq: 2200 + ((i * 677) % 2600), gain: 0.09, decay: 0.15, delay: i * 0.018 });
        noise(ctx, out, { freq: 5200, type: 'highpass', gain: 0.25, decay: 0.25 });
        break;
      case 'splat':
        noise(ctx, out, { freq: 600, to: 120, type: 'lowpass', gain: 0.6, decay: 0.3 });
        break;
      case 'pop':
        noise(ctx, out, { freq: 1500, q: 0.6, gain: 0.5, decay: 0.08 });
        break;
      case 'place':
        tone(ctx, out, { freq: 330, to: 200, type: 'triangle', gain: 0.25, decay: 0.07 });
        noise(ctx, out, { freq: 1800, q: 2, gain: 0.12, decay: 0.04 });
        break;
      case 'remove':
        tone(ctx, out, { freq: 240, to: 520, gain: 0.15, decay: 0.1 });
        break;
      case 'deny':
        tone(ctx, out, { freq: 150, to: 120, type: 'square', gain: 0.12, decay: 0.16 });
        break;
      case 'click':
        tone(ctx, out, { freq: 700, to: 620, type: 'triangle', gain: 0.12, decay: 0.04 });
        break;
      case 'win':
        [523, 659, 784, 1047].forEach((freq, i) => tone(ctx, out, { freq, type: 'triangle', gain: 0.25, decay: 0.35, delay: i * 0.11 }));
        break;
      case 'lose':
        [392, 330, 262].forEach((freq, i) => tone(ctx, out, { freq, type: 'sawtooth', gain: 0.12, decay: 0.3, delay: i * 0.16 }));
        break;
      default:
        break;
    }
  }

  /** A shared drone for running motors and burning rockets. */
  engines(motors, rockets) {
    const ctx = this.ctx;
    if (!ctx) return;
    if (!this.motor) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'sawtooth';
      filter.type = 'lowpass';
      gain.gain.value = 0;
      osc.connect(filter).connect(gain).connect(this.master);
      osc.start();
      this.motor = { osc, gain, filter };
    }
    const t = ctx.currentTime;
    const level = Math.min(0.09, motors * 0.025 + rockets * 0.07);
    this.motor.gain.gain.setTargetAtTime(level, t, 0.08);
    this.motor.osc.frequency.setTargetAtTime(rockets ? 74 : 52, t, 0.08);
    this.motor.filter.frequency.setTargetAtTime(rockets ? 900 : 260, t, 0.08);
  }

  frame() {
    this.recent = Math.max(0, this.recent - 1);
  }

  handle(event) {
    if (event.type === 'impact') {
      if (event.speed > 2.4) this.play('impact', Math.min(1, (event.speed - 2) / 10), event.material);
    } else this.play(event.type === 'yolk' ? 'splat' : event.type);
  }
}
