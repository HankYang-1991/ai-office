// Turns blueprint part records into rigid bodies.
import { material } from '../materials.js';
import { Body } from '../physics/body.js';
import { boxShape, circleShape, polygonShape } from '../physics/shapes.js';
import { PARTS } from './catalog.js';

const BALLOON_LIFT = 70;
const THRUST = 3700;
const FUEL = 1.7;

function eggPoints(w, h) {
  const points = [];
  for (let i = 0; i < 14; i++) {
    const t = (i / 14) * Math.PI * 2;
    const narrow = 1 - 0.12 * Math.max(0, -Math.sin(t));
    points.push([(Math.cos(t) * w * narrow) / 2, (Math.sin(t) * h) / 2]);
  }
  return points;
}

/** The outline of a part in its own frame, before rotation. */
export function partShape(part) {
  if (part.kind === 'ball' || part.kind === 'wheel' || part.kind === 'motor' || part.kind === 'balloon') {
    return { shape: circleShape(part.r), cx: 0, cy: 0 };
  }
  if (part.kind === 'wedge') {
    const x = part.w / 2;
    const y = part.h / 2;
    const flip = part.flip ? -1 : 1;
    return polygonShape([[-x * flip, y], [x * flip, y], [x * flip, -y]]);
  }
  if (part.kind === 'egg') return polygonShape(eggPoints(part.w, part.h));
  return { shape: boxShape(part.w, part.h), cx: 0, cy: 0 };
}

export function createPartBody(part) {
  const info = PARTS[part.kind];
  const mat = material(part.mat ?? info?.material ?? 'wood');
  const { shape, cx, cy } = partShape(part);
  const angle = part.a ?? 0;
  const options = {
    shape,
    x: part.x + Math.cos(angle) * cx - Math.sin(angle) * cy,
    y: part.y + Math.sin(angle) * cx + Math.cos(angle) * cy,
    angle,
    material: mat,
    kind: part.kind,
    partId: part.id,
    role: part.role,
    locked: part.locked,
    size: { w: part.w, h: part.h, r: part.r },
    flip: part.flip,
    look: part.look,
  };
  if (part.fixed) options.isStatic = true;
  if (part.density) options.density = part.density;

  switch (part.kind) {
    case 'wheel':
    case 'motor':
      Object.assign(options, { density: part.density ?? 230, friction: 1.4, restitution: 0.2 });
      break;
    case 'tnt':
      Object.assign(options, { explosive: true, blastRadius: 4.2, blastPower: 1 });
      break;
    case 'thruster':
      Object.assign(options, { density: 300, thrust: part.thrust ?? THRUST, fuel: part.fuel ?? FUEL });
      break;
    case 'balloon':
      Object.assign(options, { lift: BALLOON_LIFT, neverSleep: true, linearDamping: 0.9, angularDamping: 1.5 });
      break;
    case 'egg':
      Object.assign(options, { linearDamping: 0.05, angularDamping: 0.6 });
      break;
    default:
      break;
  }
  return new Body(options);
}
