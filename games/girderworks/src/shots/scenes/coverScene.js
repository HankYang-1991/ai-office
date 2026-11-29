// Cover: the heavy truck half-way over a timber-and-steel bridge as a charge on the old
// pier takes the middle out from under it.
import { draftPart, placePart, spanPart } from '../../build/placement.js';
import { ironCrossing } from '../../levels/bridgeLevels.js';
import { Blueprint } from '../../parts/blueprint.js';
import { advance, openStaged } from '../stage.js';

const LEVEL = {
  ...ironCrossing,
  parts: undefined,
  materials: undefined,
  budget: 3200,
  par: [2300, 2700],
  view: { x0: -10.8, y0: -6.6, x1: 10.8, y1: 5.4 },
  goal: { type: 'reach', who: 'truck', x: 9.15, text: 'Get the heavy truck across' },
  water: { x0: -11, x1: 11, y: 4.5 },
  trucks: [{ x: -7.4, y: -0.43, load: 1.2 }],
};

function bridge() {
  const bp = new Blueprint();
  const span = (kind, mat, x0, y0, x1, y1) => placePart(LEVEL, bp, spanPart(kind, mat, { x: x0, y: y0 }, { x: x1, y: y1 }));
  const deck = [-9.2, -4.6, 0, 4.6, 9.2];
  for (let i = 0; i < 4; i++) span('beam', 'wood', deck[i], 0.18, deck[i + 1], 0.18);
  span('beam', 'steel', 0, 3, 0, 0.18);
  span('beam', 'steel', -8.8, 3.4, -4.6, 0.18);
  span('beam', 'steel', 8.8, 3.4, 4.6, 0.18);
  span('beam', 'wood', -0.5, 2.6, -4.6, 0.18);
  span('beam', 'wood', 0.5, 2.6, 4.6, 0.18);
  // Handrail posts and top rail on the far side.
  for (const x of [2.3, 4.6, 6.9]) span('plank', 'wood', x, 0.1, x, -1.9);
  span('plank', 'wood', 2.3, -1.9, 4.6, -1.9);
  span('plank', 'wood', 4.6, -1.9, 6.9, -1.9);
  placePart(LEVEL, bp, draftPart('tnt', 'wood', { x: 2.4, y: -0.4 }, { x: 2.4, y: -0.4 }));
  return bp;
}

export function coverShot(game) {
  openStaged(game, LEVEL, bridge());
  game.editor.tool = 'tnt';
  game.editor.material = 'steel';
  game.options.grid = false;
  game.play();
  advance(game, 176);
  const charge = game.run.sim.world.bodies.find((b) => b.explosive);
  if (charge) game.run.sim.fuse(charge, 0.02);
  advance(game, 26);
  game.camera.shakeX = 0;
  game.camera.shakeY = 0;
  game.effects.flash = 0.12;
}
