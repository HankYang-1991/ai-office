// Building aids drawn over the world: grid, stress heatmap, the ghost of the part being
// placed, selection outline and snap marker.
import { GRID } from '../build/placement.js';
import { createPartBody } from '../parts/factory.js';
import { drawRope, drawRod, drawSpring, stressColor } from './jointArt.js';
import { drawBody } from './sprites.js';

export function drawGrid(ctx, camera, view) {
  const { x0, x1, y0, y1 } = view;
  const minor = camera.zoom * GRID > 9 ? GRID : GRID * 4;
  for (const [step, alpha, width] of [[minor, 0.13, 1], [1, 0.3, 1.2]]) {
    ctx.strokeStyle = `rgba(214,236,255,${alpha})`;
    ctx.lineWidth = width / camera.zoom;
    ctx.beginPath();
    for (let x = Math.ceil(x0 / step) * step; x < x1; x += step) {
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
    }
    for (let y = Math.ceil(y0 / step) * step; y < y1; y += step) {
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
    }
    ctx.stroke();
  }
}

function outline(ctx, body) {
  ctx.beginPath();
  if (body.shape.type === 'circle') ctx.arc(body.x, body.y, body.shape.r, 0, Math.PI * 2);
  else {
    for (let i = 0; i < body.wx.length; i++) ctx.lineTo(body.wx[i], body.wy[i]);
    ctx.closePath();
  }
}

/** Tints parts by the hardest-working joint on them and rings every joint. */
export function drawStress(ctx, world, forecast) {
  const loadOf = (joint) => (forecast && joint.link ? forecast.links.get(joint.link) ?? 0 : joint.stress);
  const parts = new Map();
  for (const joint of world.joints) {
    if (joint.breakForce === Infinity || joint.kind === 'grab' || joint.kind === 'axle') continue;
    const s = loadOf(joint);
    for (const body of [joint.a, joint.b]) {
      if (!body.dynamic) continue;
      const tally = parts.get(body) ?? { sum: 0, count: 0 };
      tally.sum += s;
      tally.count++;
      parts.set(body, tally);
    }
  }
  for (const [body, tally] of parts) {
    if (body.role === 'vehicle') continue;
    const s = tally.sum / tally.count;
    outline(ctx, body);
    ctx.fillStyle = stressColor(s, 0.36);
    ctx.fill();
    ctx.strokeStyle = stressColor(s);
    ctx.lineWidth = 0.07;
    ctx.stroke();
  }
  for (const joint of world.joints) {
    if (joint.breakForce === Infinity || joint.kind === 'grab' || joint.kind === 'axle') continue;
    const s = loadOf(joint);
    const p = joint.anchorB();
    if (joint.kind === 'rope' || joint.kind === 'rod' || joint.kind === 'spring') {
      const q = joint.anchorA();
      ctx.strokeStyle = stressColor(s);
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(q.x, q.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
    }
    ctx.fillStyle = stressColor(s, 0.35);
    ctx.beginPath();
    ctx.arc(p.x, p.y, 0.24 + s * 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = stressColor(s);
    ctx.lineWidth = 0.08;
    ctx.stroke();
    if (s > 0.3) {
      ctx.font = '800 0.3px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.lineWidth = 0.08;
      ctx.strokeStyle = '#10151f';
      ctx.strokeText(`${Math.round(Math.min(1, s) * 100)}%`, p.x, p.y - 0.42);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${Math.round(Math.min(1, s) * 100)}%`, p.x, p.y - 0.42);
    }
  }
}

export function drawGhost(ctx, ghost, camera) {
  if (!ghost) return;
  const bad = !!ghost.reason;
  ctx.globalAlpha = 0.72;
  if (ghost.part) {
    const body = createPartBody(ghost.part);
    body.id = 3;
    drawBody(ctx, body);
    ctx.globalAlpha = 1;
    outline(ctx, body);
    ctx.setLineDash([0.18, 0.12]);
    ctx.strokeStyle = bad ? '#ff5a4a' : '#bfffd0';
    ctx.lineWidth = 2.5 / camera.zoom;
    ctx.stroke();
    ctx.setLineDash([]);
  } else if (ghost.link) {
    const { kind, from, to } = ghost.link;
    if (kind === 'rope') drawRope(ctx, from, to, Math.hypot(to.x - from.x, to.y - from.y));
    else if (kind === 'rod') drawRod(ctx, from, to);
    else drawSpring(ctx, from, to);
  }
  ctx.globalAlpha = 1;
  if (ghost.text) {
    const size = 13 / camera.zoom;
    ctx.font = `800 ${size}px system-ui, sans-serif`;
    ctx.textAlign = 'left';
    const w = ctx.measureText(ghost.text).width + size;
    const x = ghost.at.x + size;
    const y = ghost.at.y - size * 1.6;
    ctx.fillStyle = 'rgba(14,20,32,0.9)';
    ctx.fillRect(x, y - size, w, size * 1.5);
    ctx.fillStyle = bad ? '#ff9a8c' : '#d9ffe2';
    ctx.fillText(ghost.text, x + size / 2, y + size * 0.1);
  }
}

export function drawSnapMarker(ctx, point, camera) {
  if (!point) return;
  const r = 7 / camera.zoom;
  ctx.strokeStyle = point.node ? '#ffd24a' : 'rgba(220,240,255,0.75)';
  ctx.lineWidth = 2 / camera.zoom;
  ctx.beginPath();
  if (point.node) ctx.arc(point.x, point.y, r * 1.3, 0, Math.PI * 2);
  ctx.moveTo(point.x - r, point.y);
  ctx.lineTo(point.x + r, point.y);
  ctx.moveTo(point.x, point.y - r);
  ctx.lineTo(point.x, point.y + r);
  ctx.stroke();
}

export function drawSelection(ctx, body, camera, time) {
  if (!body) return;
  outline(ctx, body);
  ctx.setLineDash([8 / camera.zoom, 6 / camera.zoom]);
  ctx.lineDashOffset = -time * 0.6;
  ctx.strokeStyle = '#ffe169';
  ctx.lineWidth = 3 / camera.zoom;
  ctx.stroke();
  ctx.setLineDash([]);
}
