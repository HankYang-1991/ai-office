// Narrow phase: contact manifolds by the separating axis test, with edge clipping for
// polygon pairs. The manifold normal always points from body A to body B.

export function collide(a, b) {
  const ac = a.shape.type === 'circle';
  const bc = b.shape.type === 'circle';
  if (ac && bc) return circleCircle(a, b);
  if (ac) return flip(polygonCircle(b, a));
  if (bc) return polygonCircle(a, b);
  return polygonPolygon(a, b);
}

function flip(m) {
  if (m) {
    m.nx = -m.nx;
    m.ny = -m.ny;
  }
  return m;
}

function circleCircle(a, b) {
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const r = a.shape.r + b.shape.r;
  const d2 = dx * dx + dy * dy;
  if (d2 >= r * r) return null;
  const d = Math.sqrt(d2);
  const nx = d > 1e-9 ? dx / d : 0;
  const ny = d > 1e-9 ? dy / d : 1;
  const depth = r - d;
  const t = a.shape.r - depth / 2;
  return { nx, ny, points: [{ x: a.x + nx * t, y: a.y + ny * t, depth, id: 0 }] };
}

function polygonCircle(poly, circle) {
  const r = circle.shape.r;
  const n = poly.wx.length;
  let best = -Infinity;
  let face = 0;
  for (let i = 0; i < n; i++) {
    const s = (circle.x - poly.wx[i]) * poly.nx[i] + (circle.y - poly.wy[i]) * poly.ny[i];
    if (s > r) return null;
    if (s > best) {
      best = s;
      face = i;
    }
  }
  const j = (face + 1) % n;
  const ax = poly.wx[face];
  const ay = poly.wy[face];
  const ex = poly.wx[j] - ax;
  const ey = poly.wy[j] - ay;
  const t = ((circle.x - ax) * ex + (circle.y - ay) * ey) / (ex * ex + ey * ey);
  let nx = poly.nx[face];
  let ny = poly.ny[face];
  let depth = r - best;
  let px = circle.x - nx * best;
  let py = circle.y - ny * best;
  // Outside the face and past one of its ends: the closest feature is a corner.
  if (best > 0 && (t < 0 || t > 1)) {
    px = t < 0 ? ax : poly.wx[j];
    py = t < 0 ? ay : poly.wy[j];
    const dx = circle.x - px;
    const dy = circle.y - py;
    const d = Math.hypot(dx, dy);
    if (d > r) return null;
    nx = dx / (d || 1);
    ny = dy / (d || 1);
    depth = r - d;
  }
  return { nx, ny, points: [{ x: px, y: py, depth, id: face }] };
}

function maxSeparation(a, b) {
  let best = -Infinity;
  let edge = 0;
  for (let i = 0; i < a.wx.length; i++) {
    const nx = a.nx[i];
    const ny = a.ny[i];
    let min = Infinity;
    for (let k = 0; k < b.wx.length; k++) {
      const s = (b.wx[k] - a.wx[i]) * nx + (b.wy[k] - a.wy[i]) * ny;
      if (s < min) min = s;
    }
    if (min > best) {
      best = min;
      edge = i;
      if (best > 0) break;
    }
  }
  return { sep: best, edge };
}

/** Clips a two-point segment to the half plane dot(p, n) <= offset. */
function clip(points, nx, ny, offset) {
  const [p, q] = points;
  const dp = p.x * nx + p.y * ny - offset;
  const dq = q.x * nx + q.y * ny - offset;
  const out = [];
  if (dp <= 0) out.push(p);
  if (dq <= 0) out.push(q);
  if (dp * dq < 0) {
    const t = dp / (dp - dq);
    out.push({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t, id: dp > 0 ? p.id + 64 : q.id + 128 });
  }
  return out;
}

function polygonPolygon(a, b) {
  const sa = maxSeparation(a, b);
  if (sa.sep > 0) return null;
  const sb = maxSeparation(b, a);
  if (sb.sep > 0) return null;

  // Prefer A's face unless B's is clearly better, so the reference face does not flicker.
  const swapped = sb.sep > sa.sep + 0.002;
  const ref = swapped ? b : a;
  const inc = swapped ? a : b;
  const e = swapped ? sb.edge : sa.edge;
  const nx = ref.nx[e];
  const ny = ref.ny[e];

  let incEdge = 0;
  let minDot = Infinity;
  for (let i = 0; i < inc.wx.length; i++) {
    const d = inc.nx[i] * nx + inc.ny[i] * ny;
    if (d < minDot) {
      minDot = d;
      incEdge = i;
    }
  }
  const i2 = (incEdge + 1) % inc.wx.length;
  let seg = [
    { x: inc.wx[incEdge], y: inc.wy[incEdge], id: incEdge },
    { x: inc.wx[i2], y: inc.wy[i2], id: i2 },
  ];

  const e2 = (e + 1) % ref.wx.length;
  const v1x = ref.wx[e];
  const v1y = ref.wy[e];
  const v2x = ref.wx[e2];
  const v2y = ref.wy[e2];
  const len = Math.hypot(v2x - v1x, v2y - v1y) || 1;
  const tx = (v2x - v1x) / len;
  const ty = (v2y - v1y) / len;

  seg = clip(seg, -tx, -ty, -(tx * v1x + ty * v1y));
  if (seg.length < 2) return null;
  seg = clip(seg, tx, ty, tx * v2x + ty * v2y);
  if (seg.length < 2) return null;

  const points = [];
  for (const p of seg) {
    const sep = (p.x - v1x) * nx + (p.y - v1y) * ny;
    if (sep <= 0) {
      points.push({
        x: p.x - (nx * sep) / 2,
        y: p.y - (ny * sep) / 2,
        depth: -sep,
        id: (swapped ? 4096 : 0) + e * 256 + p.id,
      });
    }
  }
  if (!points.length) return null;
  return swapped ? { nx: -nx, ny: -ny, points } : { nx, ny, points };
}
