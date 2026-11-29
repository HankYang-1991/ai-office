// Turns simulation events into what you see and feel: particles, screen shake and flashes,
// plus the steady effects of running motors and rockets.
import { material } from '../materials.js';

export class Effects {
  constructor(particles) {
    this.particles = particles;
    this.trauma = 0;
    this.flash = 0;
  }

  reset() {
    this.particles.clear();
    this.trauma = 0;
    this.flash = 0;
  }

  shake(amount) {
    this.trauma = Math.min(1, this.trauma + amount);
  }

  /** Whether a similar mark is already showing nearby, so pile-ups stay readable. */
  crowded(type, x, y, radius) {
    return this.particles.list.some((q) => q.type === type && Math.hypot(q.x - x, q.y - y) < radius);
  }

  handle(event) {
    const p = this.particles;
    const { x, y } = event;
    switch (event.type) {
      case 'impact': {
        const m = material(event.material);
        const force = Math.min(1, (event.speed - 1.8) / 9);
        p.burst('dust', x, y, 2 + Math.round(force * 8), 1.2 + force * 2.4, { color: m.dust, life: 0.7, size: 0.1 + force * 0.12, drag: 3 });
        if (event.material === 'steel' || event.other === 'steel') {
          p.burst('spark', x, y, 3 + Math.round(force * 9), 4 + force * 7, { g: 14, life: 0.35, size: 0.1 });
        }
        if (force > 0.6 && !this.crowded('ring', x, y, 1.4)) p.add({ type: 'ring', x, y, size: 0.2 + force * 0.45, life: 0.2 });
        if (event.mass > 120) this.shake(force * force * 0.35);
        break;
      }
      case 'explosion': {
        const r = event.radius;
        p.add({ type: 'flash', x, y, size: r * 1.15, life: 0.42 });
        p.add({ type: 'ring', x, y, size: r * 0.95, life: 0.5 });
        p.burst('smoke', x, y - 0.3, 22, r * 0.9, { color: '#3b322e', life: 1.9, size: 0.34, drag: 2.2, g: -0.8 });
        p.burst('fire', x, y, 46, r * 2.3, { life: 0.65, size: 0.32, drag: 4.2 });
        p.burst('spark', x, y, 40, r * 4.2, { g: 13, life: 0.9, size: 0.14 });
        p.burst('chip', x, y, 26, r * 2.6, { g: 15, life: 1.4, size: 0.13, color: '#5a4030' });
        if (!this.crowded('text', x, y - 1.4, 5)) p.add({ type: 'text', x, y: y - 1.4, vy: -0.8, text: 'BOOM!', size: 0.9, color: '#ffd052', life: 0.9 });
        this.shake(0.75);
        this.flash = 0.35;
        break;
      }
      case 'snap': {
        p.burst('spark', x, y, 12, 6, { g: 12, life: 0.4, size: 0.12 });
        p.burst('chip', x, y, 6, 3.5, { g: 14, life: 0.9, size: 0.1, color: '#c9a06a' });
        p.add({ type: 'ring', x, y, size: 0.55, life: 0.3, color: '#ffd77a' });
        if (!this.crowded('text', x, y, 4.2)) p.add({ type: 'text', x, y: y - 0.45, vy: -0.9, text: 'SNAP!', size: 0.55, color: '#ff9d4d', life: 0.85 });
        this.shake(0.18);
        break;
      }
      case 'shatter': {
        const m = material(event.material);
        const brittle = event.material === 'glass' || event.material === 'ice';
        p.burst('chip', x, y, brittle ? 14 : 6, 4.5, { g: 13, life: 1.1, size: 0.13, color: m.light });
        p.burst('dust', x, y, 3, 2, { color: m.dust, life: 0.7, size: 0.13, drag: 3 });
        this.shake(0.12);
        break;
      }
      case 'yolk':
        p.burst('chip', x, y, 22, 4, { g: 12, life: 1.2, size: 0.16, color: '#ffca2c' });
        p.add({ type: 'text', x, y: y - 0.8, vy: -0.5, text: 'SPLAT!', size: 0.7, color: '#ffe04a', life: 1.4 });
        break;
      case 'pop':
        p.burst('chip', x, y, 12, 5, { g: 8, life: 0.8, size: 0.16, color: '#ff8d80' });
        p.add({ type: 'text', x, y, vy: -0.6, text: 'POP!', size: 0.55, color: '#ffb3aa', life: 0.8 });
        break;
      default:
        break;
    }
  }

  /** Continuous effects read from the world each step. */
  ambient(sim, dt) {
    this.particles.update(dt);
    this.trauma = Math.max(0, this.trauma - dt * 1.7);
    this.flash = Math.max(0, this.flash - dt * 1.6);
    if (!sim) return;
    const p = this.particles;
    const rng = p.rng;
    for (const body of sim.world.bodies) {
      if (body.firing) {
        const tail = body.toWorld(0, body.size.h / 2);
        const dx = -Math.sin(body.a);
        const dy = Math.cos(body.a);
        for (let i = 0; i < 2; i++) {
          p.add({ type: 'fire', x: tail.x, y: tail.y, vx: dx * rng.range(4, 9) + rng.range(-0.7, 0.7), vy: dy * rng.range(4, 9), size: 0.13, life: rng.range(0.12, 0.3) });
        }
        if (rng.next() < 0.4) p.add({ type: 'smoke', x: tail.x, y: tail.y, vx: dx * 2, vy: dy * 2, color: '#d8d2c8', size: 0.14, life: 1.1, drag: 2 });
      }
      if (body.lit && rng.next() < 0.6) {
        p.add({ type: 'spark', x: body.x, y: body.minY, vx: rng.range(-2, 2), vy: rng.range(-4, -1), g: 9, size: 0.1, life: 0.3 });
      }
      if (body.debris && body.material.key === 'tnt') p.add({ type: 'smoke', x: body.x, y: body.y, color: '#4a403a', size: 0.12, life: 0.7 });
    }
    if (sim.quaking && rng.next() < 0.7) {
      p.add({ type: 'dust', x: rng.range(-8, 8), y: 0, vx: rng.range(-1, 1), vy: rng.range(-1.6, -0.4), color: '#b9a585', size: 0.13, life: 0.9, drag: 2 });
      this.trauma = Math.max(this.trauma, 0.32);
    }
  }
}
