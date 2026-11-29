// Instantiates a level and the player's blueprint into a fresh world.
import { SPECIAL, boltStrength } from '../materials.js';
import { Body } from '../physics/body.js';
import { collide } from '../physics/collide.js';
import { DistanceJoint } from '../physics/joints/distanceJoint.js';
import { PinJoint } from '../physics/joints/pinJoint.js';
import { SpringJoint } from '../physics/joints/springJoint.js';
import { WeldJoint } from '../physics/joints/weldJoint.js';
import { polygonShape } from '../physics/shapes.js';
import { World } from '../physics/world.js';
import { createPartBody } from './factory.js';
import { buildTruck } from './vehicles.js';

export const MOTOR_SPEED = 7.5;
export const MOTOR_TORQUE = 1900;

export function makeTerrain(world, spec) {
  const { shape, cx, cy } = polygonShape(spec.points);
  return world.add(
    new Body({ shape, x: cx, y: cy, material: SPECIAL.rock, isStatic: !spec.quake, kinematic: !!spec.quake, kind: 'terrain', style: spec.style ?? 'rock', quake: !!spec.quake }),
  );
}

/** The static or kinematic body under a world point, used for bolts into the ground. */
function groundAt(world, x, y) {
  return world.bodies.find((b) => (b.isStatic || b.kinematic) && b.containsPoint(x, y, 0.2)) ?? null;
}

export function makeJoint(world, link, byId) {
  const a = link.a == null ? groundAt(world, link.ax, link.ay) : byId.get(link.a);
  const b = link.b == null ? groundAt(world, link.bx ?? link.ax, link.by ?? link.ay) : byId.get(link.b);
  if (!a || !b || a === b) return null;
  const strength = link.strength ?? boltStrength(a.material.key, b.material.key);
  const bx = link.bx ?? link.ax;
  const by = link.by ?? link.ay;
  switch (link.kind) {
    case 'bolt':
      return world.addJoint(new PinJoint(a, b, link.ax, link.ay, { breakForce: strength, link, kind: 'bolt' }));
    case 'weld':
      return world.addJoint(new WeldJoint(a, b, link.ax, link.ay, { breakForce: strength * 1.25, link }));
    case 'axle':
      return world.addJoint(
        new PinJoint(a, b, link.ax, link.ay, { link, kind: 'axle', breakForce: 90000, motorSpeed: link.motor ? MOTOR_SPEED : 0, maxTorque: link.motor ? MOTOR_TORQUE : 0 }),
      );
    case 'rope':
      return world.addJoint(new DistanceJoint(a, b, link.ax, link.ay, bx, by, { rope: true, length: link.length, breakForce: link.strength ?? 60000, link }));
    case 'rod':
      return world.addJoint(new DistanceJoint(a, b, link.ax, link.ay, bx, by, { breakForce: link.strength ?? 75000, link }));
    case 'spring':
      return world.addJoint(new SpringJoint(a, b, link.ax, link.ay, bx, by, { length: link.length, stiffness: link.stiffness, link }));
    default:
      return null;
  }
}

/** Parts that are drawn overlapping must not be flung apart the moment play starts. */
export function ignoreOverlaps(world, bodies) {
  for (const a of bodies) {
    for (const b of world.bodies) {
      if (a === b || (!a.dynamic && !b.dynamic)) continue;
      if (a.minX > b.maxX || b.minX > a.maxX || a.minY > b.maxY || b.minY > a.maxY) continue;
      const m = collide(a, b);
      if (m && m.points.some((p) => p.depth > 0.04)) world.ignorePair(a, b);
    }
  }
}

export function assemble(level, blueprint, seed = 1) {
  const world = new World({ seed });
  const byId = new Map();
  const vehicles = [];
  for (const spec of level.terrain) makeTerrain(world, spec);

  // Level props use negative ids so they never clash with the player's parts.
  for (const prop of level.props ?? []) {
    const body = world.add(createPartBody(prop));
    byId.set(prop.id, body);
  }
  for (const truck of level.trucks ?? []) vehicles.push(buildTruck(world, truck));
  for (const part of blueprint.parts) {
    const body = world.add(createPartBody(part));
    byId.set(part.id, body);
  }
  for (const link of level.links ?? []) makeJoint(world, link, byId);
  for (const link of blueprint.links) makeJoint(world, link, byId);
  ignoreOverlaps(world, [...byId.values()]);
  return { world, byId, vehicles };
}
