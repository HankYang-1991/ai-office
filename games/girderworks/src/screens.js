// Draws whichever screen is up.
import { renderWorld } from './render/renderer.js';
import { drawHelp } from './ui/help.js';
import { drawHud } from './ui/hud.js';
import { drawLevelSelect } from './ui/levelSelect.js';
import { drawResults } from './ui/results.js';
import { drawTitle } from './ui/titleScreen.js';

function yardScene(game) {
  const { editor, run, options, blueprint } = game;
  const world = game.world;
  const selected = editor.selected && !run ? world.bodies.find((b) => b.partId === editor.selected) : null;
  return {
    camera: game.camera,
    level: game.level,
    world,
    particles: game.particles,
    time: game.time,
    scorches: run?.sim.scorches,
    flash: game.effects.flash,
    grid: options.grid && !run,
    stress: options.stress,
    forecast: run ? null : game.forecast,
    ghost: editor.ghost,
    marker: editor.marker,
    selected: blueprint.part(editor.selected) ? selected : null,
  };
}

export function drawScreen(ui, game, scale) {
  const ctx = ui.ctx;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  if (game.screen === 'title') drawTitle(ui, game, scale);
  else if (game.screen === 'levels') drawLevelSelect(ui, game);
  else {
    renderWorld(ctx, scale, game.size, yardScene(game));
    drawHud(ui, game);
    drawResults(ui, game);
  }
  drawHelp(ui, game);
}
