// Shared joint behaviour: anchors on two bodies, reaction-force bookkeeping and breaking.

export const JOINT_BETA = 0.25;

export class Joint {
  constructor(kind, a, b, ax, ay, bx = ax, by = ay, options = {}) {
    this.kind = kind;
    this.a = a;
    this.b = b;
    this.la = a.toLocal(ax, ay);
    this.lb = b.toLocal(bx, by);
    this.breakForce = options.breakForce ?? Infinity;
    this.collide = options.collide ?? false;
    this.link = options.link ?? null; // the blueprint record this joint was made from
    this.stress = 0;
    this.load = 0;
    this.broken = false;
  }

  /** World offsets of both anchors from their body centres. */
  arms() {
    const { a, b, la, lb } = this;
    this.rax = a.cos * la.x - a.sin * la.y;
    this.ray = a.sin * la.x + a.cos * la.y;
    this.rbx = b.cos * lb.x - b.sin * lb.y;
    this.rby = b.sin * lb.x + b.cos * lb.y;
  }

  anchorA() {
    return this.a.toWorld(this.la.x, this.la.y);
  }

  anchorB() {
    return this.b.toWorld(this.lb.x, this.lb.y);
  }

  applyLinear(px, py, bias) {
    const { a, b } = this;
    const v = bias ? 'bvx' : 'vx';
    const u = bias ? 'bvy' : 'vy';
    const w = bias ? 'bw' : 'w';
    a[v] -= px * a.invMass;
    a[u] -= py * a.invMass;
    a[w] -= a.invInertia * (this.rax * py - this.ray * px);
    b[v] += px * b.invMass;
    b[u] += py * b.invMass;
    b[w] += b.invInertia * (this.rbx * py - this.rby * px);
  }

  /** Smooths the reaction force so single-step spikes do not snap a sound structure. */
  recordLoad(force) {
    this.load += (force - this.load) * 0.035;
    this.stress = this.breakForce === Infinity ? Math.min(1, this.load / 120000) : this.load / this.breakForce;
    if (this.stress >= 1 && this.breakForce !== Infinity) this.broken = true;
  }
}
