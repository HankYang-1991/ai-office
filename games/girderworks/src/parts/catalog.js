// Everything the toolbar can place: how it is sized, what it costs and its default look.
import { material } from '../materials.js';

// gesture: 'span' is dragged end to end, 'box' corner to corner, 'disc' centre to rim,
// 'drop' is placed with one click, 'link' joins two points, 'joint' fastens one point.
export const PARTS = {
  beam: { name: 'Beam', hotkey: '1', gesture: 'span', thickness: 0.36, length: 3, material: 'steel', minLength: 0.8, maxLength: 7, help: 'Heavy girder. Drag end to end; ends bolt to what they touch.' },
  plank: { name: 'Plank', hotkey: '2', gesture: 'span', thickness: 0.22, length: 2.5, material: 'wood', minLength: 0.6, maxLength: 5, help: 'Thin board. Light, cheap, ideal for decks.' },
  block: { name: 'Block', hotkey: '3', gesture: 'box', w: 1, h: 1, material: 'stone', min: 0.4, max: 4, help: 'Solid block. Drag a box to size it.' },
  ball: { name: 'Ball', hotkey: '4', gesture: 'disc', r: 0.5, material: 'rubber', min: 0.25, max: 1.6, help: 'Rolling ball. Drag outwards to size it.' },
  wedge: { name: 'Wedge', hotkey: '5', gesture: 'box', w: 1.5, h: 1, material: 'wood', min: 0.4, max: 4, help: 'Ramp or chock. Rotate with Q / E.' },
  wheel: { name: 'Wheel', hotkey: '6', gesture: 'disc', r: 0.5, material: 'rubber', min: 0.3, max: 1.2, price: 60, help: 'Free wheel. Placed over a part it gets an axle.' },
  motor: { name: 'Motor', hotkey: '7', gesture: 'disc', r: 0.55, material: 'rubber', min: 0.35, max: 1.2, price: 220, help: 'Driven wheel. Spins once you press play (R reverses).' },
  rope: { name: 'Rope', hotkey: '8', gesture: 'link', price: 18, help: 'Click two points. Pulls but never pushes.' },
  rod: { name: 'Rod', hotkey: '9', gesture: 'link', price: 45, help: 'Click two points. A stiff tie that keeps its length.' },
  spring: { name: 'Spring', hotkey: '0', gesture: 'link', price: 60, help: 'Click two points. Squashes and bounces back.' },
  bolt: { name: 'Bolt', hotkey: 'b', gesture: 'joint', price: 15, help: 'Hinge the two parts under the cursor (or one to the ground).' },
  weld: { name: 'Weld', hotkey: 'v', gesture: 'joint', price: 35, help: 'Fix two parts rigidly together.' },
  tnt: { name: 'TNT', hotkey: 't', gesture: 'drop', w: 0.7, h: 0.7, material: 'tnt', price: 150, help: 'Explodes on a hard hit, nearby blast, or X while playing.' },
  thruster: { name: 'Thruster', hotkey: 'y', gesture: 'drop', w: 0.55, h: 0.75, material: 'steel', price: 200, help: 'Rocket pod. Pushes the way its nose points while playing.' },
  balloon: { name: 'Balloon', hotkey: 'u', gesture: 'drop', r: 0.6, material: 'canvas', price: 90, help: 'Lifts. Click on a part to tie it there.' },
};

export const PART_ORDER = ['beam', 'plank', 'block', 'ball', 'wedge', 'wheel', 'motor', 'rope', 'rod', 'spring', 'bolt', 'weld', 'tnt', 'thruster', 'balloon'];

export const LINK_KINDS = new Set(['rope', 'rod', 'spring']);
export const JOINT_KINDS = new Set(['bolt', 'weld']);

export function partArea(part) {
  if (part.kind === 'ball') return Math.PI * part.r * part.r;
  if (part.kind === 'wedge') return (part.w * part.h) / 2;
  return part.w * part.h;
}

/** Price of one blueprint part, in yard dollars. */
export function partCost(part) {
  const info = PARTS[part.kind];
  if (!info) return 0;
  if (info.price) return info.price;
  return Math.max(10, Math.round((partArea(part) * material(part.mat).price) / 5) * 5);
}

export function linkCost(link) {
  if (link.auto) return 0;
  const info = PARTS[link.kind];
  return info?.price ?? 0;
}
