// Dust, sparks, chips, smoke, fire, shock rings and shout-outs. Purely visual: none of
// these touch the simulation.
import { Rng } from '../core/rng.js';

const TAU = Math.PI * 2;
const LIMIT = 1600;
const LAYER = { smoke: 0, dust: 0, fire: 1, flash: 1, text: 3 };

export class Particles {
  constructor(seed = 1) {
    this.rng = new Rng(seed);
    this.list = [];
  }

  clear() {
    this.list.length = 0;
  }

  add(p) {
    // When full, drop the oldest scrap of debris rather than a fireball or a shout-out.
    if (this.list.length >= LIMIT) {
      const scrap = this.list.findIndex((q) => q.type === 'chip' || q.type === 'dust');
      this.list.splice(Math.max(0, scrap), 1);
    }
    this.list.push({ vx: 0, vy: 0, g: 0, drag: 0, rot: 0, spin: 0, age: 0, ...p });
  }

  burst(type, x, y, count, speed, options = {}) {
    const rng = this.rng;
    for (let i = 0; i < count; i++) {
      const a = rng.range(0, TAU);
      const v = rng.range(0.25, 1) * speed;
      this.add({
        type,
        x: x + rng.range(-0.15, 0.15),
        y: y + rng.range(-0.15, 0.15),
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        rot: rng.range(0, TAU),
        spin: rng.range(-9, 9),
        ...options,
        life: (options.life ?? 0.8) * rng.range(0.6, 1.3),
        size: (options.size ?? 0.12) * rng.range(0.6, 1.4),
      });
    }
  }

  update(dt) {
    for (const p of this.list) {
      p.age += dt;
      p.vy += p.g * dt;
      const keep = 1 / (1 + p.drag * dt);
      p.vx *= keep;
      p.vy *= keep;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.spin * dt;
    }
    this.list = this.list.filter((p) => p.age < p.life);
  }

  draw(ctx) {
    // Layered so fire burns through dust and shout-outs stay on top.
    const ordered = [...this.list].sort((p, q) => (LAYER[p.type] ?? 2) - (LAYER[q.type] ?? 2));
    for (const p of ordered) {
      const t = p.age / p.life;
      const fade = 1 - t;
      switch (p.type) {
        case 'dust':
        case 'smoke': {
          const r = p.size * (1 + t * 2.4);
          ctx.globalAlpha = fade * (p.type === 'smoke' ? 0.55 : 0.32);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, TAU);
          ctx.fill();
          break;
        }
        case 'fire': {
          // An orange shell around a hot yellow core keeps fire saturated on a pale sky.
          ctx.globalAlpha = Math.min(1, fade * 1.5);
          const r = p.size * (1.2 + t);
          ctx.fillStyle = t < 0.45 ? '#ff7a18' : t < 0.7 ? '#e0461a' : '#8e2b1c';
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, TAU);
          ctx.fill();
          if (t < 0.6) {
            ctx.fillStyle = t < 0.25 ? '#fff4a8' : '#ffc232';
            ctx.beginPath();
            ctx.arc(p.x, p.y, r * 0.55, 0, TAU);
            ctx.fill();
          }
          break;
        }
        case 'spark': {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade;
          ctx.strokeStyle = p.color ?? '#ffd36a';
          ctx.lineWidth = p.size * 0.5;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.045, p.y - p.vy * 0.045);
          ctx.stroke();
          ctx.globalCompositeOperation = 'source-over';
          break;
        }
        case 'chip': {
          ctx.globalAlpha = Math.min(1, fade * 2);
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(-p.size, -p.size * 0.4);
          ctx.lineTo(p.size, -p.size * 0.2);
          ctx.lineTo(-p.size * 0.1, p.size * 0.6);
          ctx.fill();
          ctx.restore();
          break;
        }
        case 'ring': {
          ctx.globalAlpha = fade;
          ctx.strokeStyle = p.color ?? '#fff1cf';
          ctx.lineWidth = 0.05 + fade * p.size * 0.12;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * (0.2 + Math.sqrt(t)), 0, TAU);
          ctx.stroke();
          break;
        }
        case 'flash': {
          ctx.globalCompositeOperation = 'lighter';
          ctx.globalAlpha = fade;
          const gradient = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);
          gradient.addColorStop(0, 'rgba(255,250,220,1)');
          gradient.addColorStop(0.4, 'rgba(255,170,60,0.55)');
          gradient.addColorStop(1, 'rgba(255,90,20,0)');
          ctx.fillStyle = gradient;
          ctx.fillRect(p.x - p.size, p.y - p.size, p.size * 2, p.size * 2);
          ctx.globalCompositeOperation = 'source-over';
          break;
        }
        case 'text': {
          ctx.globalAlpha = Math.min(1, fade * 2.5);
          ctx.font = `900 ${p.size}px system-ui, sans-serif`;
          ctx.textAlign = 'center';
          ctx.lineWidth = p.size * 0.22;
          ctx.strokeStyle = '#1b1208';
          ctx.strokeText(p.text, p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, p.x, p.y);
          break;
        }
        default:
          break;
      }
      ctx.globalAlpha = 1;
    }
  }
}
