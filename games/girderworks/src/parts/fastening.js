// Deciding what a newly placed part fastens to: girder ends bolt to whatever they touch,
// wheels get axles, thrusters weld on and balloons tie up.
import { LINK_KINDS } from './catalog.js';

const REACH = 0.14;

/** End nodes of a beam or plank, pulled in by a quarter of its thickness. */
export function spanEnds(part) {
  const half = Math.max(0, part.w / 2 - part.h / 4);
  const dx = Math.cos(part.a) * half;
  const dy = Math.sin(part.a) * half;
  return [
    { x: part.x - dx, y: part.y - dy },
    { x: part.x + dx, y: part.y + dy },
  ];
}

function onSegment(point, part) {
  const [p, q] = spanEnds(part);
  const ex = q.x - p.x;
  const ey = q.y - p.y;
  const t = Math.max(0, Math.min(1, ((point.x - p.x) * ex + (point.y - p.y) * ey) / (ex * ex + ey * ey || 1)));
  return Math.hypot(point.x - p.x - ex * t, point.y - p.y - ey * t) <= part.h / 2 + REACH;
}

/** Bodies under a point that a fastener may grip (never balloons, debris or vehicles). */
export function grippable(world, x, y, exceptPartId, pad = REACH) {
  return world
    .bodiesAt(x, y, pad)
    .filter((b) => b.partId !== exceptPartId || b.partId === undefined)
    .filter((b) => b.kind !== 'balloon' && b.role !== 'vehicle' && !b.debris);
}

function hasLink(blueprint, a, b, x, y) {
  return blueprint.links.some(
    (l) => ((l.a === a && l.b === b) || (l.a === b && l.b === a)) && Math.hypot(l.ax - x, l.ay - y) < 0.25,
  );
}

function fasten(blueprint, kind, a, b, x, y, extra = {}) {
  if (hasLink(blueprint, a, b, x, y)) return;
  blueprint.addLink({ kind, a, b, ax: x, ay: y, auto: true, ...extra });
}

const ownerId = (body) => (body.partId === undefined ? null : body.partId);

/**
 * Adds automatic joints for `part`, using `world` (assembled before the part was added)
 * to find what lies under it. `jointKind` is 'bolt' or 'weld' for girder ends.
 */
export function autoFasten(blueprint, world, part, jointKind = 'bolt') {
  if (part.kind === 'beam' || part.kind === 'plank') {
    for (const end of spanEnds(part)) {
      // One bolt per node cluster: anything already bolted to an earlier member of the
      // cluster is held through it, so a busy node does not fill up with redundant pins.
      const owners = grippable(world, end.x, end.y, part.id)
        .sort((a, b) => Number(a.dynamic) - Number(b.dynamic))
        .map(ownerId);
      for (let i = 0; i < owners.length; i++) {
        const held = owners.slice(0, i).some((other) => hasLink(blueprint, owners[i], other, end.x, end.y));
        if (!held) fasten(blueprint, jointKind, owners[i], part.id, end.x, end.y);
      }
    }
    // Ends of girders already there that land part-way along the new one.
    for (const other of blueprint.parts) {
      if (other.id === part.id || (other.kind !== 'beam' && other.kind !== 'plank')) continue;
      for (const end of spanEnds(other)) {
        if (onSegment(end, part)) fasten(blueprint, jointKind, other.id, part.id, end.x, end.y);
      }
    }
    return;
  }
  if (part.kind === 'wheel' || part.kind === 'motor') {
    const host = grippable(world, part.x, part.y, part.id, 0.02).filter((b) => b.kind !== 'wheel' && b.kind !== 'motor').pop();
    if (host) fasten(blueprint, 'axle', ownerId(host), part.id, part.x, part.y, { motor: part.kind === 'motor' });
    return;
  }
  if (part.kind === 'thruster') {
    const host = grippable(world, part.x, part.y, part.id, 0.25).filter((b) => b.dynamic).pop();
    if (host) fasten(blueprint, 'weld', ownerId(host), part.id, part.x, part.y, { strength: 80000 });
  }
}

/** A balloon placed on a part floats above it on a short rope. */
export function tieBalloon(blueprint, world, x, y) {
  const host = grippable(world, x, y, undefined, 0.05).filter((b) => b.kind !== 'terrain').pop();
  const by = host ? y - 2.4 : y;
  const balloon = blueprint.addPart({ kind: 'balloon', mat: 'canvas', x, y: by, r: 0.6, w: 1.2, h: 1.2 });
  if (host) blueprint.addLink({ kind: 'rope', a: host.partId, b: balloon.id, ax: x, ay: y, bx: x, by: by + 0.6, auto: true });
  return balloon;
}

/** A rope, rod or spring between two points; each end grips whatever is there. */
export function makeLink(blueprint, world, kind, from, to) {
  if (!LINK_KINDS.has(kind) || Math.hypot(to.x - from.x, to.y - from.y) < 0.3) return null;
  const grip = (p) => grippable(world, p.x, p.y, undefined, 0.12).pop();
  const a = grip(from);
  const b = grip(to);
  if (!a || !b || a === b || (!a.dynamic && !b.dynamic)) return null;
  return blueprint.addLink({ kind, a: ownerId(a), b: ownerId(b), ax: from.x, ay: from.y, bx: to.x, by: to.y });
}

/** The Bolt and Weld tools: join the two topmost things under the cursor. */
export function makeJointAt(blueprint, world, kind, point) {
  const found = grippable(world, point.x, point.y, undefined, 0.08);
  if (found.length < 2) return null;
  const [a, b] = found.slice(-2);
  if (!a.dynamic && !b.dynamic) return null;
  if (hasLink(blueprint, ownerId(a), ownerId(b), point.x, point.y)) return null;
  return blueprint.addLink({ kind, a: ownerId(a), b: ownerId(b), ax: point.x, ay: point.y });
}
