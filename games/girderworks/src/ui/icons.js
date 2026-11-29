// Toolbar and button icons, drawn as paths on a 32 x 32 grid.
import { material } from '../materials.js';
import { paintBalloon, paintThruster, paintTnt, paintWheel } from '../render/partArt.js';

const TAU = Math.PI * 2;

function bar(ctx, x0, y0, x1, y1, width, color) {
  ctx.lineCap = 'butt';
  ctx.strokeStyle = '#11151f';
  ctx.lineWidth = width + 2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke();
}

function dot(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
}

function poly(ctx, points, fill, stroke = '#11151f') {
  ctx.beginPath();
  points.forEach(([x, y]) => ctx.lineTo(x, y));
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

const DRAW = {
  select: (c) => poly(c, [[-7, -12], [10, 3], [1, 4], [6, 12], [1, 14], [-3, 6], [-8, 11]], '#f7efdc'),
  hand: (c) => {
    for (const [x, h] of [[-7, 9], [-2, 13], [3, 12], [8, 9]]) bar(c, x, 3, x, 3 - h, 4, '#f1c69b');
    poly(c, [[-9, 0], [10, 0], [9, 10], [3, 14], [-5, 13], [-13, 3], [-10, 1]], '#f1c69b');
  },
  erase: (c) => {
    poly(c, [[-12, 4], [0, -10], [12, -1], [0, 13], [-5, 13]], '#ff8d80');
    poly(c, [[-12, 4], [-6, -3], [6, 7], [0, 13], [-5, 13]], '#f7efdc');
  },
  beam: (c) => {
    bar(c, -13, 9, 13, -9, 8, '#93a2b6');
    for (const t of [-0.6, 0, 0.6]) dot(c, 13 * t, -9 * t, 1.6, '#232c3c');
  },
  plank: (c) => {
    bar(c, -14, 5, 14, -5, 5, '#d0904e');
    dot(c, -10, 3.6, 1.3, '#4a2c10');
    dot(c, 10, -3.6, 1.3, '#4a2c10');
  },
  block: (c) => {
    poly(c, [[-11, -10], [11, -10], [11, 11], [-11, 11]], '#b3a998');
    poly(c, [[-7, -6], [7, -6], [7, 7], [-7, 7]], '#c6bcab', '#7b715f');
  },
  ball: (c) => {
    dot(c, 0, 0, 12, '#454b55');
    dot(c, -4, -4, 4, '#9aa3b0');
  },
  wedge: (c) => poly(c, [[-13, 10], [13, 10], [13, -10]], '#d0904e'),
  wheel: (c) => paintWheel(c, 13, false),
  motor: (c) => paintWheel(c, 13, true),
  rope: (c) => {
    c.strokeStyle = '#d8b274';
    c.lineWidth = 3.5;
    c.lineCap = 'round';
    c.beginPath();
    c.moveTo(-12, -9);
    c.quadraticCurveTo(-2, 20, 12, -7);
    c.stroke();
    dot(c, -12, -9, 3, '#f7efdc');
    dot(c, 12, -7, 3, '#f7efdc');
  },
  rod: (c) => {
    bar(c, -11, 9, 11, -9, 4, '#c3cedd');
    dot(c, -11, 9, 4, '#f7efdc');
    dot(c, 11, -9, 4, '#f7efdc');
  },
  spring: (c) => {
    c.strokeStyle = '#f2b33d';
    c.lineWidth = 3;
    c.lineJoin = 'round';
    c.beginPath();
    c.moveTo(0, -14);
    for (let i = 0; i < 6; i++) c.lineTo(i % 2 ? -9 : 9, -9 + i * 3.6);
    c.lineTo(0, 14);
    c.stroke();
  },
  bolt: (c) => {
    poly(c, [0, 1, 2, 3, 4, 5].map((i) => [Math.cos((i / 6) * TAU) * 12, Math.sin((i / 6) * TAU) * 12]), '#8b98ac');
    dot(c, 0, 0, 5.5, '#dfe7f1');
    dot(c, 0, 0, 2, '#3b4556');
  },
  weld: (c) => {
    bar(c, -13, 6, 13, 6, 7, '#93a2b6');
    bar(c, 0, 6, 0, -12, 7, '#93a2b6');
    poly(c, [[-9, 3], [0, -6], [9, 3]], '#f2b33d');
  },
  tnt: (c) => paintTnt(c, 24, 24),
  thruster: (c) => paintThruster(c, 18, 28),
  balloon: (c) => {
    c.translate(0, -3);
    paintBalloon(c, 10, 0);
    c.strokeStyle = '#d8b274';
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(0, 11);
    c.quadraticCurveTo(-5, 14, 0, 18);
    c.stroke();
  },
  play: (c) => poly(c, [[-7, -11], [12, 0], [-7, 11]], '#7ee08a'),
  pause: (c) => {
    bar(c, -5, -10, -5, 10, 6, '#f7efdc');
    bar(c, 6, -10, 6, 10, 6, '#f7efdc');
  },
  step: (c) => {
    poly(c, [[-10, -9], [5, 0], [-10, 9]], '#f7efdc');
    bar(c, 9, -9, 9, 9, 4, '#f7efdc');
  },
  stop: (c) => poly(c, [[-9, -9], [9, -9], [9, 9], [-9, 9]], '#ff8d80'),
  slow: (c) => {
    c.strokeStyle = '#f7efdc';
    c.lineWidth = 2.5;
    c.beginPath();
    c.arc(0, 0, 11, 0, TAU);
    c.moveTo(0, -7);
    c.lineTo(0, 0);
    c.lineTo(6, 3);
    c.stroke();
  },
  undo: (c) => {
    c.strokeStyle = '#f7efdc';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(1, 2, 8, -Math.PI * 0.9, Math.PI * 0.6);
    c.stroke();
    poly(c, [[-13, -4], [-2, -6], [-8, 5]], '#f7efdc');
  },
  redo: (c) => {
    c.scale(-1, 1);
    DRAW.undo(c);
  },
};

export function drawIcon(ctx, name, x, y, size = 32) {
  const draw = DRAW[name];
  if (!draw) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 32, size / 32);
  draw(ctx);
  ctx.restore();
}

export function materialSwatch(ctx, key, x, y, w, h, pattern) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.fillStyle = key === 'glass' ? '#4c8796' : material(key).color;
  ctx.fill();
  ctx.translate(x, y);
  ctx.fillStyle = pattern;
  ctx.fill(new Path2D(`M0 0H${w}V${h}H0Z`));
  ctx.restore();
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 5);
  ctx.strokeStyle = 'rgba(10,12,20,0.8)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}
