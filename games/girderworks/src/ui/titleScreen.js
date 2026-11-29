// The opening screen: name plate and menu over a truck crossing a bridge, on a loop.
import { Camera } from '../camera.js';
import { firstSpan } from '../levels/bridgeLevels.js';
import { renderWorld } from '../render/renderer.js';
import { Particles } from '../render/particles.js';
import { TestRun } from '../run/testRun.js';
import { DESIGNS } from '../shots/designs.js';
import { COLORS } from './theme.js';

const quiet = new Particles(3);
const camera = new Camera();
let demo = null;

export function drawTitle(ui, game, scale) {
  if (!demo || demo.sim.time > 11) demo = new TestRun(firstSpan, DESIGNS['first-span'](firstSpan));
  demo.step();
  const { w, h } = game.size;
  camera.frame({ x0: -13, x1: 13, y0: -8.5, y1: 5.5 }, { x: 0, y: 80, w, h: h - 80 });
  renderWorld(ui.ctx, scale, game.size, { camera, level: firstSpan, world: demo.sim.world, particles: quiet, time: game.time });

  const cx = w / 2;
  ui.box(cx - 330, 40, 660, 136, 'rgba(19,27,43,0.95)', 14, COLORS.brass, 4);
  for (const sx of [-1, 1]) {
    for (const y of [56, 160]) {
      ui.box(cx + sx * 312 - 6, y - 6, 12, 12, '#c9d3df', 6, '#39445a', 2);
    }
  }
  ui.text('GIRDERWORKS', cx, 99, { size: 74, weight: 900, align: 'center', color: COLORS.brass, shadow: true, max: 610 });
  ui.text('BUILD IT  ·  LOAD IT  ·  WATCH IT HOLD (OR NOT)', cx, 150, { size: 17, weight: 800, align: 'center', max: 610 });

  const menu = [
    ['CONTRACTS', () => game.goTo('levels'), true],
    ['FREE SANDBOX', () => game.openLevel('sandbox'), false],
    ['HOW TO PLAY  (H)', () => (game.helpOpen = true), false],
  ];
  menu.forEach(([label, onClick, primary], i) => {
    ui.button(cx - 150, 208 + i * 62, 300, 52, { onClick, label, size: 20, active: primary, radius: 10 });
  });
  ui.text('A physics sandbox of timber, steel and blasting powder. Mouse and keyboard.', cx, h - 28, { size: 14, align: 'center', shadow: true });
}
