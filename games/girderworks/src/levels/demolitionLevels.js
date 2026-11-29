// Demolition orders: bring it down, all of it.
import { floor, slab } from './terrain.js';
import { crate, fortress, glasshouse, stack, tnt } from './structures.js';

export const wreckersSwing = {
  id: 'wreckers-swing',
  name: 'Wrecker’s Swing',
  yard: 'Demolition',
  brief: 'No powder today. Hang a heavy ball from the crane jib and let it swing through the condemned stack.',
  tip: 'Place a big steel ball level with the jib, far to the left. Rope it to the jib tip.',
  goal: { type: 'topple', line: -2.9, allow: 0, hold: 0.5, limit: 14, text: 'Drop every piece below the line' },
  budget: 900,
  par: [380, 560],
  parts: ['ball', 'rope', 'block', 'wedge', 'plank'],
  materials: ['steel', 'stone', 'wood'],
  view: { x0: -12.5, y0: -12, x1: 12, y1: 2.2 },
  killY: 8,
  terrain: [floor(0), slab(-1.5, -9.8, 1.2, -9.2, 'iron'), slab(-12.4, -12, -11.8, 0, 'iron')],
  props: stack(4.8, 0, 4),
};

export const fortGrum = {
  id: 'fort-grum',
  name: 'Fall of Fort Grum',
  yard: 'Demolition',
  brief: 'The old fort is condemned. You have three charges. Leave nothing standing above the line.',
  tip: 'Charges inside the walls do far more than charges outside.',
  goal: { type: 'topple', line: -2.6, allow: 1, hold: 0.5, limit: 12, text: 'Level the fort below the line' },
  budget: 450,
  par: [300, 450],
  limits: { tnt: 3 },
  autofuse: true,
  parts: ['tnt'],
  materials: ['wood'],
  view: { x0: -12, y0: -10.5, x1: 13, y1: 2.2 },
  killY: 8,
  terrain: [floor(0)],
  props: fortress(2, 0),
};

export const glassGauntlet = {
  id: 'glass-gauntlet',
  name: 'Glasshouse Gauntlet',
  yard: 'Demolition',
  brief: 'Smash every pane and ice shelf in the abandoned conservatory with one charge and whatever you can drop.',
  tip: 'One charge low down, something heavy dropped from high up.',
  goal: { type: 'shatter', allow: 4, hold: 0.5, limit: 12, text: 'Break the conservatory' },
  budget: 600,
  par: [250, 420],
  limits: { tnt: 1 },
  autofuse: true,
  parts: ['tnt', 'ball', 'block'],
  materials: ['stone', 'steel'],
  view: { x0: -12, y0: -12.5, x1: 12, y1: 2.2 },
  killY: 8,
  terrain: [floor(0)],
  props: [...glasshouse(1, 0), tnt(7.4, -0.35), crate(-6, -0.5)],
};
