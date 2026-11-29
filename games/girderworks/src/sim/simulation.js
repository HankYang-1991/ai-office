// Runs a world and applies the game's damage rules to it: what breaks on impact, which
// charges go off, and the events the effects and sounds react to.
import { STEP } from '../physics/world.js';
import { canFracture, fractureBody } from './fracture.js';
import { detonate } from './explosion.js';

const TNT_SPEED = 6.5;
const MAX_BODIES = 320;

export class Simulation {
  constructor(world, { killY = 40 } = {}) {
    this.world = world;
    this.killY = killY;
    this.events = [];
    this.fuses = [];
    this.scorches = [];
    this.stats = { blasts: 0, snapped: 0, shattered: 0, peakSpeed: 0 };
    this.time = 0;
  }

  emit(event) {
    this.events.push(event);
  }

  fuse(body, delay) {
    if (body.spent || this.fuses.some((f) => f.body === body)) return;
    body.lit = true;
    this.fuses.push({ body, delay });
  }

  detonateAll() {
    let delay = 0.02;
    for (const body of this.world.bodies) {
      if (body.explosive && !body.lit) {
        this.fuse(body, delay);
        delay += 0.18;
      }
    }
  }

  scorch(x, y, radius) {
    this.scorches.push({ x, y, radius: radius * 0.55 });
    if (this.scorches.length > 24) this.scorches.shift();
  }

  shatter(body, x, y) {
    const material = body.material;
    const at = { x: body.x, y: body.y };
    const pieces = fractureBody(this.world, body, x, y);
    if (!pieces) return;
    this.stats.shattered++;
    if (body.role === 'egg') this.eggBroken = true;
    const type = material.breaks === 'yolk' ? 'yolk' : material.breaks === 'pop' ? 'pop' : 'shatter';
    this.emit({ type, x: at.x, y: at.y, material: material.key });
  }

  step(dt = STEP) {
    const world = this.world;
    world.step(dt);
    this.time += dt;

    for (const joint of world.broken) {
      const p = joint.anchorB();
      this.stats.snapped++;
      this.emit({ type: 'snap', x: p.x, y: p.y });
    }
    for (const impact of world.impacts) this.applyImpact(impact);

    for (const fuse of this.fuses) fuse.delay -= dt;
    const due = this.fuses.filter((f) => f.delay <= 0);
    this.fuses = this.fuses.filter((f) => f.delay > 0);
    for (const f of due) detonate(this, f.body);

    for (const body of world.bodies.slice()) {
      if (body.ttl !== undefined) body.ttl -= dt;
      if (body.y > this.killY || body.x < -60 || body.x > 140 || (body.ttl !== undefined && body.ttl <= 0)) {
        body.fell = true;
        world.remove(body);
      }
    }
    if (world.bodies.length > MAX_BODIES) {
      const oldest = world.bodies.find((b) => b.debris);
      if (oldest) world.remove(oldest);
    }
  }

  applyImpact({ a, b, x, y, speed }) {
    if (speed > 1.8) {
      const heavier = a.mass > b.mass ? a : b;
      this.emit({ type: 'impact', x, y, speed, mass: Math.min(a.mass || b.mass, b.mass || a.mass), material: heavier.material.key, other: (heavier === a ? b : a).material.key });
    }
    this.damage(a, b, x, y, speed);
    this.damage(b, a, x, y, speed);
  }

  damage(body, other, x, y, speed) {
    if (body.removed || !body.dynamic) return;
    // A light splinter cannot break something much heavier than itself.
    const weight = other.dynamic ? Math.min(1, 0.3 + other.mass / (body.mass + 1)) : 1;
    if (body.explosive) {
      if (speed * weight > TNT_SPEED) this.fuse(body, 0.05);
    } else if (speed * (body.role === 'egg' ? 1 : weight) > body.material.shatterSpeed && canFracture(body)) {
      this.shatter(body, x, y);
    }
  }

  drain() {
    const events = this.events;
    this.events = [];
    return events;
  }
}
