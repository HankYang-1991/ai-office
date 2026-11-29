// The verdict on a contract test: stars, cost and where to go next.
import { BOTTOM_BAR, TOP_BAR } from './layout.js';
import { COLORS } from './theme.js';

export function drawResults(ui, game) {
  const { result, level, size } = game;
  if (!result) return;
  const w = 480;
  const h = 268 + (result.badges.length ? 30 : 0);
  const x = (size.w - w) / 2;
  const y = TOP_BAR + (size.h - TOP_BAR - BOTTOM_BAR - h) / 2;
  ui.ctx.fillStyle = 'rgba(8,10,18,0.35)';
  ui.ctx.fillRect(0, TOP_BAR, size.w, size.h - TOP_BAR - BOTTOM_BAR);
  ui.panel(x, y, w, h, 16);
  ui.box(x + 6, y + 6, w - 12, 54, result.won ? '#23663a' : '#7a2a22', 11);
  ui.text(result.won ? 'CONTRACT COMPLETE' : 'CONTRACT FAILED', x + w / 2, y + 34, { size: 28, weight: 900, align: 'center', shadow: true });
  if (result.won) {
    for (let i = 0; i < 3; i++) ui.star(x + w / 2 + (i - 1) * 84, y + 108 - (i === 1 ? 10 : 0), 36, i < result.stars);
    ui.text(`Spent $${result.cost} of $${level.budget}`, x + w / 2, y + 166, { size: 17, align: 'center' });
    const next = result.stars === 3 ? 'Three-star build. The foreman is speechless.' : `Spend $${level.par[result.stars === 2 ? 0 : 1]} or less for another star.`;
    ui.text(next, x + w / 2, y + 190, { size: 13, align: 'center', color: COLORS.brass });
  } else {
    ui.text(result.reason, x + w / 2, y + 104, { size: 19, align: 'center' });
    ui.wrap(level.tip ?? '', x + w / 2, y + 140, w - 60, 20, { size: 14, weight: 600, align: 'center', color: COLORS.brass });
    ui.text('Switch on stress view (Z) to find the weak joint.', x + w / 2, y + 190, { size: 13, align: 'center', color: COLORS.inkDim });
  }
  if (result.badges.length) {
    ui.text(`★ New badge: ${result.badges.map((b) => b.name).join(', ')}`, x + w / 2, y + 216, { size: 14, align: 'center', color: COLORS.good, max: w - 30 });
  }
  const by = y + h - 58;
  ui.button(x + 16, by, 144, 42, { onClick: () => game.stop(), label: result.won ? 'Improve it' : 'Rebuild', size: 15 });
  ui.button(x + 168, by, 144, 42, { onClick: () => game.goTo('levels'), label: 'Board', size: 15 });
  ui.button(x + 320, by, 144, 42, { onClick: () => game.openNext(), label: 'Next ›', size: 15, active: result.won });
}
