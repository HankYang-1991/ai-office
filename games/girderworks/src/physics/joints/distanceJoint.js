// Rigid rod (keeps a length) or rope (only stops the two anchors getting further apart).
import { Joint, JOINT_BETA } from './joint.js';

export class DistanceJoint extends Joint {
  constructor(a, b, ax, ay, bx, by, options = {}) {
    super(options.rope ? 'rope' : 'rod', a, b, ax, ay, bx, by, { collide: true, ...options });
    this.rope = !!options.rope;
    this.length = options.length ?? Math.hypot(bx - ax, by - ay);
    this.impulse = 0;
  }

  prepare(h) {
    this.arms();
    const { a, b } = this;
    const dx = b.x + this.rbx - a.x - this.rax;
    const dy = b.y + this.rby - a.y - this.ray;
    const d = Math.hypot(dx, dy);
    this.ux = d > 1e-6 ? dx / d : 0;
    this.uy = d > 1e-6 ? dy / d : 1;
    const ca = this.rax * this.uy - this.ray * this.ux;
    const cb = this.rbx * this.uy - this.rby * this.ux;
    const k = a.invMass + b.invMass + a.invInertia * ca * ca + b.invInertia * cb * cb;
    this.mass = k > 0 ? 1 / k : 0;
    const c = d - this.length;
    this.slack = this.rope && c < 0;
    // A slack rope may separate just fast enough to go taut by the end of the step.
    this.allowance = this.slack ? c / h : 0;
    this.correction = this.slack ? 0 : (c * JOINT_BETA) / h;
    if (this.slack) this.impulse = 0;
    this.applyLinear(this.ux * this.impulse, this.uy * this.impulse, false);
  }

  solve() {
    const { a, b, ux, uy } = this;
    const speed =
      (b.vx - b.w * this.rby - a.vx + a.w * this.ray) * ux + (b.vy + b.w * this.rbx - a.vy - a.w * this.rax) * uy;
    let next = this.impulse - (speed + this.allowance) * this.mass;
    if (this.rope && next > 0) next = 0;
    const d = next - this.impulse;
    this.impulse = next;
    this.applyLinear(ux * d, uy * d, false);

    const biasSpeed =
      (b.bvx - b.bw * this.rby - a.bvx + a.bw * this.ray) * ux +
      (b.bvy + b.bw * this.rbx - a.bvy - a.bw * this.rax) * uy;
    const e = -(biasSpeed + this.correction) * this.mass;
    if (!this.slack) this.applyLinear(ux * e, uy * e, true);
  }

  finish(h) {
    this.recordLoad(Math.abs(this.impulse) / h);
  }
}
