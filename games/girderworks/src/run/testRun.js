// One press of play: a fresh simulation of the design, watched by the contract's goal.
import { GoalTracker, driveEnvironment } from '../levels/goals.js';
import { assemble } from '../parts/assemble.js';
import { STEP } from '../physics/world.js';
import { Simulation } from '../sim/simulation.js';

export class TestRun {
  constructor(level, blueprint, { gravityOn = true, seed = 1 } = {}) {
    const { world, vehicles } = assemble(level, blueprint, seed);
    world.gravityOn = gravityOn;
    this.level = level;
    this.sim = new Simulation(world, { killY: level.killY });
    this.tracker = new GoalTracker(level, { sim: this.sim, blueprint, vehicles });
    this.vehicles = vehicles;
    this.cost = blueprint.cost();
    this.spawnId = 100000;
    this.settled = 0; // seconds since the contract was decided
    this.reported = false;
    this.paused = false;
  }

  /** Advances one fixed step and returns what happened in it. */
  step() {
    driveEnvironment(this.level, this.sim);
    this.sim.step(STEP);
    if (this.tracker.update(STEP) !== 'running') this.settled += STEP;
    return this.sim.drain();
  }

  get status() {
    return this.tracker.status;
  }

  reverseMotors() {
    for (const joint of this.sim.world.joints) {
      if (joint.kind === 'axle' && joint.a.role !== 'vehicle' && joint.motorSpeed) {
        joint.motorSpeed = -joint.motorSpeed;
        joint.a.wake();
        joint.b.wake();
      }
    }
  }

  engineCounts() {
    let motors = 0;
    let rockets = 0;
    for (const joint of this.sim.world.joints) if (joint.kind === 'axle' && joint.motorSpeed && !joint.b.sleeping) motors++;
    for (const body of this.sim.world.bodies) if (body.firing) rockets++;
    return { motors, rockets };
  }

  /** The largest joint load right now, 0..1 of breaking strength. */
  peakStress() {
    let peak = 0;
    for (const joint of this.sim.world.joints) {
      if (joint.breakForce !== Infinity && joint.kind !== 'axle' && joint.kind !== 'grab') peak = Math.max(peak, joint.stress);
    }
    return Math.min(1, peak);
  }
}
