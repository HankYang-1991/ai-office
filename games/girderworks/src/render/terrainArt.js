// Ground, masonry, iron gantries, water and the scorch marks left by blasts.
import { Rng } from '../core/rng.js';
import { texturePattern } from './textures.js';

function path(ctx, body) {
  ctx.beginPath();
  for (let i = 0; i < body.wx.length; i++) ctx.lineTo(body.wx[i], body.wy[i]);
  ctx.closePath();
}

function grassEdge(ctx, ax, ay, bx, by, seed) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#3f5c2a';
  ctx.lineWidth = 0.34;
  ctx.beginPath();
  ctx.moveTo(ax, ay + 0.15);
  ctx.lineTo(bx, by + 0.15);
  ctx.stroke();
  ctx.strokeStyle = '#7ea53e';
  ctx.lineWidth = 0.16;
  ctx.beginPath();
  ctx.moveTo(ax, ay + 0.06);
  ctx.lineTo(bx, by + 0.06);
  ctx.stroke();
  const rng = new Rng(seed);
  const length = Math.min(60, Math.hypot(bx - ax, by - ay));
  const start = Math.max(0, -22 - ax);
  ctx.lineWidth = 0.035;
  ctx.strokeStyle = '#a3c457';
  ctx.beginPath();
  for (let d = start; d < Math.min(length + start, Math.hypot(bx - ax, by - ay)); d += 0.22) {
    const t = d / (Math.hypot(bx - ax, by - ay) || 1);
    const x = ax + (bx - ax) * t + rng.range(-0.08, 0.08);
    const y = ay + (by - ay) * t + 0.04;
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(-0.08, 0.08), y - rng.range(0.07, 0.2));
  }
  ctx.stroke();
}

function masonry(ctx, body) {
  ctx.strokeStyle = 'rgba(46,34,24,0.65)';
  ctx.lineWidth = 0.05;
  ctx.beginPath();
  let row = 0;
  for (let y = body.minY; y < body.maxY; y += 0.45, row++) {
    ctx.moveTo(body.minX, y);
    ctx.lineTo(body.maxX, y);
    for (let x = body.minX + (row % 2 ? 0.4 : 0); x < body.maxX; x += 0.8) {
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 0.45);
    }
  }
  ctx.stroke();
}

function hazardBand(ctx, body) {
  ctx.fillStyle = '#eeb02e';
  ctx.fillRect(body.minX, body.minY, body.maxX - body.minX, 0.26);
  ctx.fillStyle = '#23262e';
  for (let x = body.minX; x < body.maxX; x += 0.6) {
    ctx.beginPath();
    ctx.moveTo(x, body.minY);
    ctx.lineTo(x + 0.3, body.minY);
    ctx.lineTo(x + 0.12, body.minY + 0.26);
    ctx.lineTo(x - 0.18, body.minY + 0.26);
    ctx.fill();
  }
}

export function drawTerrain(ctx, body) {
  const style = body.style;
  path(ctx, body);
  ctx.save();
  if (style === 'iron' || style === 'deck') {
    ctx.fillStyle = texturePattern(ctx, 'steel', body.id, 1 / 96);
    ctx.fill();
    ctx.clip();
    ctx.fillStyle = 'rgba(24,30,44,0.45)';
    ctx.fillRect(body.minX, body.minY, body.maxX - body.minX, body.maxY - body.minY);
    hazardBand(ctx, body);
    ctx.fillStyle = '#aab6c6';
    for (let x = body.minX + 0.3; x < body.maxX; x += 0.7) ctx.fillRect(x, body.minY + 0.38, 0.08, 0.08);
    if (style === 'iron' && body.maxY - body.minY > 3) {
      ctx.strokeStyle = 'rgba(170,184,204,0.5)';
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      for (let y = body.minY; y < body.maxY; y += 0.6) {
        ctx.moveTo(body.minX, y);
        ctx.lineTo(body.maxX, y + 0.6);
      }
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = texturePattern(ctx, style === 'masonry' ? 'stone' : 'rock', body.id, 1 / 72);
    ctx.fill();
    ctx.clip();
    if (style === 'masonry') masonry(ctx, body);
    const shade = ctx.createLinearGradient(0, body.minY, 0, body.minY + 9);
    shade.addColorStop(0, 'rgba(20,12,8,0)');
    shade.addColorStop(1, 'rgba(20,12,8,0.72)');
    ctx.fillStyle = shade;
    ctx.fillRect(body.minX, body.minY, body.maxX - body.minX, body.maxY - body.minY);
  }
  ctx.restore();
  path(ctx, body);
  ctx.strokeStyle = 'rgba(22,14,9,0.8)';
  ctx.lineWidth = 0.07;
  ctx.stroke();
  if (style !== 'grass') return;
  for (let i = 0; i < body.wx.length; i++) {
    // Only faces that point (mostly) upwards grow grass.
    if (body.ny[i] > -0.6) continue;
    const j = (i + 1) % body.wx.length;
    grassEdge(ctx, body.wx[i], body.wy[i], body.wx[j], body.wy[j], body.id * 31 + i);
  }
}

/** The shaded far wall of a gorge or pit, so a drop reads as depth rather than sky. */
export function drawGorgeWall(ctx, water) {
  const x0 = water.x0 - 0.3;
  const x1 = water.x1 + 0.3;
  const top = water.wall ?? 0.2;
  const rng = new Rng(41);
  const gradient = ctx.createLinearGradient(0, top, 0, water.y + 1);
  gradient.addColorStop(0, 'rgba(74,56,56,0.55)');
  gradient.addColorStop(0.35, 'rgba(52,38,40,0.94)');
  gradient.addColorStop(1, 'rgba(18,14,22,1)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x0, water.y + 3);
  for (let x = x0; x < x1; x += 1.3) ctx.lineTo(x, top + 0.5 + rng.range(0, 1.2));
  ctx.lineTo(x1, top + 0.4);
  ctx.lineTo(x1, water.y + 3);
  ctx.fill();
  ctx.strokeStyle = 'rgba(190,150,130,0.16)';
  ctx.lineWidth = 0.09;
  ctx.beginPath();
  for (let i = 0; i < 46; i++) {
    const x = rng.range(x0, x1 - 1.5);
    const y = rng.range(top + 1.6, water.y);
    ctx.moveTo(x, y);
    ctx.lineTo(x + rng.range(0.4, 1.6), y + rng.range(-0.1, 0.1));
  }
  ctx.stroke();
}

export function drawWater(ctx, water, time, world) {
  const { x0, x1, y } = water;
  ctx.save();
  // Keep the water off the rock: clip to everywhere that is not terrain.
  for (const body of world.bodies) {
    if (body.kind !== 'terrain') continue;
    ctx.beginPath();
    ctx.rect(x0 - 2, y - 2, x1 - x0 + 4, 12);
    for (let i = 0; i < body.wx.length; i++) {
      if (i) ctx.lineTo(body.wx[i], body.wy[i]);
      else ctx.moveTo(body.wx[i], body.wy[i]);
    }
    ctx.closePath();
    ctx.clip('evenodd');
  }
  const gradient = ctx.createLinearGradient(0, y, 0, y + 4);
  gradient.addColorStop(0, 'rgba(94,170,190,0.82)');
  gradient.addColorStop(1, 'rgba(18,52,80,0.96)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.moveTo(x0, y + 6);
  for (let x = x0; x <= x1 + 0.01; x += 0.4) ctx.lineTo(x, y + Math.sin(x * 2.2 + time * 2) * 0.07);
  ctx.lineTo(x1, y + 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(220,250,255,0.55)';
  ctx.lineWidth = 0.05;
  const rng = new Rng(5);
  ctx.beginPath();
  for (let i = 0; i < 26; i++) {
    const x = rng.range(x0 + 0.3, x1 - 1);
    const dy = rng.range(0.12, 2.2);
    const drift = Math.sin(time + i) * 0.2;
    ctx.moveTo(x + drift, y + dy);
    ctx.lineTo(x + drift + rng.range(0.2, 0.8), y + dy);
  }
  ctx.stroke();
  ctx.restore();
}

export function drawScorches(ctx, scorches) {
  for (const s of scorches) {
    const gradient = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.radius);
    gradient.addColorStop(0, 'rgba(12,8,6,0.55)');
    gradient.addColorStop(0.6, 'rgba(20,12,8,0.24)');
    gradient.addColorStop(1, 'rgba(20,12,8,0)');
    ctx.fillStyle = gradient;
    ctx.fillRect(s.x - s.radius, s.y - s.radius, s.radius * 2, s.radius * 2);
  }
}
