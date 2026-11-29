// Bridge contracts: get the works truck across.
import { canyon, slab } from './terrain.js';

export const firstSpan = {
  id: 'first-span',
  name: 'First Span',
  yard: 'Bridgeworks',
  brief: 'Bridge the creek so the tipper truck reaches the flag. Drag beams end to end: ends bolt to whatever they touch.',
  tip: 'Prop the middle of the deck from the rock walls.',
  goal: { type: 'reach', who: 'truck', x: 8.5, text: 'Drive the truck to the flag' },
  budget: 700,
  par: [320, 460],
  parts: ['beam', 'plank', 'rope', 'rod', 'bolt', 'weld'],
  materials: ['wood', 'steel'],
  view: { x0: -14, y0: -7.5, x1: 13, y1: 6.5 },
  killY: 9,
  water: { x0: -7, x1: 7, y: 5.6 },
  terrain: canyon(-5, 5),
  trucks: [{ x: -9.5, y: -0.43 }],
};

export const ironCrossing = {
  id: 'iron-crossing',
  name: 'Iron Crossing',
  yard: 'Bridgeworks',
  brief: 'A loaded truck and a wide gorge. One old stone pier still stands in the middle. Make the iron hold.',
  tip: 'Deck in four lengths; strut every joint down to rock.',
  goal: { type: 'reach', who: 'truck', x: 12.5, text: 'Get the heavy truck across' },
  budget: 2400,
  par: [1450, 1800],
  parts: ['beam', 'plank', 'rope', 'rod', 'bolt', 'weld'],
  materials: ['wood', 'steel'],
  view: { x0: -18, y0: -9, x1: 17, y1: 8.5 },
  killY: 11,
  water: { x0: -11, x1: 11, y: 7.4 },
  terrain: [...canyon(-9, 9, { depth: 13 }), slab(-0.7, 2.4, 0.7, 13, 'masonry')],
  trucks: [{ x: -13.5, y: -0.43, load: 1.45 }],
};
