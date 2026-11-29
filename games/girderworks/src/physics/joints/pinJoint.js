// Hinge / bolt: two bodies share a point and turn freely about it. With a motor it is
// the driven axle of a wheel.
import { Joint, JOINT_BETA } from './joint.js';

export class PinJoint extends Joint {
  constructor(a, b, x, y, options = {}) {
    super(options.kind ?? 'pin', a, b, x, y, x, y, options);
    this.motorSpeed = options.motorSpeed ?? 0;
    this.maxTorque = options.maxTorque ?? 0;
    this.px = 0;
    this.py = 0;
    this.motorImpulse = 0;
  }

  prepare(h) {
    this.arms();
    const { a, b } = this;
    const m = a.invMass + b.invMass;
    const k11 = m + a.invInertia * this.ray * this.ray + b.invInertia * this.rby * this.rby;
    const k22 = m + a.invInertia * this.rax * this.rax + b.invInertia * this.rbx * this.rbx;
    const k12 = -a.invInertia * this.rax * this.ray - b.invInertia * this.rbx * this.rby;
    const det = k11 * k22 - k12 * k12;
    const inv = det !== 0 ? 1 / det : 0;
    this.m11 = k22 * inv;
    this.m12 = -k12 * inv;
    this.m22 = k11 * inv;
    this.cx = ((b.x + this.rbx - a.x - this.rax) * JOINT_BETA) / h;
    this.cy = ((b.y + this.rby - a.y - this.ray) * JOINT_BETA) / h;
    this.bx = 0;
    this.by = 0;
    this.h = h;
    const angular = a.invInertia + b.invInertia;
    this.motorMass = angular > 0 ? 1 / angular : 0;
    this.applyLinear(this.px, this.py, false);
    a.w -= a.invInertia * this.motorImpulse;
    b.w += b.invInertia * this.motorImpulse;
  }

  solve() {
    const { a, b } = this;
    if (this.maxTorque > 0) {
      const limit = this.maxTorque * this.h;
      const wanted = this.motorImpulse - (b.w - a.w - this.motorSpeed) * this.motorMass;
      const next = Math.max(-limit, Math.min(limit, wanted));
      const d = next - this.motorImpulse;
      this.motorImpulse = next;
      a.w -= a.invInertia * d;
      b.w += b.invInertia * d;
    }
    const dvx = b.vx - b.w * this.rby - a.vx + a.w * this.ray;
    const dvy = b.vy + b.w * this.rbx - a.vy - a.w * this.rax;
    const x = -(this.m11 * dvx + this.m12 * dvy);
    const y = -(this.m12 * dvx + this.m22 * dvy);
    this.px += x;
    this.py += y;
    this.applyLinear(x, y, false);

    const ex = b.bvx - b.bw * this.rby - a.bvx + a.bw * this.ray + this.cx;
    const ey = b.bvy + b.bw * this.rbx - a.bvy - a.bw * this.rax + this.cy;
    const bx = -(this.m11 * ex + this.m12 * ey);
    const by = -(this.m12 * ex + this.m22 * ey);
    this.applyLinear(bx, by, true);
  }

  finish(h) {
    this.recordLoad(Math.hypot(this.px, this.py) / h);
  }
}
