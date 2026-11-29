// Left: material picker. Right: view and build switches, undo, and the works log.
import { MATERIALS, MATERIAL_ORDER } from '../materials.js';
import { PARTS } from '../parts/catalog.js';
import { texturePattern } from '../render/textures.js';
import { drawIcon, materialSwatch } from './icons.js';
import { RIGHT_BAR, TOP_BAR } from './layout.js';
import { COLORS } from './theme.js';

export function drawMaterials(ui, game) {
  const { editor } = game;
  const y0 = TOP_BAR + 10;
  ui.panel(6, y0, 84, 26 + MATERIAL_ORDER.length * 53 + 34);
  ui.text('MATERIAL', 48, y0 + 15, { size: 12, weight: 900, align: 'center', color: COLORS.brass });
  MATERIAL_ORDER.forEach((key, i) => {
    const y = y0 + 28 + i * 53;
    const active = editor.material === key;
    const allowed = editor.allowsMaterial(key);
    ui.button(11, y, 74, 49, { active, disabled: !allowed, onClick: () => editor.chooseMaterial(key) });
    if (!allowed) ui.ctx.globalAlpha = 0.25;
    materialSwatch(ui.ctx, key, 18, y + 5, 60, 24, texturePattern(ui.ctx, key, i, 0.25));
    ui.text(MATERIALS[key].name, 48, y + 39, { size: 12, weight: 800, align: 'center', color: active ? COLORS.inkDark : COLORS.ink });
    ui.ctx.globalAlpha = 1;
  });
  const m = MATERIALS[editor.material];
  const y = y0 + 28 + MATERIAL_ORDER.length * 53;
  ui.text(`$${m.price}/m²`, 48, y + 9, { size: 12, align: 'center', color: COLORS.brass });
  ui.text(`TAB cycles`, 48, y + 24, { size: 10, align: 'center', color: COLORS.inkDim });
}

function switchRow(ui, y, x, label, key, state, on, onClick) {
  ui.button(x, y, RIGHT_BAR - 22, 29, { onClick, active: on });
  ui.text(label, x + 9, y + 15, { size: 13, weight: 800, color: on ? COLORS.inkDark : COLORS.ink });
  ui.text(state ?? (on ? 'ON' : 'OFF'), x + RIGHT_BAR - 46, y + 15, { size: 11, align: 'right', color: on ? COLORS.inkDark : COLORS.inkDim });
  ui.text(key, x + RIGHT_BAR - 30, y + 15, { size: 11, align: 'right', color: on ? COLORS.inkDark : COLORS.brass });
}

export function drawSwitches(ui, game) {
  const x0 = game.size.w - RIGHT_BAR + 6;
  const y0 = TOP_BAR + 10;
  const { options } = game;
  ui.panel(x0, y0, RIGHT_BAR - 12, 292);
  const x = x0 + 5;
  let y = y0 + 6;
  const row = (label, key, on, onClick, state) => {
    switchRow(ui, y, x, label, key, state, on, onClick);
    y += 33;
  };
  row('Grid', 'G', options.grid, () => game.toggle('grid'));
  row('Snap', 'N', options.snap, () => game.toggle('snap'));
  row('Stress view', 'Z', options.stress, () => game.toggle('stress'));
  row('Joints', 'J', false, () => game.toggle('joint'), options.joint.toUpperCase());
  row('Gravity', 'L', options.gravity, () => game.toggle('gravity'));
  row('Sound', 'M', !game.sfx.muted, () => game.sfx.toggleMute());
  const half = (RIGHT_BAR - 26) / 2;
  ui.button(x, y, half, 29, { onClick: () => game.undo(), disabled: !game.history.past.length || !!game.run });
  drawIcon(ui.ctx, 'undo', x + half / 2, y + 15, 19);
  ui.button(x + half + 4, y, half, 29, { onClick: () => game.redo(), disabled: !game.history.future.length || !!game.run });
  drawIcon(ui.ctx, 'redo', x + half * 1.5 + 4, y + 15, 19);
  y += 33;
  ui.button(x, y, half, 29, { onClick: () => game.clearDesign(), label: 'Clear', size: 13 });
  ui.button(x + half + 4, y, half, 29, { onClick: () => (game.helpOpen = true), label: 'Help H', size: 13 });
}

export function drawWorksLog(ui, game) {
  const x = game.size.w - RIGHT_BAR + 6;
  const y = TOP_BAR + 310;
  const w = RIGHT_BAR - 12;
  const rows = [];
  const { run, editor, blueprint, world } = game;
  const selected = editor.selected && blueprint.part(editor.selected);
  if (selected) {
    const body = world.bodies.find((b) => b.partId === selected.id);
    rows.push(['Part', PARTS[selected.kind]?.name ?? selected.kind]);
    rows.push(['Material', body?.material.name ?? '—']);
    rows.push(['Mass', body ? `${Math.round(body.mass)} kg` : '—']);
    rows.push(['Size', selected.r ? `r ${selected.r.toFixed(2)}` : `${selected.w.toFixed(1)}×${selected.h.toFixed(1)}`]);
    rows.push(['Angle', `${Math.round((selected.a * 180) / Math.PI)}°`]);
  } else {
    const joints = world.joints.filter((j) => j.breakForce !== Infinity && j.kind !== 'axle' && j.kind !== 'grab').length;
    rows.push(['Bodies', world.bodies.filter((b) => b.dynamic).length]);
    rows.push(['Joints', joints]);
    const peak = run ? run.peakStress() : game.forecast?.peak;
    rows.push(['Peak load', peak === undefined || peak === null ? 'Z to see' : `${Math.round(peak * 100)}%`, peak > 0.75 ? COLORS.bad : peak > 0.45 ? COLORS.brass : COLORS.good]);
    if (run) {
      rows.push(['Snapped', run.sim.stats.snapped]);
      rows.push(['Broken', run.sim.stats.shattered]);
      rows.push(['Clock', `${run.sim.time.toFixed(1)} s`]);
    } else {
      rows.push(['Parts', blueprint.parts.length]);
    }
  }
  ui.panel(x, y, w, 30 + rows.length * 20);
  ui.text(selected ? 'SELECTED' : 'WORKS LOG', x + w / 2, y + 15, { size: 12, weight: 900, align: 'center', color: COLORS.brass });
  rows.forEach(([name, value, color], i) => {
    ui.text(name, x + 10, y + 36 + i * 20, { size: 12, weight: 600, color: COLORS.inkDim });
    ui.text(String(value), x + w - 10, y + 36 + i * 20, { size: 13, weight: 800, align: 'right', color: color ?? COLORS.ink });
  });
}
