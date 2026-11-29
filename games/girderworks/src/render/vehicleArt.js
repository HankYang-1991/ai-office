// Painted bodywork for the works truck. Paths come from the body's own outline.
import { disc, rivet } from './partArt.js';

export function paintChassis(g, w, h, paint) {
  g.fillStyle = '#333a47';
  g.fillRect(-w / 2, -h / 2, w, h);
  g.fillStyle = paint;
  g.fillRect(-w / 2, -h / 2, w, h * 0.3);
  for (let x = -w / 2 + 12; x < w / 2 - 6; x += 34) rivet(g, x, h * 0.16, 4);
  g.fillStyle = '#ffe08a';
  g.fillRect(w / 2 - 9, -h * 0.18, 9, h * 0.4);
  g.fillStyle = '#e0473b';
  g.fillRect(-w / 2, -h * 0.18, 7, h * 0.4);
  g.strokeStyle = '#161b25';
  g.lineWidth = 3;
  g.strokeRect(-w / 2 + 1.5, -h / 2 + 1.5, w - 3, h - 3);
}

function outline(g, points) {
  g.beginPath();
  points.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
  g.closePath();
}

export function paintCab(g, points, paint) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0;
  const h = Math.max(...ys) - y0;
  outline(g, points);
  const gradient = g.createLinearGradient(0, y0, 0, y0 + h);
  gradient.addColorStop(0, '#ffd774');
  gradient.addColorStop(0.3, paint);
  gradient.addColorStop(1, '#8f5f12');
  g.fillStyle = gradient;
  g.fill();
  g.strokeStyle = '#2a1d08';
  g.lineWidth = 4;
  g.stroke();
  outline(g, [
    [x0 + w * 0.22, y0 + h * 0.13],
    [x0 + w * 0.66, y0 + h * 0.13],
    [x0 + w * 0.86, y0 + h * 0.46],
    [x0 + w * 0.22, y0 + h * 0.46],
  ]);
  g.fillStyle = '#7fd0ee';
  g.fill();
  g.stroke();
  // The driver, in a hard hat.
  disc(g, x0 + w * 0.45, y0 + h * 0.36, h * 0.1, '#7a4a30');
  g.fillStyle = '#f4f1e8';
  g.beginPath();
  g.arc(x0 + w * 0.45, y0 + h * 0.32, h * 0.12, Math.PI, 0);
  g.fill();
  g.fillStyle = '#2a1d08';
  g.fillRect(x0 + w * 0.2, y0 + h * 0.56, w * 0.14, 5);
  g.font = `800 ${h * 0.16}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.fillText('GW·7', x0 + w * 0.52, y0 + h * 0.82);
  disc(g, x0 + w * 0.93, y0 + h * 0.72, 7, '#fff4bd');
}

export function paintSkip(g, points, paint) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const x0 = Math.min(...xs);
  const y0 = Math.min(...ys);
  const w = Math.max(...xs) - x0;
  const h = Math.max(...ys) - y0;
  // A heap of aggregate riding in the bed.
  for (let i = 0; i < 26; i++) {
    const t = ((i * 37) % 26) / 25;
    const lift = Math.sin(t * Math.PI) * h * 0.28;
    disc(g, x0 + w * (0.08 + t * 0.84), y0 + h * 0.18 - lift * (((i * 7) % 5) / 5), 9 + (i % 4) * 2, ['#9b9184', '#b5ab9b', '#7d7468'][i % 3]);
  }
  outline(g, points.map(([x, y]) => [x, y < 0 ? y + h * 0.2 : y]));
  g.fillStyle = paint;
  g.fill();
  g.strokeStyle = '#2a1d08';
  g.lineWidth = 4;
  g.stroke();
  g.fillStyle = 'rgba(40,26,6,0.35)';
  for (let x = x0 + w * 0.18; x < x0 + w * 0.86; x += w * 0.16) g.fillRect(x, y0 + h * 0.32, 8, h * 0.56);
  g.fillStyle = 'rgba(255,240,190,0.5)';
  g.fillRect(x0 + 6, y0 + h * 0.22, w - 12, 5);
}
