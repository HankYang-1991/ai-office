// Contract name and objective, the budget gauge with its star marks, and the run controls.
import { starsFor } from '../levels/goals.js';
import { LEVELS } from '../levels/levelData.js';
import { drawIcon } from './icons.js';
import { TOP_BAR } from './layout.js';
import { COLORS } from './theme.js';

function budgetGauge(ui, game, x, w) {
  const { level, blueprint, run } = game;
  const cost = run ? run.cost : blueprint.cost();
  ui.box(x, 8, w, TOP_BAR - 16, COLORS.inset, 8, '#34466a');
  if (level.budget === Infinity) {
    ui.text('MATERIALS USED', x + 12, 21, { size: 11, color: COLORS.inkDim });
    ui.text(`$${cost.toLocaleString('en-US')}`, x + 12, 43, { size: 22, weight: 900, color: COLORS.brass });
    ui.text('no budget limit', x + w - 12, 43, { size: 12, color: COLORS.inkDim, align: 'right' });
    return;
  }
  const over = cost > level.budget;
  ui.text('BUDGET', x + 12, 21, { size: 11, color: COLORS.inkDim });
  ui.text(`$${cost} / $${level.budget}`, x + 66, 21, { size: 15, weight: 900, color: over ? COLORS.bad : COLORS.ink });
  const stars = starsFor(level, cost);
  for (let i = 0; i < 3; i++) ui.star(x + w - 52 + i * 19, 21, 8.5, i < stars);
  const bar = w - 24;
  ui.box(x + 12, 36, bar, 13, '#25324c', 6);
  const fill = Math.min(1, cost / level.budget) * bar;
  if (fill > 1) ui.box(x + 12, 36, fill, 13, stars === 3 ? COLORS.good : stars === 2 ? COLORS.brass : '#ff9d4d', 6);
  level.par.forEach((par, i) => {
    const px = x + 12 + (par / level.budget) * bar;
    ui.ctx.fillStyle = '#fff3d0';
    ui.ctx.fillRect(px - 1, 33, 2, 19);
    ui.text(i ? '★★' : '★★★', px - 3, 43, { size: 8, color: '#fff3d0', align: 'right', shadow: true });
  });
}

function runControls(ui, game, x) {
  const { run } = game;
  const running = run && !run.paused;
  const control = (dx, w, icon, label, onClick, active = false) => {
    ui.button(x + dx, 8, w, TOP_BAR - 16, { onClick, active });
    drawIcon(ui.ctx, icon, x + dx + w / 2, 24, 22);
    ui.text(label, x + dx + w / 2, 46, { size: 11, align: 'center', color: active ? COLORS.inkDark : COLORS.ink });
  };
  control(0, 70, running ? 'pause' : 'play', running ? 'PAUSE' : run ? 'RESUME' : 'PLAY', () => game.play());
  control(74, 48, 'step', 'STEP .', () => game.stepOnce());
  control(126, 48, 'slow', 'SLOW K', () => game.toggle('slow'), game.options.slow);
  control(178, 58, 'stop', 'RESET ↵', () => game.stop());
}

export function drawTopBar(ui, game) {
  const { w } = game.size;
  const { level, run } = game;
  ui.panel(-4, -8, w + 8, TOP_BAR + 8, 4);
  for (let x = 0; x < w; x += 26) {
    ui.ctx.fillStyle = (x / 26) % 2 ? '#f2b33d' : '#1a2030';
    ui.ctx.fillRect(x, TOP_BAR - 1, 26, 4);
  }
  ui.button(8, 8, 76, TOP_BAR - 16, { onClick: () => game.goTo('levels') });
  ui.text('≡', 46, 23, { size: 22, align: 'center' });
  ui.text('BOARD', 46, 45, { size: 12, align: 'center' });

  const controlsX = w - 244;
  const gaugeW = 268;
  const gaugeX = controlsX - gaugeW - 10;
  const textW = gaugeX - 104;
  const number = LEVELS.indexOf(level) + 1;
  const title = number ? `${number}. ${level.name.toUpperCase()}` : level.name.toUpperCase();
  ui.text(title, 96, 22, { size: 23, weight: 900, color: COLORS.brass, max: textW, shadow: true });
  const decided = run && run.status !== 'running';
  const verdict = run?.status === 'won' ? '✔ PASSED' : run?.status === 'lost' ? '✘ FAILED' : null;
  const status = verdict ?? (run?.paused ? '❚❚ PAUSED' : '● TESTING');
  const line = run
    ? `${status}  ${verdict ? level.goal.text : level.goal.type === 'free' ? `${run.sim.time.toFixed(1)} s` : run.tracker.progress}`
    : `GOAL: ${level.goal.text}`;
  ui.text(line, 96, 47, { size: 15, color: decided ? (run.status === 'won' ? COLORS.good : COLORS.bad) : run ? COLORS.good : COLORS.ink, max: textW });

  budgetGauge(ui, game, gaugeX, gaugeW);
  runControls(ui, game, controlsX);
}
