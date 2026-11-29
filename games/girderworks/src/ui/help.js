// The controls card (H).
import { COLORS } from './theme.js';

const CONTROLS = [
  ['Left mouse', 'Place, drag to size, select'],
  ['Right / middle drag', 'Pan the yard (arrows too)'],
  ['Wheel', 'Zoom on the cursor'],
  ['1 – 0', 'Beam … Spring'],
  ['B  V  T  Y  U', 'Bolt, Weld, TNT, Thruster, Balloon'],
  ['S  A  D', 'Select, Grab, Erase'],
  ['Q / E', 'Turn the part 15°'],
  ['F', 'Flip a wedge'],
  ['Tab', 'Next material'],
  ['Del', 'Remove the selected part'],
  ['Ctrl+Z / Ctrl+Y', 'Undo / redo'],
  ['C (twice)', 'Clear the design'],
  ['Space', 'Play / pause'],
  ['Enter', 'Reset to the build'],
  ['.  /  K', 'Single step / slow motion'],
  ['X', 'Fire every charge (sandbox)'],
  ['R', 'Reverse your motors'],
  ['G N Z J L M', 'Grid, snap, stress, joints, gravity, sound'],
  ['Esc', 'Back'],
];

const TIPS = [
  'Girder ends bolt to whatever they touch, rock included. Bolts hinge: triangles hold, squares fold.',
  'Set Joints to WELD (J) for rigid corners. Welds cost nothing extra on girder ends but take more load.',
  'Stress view forecasts the load on every joint before you press play. Red joints will snap.',
  'Wheels and motors pin to the part under them. Thrusters weld on and push where the nose points.',
  'Timber is cheap, steel is strong, stone is heavy, glass is brittle, rubber bounces, ice slides.',
  'Cheaper winning designs earn more stars.',
];

export function drawHelp(ui, game) {
  if (!game.helpOpen) return;
  const { w, h } = game.size;
  ui.ctx.fillStyle = 'rgba(8,10,18,0.68)';
  ui.ctx.fillRect(0, 0, w, h);
  ui.block(0, 0, w, h);
  const pw = 900;
  const ph = 530;
  const x = (w - pw) / 2;
  const y = (h - ph) / 2;
  ui.box(x, y, pw, ph, COLORS.panel, 16, COLORS.brass, 3);
  ui.text('HOW TO PLAY', x + 28, y + 34, { size: 26, weight: 900, color: COLORS.brass });
  CONTROLS.forEach(([key, what], i) => {
    const ry = y + 74 + i * 23;
    ui.text(key, x + 28, ry, { size: 13.5, weight: 900, color: COLORS.sky });
    ui.text(what, x + 180, ry, { size: 13.5, weight: 600 });
  });
  let ty = y + 76;
  for (const tip of TIPS) {
    ui.text('▸', x + 492, ty, { size: 14, color: COLORS.brass });
    const rows = ui.wrap(tip, x + 510, ty, 362, 20, { size: 14, weight: 600 });
    ty += rows * 20 + 18;
  }
  ui.button(x + pw - 176, y + ph - 60, 150, 42, { onClick: () => (game.helpOpen = false), label: 'Got it (H)', active: true, size: 16 });
}
