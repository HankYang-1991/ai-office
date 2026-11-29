// One cached image per body: material texture, bevelled edges and the fittings that make
// a girder a girder. Bodies are then drawn with a single rotated image each.
import { paintBalloon, paintEgg, paintShot, paintThruster, paintTnt, paintWheel, rivet } from './partArt.js';
import { TEXELS, makeCanvas, texturePattern } from './textures.js';
import { paintCab, paintChassis, paintSkip } from './vehicleArt.js';

const PAD = 14;
const cache = new WeakMap();

function bounds(body) {
  if (body.shape.type === 'circle') {
    const r = body.shape.r * TEXELS;
    return { points: null, r, halfW: r, halfH: r };
  }
  const points = body.shape.verts.map(([x, y]) => [x * TEXELS, y * TEXELS]);
  const halfW = Math.max(...points.map((p) => Math.abs(p[0])));
  const halfH = Math.max(...points.map((p) => Math.abs(p[1])));
  return { points, r: 0, halfW, halfH };
}

function tracePath(g, b) {
  g.beginPath();
  if (b.points) {
    b.points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.closePath();
  } else g.arc(0, 0, b.r, 0, Math.PI * 2);
}

/** Lit top-left edge and shaded bottom-right edge give flat shapes some weight. */
function bevel(g, b, width) {
  g.save();
  tracePath(g, b);
  g.clip();
  g.lineWidth = width * 2;
  g.translate(width * 0.45, width * 0.6);
  tracePath(g, b);
  g.strokeStyle = 'rgba(255,246,226,0.45)';
  g.stroke();
  g.translate(-width * 0.9, -width * 1.2);
  tracePath(g, b);
  g.strokeStyle = 'rgba(16,10,6,0.42)';
  g.stroke();
  g.restore();
}

function girderDetails(g, body, b) {
  const w = b.halfW * 2;
  const h = b.halfH * 2;
  const mat = body.material.key;
  const beam = body.kind === 'beam';
  if (mat === 'steel') {
    // Flanges, lightening holes and a row of rivets.
    g.fillStyle = 'rgba(225,235,248,0.5)';
    g.fillRect(-w / 2, -h / 2, w, h * 0.2);
    g.fillStyle = 'rgba(18,26,40,0.4)';
    g.fillRect(-w / 2, h * 0.28, w, h * 0.22);
    const holes = Math.max(1, Math.floor(w / (h * 1.5)));
    for (let i = 0; i < holes; i++) {
      const x = -w / 2 + (w / holes) * (i + 0.5);
      if (beam) {
        g.beginPath();
        g.ellipse(x, 0, h * 0.36, h * 0.2, 0, 0, Math.PI * 2);
        g.fillStyle = 'rgba(22,30,44,0.62)';
        g.fill();
      }
      rivet(g, x - h * 0.62, 0, h * 0.11);
    }
  } else if (mat === 'wood') {
    g.fillStyle = 'rgba(60,32,10,0.55)';
    if (beam) {
      // Iron straps bind the ends of a heavy timber.
      for (const x of [-w / 2 + h * 0.5, w / 2 - h * 0.5 - h * 0.28]) {
        g.fillStyle = '#4a4f59';
        g.fillRect(x, -h / 2, h * 0.28, h);
        rivet(g, x + h * 0.14, -h * 0.24, h * 0.08);
        rivet(g, x + h * 0.14, h * 0.24, h * 0.08);
      }
    } else {
      for (const x of [-w / 2 + h * 0.6, w / 2 - h * 0.6]) {
        rivet(g, x, -h * 0.18, h * 0.12);
        rivet(g, x, h * 0.2, h * 0.12);
      }
    }
  } else {
    for (const x of [-w / 2 + h * 0.6, w / 2 - h * 0.6]) rivet(g, x, 0, h * 0.13);
  }
}

function blockDetails(g, body, b) {
  const w = b.halfW * 2;
  const h = b.halfH * 2;
  const mat = body.material.key;
  if (body.look === 'crate' || body.look === 'parcel') {
    const rim = Math.min(w, h) * 0.13;
    g.strokeStyle = body.look === 'parcel' ? '#e8dcc0' : '#d49a58';
    g.lineWidth = rim;
    g.beginPath();
    if (body.look === 'parcel') {
      g.moveTo(-w / 2, 0);
      g.lineTo(w / 2, 0);
      g.moveTo(0, -h / 2);
      g.lineTo(0, h / 2);
    } else {
      g.moveTo(-w / 2, -h / 2);
      g.lineTo(w / 2, h / 2);
      g.moveTo(w / 2, -h / 2);
      g.lineTo(-w / 2, h / 2);
    }
    g.stroke();
    g.strokeStyle = '#7a4a22';
    g.strokeRect(-w / 2 + rim / 2, -h / 2 + rim / 2, w - rim, h - rim);
    if (body.look === 'parcel') {
      g.fillStyle = '#c5392f';
      g.fillRect(w * 0.12, -h * 0.34, w * 0.24, h * 0.2);
    }
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) rivet(g, sx * (w / 2 - rim / 2), sy * (h / 2 - rim / 2), rim * 0.24);
    return;
  }
  if (mat === 'stone') {
    // A chiselled face set in from the edges.
    const inset = Math.min(w, h) * 0.12;
    g.strokeStyle = 'rgba(255,244,222,0.35)';
    g.lineWidth = 3;
    g.strokeRect(-w / 2 + inset, -h / 2 + inset, w - inset * 2, h - inset * 2);
    g.strokeStyle = 'rgba(48,40,32,0.45)';
    g.strokeRect(-w / 2 + inset + 3, -h / 2 + inset + 3, w - inset * 2, h - inset * 2);
  } else if (mat === 'steel') {
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) rivet(g, sx * (w / 2 - 12), sy * (h / 2 - 12), 5);
  } else if (mat === 'glass' || mat === 'ice') {
    g.strokeStyle = 'rgba(255,255,255,0.8)';
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(-w * 0.3, h * 0.12);
    g.lineTo(-w * 0.05, -h * 0.3);
    g.stroke();
  }
}

function paintBody(g, body, b) {
  const kind = body.kind;
  if (kind === 'wheel' || kind === 'motor') return paintWheel(g, b.r, kind === 'motor');
  if (kind === 'balloon') return paintBalloon(g, b.r, body.id);
  if (kind === 'tnt') return paintTnt(g, b.halfW * 2, b.halfH * 2);
  if (kind === 'thruster') return paintThruster(g, b.halfW * 2, b.halfH * 2);
  if (kind === 'egg') return paintEgg(g, b.halfW * 2, b.halfH * 2);
  if (kind === 'chassis') return paintChassis(g, b.halfW * 2, b.halfH * 2, body.paint);
  if (kind === 'cab') return paintCab(g, b.points, body.paint);
  if (kind === 'skip') return paintSkip(g, b.points, body.paint);
  if (body.role === 'payload') return paintShot(g, b.r);

  const mat = body.material.key;
  tracePath(g, b);
  g.fillStyle = kind === 'shell' ? '#f6e6c2' : texturePattern(g, mat, body.id);
  g.fill();
  g.save();
  g.clip();
  if (kind === 'beam' || kind === 'plank') girderDetails(g, body, b);
  else if (kind === 'block') blockDetails(g, body, b);
  else if (!b.points) {
    g.strokeStyle = 'rgba(255,255,255,0.28)';
    g.lineWidth = b.r * 0.14;
    g.beginPath();
    g.arc(0, 0, b.r * 0.62, 0, Math.PI * 2);
    g.stroke();
    rivet(g, 0, 0, b.r * 0.12);
    rivet(g, b.r * 0.62, 0, b.r * 0.08);
  }
  g.restore();
  bevel(g, b, Math.min(7, Math.min(b.halfW, b.halfH) * 0.3));
  tracePath(g, b);
  g.lineWidth = 2.5;
  g.strokeStyle = mat === 'glass' || mat === 'ice' ? 'rgba(230,250,255,0.95)' : 'rgba(24,15,10,0.85)';
  g.stroke();
}

export function bodySprite(body) {
  let sprite = cache.get(body);
  if (sprite) return sprite;
  const b = bounds(body);
  const canvas = makeCanvas(b.halfW * 2 + PAD * 2, b.halfH * 2 + PAD * 2);
  const g = canvas.getContext('2d');
  g.translate(canvas.width / 2, canvas.height / 2);
  paintBody(g, body, b);
  sprite = { canvas, w: canvas.width / TEXELS, h: canvas.height / TEXELS };
  cache.set(body, sprite);
  return sprite;
}

export function drawBody(ctx, body) {
  const sprite = bodySprite(body);
  ctx.save();
  ctx.translate(body.x, body.y);
  ctx.rotate(body.a);
  ctx.drawImage(sprite.canvas, -sprite.w / 2, -sprite.h / 2, sprite.w, sprite.h);
  ctx.restore();
}
