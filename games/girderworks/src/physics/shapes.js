// Collision shapes in local space, centred on their centre of mass.

export function circleShape(r) {
  return { type: 'circle', r };
}

export function boxShape(w, h) {
  const x = w / 2;
  const y = h / 2;
  return polygonShape([[-x, -y], [x, -y], [x, y], [-x, y]]).shape;
}

/** Signed area and centroid of a polygon given as [x, y] pairs. */
export function polygonCentroid(points) {
  let area = 0;
  let cx = 0;
  let cy = 0;
  for (let i = 0; i < points.length; i++) {
    const [ax, ay] = points[i];
    const [bx, by] = points[(i + 1) % points.length];
    const c = ax * by - bx * ay;
    area += c;
    cx += (ax + bx) * c;
    cy += (ay + by) * c;
  }
  area /= 2;
  if (Math.abs(area) < 1e-9) return { area: 0, x: points[0][0], y: points[0][1] };
  return { area, x: cx / (6 * area), y: cy / (6 * area) };
}

/**
 * Builds a convex polygon shape. Returns the shape (recentred on its centroid) and the
 * centroid it was moved by, so callers can place the body where the points were.
 */
export function polygonShape(points) {
  let { area, x, y } = polygonCentroid(points);
  const ordered = area < 0 ? points.slice().reverse() : points;
  const verts = ordered.map(([px, py]) => [px - x, py - y]);
  const normals = verts.map(([ax, ay], i) => {
    const [bx, by] = verts[(i + 1) % verts.length];
    const len = Math.hypot(bx - ax, by - ay) || 1;
    return [(by - ay) / len, -(bx - ax) / len];
  });
  return { shape: { type: 'poly', verts, normals }, cx: x, cy: y };
}

/** Mass and rotational inertia about the centre of mass for a uniform density. */
export function massProperties(shape, density) {
  if (shape.type === 'circle') {
    const m = Math.PI * shape.r * shape.r * density;
    return { mass: m, inertia: (m * shape.r * shape.r) / 2 };
  }
  let area = 0;
  let second = 0;
  const v = shape.verts;
  for (let i = 0; i < v.length; i++) {
    const [ax, ay] = v[i];
    const [bx, by] = v[(i + 1) % v.length];
    const c = Math.abs(ax * by - bx * ay);
    area += c / 2;
    second += c * (ax * ax + ax * bx + bx * bx + ay * ay + ay * by + by * by);
  }
  return { mass: area * density, inertia: (second * density) / 12 };
}

export function shapeArea(shape) {
  return massProperties(shape, 1).mass;
}
