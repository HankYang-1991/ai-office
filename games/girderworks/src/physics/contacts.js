// Sequential-impulse contact solver with friction, restitution, warm starting and
// split-impulse position correction.

const SLOP = 0.006;
const BETA = 0.22;
const MAX_PUSH = 2.5;
const RESTITUTION_THRESHOLD = 1.2;

/** Copies last step's accumulated impulses onto matching points of a new manifold. */
export function makeContact(a, b, manifold, previous) {
  const contact = {
    a,
    b,
    nx: manifold.nx,
    ny: manifold.ny,
    points: manifold.points,
    friction: Math.sqrt(a.friction * b.friction),
    restitution: Math.max(a.restitution, b.restitution),
    fresh: !previous,
    approach: 0,
  };
  for (const p of contact.points) {
    p.pn = 0;
    p.pt = 0;
    p.pb = 0;
    if (!previous) continue;
    for (const old of previous.points) {
      if (old.id === p.id) {
        p.pn = old.pn;
        p.pt = old.pt;
        break;
      }
    }
  }
  return contact;
}

export function prepareContact(c, h) {
  const { a, b, nx, ny } = c;
  const tx = -ny;
  const ty = nx;
  for (const p of c.points) {
    p.rax = p.x - a.x;
    p.ray = p.y - a.y;
    p.rbx = p.x - b.x;
    p.rby = p.y - b.y;
    const ran = p.rax * ny - p.ray * nx;
    const rbn = p.rbx * ny - p.rby * nx;
    const rat = p.rax * ty - p.ray * tx;
    const rbt = p.rbx * ty - p.rby * tx;
    const m = a.invMass + b.invMass;
    p.mn = 1 / (m + a.invInertia * ran * ran + b.invInertia * rbn * rbn || 1);
    p.mt = 1 / (m + a.invInertia * rat * rat + b.invInertia * rbt * rbt || 1);
    p.bias = Math.min(MAX_PUSH, (BETA / h) * Math.max(0, p.depth - SLOP));
    const vn =
      (b.vx - b.w * p.rby - a.vx + a.w * p.ray) * nx + (b.vy + b.w * p.rbx - a.vy - a.w * p.rax) * ny;
    p.target = vn < -RESTITUTION_THRESHOLD ? -c.restitution * vn : 0;
    if (-vn > c.approach) c.approach = -vn;
  }
}

function push(a, b, p, x, y) {
  a.vx -= x * a.invMass;
  a.vy -= y * a.invMass;
  a.w -= a.invInertia * (p.rax * y - p.ray * x);
  b.vx += x * b.invMass;
  b.vy += y * b.invMass;
  b.w += b.invInertia * (p.rbx * y - p.rby * x);
}

export function warmStartContact(c) {
  const { a, b, nx, ny } = c;
  for (const p of c.points) push(a, b, p, nx * p.pn - ny * p.pt, ny * p.pn + nx * p.pt);
}

export function solveContact(c) {
  const { a, b, nx, ny } = c;
  const tx = -ny;
  const ty = nx;
  for (const p of c.points) {
    // Friction first, clamped by the normal impulse gathered so far.
    let dvx = b.vx - b.w * p.rby - a.vx + a.w * p.ray;
    let dvy = b.vy + b.w * p.rbx - a.vy - a.w * p.rax;
    const limit = c.friction * p.pn;
    const pt = Math.max(-limit, Math.min(limit, p.pt - (dvx * tx + dvy * ty) * p.mt));
    const dt = pt - p.pt;
    p.pt = pt;
    push(a, b, p, tx * dt, ty * dt);

    dvx = b.vx - b.w * p.rby - a.vx + a.w * p.ray;
    dvy = b.vy + b.w * p.rbx - a.vy - a.w * p.rax;
    const pn = Math.max(0, p.pn + (p.target - (dvx * nx + dvy * ny)) * p.mn);
    const dn = pn - p.pn;
    p.pn = pn;
    push(a, b, p, nx * dn, ny * dn);
  }
  for (const p of c.points) {
    const bvn =
      (b.bvx - b.bw * p.rby - a.bvx + a.bw * p.ray) * nx + (b.bvy + b.bw * p.rbx - a.bvy - a.bw * p.rax) * ny;
    const pb = Math.max(0, p.pb + (p.bias - bvn) * p.mn);
    const d = pb - p.pb;
    p.pb = pb;
    const x = nx * d;
    const y = ny * d;
    a.bvx -= x * a.invMass;
    a.bvy -= y * a.invMass;
    a.bw -= a.invInertia * (p.rax * y - p.ray * x);
    b.bvx += x * b.invMass;
    b.bvy += y * b.invMass;
    b.bw += b.invInertia * (p.rbx * y - p.rby * x);
  }
}

export function contactImpulse(c) {
  let total = 0;
  for (const p of c.points) total += p.pn;
  return total;
}
