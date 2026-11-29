// A rigid body: pose, velocity, mass and cached world-space geometry.
import { massProperties } from './shapes.js';

export class Body {
  constructor({ shape, x = 0, y = 0, angle = 0, material, isStatic = false, kinematic = false, ...extra }) {
    this.id = 0; // assigned by the world, so ids are reproducible
    this.shape = shape;
    this.material = material;
    this.x = x;
    this.y = y;
    this.a = angle;
    this.vx = 0;
    this.vy = 0;
    this.w = 0;
    // Position-correction ("bias") velocities: move bodies apart without adding momentum.
    this.bvx = 0;
    this.bvy = 0;
    this.bw = 0;
    this.isStatic = isStatic;
    this.kinematic = kinematic;
    this.sleeping = false;
    this.sleepTime = 0;
    this.gravityScale = 1;
    this.linearDamping = 0.02;
    this.angularDamping = 0.05;
    this.stress = 0;
    this.removed = false;
    Object.assign(this, extra);
    this.friction = extra.friction ?? material?.friction ?? 0.6;
    this.restitution = extra.restitution ?? material?.restitution ?? 0.1;
    this.setMass(extra.density ?? material?.density ?? 500);
    if (shape.type === 'poly') {
      const n = shape.verts.length;
      this.wx = new Float64Array(n);
      this.wy = new Float64Array(n);
      this.nx = new Float64Array(n);
      this.ny = new Float64Array(n);
    }
    this.updateGeometry();
  }

  setMass(density) {
    if (this.isStatic || this.kinematic) {
      this.mass = 0;
      this.invMass = 0;
      this.invInertia = 0;
      return;
    }
    const { mass, inertia } = massProperties(this.shape, density);
    this.mass = mass;
    this.invMass = mass > 0 ? 1 / mass : 0;
    this.invInertia = inertia > 0 ? 1 / inertia : 0;
  }

  get dynamic() {
    return this.invMass > 0;
  }

  updateGeometry() {
    const c = Math.cos(this.a);
    const s = Math.sin(this.a);
    this.cos = c;
    this.sin = s;
    if (this.shape.type === 'circle') {
      const r = this.shape.r;
      this.minX = this.x - r;
      this.maxX = this.x + r;
      this.minY = this.y - r;
      this.maxY = this.y + r;
      return;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    const { verts, normals } = this.shape;
    for (let i = 0; i < verts.length; i++) {
      const [lx, ly] = verts[i];
      const x = this.x + c * lx - s * ly;
      const y = this.y + s * lx + c * ly;
      this.wx[i] = x;
      this.wy[i] = y;
      const [nx, ny] = normals[i];
      this.nx[i] = c * nx - s * ny;
      this.ny[i] = s * nx + c * ny;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    this.minX = minX;
    this.minY = minY;
    this.maxX = maxX;
    this.maxY = maxY;
  }

  toWorld(lx, ly) {
    return { x: this.x + this.cos * lx - this.sin * ly, y: this.y + this.sin * lx + this.cos * ly };
  }

  toLocal(x, y) {
    const dx = x - this.x;
    const dy = y - this.y;
    return { x: this.cos * dx + this.sin * dy, y: -this.sin * dx + this.cos * dy };
  }

  velocityAt(x, y) {
    return { x: this.vx - this.w * (y - this.y), y: this.vy + this.w * (x - this.x) };
  }

  applyImpulse(px, py, x = this.x, y = this.y) {
    if (!this.dynamic) return;
    this.vx += px * this.invMass;
    this.vy += py * this.invMass;
    this.w += this.invInertia * ((x - this.x) * py - (y - this.y) * px);
    this.wake();
  }

  containsPoint(x, y, pad = 0) {
    if (this.shape.type === 'circle') return Math.hypot(x - this.x, y - this.y) <= this.shape.r + pad;
    for (let i = 0; i < this.wx.length; i++) {
      if ((x - this.wx[i]) * this.nx[i] + (y - this.wy[i]) * this.ny[i] > pad) return false;
    }
    return true;
  }

  wake() {
    this.sleeping = false;
    this.sleepTime = 0;
  }
}
