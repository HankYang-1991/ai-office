// Demolition: Fort Grum a fraction of a second after the charges inside it go off.
import { fortGrum } from '../../levels/demolitionLevels.js';
import { DESIGNS } from '../designs.js';
import { advance, openStaged } from '../stage.js';

const LEVEL = { ...fortGrum, view: { x0: -7, y0: -8.6, x1: 11, y1: 1.2 } };

export function demolishShot(game) {
  openStaged(game, LEVEL, DESIGNS['fort-grum'](fortGrum));
  game.editor.tool = 'tnt';
  game.options.grid = false;
  game.play();
  // Fire them by hand, west to east, so the last charge is still burning its fuse.
  const { sim } = game.run;
  sim.fused = true;
  const charges = sim.world.bodies.filter((b) => b.explosive).sort((a, b) => a.x - b.x);
  [0.25, 0.48, 0.74].forEach((delay, i) => sim.fuse(charges[i], delay));
  advance(game, 51);
  game.camera.shakeX = 0;
  game.camera.shakeY = 0;
  game.effects.flash = 0.08;
}
