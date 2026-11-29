// The game's state: which screen is up, the contract being worked, the design, and
// whether it is being built or tested.
import { Editor } from './build/editor.js';
import { forecastStress } from './build/forecast.js';
import { History } from './build/history.js';
import { Camera } from './camera.js';
import { starsFor } from './levels/goals.js';
import { LEVELS, SANDBOX, levelById } from './levels/levelData.js';
import { assemble } from './parts/assemble.js';
import { Blueprint } from './parts/blueprint.js';
import { Effects } from './render/effects.js';
import { Particles } from './render/particles.js';
import { TestRun } from './run/testRun.js';
import { STEP } from './physics/world.js';
import { PLAY_AREA } from './ui/layout.js';

const RESULT_DELAY = 1.3;

export class Game {
  constructor({ sfx, save, seed = 1 }) {
    this.sfx = sfx;
    this.save = save;
    this.seed = seed;
    this.screen = 'title';
    this.particles = new Particles(seed);
    this.effects = new Effects(this.particles);
    this.camera = new Camera();
    this.editor = new Editor(this);
    this.options = { grid: true, snap: true, stress: false, joint: 'bolt', gravity: true, slow: false };
    this.size = { w: 1280, h: 720 };
    this.time = 0;
    this.toast = null;
    this.result = null;
    this.helpOpen = false;
    this.level = SANDBOX;
    this.blueprint = new Blueprint();
    this.history = new History();
    this.preview = null;
    this.run = null;
    this.forecast = null;
  }

  get mode() {
    return this.run ? 'run' : 'build';
  }

  get world() {
    return this.run ? this.run.sim.world : this.preview.world;
  }

  say(text, tone = 'info') {
    this.toast = { text, tone, age: 0 };
  }

  goTo(screen) {
    if (this.run) this.stop();
    this.stopEngines();
    this.screen = screen;
    this.result = null;
    this.helpOpen = false;
  }

  openLevel(id) {
    const level = levelById(id);
    if (!level) return;
    this.level = level;
    const stored = this.save.data.designs[id];
    this.blueprint = new Blueprint(stored);
    this.history = new History();
    this.run = null;
    this.effects.reset();
    this.result = null;
    this.screen = 'yard';
    this.editor.reset(level);
    this.rebuild();
    this.frameCamera();
    this.toast = null;
  }

  openNext() {
    const index = LEVELS.indexOf(this.level);
    this.openLevel(LEVELS[(index + 1) % LEVELS.length].id);
  }

  frameCamera() {
    this.camera.frame(this.level.view, PLAY_AREA(this.size));
  }

  /** Re-creates the still preview after any change to the design. */
  rebuild({ forecast = true } = {}) {
    this.preview = assemble(this.level, this.blueprint, this.seed);
    this.preview.world.gravityOn = this.gravityOn;
    this.forecast = forecast && this.options.stress && !this.run ? forecastStress(this.level, this.blueprint) : null;
  }

  keepDesign() {
    this.save.data.designs[this.level.id] = this.blueprint.serialize();
    this.save.save();
  }

  play() {
    if (this.run) {
      this.run.paused = !this.run.paused;
      return;
    }
    this.editor.cancel();
    this.keepDesign();
    this.effects.reset();
    this.result = null;
    this.run = new TestRun(this.level, this.blueprint, { gravityOn: this.gravityOn, seed: this.seed });
  }

  /** Only the sandbox may switch gravity off: contracts are always tested under it. */
  get gravityOn() {
    return this.level.id === 'sandbox' ? this.options.gravity : true;
  }

  /** Adds a run's breakages to the lifetime totals, once. */
  tally(run) {
    if (run.tallied) return [];
    run.tallied = true;
    this.save.count(run.sim.stats);
    return this.save.awardBadges();
  }

  stop() {
    if (!this.run) return;
    const badges = this.tally(this.run);
    if (badges.length) this.say(`New badge: ${badges.map((b) => b.name).join(', ')}`);
    this.run = null;
    this.result = null;
    this.editor.cancel();
    this.effects.reset();
    this.stopEngines();
    this.rebuild();
  }

  stopEngines() {
    this.sfx.engines(0, 0);
  }

  stepOnce() {
    if (!this.run) this.play();
    this.run.paused = true;
    this.advance();
  }

  toggle(option) {
    if (option === 'joint') {
      const order = ['bolt', 'weld', 'none'];
      this.options.joint = order[(order.indexOf(this.options.joint) + 1) % order.length];
      this.say(this.options.joint === 'none' ? 'Auto-joints off' : `Girder ends will ${this.options.joint}`);
      return;
    }
    if (option === 'gravity' && this.level.id !== 'sandbox') {
      this.say('Contracts are tested under gravity. Try the sandbox.', 'bad');
      return;
    }
    this.options[option] = !this.options[option];
    if (option === 'gravity') {
      this.world.gravityOn = this.options.gravity;
      for (const body of this.world.bodies) body.wake();
      this.say(this.options.gravity ? 'Gravity on' : 'Gravity off');
    }
    if (option === 'stress' && !this.run) this.rebuild();
  }

  undo() {
    if (!this.run && this.history.undo(this.blueprint)) this.edited('remove');
  }

  redo() {
    if (!this.run && this.history.redo(this.blueprint)) this.edited('place');
  }

  clearDesign() {
    if (this.run) this.stop();
    if (!this.blueprint.parts.length && !this.blueprint.links.length) return;
    this.history.record(this.blueprint);
    this.blueprint.clear();
    this.edited('remove');
    this.say('Yard cleared. Ctrl+Z brings it back.');
  }

  edited(sound) {
    this.editor.selected = null;
    this.rebuild();
    this.keepDesign();
    if (sound) this.sfx.play(sound);
  }

  /** One fixed simulation step of the current run, with its effects and sounds. */
  advance() {
    const run = this.run;
    for (const event of run.step()) {
      this.effects.handle(event);
      this.sfx.handle(event);
    }
    this.effects.ambient(run.sim, STEP);
    if (run.status !== 'running' && run.settled >= RESULT_DELAY && !run.reported) this.finish(run);
  }

  finish(run) {
    run.reported = true;
    const won = run.status === 'won';
    const stars = won ? starsFor(this.level, run.cost) : 0;
    if (won) this.save.recordWin(this.level.id, stars, run.cost);
    const badges = this.tally(run);
    this.result = { won, stars, cost: run.cost, reason: run.tracker.reason, time: run.sim.time, badges };
    this.sfx.play(won ? 'win' : 'lose');
    this.stopEngines();
  }

  /** Called once per display frame with the fixed steps that are due. */
  tick(steps) {
    this.time += STEP;
    this.sfx.frame();
    if (this.toast && (this.toast.age += STEP) > 2.6) this.toast = null;
    if (this.screen !== 'yard') return;
    const run = this.run;
    if (run && !run.paused && !this.helpOpen) {
      for (let i = 0; i < steps; i++) this.advance();
      const { motors, rockets } = run.engineCounts();
      if (!this.result) this.sfx.engines(motors, rockets);
    } else {
      if (!run) this.effects.ambient(null, STEP);
      this.stopEngines();
    }
    this.camera.shake(this.effects.trauma, this.time);
  }
}
