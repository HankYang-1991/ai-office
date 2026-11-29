// Procedural material textures, painted once into small canvases and used as patterns.
import { Rng, hashString } from '../core/rng.js';
import { material } from '../materials.js';

export const TEXELS = 96; // texels per metre
const SIZE = 256;

export function makeCanvas(w, h) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.ceil(w));
  canvas.height = Math.max(1, Math.ceil(h));
  return canvas;
}

function speckle(g, rng, colors, count, min, max) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = colors[rng.int(colors.length)];
    g.beginPath();
    g.arc(rng.range(0, SIZE), rng.range(0, SIZE), rng.range(min, max), 0, Math.PI * 2);
    g.fill();
  }
}

function crack(g, rng, x, y, steps, reach) {
  g.beginPath();
  g.moveTo(x, y);
  let angle = rng.range(0, Math.PI * 2);
  for (let i = 0; i < steps; i++) {
    angle += rng.range(-0.8, 0.8);
    x += Math.cos(angle) * reach;
    y += Math.sin(angle) * reach;
    g.lineTo(x, y);
  }
  g.stroke();
}

function paintWood(g, rng, m) {
  for (let y = 0; y < SIZE; y += 32) {
    g.fillStyle = rng.pick(['#b9793f', '#ad6f38', '#c2854a', '#a96a35']);
    g.fillRect(0, y, SIZE, 32);
  }
  g.lineWidth = 1.4;
  for (let i = 0; i < 90; i++) {
    const y = rng.range(0, SIZE);
    const phase = rng.range(0, 6);
    const amp = rng.range(0.5, 3);
    g.strokeStyle = rng.next() < 0.7 ? 'rgba(88,48,18,0.38)' : 'rgba(255,214,150,0.3)';
    g.beginPath();
    for (let x = 0; x <= SIZE; x += 16) g.lineTo(x, y + Math.sin((x / SIZE) * Math.PI * 4 + phase) * amp);
    g.stroke();
  }
  for (let i = 0; i < 5; i++) {
    const x = rng.range(20, SIZE - 20);
    const y = rng.range(20, SIZE - 20);
    for (let r = 9; r > 1; r -= 2.6) {
      g.strokeStyle = 'rgba(70,36,12,0.55)';
      g.beginPath();
      g.ellipse(x, y, r * 1.8, r * 0.75, 0, 0, Math.PI * 2);
      g.stroke();
    }
  }
  speckle(g, rng, [`${m.dark}55`], 220, 0.4, 1.2);
}

function paintSteel(g, rng) {
  const gradient = g.createLinearGradient(0, 0, SIZE, SIZE);
  gradient.addColorStop(0, '#93a0b0');
  gradient.addColorStop(0.5, '#7b8796');
  gradient.addColorStop(1, '#93a0b0');
  g.fillStyle = gradient;
  g.fillRect(0, 0, SIZE, SIZE);
  for (let i = 0; i < 900; i++) {
    g.strokeStyle = rng.next() < 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(20,30,45,0.12)';
    const x = rng.range(0, SIZE);
    const y = rng.range(0, SIZE);
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + rng.range(6, 36), y);
    g.stroke();
  }
  speckle(g, rng, ['rgba(150,86,40,0.25)', 'rgba(60,40,30,0.18)'], 90, 0.8, 3.5);
}

function paintStone(g, rng, m) {
  g.fillStyle = m.color;
  g.fillRect(0, 0, SIZE, SIZE);
  speckle(g, rng, ['rgba(255,255,255,0.16)', 'rgba(60,50,40,0.18)', 'rgba(120,105,85,0.25)'], 900, 0.8, 4);
  speckle(g, rng, ['rgba(90,80,68,0.14)'], 28, 9, 22);
  g.strokeStyle = 'rgba(52,44,36,0.45)';
  g.lineWidth = 1.5;
  for (let i = 0; i < 16; i++) crack(g, rng, rng.range(0, SIZE), rng.range(0, SIZE), 5, 9);
}

function paintGlass(g, rng) {
  g.fillStyle = 'rgba(160,226,238,0.55)';
  g.fillRect(0, 0, SIZE, SIZE);
  for (let i = -SIZE; i < SIZE * 2; i += 58) {
    g.fillStyle = 'rgba(255,255,255,0.34)';
    g.beginPath();
    g.moveTo(i, 0);
    g.lineTo(i + 15, 0);
    g.lineTo(i - SIZE + 15, SIZE);
    g.lineTo(i - SIZE, SIZE);
    g.fill();
  }
  speckle(g, rng, ['rgba(255,255,255,0.6)'], 40, 0.6, 1.6);
}

function paintRubber(g, rng, m) {
  g.fillStyle = m.color;
  g.fillRect(0, 0, SIZE, SIZE);
  for (let y = 0; y < SIZE; y += 12) {
    for (let x = (y / 12) % 2 ? 6 : 0; x < SIZE; x += 12) {
      g.fillStyle = 'rgba(0,0,0,0.3)';
      g.fillRect(x, y, 5, 5);
      g.fillStyle = 'rgba(255,255,255,0.08)';
      g.fillRect(x, y, 5, 1.5);
    }
  }
  speckle(g, rng, ['rgba(255,255,255,0.06)'], 300, 0.5, 1.4);
}

function paintIce(g, rng) {
  const gradient = g.createLinearGradient(0, 0, 0, SIZE);
  gradient.addColorStop(0, '#d8eeff');
  gradient.addColorStop(1, '#a9d0f4');
  g.fillStyle = gradient;
  g.fillRect(0, 0, SIZE, SIZE);
  g.strokeStyle = 'rgba(255,255,255,0.85)';
  g.lineWidth = 1.6;
  for (let i = 0; i < 34; i++) crack(g, rng, rng.range(0, SIZE), rng.range(0, SIZE), 3, 14);
  speckle(g, rng, ['rgba(255,255,255,0.55)', 'rgba(90,150,210,0.2)'], 220, 0.6, 2.6);
}

function paintRock(g, rng) {
  g.fillStyle = '#715c49';
  g.fillRect(0, 0, SIZE, SIZE);
  const bands = ['#806953', '#685342', '#776046', '#5e4b3d', '#86705a'];
  for (let y = 0; y < SIZE; ) {
    const h = rng.range(14, 38);
    g.fillStyle = rng.pick(bands);
    g.beginPath();
    g.moveTo(0, y);
    for (let x = 0; x <= SIZE; x += 32) g.lineTo(x, y + rng.range(-5, 5));
    g.lineTo(SIZE, y + h);
    g.lineTo(0, y + h);
    g.fill();
    y += h;
  }
  speckle(g, rng, ['rgba(255,230,200,0.14)', 'rgba(30,20,14,0.24)'], 700, 0.8, 4);
  g.strokeStyle = 'rgba(28,18,12,0.45)';
  g.lineWidth = 2;
  for (let i = 0; i < 22; i++) crack(g, rng, rng.range(0, SIZE), rng.range(0, SIZE), 4, 12);
}

const PAINTERS = {
  wood: paintWood,
  steel: paintSteel,
  stone: paintStone,
  glass: paintGlass,
  rubber: paintRubber,
  ice: paintIce,
  rock: paintRock,
};

const tiles = new Map();

export function textureTile(key) {
  let tile = tiles.get(key);
  if (!tile) {
    tile = makeCanvas(SIZE, SIZE);
    const g = tile.getContext('2d');
    const m = material(key);
    const paint = PAINTERS[key];
    if (paint) paint(g, new Rng(hashString(key)), m);
    else {
      g.fillStyle = m.color;
      g.fillRect(0, 0, SIZE, SIZE);
    }
    tiles.set(key, tile);
  }
  return tile;
}

/** A pattern for `key` on `g`, shifted so neighbouring parts do not show the same grain. */
export function texturePattern(g, key, offset = 0, scale = 1) {
  const pattern = g.createPattern(textureTile(key), 'repeat');
  pattern.setTransform(new DOMMatrix([scale, 0, 0, scale, -((offset * 73) % SIZE), -((offset * 131) % SIZE)]));
  return pattern;
}
