// Free Sandbox: every part, no budget, a yard with something to build on and break.
import { slab } from './terrain.js';
import { crate, pyramid, tnt, plank, block } from './structures.js';

export const sandbox = {
  id: 'sandbox',
  name: 'Free Sandbox',
  yard: 'Yard',
  brief: 'No orders, no budget. Build, break, launch, repeat. Press play, then drag things with the hand.',
  goal: { type: 'free', text: 'Build anything' },
  budget: Infinity,
  par: [0, 0],
  view: { x0: -17, y0: -12.5, x1: 17, y1: 3 },
  killY: 12,
  water: { x0: 9.5, x1: 15, y: 2.4 },
  terrain: [
    slab(-40, 0, 10, 9, 'grass'),
    slab(14.5, 0, 60, 9, 'grass'),
    slab(10, 4.5, 14.5, 9, 'rock'),
    { style: 'grass', points: [[-17, 0], [-17, -3.2], [-11, 0]] },
  ],
  props: [
    ...pyramid(6, 0, 4, 0.8),
    tnt(8.6, -0.35),
    block('stone', -7.5, -0.6, 1.2, 1.2),
    crate(-5.6, -0.4, 0.8),
    plank('wood', -6.2, -1.32, 3.4, 0.24),
  ],
};
