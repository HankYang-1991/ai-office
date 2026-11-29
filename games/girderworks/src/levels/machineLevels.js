// Contraptions: catapults, carts, balloons and rockets.
import { floor, ramp, slab } from './terrain.js';
import { block, crate, plank } from './structures.js';

export const counterweight = {
  id: 'counterweight',
  name: 'Counterweight',
  yard: 'Machines',
  brief: 'Fling the iron shot into the hopper by dropping weight on the short end of the throwing arm.',
  tip: 'Hang a stone block high above the right end, then press play.',
  goal: { type: 'zone', who: 'payload', zone: { x0: 3, y0: -4.2, x1: 7.4, y1: -1.2 }, hold: 0, text: 'Throw the shot into the hopper' },
  budget: 700,
  par: [180, 300],
  parts: ['block', 'ball', 'wedge'],
  materials: ['stone', 'steel', 'wood'],
  view: { x0: -12, y0: -11.5, x1: 11, y1: 2.2 },
  killY: 8,
  terrain: [
    floor(0),
    { style: 'masonry', points: [[-3.1, -1.25], [-2.6, 0], [-3.6, 0]] },
    slab(2.6, -1.2, 3, 0, 'masonry'),
    slab(7.4, -3, 7.8, 0, 'masonry'),
  ],
  props: [
    plank('wood', -4.6, -1.4, 7.2, 0.3, { id: -910, density: 160 }),
    block('wood', -8.05, -1.75, 0.18, 0.4, { id: -911, density: 100 }),
    { id: -912, kind: 'ball', mat: 'steel', x: -7.6, y: -1.95, r: 0.4, density: 260, role: 'payload', locked: true },
  ],
  links: [
    { kind: 'bolt', a: null, b: -910, ax: -3.1, ay: -1.3, strength: Infinity },
    { kind: 'weld', a: -910, b: -911, ax: -8.05, ay: -1.5, strength: Infinity },
  ],
};

export const hillHauler = {
  id: 'hill-hauler',
  name: 'Hill Hauler',
  yard: 'Machines',
  brief: 'Build a cart that climbs the spoil heap. A frame, two motor wheels and a little thought.',
  tip: 'Plank for the frame, then a motor at each end.',
  goal: { type: 'reach', who: 'cart', x: 9, ground: -3.4, text: 'Drive a cart to the summit' },
  startLine: -3.5,
  budget: 1200,
  par: [520, 800],
  parts: ['plank', 'beam', 'block', 'wheel', 'motor', 'bolt', 'weld', 'rod', 'ball', 'thruster'],
  materials: ['wood', 'steel', 'rubber'],
  view: { x0: -15, y0: -10, x1: 14, y1: 3 },
  killY: 9,
  terrain: [floor(0), ramp(-3, 0, 6, -3.4, 0), slab(6, -3.4, 15, 0)],
};

export const balloonFreight = {
  id: 'balloon-freight',
  name: 'Balloon Freight',
  yard: 'Machines',
  brief: 'Send the parts crate up to the high gantry. A steady easterly wind will do the steering.',
  tip: 'Lift slowly and the wind carries it in. Too fast and it sails over.',
  goal: { type: 'zone', who: 'cargo', zone: { x0: 3.5, y0: -10.5, x1: 10, y1: -6 }, hold: 0, text: 'Float the crate to the bay' },
  wind: 1.75,
  budget: 900,
  par: [450, 630],
  parts: ['balloon', 'block', 'plank', 'rope'],
  materials: ['wood'],
  view: { x0: -12, y0: -12.5, x1: 13, y1: 2.2 },
  killY: 8,
  terrain: [floor(0), slab(3.5, -6, 14, -5.2, 'deck'), slab(10, -10.5, 10.6, -6, 'masonry'), slab(11.6, -5.2, 12.4, 0, 'masonry')],
  props: [crate(-5, -0.5, 1, { id: -920, role: 'cargo', density: 161 })],
};

export const rocketPost = {
  id: 'rocket-post',
  name: 'Rocket Post',
  yard: 'Machines',
  brief: 'The mail must clear the boiler wall. Strap rocket pods to the parcel and point them well.',
  tip: 'Tilt the nose with E before placing. Centre the pod or the parcel tumbles.',
  goal: { type: 'zone', who: 'cargo', zone: { x0: 3, y0: -2.4, x1: 11, y1: 0 }, hold: 0, text: 'Post it over the wall' },
  budget: 800,
  par: [200, 420],
  parts: ['thruster', 'balloon', 'plank', 'wedge', 'block'],
  materials: ['wood', 'rubber'],
  view: { x0: -13, y0: -12, x1: 13, y1: 2.2 },
  killY: 8,
  terrain: [floor(0), slab(-0.6, -4.5, 0.6, 0, 'masonry'), slab(11, -3, 11.8, 0, 'masonry')],
  props: [crate(-6, -0.5, 1, { id: -930, role: 'cargo', density: 130, look: 'parcel' })],
};
