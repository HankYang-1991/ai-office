// A blast: radial impulses with spin, snapped bolts, broken parts and delayed chain
// reactions for any other charge caught in it.
import { canFracture } from './fracture.js';

const BLAST_IMPULSE = 6800;
const MAX_KICK = 19;

export function detonate(sim, body) {
  if (body.removed || body.spent) return;
  body.spent = true;
  const { x, y } = body;
  sim.world.remove(body);
  sim.stats.blasts++;
  blast(sim, x, y, body.blastRadius ?? 4.2, body.blastPower ?? 1);
}

export function blast(sim, x, y, radius, power) {
  const world = sim.world;
  sim.emit({ type: 'explosion', x, y, radius });

  for (const joint of world.joints.slice()) {
    if (joint.kind === 'grab' || joint.breakForce === Infinity) continue;
    const p = joint.anchorB();
    if (Math.hypot(p.x - x, p.y - y) < radius * 0.5) {
      world.removeJoint(joint);
      sim.stats.snapped++;
      sim.emit({ type: 'snap', x: p.x, y: p.y });
    }
  }

  for (const body of world.bodies.slice()) {
    if (body.removed || !body.dynamic) continue;
    const nx = Math.max(body.minX, Math.min(x, body.maxX));
    const ny = Math.max(body.minY, Math.min(y, body.maxY));
    const near = Math.hypot(nx - x, ny - y);
    if (near >= radius) continue;
    const falloff = 1 - near / radius;
    const dx = body.x - x;
    const dy = body.y - y - 0.4; // bias upwards: blasts loft things
    const d = Math.hypot(dx, dy) || 1;
    const size = Math.sqrt((body.maxX - body.minX) * (body.maxY - body.minY));
    const kick = Math.min(MAX_KICK, (BLAST_IMPULSE * power * falloff * size) / body.mass);
    body.wake();
    body.vx += (dx / d) * kick;
    body.vy += (dy / d) * kick;
    body.w += world.rng.range(-1, 1) * kick * 0.45;

    if (body.explosive && !body.spent) {
      sim.fuse(body, 0.08 + near * 0.05);
    } else if (falloff > (body.material.breaks === 'snap' ? 0.62 : 0.42) && canFracture(body)) {
      sim.shatter(body, nx, ny);
    }
  }
  sim.scorch(x, y, radius);
}
