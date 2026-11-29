// Towers and cradles: build high, stay standing, keep the cargo whole.
import { floor, slab } from './terrain.js';

export const skyScaffold = {
  id: 'sky-scaffold',
  name: 'Sky Scaffold',
  yard: 'Towers',
  brief: 'Raise anything you like above the red line, then press play. It has to stay up there for four seconds.',
  tip: 'Wide at the base, light at the top.',
  goal: { type: 'height', y: -8, hold: 4, text: 'Stand above the 8 m line' },
  budget: 1500,
  par: [700, 1000],
  parts: ['beam', 'plank', 'block', 'wedge', 'bolt', 'weld', 'rope', 'rod'],
  materials: ['wood', 'steel', 'stone', 'glass'],
  view: { x0: -12, y0: -12, x1: 12, y1: 2.2 },
  killY: 8,
  terrain: [floor(0)],
};

export const tremorProof = {
  id: 'tremor-proof',
  name: 'Tremor Proof',
  yard: 'Towers',
  brief: 'The ground will shake hard for six seconds. Your structure must still top the line when it stops.',
  tip: 'Triangles do not fold. Bolt diagonals into the shaking slab.',
  goal: { type: 'height', y: -6, hold: 2, text: 'Survive the quake above 6 m' },
  quake: { start: 1.5, duration: 6, frequency: 1.9, speed: 1.8 },
  budget: 1500,
  par: [600, 900],
  // No blocks: a quake contract that can be won by stacking stones is no contract.
  parts: ['beam', 'plank', 'bolt', 'weld', 'rope', 'rod', 'spring'],
  materials: ['wood', 'steel'],
  view: { x0: -12, y0: -11, x1: 12, y1: 2.4 },
  killY: 8,
  terrain: [{ ...slab(-7, 0, 7, 1.4, 'deck'), quake: true }, slab(-40, 1.4, 60, 8, 'rock')],
};

export const eggshell = {
  id: 'eggshell-express',
  name: 'Eggshell Express',
  yard: 'Towers',
  brief: 'The foreman’s prize egg is about to drop nine metres. Land it in the nest bay without a crack.',
  tip: 'A balloon tied to the egg slows the fall. Too many and it never lands.',
  goal: { type: 'egg', x0: -3, x1: 3, hold: 1.2, text: 'Land the egg unbroken' },
  budget: 600,
  par: [100, 300],
  parts: ['balloon', 'plank', 'wedge', 'block', 'spring', 'bolt', 'rope'],
  materials: ['wood', 'rubber', 'ice'],
  view: { x0: -11, y0: -12.5, x1: 11, y1: 2.2 },
  killY: 8,
  terrain: [floor(0)],
  props: [{ id: -901, kind: 'egg', mat: 'egg', x: 0, y: -8.6, a: 0, w: 0.62, h: 0.8, role: 'egg', locked: true }],
};
