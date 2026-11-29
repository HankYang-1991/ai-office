// The in-yard screen furniture: bars, work-order card, stress legend and notices.
import { stressColor } from '../render/jointArt.js';
import { BOTTOM_BAR, LEFT_BAR, PLAY_AREA, RIGHT_BAR, TOP_BAR } from './layout.js';
import { drawMaterials, drawSwitches, drawWorksLog } from './sidebars.js';
import { COLORS } from './theme.js';
import { drawToolbar } from './toolbar.js';
import { drawTopBar } from './topBar.js';

function workOrder(ui, game) {
  const { level, blueprint, run } = game;
  if (run || blueprint.parts.length > 0) return;
  const area = PLAY_AREA(game.size);
  const w = Math.min(620, area.w - 30);
  const x = area.x + (area.w - w) / 2;
  const y = TOP_BAR + 12;
  ui.box(x, y, w, 80, 'rgba(248,238,214,0.95)', 6, '#8a6a32', 2);
  ui.text('WORK ORDER', x + 14, y + 15, { size: 12, weight: 900, color: '#a5461f' });
  ui.wrap(level.brief, x + 14, y + 34, w - 28, 17, { size: 13.5, weight: 600, color: '#2c2110' });
  if (level.tip) ui.text(`Foreman's tip: ${level.tip}`, x + w - 14, y + 15, { size: 12, weight: 700, color: '#5a4521', align: 'right', max: w - 130 });
}

function stressLegend(ui, game) {
  if (!game.options.stress) return;
  const x = game.size.w - RIGHT_BAR - 238;
  const y = game.size.h - BOTTOM_BAR - 46;
  ui.box(x, y, 228, 38, COLORS.panel, 8, COLORS.panelEdge);
  ui.text(game.run ? 'LIVE STRESS' : 'STRESS FORECAST', x + 10, y + 11, { size: 11, weight: 900, color: COLORS.brass });
  for (let i = 0; i < 40; i++) {
    ui.ctx.fillStyle = stressColor(i / 39);
    ui.ctx.fillRect(x + 10 + i * 5.2, y + 20, 5.4, 9);
  }
  ui.text('0', x + 132, y + 11, { size: 10, color: COLORS.inkDim });
  ui.text('SNAP 100%', x + 218, y + 11, { size: 10, align: 'right', color: COLORS.bad });
}

function notice(ui, game) {
  const { toast } = game;
  if (!toast) return;
  const w = ui.measure(toast.text, 16, 800) + 36;
  const x = (game.size.w - w) / 2;
  const y = game.size.h - BOTTOM_BAR - 50;
  ui.ctx.globalAlpha = Math.min(1, (2.6 - toast.age) * 2);
  ui.box(x, y, w, 36, toast.tone === 'bad' ? '#7a2a22' : '#1c2842', 18, toast.tone === 'bad' ? '#ff8d80' : COLORS.brass, 2);
  ui.text(toast.text, game.size.w / 2, y + 19, { size: 16, weight: 800, align: 'center' });
  ui.ctx.globalAlpha = 1;
}

export function drawHud(ui, game) {
  drawTopBar(ui, game);
  drawMaterials(ui, game);
  drawSwitches(ui, game);
  drawWorksLog(ui, game);
  workOrder(ui, game);
  stressLegend(ui, game);
  drawToolbar(ui, game);
  notice(ui, game);
  if (!game.run) {
    ui.text('BUILD MODE  ·  Q/E turn  ·  right-drag pan  ·  wheel zoom', LEFT_BAR + 6, game.size.h - BOTTOM_BAR - 12, { size: 12, color: '#fff6df', shadow: true });
  }
}
