// The simulation: bodies, joints and contacts advanced with a fixed timestep split into
// substeps. Deterministic for a given seed and sequence of calls.
import { Rng } from '../core/rng.js';
import { findPairs } from './broadphase.js';
import { collide } from './collide.js';
import { contactImpulse, makeContact, prepareContact, solveContact, warmStartContact } from './contacts.js';
import { applyForces, integrate } from './forces.js';
import { updateSleeping } from './islands.js';

export const STEP = 1 / 60;
const SUBSTEPS = 6;
const ITERATIONS = 8;

const pairKey = (a, b) => (a.id < b.id ? a.id * 1e7 + b.id : b.id * 1e7 + a.id);

export class World {
  constructor({ seed = 1, gravity = 9.81 } = {}) {
    this.rng = new Rng(seed);
    this.gravity = gravity;
    this.gravityOn = true;
    this.thrustersOn = true;
    this.bodies = [];
    this.joints = [];
    this.contacts = new Map();
    this.overlapIgnore = new Set(); // pairs that may overlap until they separate
    this.jointIgnore = new Map(); // pairs held by a joint, with a reference count
    this.impacts = []; // hard hits found during the last step
    this.broken = []; // joints that snapped during the last step
    this.nextId = 1;
    this.time = 0;
    this.pairs = [];
  }

  add(body) {
    body.id = this.nextId++;
    body.removed = false;
    this.bodies.push(body);
    return body;
  }

  remove(body) {
    body.removed = true;
    this.bodies.splice(this.bodies.indexOf(body), 1);
    for (const joint of this.joints.slice()) if (joint.a === body || joint.b === body) this.removeJoint(joint);
    for (const [key, c] of this.contacts) {
      if (c.a === body || c.b === body) {
        (c.a === body ? c.b : c.a).wake();
        this.contacts.delete(key);
      }
    }
  }

  addJoint(joint) {
    this.joints.push(joint);
    if (!joint.collide) {
      const key = pairKey(joint.a, joint.b);
      this.jointIgnore.set(key, (this.jointIgnore.get(key) ?? 0) + 1);
    }
    joint.a.wake();
    joint.b.wake();
    return joint;
  }

  removeJoint(joint) {
    const index = this.joints.indexOf(joint);
    if (index < 0) return;
    this.joints.splice(index, 1);
    if (!joint.collide) {
      const key = pairKey(joint.a, joint.b);
      const count = (this.jointIgnore.get(key) ?? 1) - 1;
      if (count > 0) this.jointIgnore.set(key, count);
      else {
        this.jointIgnore.delete(key);
        // Let the freed pieces drift apart before they start colliding again.
        this.overlapIgnore.add(key);
      }
    }
    joint.a.wake();
    joint.b.wake();
  }

  ignorePair(a, b) {
    this.overlapIgnore.add(pairKey(a, b));
  }

  bodyAt(x, y, pad = 0) {
    for (let i = this.bodies.length - 1; i >= 0; i--) {
      const body = this.bodies[i];
      if (body.containsPoint(x, y, pad)) return body;
    }
    return null;
  }

  bodiesAt(x, y, pad = 0) {
    return this.bodies.filter((body) => body.containsPoint(x, y, pad));
  }

  step(dt = STEP) {
    const h = dt / SUBSTEPS;
    this.impacts.length = 0;
    this.broken.length = 0;
    for (let s = 0; s < SUBSTEPS; s++) this.substep(h);
    updateSleeping(this, dt);
    this.time += dt;
  }

  substep(h) {
    applyForces(this, h);
    const contacts = this.detect();
    const active = [];
    for (const c of contacts.values()) {
      if ((c.a.dynamic && !c.a.sleeping) || (c.b.dynamic && !c.b.sleeping) || c.a.kinematic || c.b.kinematic) {
        prepareContact(c, h);
        active.push(c);
      }
    }
    const joints = this.joints.filter((j) => (j.a.dynamic && !j.a.sleeping) || (j.b.dynamic && !j.b.sleeping));
    for (const joint of joints) joint.prepare(h);
    for (const c of active) warmStartContact(c);
    for (let i = 0; i < ITERATIONS; i++) {
      // Alternate the sweep direction so loads travel through long chains both ways.
      if (i & 1) for (let k = joints.length - 1; k >= 0; k--) joints[k].solve();
      else for (const joint of joints) joint.solve();
      for (const c of active) solveContact(c);
    }
    for (const joint of joints) {
      joint.finish(h);
      if (joint.broken) {
        this.broken.push(joint);
        this.removeJoint(joint);
      }
    }
    for (const c of active) if (c.fresh && c.approach > 1.2) this.recordImpact(c);
    integrate(this, h);
  }

  recordImpact(c) {
    const p = c.points[0];
    this.impacts.push({ a: c.a, b: c.b, x: p.x, y: p.y, nx: c.nx, ny: c.ny, speed: c.approach, impulse: contactImpulse(c) });
  }

  detect() {
    const previous = this.contacts;
    const next = new Map();
    // Contacts between sleeping bodies are not re-tested; they are carried over as they were.
    for (const [key, c] of previous) {
      const aIdle = !c.a.dynamic ? !c.a.kinematic : c.a.sleeping;
      const bIdle = !c.b.dynamic ? !c.b.kinematic : c.b.sleeping;
      if (aIdle && bIdle) next.set(key, c);
    }
    const pairs = findPairs(this.bodies, this.pairs);
    for (let i = 0; i < pairs.length; i += 2) {
      const a = pairs[i];
      const b = pairs[i + 1];
      const key = pairKey(a, b);
      if (this.jointIgnore.has(key)) continue;
      const manifold = collide(a, b);
      if (this.overlapIgnore.has(key)) {
        if (!manifold) this.overlapIgnore.delete(key);
        continue;
      }
      if (manifold) next.set(key, makeContact(a, b, manifold, previous.get(key)));
    }
    this.contacts = next;
    return next;
  }

  /** Total kinetic energy, used to tell when a scene has settled. */
  energy() {
    let sum = 0;
    for (const b of this.bodies) if (b.dynamic && !b.sleeping) sum += b.mass * (b.vx * b.vx + b.vy * b.vy) * 0.5;
    return sum;
  }
}
