// The player's hand: a soft, force-limited pull from one point of a body to the cursor.

export class GrabJoint {
  constructor(body, x, y) {
    this.kind = 'grab';
    this.b = body;
    this.a = body;
    this.local = body.toLocal(x, y);
    this.tx = x;
    this.ty = y;
    this.collide = true;
    this.broken = false;
    this.stress = 0;
    this.px = 0;
    this.py = 0;
  }

  moveTo(x, y) {
    this.tx = x;
    this.ty = y;
    this.b.wake();
  }

  anchorB() {
    return this.b.toWorld(this.local.x, this.local.y);
  }

  prepare(h) {
    const b = this.b;
    this.rx = b.cos * this.local.x - b.sin * this.local.y;
    this.ry = b.sin * this.local.x + b.cos * this.local.y;
    const omega = 2 * Math.PI * 4;
    const stiffness = b.mass * omega * omega;
    const damping = 2 * b.mass * 0.9 * omega;
    this.gamma = 1 / (h * (damping + h * stiffness));
    const beta = h * stiffness * this.gamma;
    const k11 = b.invMass + b.invInertia * this.ry * this.ry + this.gamma;
    const k22 = b.invMass + b.invInertia * this.rx * this.rx + this.gamma;
    const k12 = -b.invInertia * this.rx * this.ry;
    const det = k11 * k22 - k12 * k12;
    this.m11 = k22 / det;
    this.m12 = -k12 / det;
    this.m22 = k11 / det;
    this.ex = (b.x + this.rx - this.tx) * beta;
    this.ey = (b.y + this.ry - this.ty) * beta;
    this.limit = b.mass * 300 * h;
    this.px = 0;
    this.py = 0;
    b.w *= 0.98;
  }

  solve() {
    const b = this.b;
    const vx = b.vx - b.w * this.ry + this.ex + this.gamma * this.px;
    const vy = b.vy + b.w * this.rx + this.ey + this.gamma * this.py;
    let x = this.px - (this.m11 * vx + this.m12 * vy);
    let y = this.py - (this.m12 * vx + this.m22 * vy);
    const len = Math.hypot(x, y);
    if (len > this.limit) {
      x *= this.limit / len;
      y *= this.limit / len;
    }
    const dx = x - this.px;
    const dy = y - this.py;
    this.px = x;
    this.py = y;
    b.vx += dx * b.invMass;
    b.vy += dy * b.invMass;
    b.w += b.invInertia * (this.rx * dy - this.ry * dx);
  }

  finish() {}
}
