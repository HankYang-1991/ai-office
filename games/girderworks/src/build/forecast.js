// The stress forecast: quietly simulate the design under its own weight for a moment and
// report the peak load on every joint, so weak spots show before you press play.
import { assemble } from '../parts/assemble.js';

const STEPS = 75;

export function forecastStress(level, blueprint) {
  const { world } = assemble(level, blueprint);
  world.thrustersOn = false;
  // Vehicles and loose charges stay put: the question is whether the structure holds itself.
  for (const body of world.bodies) {
    if (body.role === 'vehicle' || body.kind === 'balloon') body.isStatic = true;
    if (body.isStatic) body.invMass = body.invInertia = 0;
  }
  const links = new Map();
  let peak = 0;
  let snaps = 0;
  for (let i = 0; i < STEPS; i++) {
    world.step();
    for (const joint of world.joints) {
      if (!joint.link || joint.breakForce === Infinity || joint.kind === 'axle') continue;
      const s = Math.min(1, joint.stress);
      if (s > (links.get(joint.link) ?? 0)) links.set(joint.link, s);
      peak = Math.max(peak, s);
    }
    for (const joint of world.broken) {
      if (joint.link) links.set(joint.link, 1);
      peak = 1;
      snaps++;
    }
  }
  return { links, peak, snaps };
}
