// Weld: a pin that also locks the relative angle, so the two bodies act as one until
// the bending or pulling load breaks it.
import { JOINT_BETA } from './joint.js';
import { PinJoint } from './pinJoint.js';

export class WeldJoint extends PinJoint {
  constructor(a, b, x, y, options = {}) {
    super(a, b, x, y, { ...options, kind: 'weld' });
    this.reference = b.a - a.a;
    this.breakTorque = options.breakTorque ?? (this.breakForce === Infinity ? Infinity : this.breakForce * 0.9);
    this.lock = 0;
  }

  prepare(h) {
    super.prepare(h);
    const { a, b } = this;
    this.angleBias = ((b.a - a.a - this.reference) * JOINT_BETA) / h;
    a.w -= a.invInertia * this.lock;
    b.w += b.invInertia * this.lock;
  }

  solve() {
    const { a, b } = this;
    const d = -(b.w - a.w) * this.motorMass;
    this.lock += d;
    a.w -= a.invInertia * d;
    b.w += b.invInertia * d;
    const e = -(b.bw - a.bw + this.angleBias) * this.motorMass;
    a.bw -= a.invInertia * e;
    b.bw += b.invInertia * e;
    super.solve();
  }

  finish(h) {
    const force = Math.hypot(this.px, this.py) / h;
    const torque = Math.abs(this.lock) / h;
    // Express torque as an equivalent force so one stress number covers both.
    const bending = this.breakTorque === Infinity ? 0 : (torque / this.breakTorque) * this.breakForce;
    this.recordLoad(Math.max(force, bending));
  }
}
