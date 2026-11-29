// Turns a mouse gesture into a part record, checks that it fits and adds it to the
// blueprint with whatever joints it should get.
import { assemble } from '../parts/assemble.js';
import { PARTS } from '../parts/catalog.js';
import { autoFasten, makeJointAt, makeLink, tieBalloon } from '../parts/fastening.js';
import { createPartBody } from '../parts/factory.js';
import { collide } from '../physics/collide.js';

export const GRID = 0.25;

export function snapValue(v, on = true) {
  return on ? Math.round(v / GRID) * GRID : v;
}

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

/** A girder from one end point to another, clamped to the kind's length limits. */
export function spanPart(kind, mat, from, to) {
  const info = PARTS[kind];
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const drawn = Math.hypot(dx, dy);
  const length = clamp(drawn, info.minLength, info.maxLength);
  const angle = drawn > 1e-3 ? Math.atan2(dy, dx) : 0;
  return {
    kind,
    mat,
    x: from.x + (Math.cos(angle) * length) / 2,
    y: from.y + (Math.sin(angle) * length) / 2,
    a: angle,
    // A short overhang past each node, so bolted ends do not poke up through a deck.
    w: length + info.thickness * 0.5,
    h: info.thickness,
  };
}

/** The part a gesture from `from` to `to` would create. `angle` is the Q/E rotation. */
export function draftPart(kind, mat, from, to, angle = 0, snap = true) {
  const info = PARTS[kind];
  const material = info.price ? info.material : mat;
  const dragged = Math.hypot(to.x - from.x, to.y - from.y);
  const click = dragged < 0.2;
  if (info.gesture === 'span') {
    if (!click) return spanPart(kind, material, from, to);
    const half = info.length / 2;
    const start = { x: from.x - Math.cos(angle) * half, y: from.y - Math.sin(angle) * half };
    return spanPart(kind, material, start, { x: from.x + Math.cos(angle) * half, y: from.y + Math.sin(angle) * half });
  }
  if (info.gesture === 'box') {
    const w = click ? info.w : clamp(snapValue(Math.abs(to.x - from.x), snap), info.min, info.max);
    const h = click ? info.h : clamp(snapValue(Math.abs(to.y - from.y), snap), info.min, info.max);
    const x = click ? from.x : from.x + (Math.sign(to.x - from.x || 1) * w) / 2;
    const y = click ? from.y : from.y + (Math.sign(to.y - from.y || 1) * h) / 2;
    return { kind, mat: material, x, y, a: angle, w, h };
  }
  if (info.gesture === 'disc') {
    const r = click ? info.r : clamp(snapValue(dragged, snap), info.min, info.max);
    return { kind, mat: material, x: from.x, y: from.y, a: angle, r, w: r * 2, h: r * 2 };
  }
  const size = info.r ? { r: info.r, w: info.r * 2, h: info.r * 2 } : { w: info.w, h: info.h };
  return { kind, mat: info.material, x: to.x, y: to.y, a: angle, ...size };
}

/** Solid shapes may not be built inside one another; girders, wheels and pods may. */
export function fits(world, part) {
  if (!['block', 'ball', 'wedge', 'tnt'].includes(part.kind)) return true;
  const probe = createPartBody(part);
  probe.id = -1;
  for (const body of world.bodies) {
    if (probe.minX > body.maxX || body.minX > probe.maxX || probe.minY > body.maxY || body.minY > probe.maxY) continue;
    const m = collide(probe, body);
    if (m && m.points.some((p) => p.depth > 0.06)) return false;
  }
  return true;
}

/**
 * A solid part the grid has sunk a little into the ground or a neighbour is lifted until
 * it rests on top. Deeper overlaps are left alone, to be refused.
 */
export function settle(world, part) {
  if (fits(world, part)) return part;
  for (let lift = 0.025; lift <= 0.4; lift += 0.025) {
    const raised = { ...part, y: part.y - lift };
    if (fits(world, raised)) return raised;
  }
  return part;
}

/** Adds a drafted part, bolting it to its neighbours. Returns the stored record. */
export function placePart(level, blueprint, draft, { joint = 'bolt', auto = true } = {}) {
  const { world } = assemble(level, blueprint);
  if (draft.kind === 'balloon') return tieBalloon(blueprint, world, draft.x, draft.y);
  const record = blueprint.addPart(draft);
  if (auto) autoFasten(blueprint, world, record, joint);
  return record;
}

export function placeLink(level, blueprint, kind, from, to) {
  return makeLink(blueprint, assemble(level, blueprint).world, kind, from, to);
}

export function placeJoint(level, blueprint, kind, point) {
  return makeJointAt(blueprint, assemble(level, blueprint).world, kind, point);
}
