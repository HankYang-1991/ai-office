// The build palette along the bottom: hand tools, then every part with its hotkey.
import { PARTS, PART_ORDER } from '../parts/catalog.js';
import { drawIcon } from './icons.js';
import { BOTTOM_BAR } from './layout.js';
import { COLORS } from './theme.js';

export const HAND_TOOLS = [
  { key: 'select', name: 'Select', hotkey: 's', help: 'Click a part to select, drag to move, Q/E to turn, Del to remove.' },
  { key: 'hand', name: 'Grab', hotkey: 'a', help: 'While playing in the sandbox: drag and fling parts. Click TNT to light it.' },
  { key: 'erase', name: 'Erase', hotkey: 'd', help: 'Click or sweep over parts and joints to remove them.' },
];

export function toolInfo(key) {
  return PARTS[key] ?? HAND_TOOLS.find((t) => t.key === key);
}

function toolButton(ui, game, key, name, hotkey, x, y, w, price, locked) {
  const { editor } = game;
  const active = editor.tool === key;
  ui.button(x, y, w, 66, { active, disabled: locked, onClick: () => editor.choose(key) });
  if (locked) ui.ctx.globalAlpha = 0.28;
  drawIcon(ui.ctx, key, x + w / 2, y + 26, 31);
  ui.text(name, x + w / 2, y + 55, { size: 12.5, weight: 800, align: 'center', color: active ? COLORS.inkDark : COLORS.ink, max: w - 4 });
  ui.text(hotkey.toUpperCase(), x + 5, y + 10, { size: 10, color: active ? COLORS.inkDark : COLORS.inkDim });
  if (price) ui.text(`$${price}`, x + w - 4, y + 10, { size: 10, align: 'right', color: active ? COLORS.inkDark : COLORS.brass });
  ui.ctx.globalAlpha = 1;
}

export function drawToolbar(ui, game) {
  const { w, h } = game.size;
  const top = h - BOTTOM_BAR;
  ui.panel(-4, top, w + 8, BOTTOM_BAR + 8, 4);
  const count = HAND_TOOLS.length + PART_ORDER.length;
  const width = Math.min(70, (w - 36) / count - 3);
  let x = (w - (count * (width + 3) + 14)) / 2;
  const y = top + 7;
  for (const tool of HAND_TOOLS) {
    toolButton(ui, game, tool.key, tool.name, tool.hotkey, x, y, width, null, false);
    x += width + 3;
  }
  ui.ctx.fillStyle = '#5a6f96';
  ui.ctx.fillRect(x + 4, y + 4, 3, 58);
  x += 14;
  for (const key of PART_ORDER) {
    const part = PARTS[key];
    toolButton(ui, game, key, part.name, part.hotkey, x, y, width, part.price, !game.editor.allows(key));
    x += width + 3;
  }
  const info = toolInfo(game.editor.tool);
  ui.text(`${info.name.toUpperCase()}  —  ${info.help}`, w / 2, top + 84, { size: 13, weight: 600, align: 'center', color: COLORS.inkDim, max: w - 20 });
}
