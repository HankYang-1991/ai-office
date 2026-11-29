// Where the cursor really is: on a nearby node or ledge corner if there is one, else on
// the grid.
import { snapValue } from './placement.js';
import { spanEnds } from '../parts/fastening.js';

/**
 * `flush` is the girder thickness when placing a beam or plank: ledge corners then offer
 * a node just inside the rock, so a deck laid from it sits level with the ground.
 */
export function nodePoints(level, blueprint, world, flush = 0) {
  const nodes = [];
  for (const part of [...(level.props ?? []), ...blueprint.parts]) {
    if (part.kind === 'beam' || part.kind === 'plank') {
      const [p, q] = spanEnds(part);
      nodes.push(p, q, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
    } else if (part.kind === 'wheel' || part.kind === 'motor') nodes.push({ x: part.x, y: part.y });
  }
  for (const body of world.bodies) {
    if (body.kind !== 'terrain') continue;
    for (let i = 0; i < body.wx.length; i++) {
      const x = body.wx[i];
      const y = body.wy[i];
      if (flush && y <= body.minY + 0.01) nodes.push({ x: x + Math.sign(body.x - x) * 0.2, y: y + flush / 2 });
      else nodes.push({ x, y });
    }
  }
  return nodes;
}

export function snapPoint(point, nodes, zoom, { grid = true, useNodes = true } = {}) {
  if (useNodes) {
    let best = null;
    let distance = Math.max(0.22, 12 / zoom);
    for (const node of nodes) {
      const d = Math.hypot(node.x - point.x, node.y - point.y);
      if (d < distance) {
        distance = d;
        best = node;
      }
    }
    if (best) return { x: best.x, y: best.y, node: true };
  }
  return { x: snapValue(point.x, grid), y: snapValue(point.y, grid), node: false };
}
