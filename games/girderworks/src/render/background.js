// Sky, sun, clouds, mountains and the far-off works, drawn in screen space with a little
// parallax. Each yard has its own time of day.
import { Rng } from '../core/rng.js';

const SKIES = {
  Bridgeworks: { top: '#1f3a63', mid: '#5f86ae', low: '#f3c58a', sun: '#ffe2a3', far: '#6d7fa0', near: '#41506f' },
  Towers: { top: '#23305c', mid: '#7a6ea4', low: '#f6ab7c', sun: '#ffd08f', far: '#7c6f97', near: '#493f68' },
  Machines: { top: '#155060', mid: '#4f9a9a', low: '#e9dca6', sun: '#fff0bd', far: '#5b8a8c', near: '#2f5b62' },
  Demolition: { top: '#2b1b3a', mid: '#9a4a4e', low: '#f3a352', sun: '#ffc56b', far: '#7c4550', near: '#432735' },
  Yard: { top: '#1c3f70', mid: '#5b93c4', low: '#d9e3d0', sun: '#fff1c4', far: '#6c8bab', near: '#3c5a7b' },
};

const TAU = Math.PI * 2;

function ridge(ctx, w, base, height, shift, seed, color) {
  const rng = new Rng(seed);
  const peaks = [];
  for (let i = 0; i < 24; i++) peaks.push(rng.range(0.25, 1));
  const step = 120;
  const offset = ((shift % (step * 24)) + step * 24) % (step * 24);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, base + 400);
  for (let i = -1; i * step - (offset % step) < w + step; i++) {
    const k = (i + Math.floor(offset / step) + 48) % 24;
    ctx.lineTo(i * step - (offset % step), base - height * peaks[k]);
    ctx.lineTo(i * step - (offset % step) + step / 2, base - height * peaks[k] * 0.55);
  }
  ctx.lineTo(w, base + 400);
  ctx.fill();
}

/** Lattice cranes, chimneys and sawtooth sheds on the skyline. */
function works(ctx, w, base, shift, color) {
  const span = 760;
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  for (let x = -((shift % span) + span) % span - span; x < w + span; x += span) {
    ctx.lineWidth = 3;
    const mast = x + 130;
    ctx.beginPath();
    ctx.moveTo(mast - 11, base);
    ctx.lineTo(mast - 7, base - 170);
    ctx.moveTo(mast + 11, base);
    ctx.lineTo(mast + 7, base - 170);
    for (let y = 0; y < 170; y += 20) {
      ctx.moveTo(mast - 10, base - y);
      ctx.lineTo(mast + 9, base - y - 20);
    }
    ctx.moveTo(mast - 48, base - 170);
    ctx.lineTo(mast + 140, base - 170);
    ctx.moveTo(mast, base - 200);
    ctx.lineTo(mast + 140, base - 170);
    ctx.moveTo(mast, base - 200);
    ctx.lineTo(mast - 48, base - 170);
    ctx.moveTo(mast, base - 200);
    ctx.lineTo(mast, base - 170);
    ctx.moveTo(mast + 112, base - 170);
    ctx.lineTo(mast + 112, base - 112);
    ctx.stroke();
    ctx.fillRect(mast - 52, base - 172, 20, 16);
    ctx.fillRect(mast + 104, base - 114, 16, 12);
    for (let i = 0; i < 4; i++) {
      const sx = x + 360 + i * 46;
      ctx.beginPath();
      ctx.moveTo(sx, base);
      ctx.lineTo(sx, base - 40);
      ctx.lineTo(sx + 46, base - 62);
      ctx.lineTo(sx + 46, base);
      ctx.fill();
    }
    ctx.fillRect(x + 566, base - 128, 18, 128);
    ctx.fillRect(x + 598, base - 98, 14, 98);
    for (let i = 0; i < 5; i++) {
      ctx.globalAlpha = 0.3 - i * 0.045;
      ctx.beginPath();
      ctx.arc(x + 578 + i * 18, base - 142 - i * 15, 11 + i * 4.5, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

export function drawBackground(ctx, w, h, camera, yard, time, { skyline = true } = {}) {
  const sky = SKIES[yard] ?? SKIES.Yard;
  const horizon = Math.max(h * 0.42, Math.min(h * 0.92, camera.toScreen(0, 0).y));
  const gradient = ctx.createLinearGradient(0, 0, 0, horizon + 60);
  gradient.addColorStop(0, sky.top);
  gradient.addColorStop(0.55, sky.mid);
  gradient.addColorStop(1, sky.low);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  const sunX = w * 0.74 - camera.x * 2;
  const sunY = horizon - 190;
  const glow = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 260);
  glow.addColorStop(0, sky.sun);
  glow.addColorStop(0.16, `${sky.sun}cc`);
  glow.addColorStop(0.2, `${sky.sun}44`);
  glow.addColorStop(1, `${sky.sun}00`);
  ctx.fillStyle = glow;
  ctx.fillRect(sunX - 260, sunY - 260, 520, 520);

  const rng = new Rng(99);
  ctx.fillStyle = 'rgba(255,244,228,0.2)';
  for (let i = 0; i < 9; i++) {
    const cw = rng.range(90, 230);
    const x = ((rng.range(0, w + 400) + time * rng.range(2, 7) - camera.x * 4) % (w + 400)) - 200;
    const y = rng.range(60, Math.max(90, horizon - 190));
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.ellipse(x + (k - 1.5) * cw * 0.2, y + (k % 2) * 6, cw * 0.24, cw * 0.075, 0, 0, TAU);
      ctx.fill();
    }
  }

  ridge(ctx, w, horizon - 30, 170, camera.x * 6, 11, `${sky.far}aa`);
  ridge(ctx, w, horizon + 5, 110, camera.x * 11 + 300, 23, sky.far);
  if (skyline) works(ctx, w, horizon + 12, camera.x * 16, sky.near);
  ridge(ctx, w, horizon + 50, 50, camera.x * 22 + 90, 37, sky.near);
}
