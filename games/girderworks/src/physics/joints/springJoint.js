// Damped spring with a fixed stiffness (N/m), solved as a soft constraint so it stays
// stable however stiff it is.
import { Joint } from './joint.js';

export class SpringJoint extends Joint {
  constructor(a, b, ax, ay, bx, by, options = {}) {
    super('spring', a, b, ax, ay, bx, by, { collide: true, ...options });
    this.length = options.length ?? Math.hypot(bx - ax, by - ay);
    this.stiffness = options.stiffness ?? 26000;
    this.damping = options.damping ?? 1400;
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
    this.gamma = 1 / (h * (this.damping + h * this.stiffness));
    this.softBias = (d - this.length) * h * this.stiffness * this.gamma;
    this.mass = 1 / (k + this.gamma);
    this.impulse = 0;
    this.current = d;
  }

  solve() {
    const { a, b, ux, uy } = this;
    const speed =
      (b.vx - b.w * this.rby - a.vx + a.w * this.ray) * ux + (b.vy + b.w * this.rbx - a.vy - a.w * this.rax) * uy;
    const d = -(speed + this.softBias + this.gamma * this.impulse) * this.mass;
    this.impulse += d;
    this.applyLinear(ux * d, uy * d, false);
  }

  finish(h) {
    this.recordLoad(Math.abs(this.impulse) / h);
  }
}
