// The contract board: every level with its picture and stars, the sandbox and badges.
import { LEVELS, SANDBOX } from '../levels/levelData.js';
import { ACHIEVEMENTS, starTotal } from '../progress/achievements.js';
import { levelThumbnail } from './thumbnails.js';
import { COLORS } from './theme.js';

const COLUMNS = 5;
const CARD_W = 238;
const CARD_H = 198;
const GAP = 10;
const PICTURE_H = 118;

const YARD_COLORS = { Bridgeworks: '#7fd0ee', Towers: '#c7a8ff', Machines: '#7ee0b8', Demolition: '#ff9d6b', Yard: '#f2b33d' };

function card(ui, game, level, number, x, y) {
  const { data } = game.save;
  const stars = data.stars[level.id] ?? 0;
  const hover = ui.button(x, y, CARD_W, CARD_H, { onClick: () => game.openLevel(level.id), radius: 10 });
  const picture = levelThumbnail(level, CARD_W - 10, PICTURE_H, data.designs[level.id], stars > 0);
  ui.ctx.drawImage(picture, x + 5, y + 5, CARD_W - 10, PICTURE_H);
  ui.ctx.strokeStyle = hover ? COLORS.brass : '#0d1220';
  ui.ctx.lineWidth = hover ? 3 : 1.5;
  ui.ctx.strokeRect(x + 5, y + 5, CARD_W - 10, PICTURE_H);
  const tag = level.yard.toUpperCase();
  const tagW = ui.measure(tag, 10, 900) + 14;
  ui.box(x + 10, y + 10, tagW, 18, 'rgba(14,20,34,0.88)', 4);
  ui.text(tag, x + 17, y + 19.5, { size: 10, weight: 900, color: YARD_COLORS[level.yard] });
  if (stars > 0) {
    ui.box(x + CARD_W - 62, y + 10, 52, 18, '#2f8f4e', 4);
    ui.text('BUILT', x + CARD_W - 36, y + 19.5, { size: 10, weight: 900, align: 'center' });
  }
  ui.text(number ? `${number}. ${level.name}` : level.name, x + 11, y + PICTURE_H + 22, { size: 16, weight: 900, max: CARD_W - 20 });
  if (!number) {
    ui.text('All parts · no budget · just play', x + 11, y + PICTURE_H + 52, { size: 13, color: COLORS.brass });
    return;
  }
  for (let i = 0; i < 3; i++) ui.star(x + 22 + i * 29, y + PICTURE_H + 54, 13, i < stars);
  const best = data.best[level.id];
  ui.text(best === undefined ? `Budget $${level.budget}` : `Best $${best}`, x + CARD_W - 12, y + PICTURE_H + 46, { size: 13, align: 'right', color: best === undefined ? COLORS.inkDim : COLORS.good });
  ui.text(level.goal.text, x + CARD_W - 12, y + PICTURE_H + 64, { size: 11, weight: 600, align: 'right', color: COLORS.inkDim, max: CARD_W - 108 });
}

function badges(ui, game, x, y, w, h) {
  const earned = game.save.data.badges;
  ui.panel(x, y, w, h);
  ui.text(`WORKS BADGES  ${earned.length}/${ACHIEVEMENTS.length}`, x + 14, y + 18, { size: 14, weight: 900, color: COLORS.brass });
  const cell = (w - 20) / 3;
  ACHIEVEMENTS.forEach((badge, i) => {
    const bx = x + 10 + (i % 3) * cell;
    const by = y + 34 + Math.floor(i / 3) * 53;
    const have = earned.includes(badge.id);
    ui.box(bx + 2, by, cell - 4, 49, have ? '#3a3118' : COLORS.inset, 7, have ? COLORS.brass : '#2c3a58');
    ui.star(bx + 18, by + 24, 11, have);
    ui.text(badge.name, bx + 34, by + 16, { size: 12, weight: 900, color: have ? COLORS.ink : COLORS.inkDim, max: cell - 40 });
    ui.text(badge.text, bx + 34, by + 34, { size: 10.5, weight: 600, color: COLORS.inkDim, max: cell - 40 });
  });
}

export function drawLevelSelect(ui, game) {
  const { w, h } = game.size;
  const ctx = ui.ctx;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, '#24365a');
  gradient.addColorStop(1, '#0f1626');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(150,190,240,0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 0; x < w; x += 32) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = 0; y < h; y += 32) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  const gridW = COLUMNS * CARD_W + (COLUMNS - 1) * GAP;
  const fit = Math.min(1, w / (gridW + 24), h / 712);
  const offsetX = (w - gridW * fit) / 2;
  ui.button(offsetX, 16, 92, 44, { onClick: () => game.goTo('title'), label: '‹ Title', size: 15 });
  ui.text('CONTRACT BOARD', offsetX + 108, 30, { size: 30, weight: 900, color: COLORS.brass, shadow: true });
  ui.text('Twelve jobs across four yards. Spend less to earn more stars.', offsetX + 110, 55, { size: 13, weight: 600, color: COLORS.inkDim });
  const total = starTotal(game.save.data);
  const done = Object.keys(game.save.data.stars).length;
  const right = w - offsetX;
  ui.box(right - 268, 14, 268, 48, COLORS.inset, 10, COLORS.panelEdge);
  ui.star(right - 240, 38, 17, true);
  ui.text(`${total} / ${LEVELS.length * 3}`, right - 212, 39, { size: 24, weight: 900 });
  ui.text(`${done}/${LEVELS.length} BUILT`, right - 14, 39, { size: 15, weight: 900, align: 'right', color: COLORS.good });

  const top = 74;
  const cards = [...LEVELS, SANDBOX];
  cards.forEach((level, i) => {
    const x = offsetX + (i % COLUMNS) * (CARD_W + GAP);
    const y = top + Math.floor(i / COLUMNS) * (CARD_H + GAP);
    card(ui, game, level, level === SANDBOX ? 0 : i + 1, x, y);
  });
  const bx = offsetX + 3 * (CARD_W + GAP);
  badges(ui, game, bx, top + 2 * (CARD_H + GAP), CARD_W * 2 + GAP, CARD_H);
}
