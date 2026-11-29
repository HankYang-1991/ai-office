// Breaking a body into pieces: glass and ice shatter, stone crumbles, timber snaps.
// Bolts and ropes move to whichever piece still holds their anchor.
import { Body } from '../physics/body.js';
import { polygonShape, shapeArea } from '../physics/shapes.js';

const MAX_GENERATION = 1;

export function canFracture(body) {
  if (!body.dynamic || body.removed || !body.material.breaks) return false;
  return (body.generation ?? 0) <= MAX_GENERATION;
}

function localOutline(body) {
  if (body.shape.type === 'poly') return body.shape.verts;
  const points = [];
  for (let i = 0; i < 10; i++) {
    const t = (i / 10) * Math.PI * 2;
    points.push([Math.cos(t) * body.shape.r, Math.sin(t) * body.shape.r]);
  }
  return points;
}

/** Triangles fanning out from the point of impact: the classic broken pane. */
function shardPolygons(body, hit, rng, spacing) {
  const outline = localOutline(body);
  const rim = [];
  for (let i = 0; i < outline.length; i++) {
    const [ax, ay] = outline[i];
    const [bx, by] = outline[(i + 1) % outline.length];
    const cuts = Math.max(1, Math.min(4, Math.round(Math.hypot(bx - ax, by - ay) / spacing)));
    for (let k = 0; k < cuts; k++) {
      const t = (k + (k ? rng.range(-0.25, 0.25) : 0)) / cuts;
      rim.push([ax + (bx - ax) * t, ay + (by - ay) * t]);
    }
  }
  return rim.map((p, i) => [[hit.x * 0.8, hit.y * 0.8], p, rim[(i + 1) % rim.length]]);
}

/** Two boards with a ragged break across the long axis. */
function snapPolygons(body, hit, rng) {
  const xs = body.shape.verts.map((v) => v[0]);
  const ys = body.shape.verts.map((v) => v[1]);
  const x0 = Math.min(...xs);
  const x1 = Math.max(...xs);
  const y0 = Math.min(...ys);
  const y1 = Math.max(...ys);
  const wide = x1 - x0 >= y1 - y0;
  const length = wide ? x1 - x0 : y1 - y0;
  if (length < 0.9) return null;
  const middle = Math.max(-0.25, Math.min(0.25, (wide ? hit.x : hit.y) / length)) * length;
  const skew = rng.range(-0.18, 0.18);
  if (wide) {
    return [
      [[x0, y0], [middle - skew, y0], [middle + skew, y1], [x0, y1]],
      [[middle - skew, y0], [x1, y0], [x1, y1], [middle + skew, y1]],
    ];
  }
  return [
    [[x0, y0], [x1, y0], [x1, middle + skew], [x0, middle - skew]],
    [[x0, middle - skew], [x1, middle + skew], [x1, y1], [x0, y1]],
  ];
}

/** Four rough stones cut from a block. */
function crumblePolygons(body, rng) {
  const v = body.shape.verts;
  if (v.length !== 4) return null;
  const lerp = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  const mids = v.map((p, i) => lerp(p, v[(i + 1) % 4], rng.range(0.38, 0.62)));
  const centre = [rng.range(-0.08, 0.08), rng.range(-0.08, 0.08)];
  return v.map((p, i) => [p, mids[i], centre, mids[(i + 3) % 4]]);
}

export function fractureBody(world, body, hitX, hitY) {
  const hit = body.toLocal(hitX, hitY);
  const style = body.material.breaks;
  let polygons = null;
  if (style === 'snap' && body.shape.type === 'poly') polygons = snapPolygons(body, hit, world.rng);
  else if (style === 'crumble' && body.shape.type === 'poly') polygons = crumblePolygons(body, world.rng);
  else if (style === 'shatter') polygons = shardPolygons(body, hit, world.rng, 0.7);
  else if (style === 'yolk') polygons = shardPolygons(body, hit, world.rng, 0.4);
  if (style !== 'pop' && !polygons) return null;

  const density = body.mass / shapeArea(body.shape);
  const pieces = [];
  for (const points of polygons ?? []) {
    const world2 = points.map(([x, y]) => {
      const p = body.toWorld(x, y);
      return [p.x, p.y];
    });
    const { shape, cx, cy } = polygonShape(world2);
    if (shapeArea(shape) < 0.025) continue;
    const piece = new Body({ shape, x: cx, y: cy, material: body.material, density });
    const v = body.velocityAt(cx, cy);
    piece.vx = v.x + world.rng.range(-0.6, 0.6);
    piece.vy = v.y + world.rng.range(-0.9, 0.3);
    piece.w = body.w + world.rng.range(-2, 2);
    piece.kind = style === 'yolk' ? 'shell' : 'debris';
    piece.generation = (body.generation ?? 0) + 1;
    piece.partId = body.partId;
    piece.role = body.role;
    piece.debris = true;
    // Glass splinters fade so a smashed greenhouse does not clog the solver.
    if (style === 'shatter' && shapeArea(shape) < 0.3) piece.ttl = world.rng.range(5, 9);
    pieces.push(world.add(piece));
  }
  rehomeJoints(world, body, pieces);
  world.remove(body);
  return pieces;
}

function rehomeJoints(world, body, pieces) {
  for (const joint of world.joints.slice()) {
    if (joint.kind === 'grab' || (joint.a !== body && joint.b !== body)) continue;
    const isA = joint.a === body;
    const anchor = isA ? joint.anchorA() : joint.anchorB();
    const piece = pieces.find((p) => p.containsPoint(anchor.x, anchor.y, 0.12));
    world.removeJoint(joint);
    if (!piece || body.material.breaks === 'shatter') continue;
    if (isA) {
      joint.a = piece;
      joint.la = piece.toLocal(anchor.x, anchor.y);
    } else {
      joint.b = piece;
      joint.lb = piece.toLocal(anchor.x, anchor.y);
    }
    if (joint.reference !== undefined) joint.reference = joint.b.a - joint.a.a;
    world.addJoint(joint);
  }
}
