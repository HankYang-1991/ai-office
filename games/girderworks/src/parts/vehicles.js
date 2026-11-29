// Ready-made vehicles that levels drive across the player's work.
import { MATERIALS } from '../materials.js';
import { Body } from '../physics/body.js';
import { PinJoint } from '../physics/joints/pinJoint.js';
import { WeldJoint } from '../physics/joints/weldJoint.js';
import { boxShape, circleShape, polygonShape } from '../physics/shapes.js';

/** A tipper truck whose rear axle is at (x - 1.15, y). Wheels rest with their centres at y. */
export function buildTruck(world, { x, y, load = 1, speed = 5.2, paint = '#e2a32b' }) {
  const group = 1000 + world.nextId;
  const common = { group, role: 'vehicle', material: MATERIALS.steel, paint };
  const chassis = world.add(
    new Body({ ...common, kind: 'chassis', shape: boxShape(3.5, 0.34), x, y: y - 0.28, density: 260 * load }),
  );
  const cabShape = polygonShape([[0, 0], [0.78, 0], [1.12, 0.45], [1.12, 0.98], [0, 0.98]]);
  const cab = world.add(
    new Body({ ...common, kind: 'cab', shape: cabShape.shape, x: x + 0.6 + cabShape.cx, y: y - 1.43 + cabShape.cy, density: 170 }),
  );
  const cargo = world.add(
    new Body({ ...common, kind: 'skip', shape: polygonShape([[0, 0], [2.0, 0], [1.8, 0.72], [0.2, 0.72]]).shape, x: x - 0.68, y: y - 0.81, density: 140 * load }),
  );
  world.addJoint(new WeldJoint(chassis, cab, x + 1.15, y - 0.45));
  world.addJoint(new WeldJoint(chassis, cargo, x - 0.68, y - 0.45));

  const wheels = [x - 1.2, x - 0.25, x + 1.25].map((wx) => {
    const wheel = world.add(
      new Body({ ...common, kind: 'motor', shape: circleShape(0.42), x: wx, y, material: MATERIALS.rubber, density: 200, friction: 1.5, restitution: 0.15 }),
    );
    world.addJoint(new PinJoint(chassis, wheel, wx, y, { motorSpeed: speed, maxTorque: 2600, kind: 'axle' }));
    return wheel;
  });
  return { chassis, bodies: [chassis, cab, cargo, ...wheels], wheels };
}
