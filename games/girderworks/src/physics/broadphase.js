// Sweep-and-prune on the x axis: candidate pairs whose bounding boxes overlap.

const order = [];

export function findPairs(bodies, out) {
  out.length = 0;
  order.length = 0;
  for (const body of bodies) order.push(body);
  order.sort((p, q) => p.minX - q.minX || p.id - q.id);
  for (let i = 0; i < order.length; i++) {
    const a = order[i];
    const aMoves = a.dynamic && !a.sleeping;
    for (let j = i + 1; j < order.length; j++) {
      const b = order[j];
      if (b.minX > a.maxX) break;
      if (a.minY > b.maxY || b.minY > a.maxY) continue;
      if (!a.dynamic && !b.dynamic) continue;
      if (!aMoves && !(b.dynamic && !b.sleeping) && !a.kinematic && !b.kinematic) continue;
      if (a.group !== undefined && a.group === b.group) continue;
      out.push(a.id < b.id ? a : b, a.id < b.id ? b : a);
    }
  }
  return out;
}
