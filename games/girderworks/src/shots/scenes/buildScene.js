// Build mode: a half-raised tower crane with the stress forecast on and the next girder
// being dragged into place.
import { placeLink, placePart, spanPart } from '../../build/placement.js';
import { skyScaffold } from '../../levels/towerLevels.js';
import { Blueprint } from '../../parts/blueprint.js';
import { openStaged } from '../stage.js';

const LEVEL = {
  ...skyScaffold,
  parts: undefined,
  materials: undefined,
  budget: 2400,
  par: [1500, 1900],
  view: { x0: -9.5, y0: -9.6, x1: 9.5, y1: 1.2 },
};

function tower() {
  const bp = new Blueprint();
  const span = (kind, mat, x0, y0, x1, y1, joint = 'bolt') =>
    placePart(LEVEL, bp, spanPart(kind, mat, { x: x0, y: y0 }, { x: x1, y: y1 }), { joint });
  const box = (mat, x, y, w, h) => placePart(LEVEL, bp, { kind: 'block', mat, x, y, a: 0, w, h });

  box('stone', -4.75, -0.4, 1.5, 0.8);
  box('stone', -1.25, -0.4, 1.5, 0.8);
  span('beam', 'steel', -4.5, -0.8, -4, -3.4, 'weld');
  span('beam', 'steel', -1.5, -0.8, -2, -3.4, 'weld');
  span('beam', 'wood', -4, -3.4, -2, -3.4, 'weld');
  span('plank', 'wood', -4.5, -0.8, -2, -3.4);
  span('plank', 'wood', -1.5, -0.8, -4, -3.4);
  span('beam', 'wood', -4, -3.4, -3.75, -6, 'weld');
  span('beam', 'wood', -2, -3.4, -2.25, -6, 'weld');
  span('beam', 'wood', -3.75, -6, -2.25, -6, 'weld');
  span('plank', 'wood', -4, -3.4, -2.25, -6);
  // The jib, reaching out with its load, and a counterweight behind.
  span('beam', 'steel', -2.25, -6, 2.5, -6, 'weld');
  span('beam', 'wood', -3.75, -6, -6, -6, 'weld');
  box('stone', -6, -5.25, 1.25, 1.15);
  span('beam', 'wood', -3, -6, -3, -8.25, 'weld');
  placeLink(LEVEL, bp, 'rod', { x: -3, y: -8.2 }, { x: 2.4, y: -6.05 });
  placeLink(LEVEL, bp, 'rod', { x: -3, y: -8.2 }, { x: -5.8, y: -6.05 });
  box('steel', 2.4, -2.85, 0.9, 0.9);
  placeLink(LEVEL, bp, 'rope', { x: 2.4, y: -6 }, { x: 2.4, y: -3.35 });
  // Timber yard waiting on the right.
  box('wood', 5.6, -0.5, 1, 1);
  box('wood', 6.7, -0.5, 1, 1);
  box('wood', 6.15, -1.5, 1, 1);
  placePart(LEVEL, bp, { kind: 'wedge', mat: 'stone', x: 4.1, y: -0.45, a: 0, w: 1.5, h: 0.9 });
  placePart(LEVEL, bp, { kind: 'ball', mat: 'steel', x: 7.9, y: -0.55, a: 0, r: 0.55, w: 1.1, h: 1.1 });
  placePart(LEVEL, bp, { kind: 'tnt', mat: 'tnt', x: 5.6, y: -1.35, a: 0, w: 0.7, h: 0.7 });
  return bp;
}

export function buildShot(game) {
  openStaged(game, LEVEL, tower());
  game.history.past.push(game.blueprint.serialize());
  game.editor.tool = 'beam';
  game.editor.material = 'steel';
  game.options.stress = true;
  game.rebuild();
  // Mid-drag: a brace from the base towards the jib.
  game.editor.start = { x: -2, y: -3.5 };
  game.editor.updateGhost({ x: 0, y: -6 });
}
