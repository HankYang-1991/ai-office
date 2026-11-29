// ?shot=<name>&seed=<n> sets up a staged scene with the game's own parts and advances the
// simulation a fixed number of steps, then holds that frame.
import { buildShot } from './scenes/buildScene.js';
import { coverShot } from './scenes/coverScene.js';
import { demolishShot } from './scenes/demolishScene.js';
import { levelsShot } from './scenes/levelsScene.js';

const SCENES = {
  cover: coverShot,
  build: buildShot,
  demolish: demolishShot,
  levels: levelsShot,
};

export function stageShot(game, name) {
  (SCENES[name] ?? coverShot)(game);
}

/** Puts a level on screen with a given design, without touching saved games. */
export function openStaged(game, level, blueprint) {
  game.openLevel(level.id);
  game.level = level;
  game.blueprint = blueprint;
  game.rebuild();
  game.frameCamera();
}

/** Runs `steps` fixed steps of the current test, effects and all. */
export function advance(game, steps) {
  for (let i = 0; i < steps; i++) {
    game.time += 1 / 60;
    game.advance();
  }
}
