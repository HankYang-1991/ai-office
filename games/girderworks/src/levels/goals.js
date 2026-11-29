// Watches a running simulation and decides whether the contract has been met or lost.

/** Applies a level's timed charges, earthquake and wind before each step. */
export function driveEnvironment(level, sim) {
  if (level.autofuse && !sim.fused && sim.time >= 0.6) {
    sim.fused = true;
    sim.detonateAll();
  }
  if (level.quake) {
    const { start, duration, frequency, speed } = level.quake;
    const t = sim.time - start;
    const active = t >= 0 && t < duration;
    for (const body of sim.world.bodies) {
      if (!body.quake) continue;
      body.vx = active ? speed * Math.cos(t * frequency * Math.PI * 2) * Math.min(1, t) : 0;
      if (!active && body.home !== undefined) body.vx = (body.home - body.x) * 3;
      body.home ??= body.x;
    }
    sim.quaking = active;
  }
  if (level.wind) {
    for (const body of sim.world.bodies) {
      if (body.dynamic && body.lift && body.vx < level.wind) body.vx += level.wind * 1.4 * (1 / 60);
    }
  }
}

function inZone(body, zone) {
  return body.x > zone.x0 && body.x < zone.x1 && body.y > zone.y0 && body.y < zone.y1;
}

function speedOf(body) {
  return Math.hypot(body.vx, body.vy);
}

/** Highest point (smallest y) reached by the player's own parts that are nearly at rest. */
export function structureTop(world, blueprint) {
  const own = new Set(blueprint.parts.filter((p) => p.kind !== 'balloon').map((p) => p.id));
  let top = Infinity;
  for (const body of world.bodies) {
    if (own.has(body.partId) && speedOf(body) < 1.2) top = Math.min(top, body.minY);
  }
  return top;
}

/** Whole parts and big lumps still above the line; small rubble does not count. */
function targetsStanding(world, goal) {
  return world.bodies.filter((b) => b.role === 'target' && b.y < goal.line && (!b.debris || b.mass > 200)).length;
}

function targetsIntact(world) {
  return world.bodies.filter((b) => b.role === 'target' && !b.debris).length;
}

export class GoalTracker {
  constructor(level, run) {
    this.level = level;
    this.goal = level.goal;
    this.run = run; // { sim, blueprint, vehicles }
    this.held = 0;
    this.quiet = 0;
    this.status = 'running';
    this.reason = '';
    this.progress = '';
    this.total = this.goal.type === 'shatter' ? targetsIntact(run.sim.world) : run.sim.world.bodies.filter((b) => b.role === 'target').length;
  }

  win() {
    this.status = 'won';
  }

  lose(reason) {
    this.status = 'lost';
    this.reason = reason;
  }

  holdFor(condition, dt) {
    this.held = condition ? this.held + dt : 0;
    if (this.held > this.goal.hold || (condition && !this.goal.hold)) this.win();
  }

  update(dt) {
    if (this.status !== 'running') return this.status;
    const { sim, blueprint, vehicles } = this.run;
    const { world } = sim;
    const goal = this.goal;
    const time = sim.time;
    this.quiet = world.energy() < 60 && !sim.fuses.length ? this.quiet + dt : 0;

    switch (goal.type) {
      case 'reach': {
        if (goal.who === 'truck') {
          const cab = vehicles[0]?.chassis;
          if (!cab || cab.removed || cab.y > 3.5) this.lose('The truck went into the gorge.');
          else if (cab.x > goal.x) this.win();
          else if (time > 45) this.lose('The truck never made it.');
          else this.progress = `${Math.max(0, goal.x - cab.x).toFixed(1)} m to the flag`;
        } else {
          // Only engines that set off from behind the start line count.
          const startLine = this.level.startLine ?? Infinity;
          const motors = new Set(blueprint.parts.filter((p) => (p.kind === 'motor' || p.kind === 'thruster') && p.x <= startLine).map((p) => p.id));
          const lead = Math.max(-Infinity, ...world.bodies.filter((b) => motors.has(b.partId)).map((b) => b.x));
          if (!motors.size) this.lose('A cart needs a motor wheel.');
          else if (lead > goal.x) this.win();
          else if (time > 30) this.lose('The cart stalled short of the flag.');
          else this.progress = `${Math.max(0, goal.x - lead).toFixed(1)} m to the flag`;
        }
        break;
      }
      case 'height': {
        const top = structureTop(world, blueprint);
        const quake = this.level.quake;
        const waiting = quake && time < quake.start + quake.duration;
        this.progress = top === Infinity ? 'Nothing built yet' : `Height ${(-top).toFixed(1)} m of ${(-goal.y).toFixed(0)} m`;
        if (waiting) this.progress = `Quake! ${this.progress}`;
        this.holdFor(!waiting && top <= goal.y, dt);
        const settleBy = quake ? quake.start + quake.duration + 6 : 12;
        if (this.status === 'running' && time > settleBy) this.lose('It did not stay above the line.');
        break;
      }
      case 'egg': {
        const egg = world.bodies.find((b) => b.role === 'egg' && !b.debris);
        if (sim.eggBroken || !egg) this.lose('Scrambled.');
        else {
          this.holdFor(egg.x > goal.x0 && egg.x < goal.x1 && egg.y > -1.6 && speedOf(egg) < 0.35, dt);
          this.progress = `Egg ${Math.max(0, -egg.y).toFixed(1)} m up at ${speedOf(egg).toFixed(1)} m/s`;
          if (this.status === 'running' && time > 25) this.lose('The egg never came to rest in the nest.');
        }
        break;
      }
      case 'zone': {
        const item = world.bodies.find((b) => b.role === goal.who && !b.debris);
        if (!item) this.lose('The cargo was lost.');
        else {
          this.holdFor(inZone(item, goal.zone), dt);
          this.progress = goal.who === 'payload' ? 'Watch the shot fly' : 'Cargo en route';
          if (this.status === 'running' && (time > 22 || (time > 6 && this.quiet > 2.5))) this.lose('It missed the target.');
        }
        break;
      }
      case 'topple':
      case 'shatter': {
        const left = goal.type === 'topple' ? targetsStanding(world, goal) : targetsIntact(world);
        this.progress = `${left} pieces still ${goal.type === 'topple' ? 'above the line' : 'whole'} (allowed ${goal.allow})`;
        this.holdFor(left <= goal.allow && time > 0.5, dt);
        if (this.status === 'running' && (time > goal.limit || (time > 4 && this.quiet > 2))) this.lose(`${left} pieces still ${goal.type === 'topple' ? 'standing' : 'whole'}.`);
        break;
      }
      default:
        break;
    }
    return this.status;
  }
}

/** One to three stars, by how much of the budget the winning design used. */
export function starsFor(level, cost) {
  if (cost <= level.par[0]) return 3;
  if (cost <= level.par[1]) return 2;
  return 1;
}
