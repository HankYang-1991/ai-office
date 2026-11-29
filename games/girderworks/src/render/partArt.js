// Hand-drawn artwork for the special parts: wheels, charges, rockets, balloons, eggs.
// Every painter draws centred on the origin in texels.

const TAU = Math.PI * 2;

export function disc(g, x, y, r, fill) {
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = fill;
  g.fill();
}

export function rivet(g, x, y, r = 4.5) {
  disc(g, x + 1, y + 1.5, r, 'rgba(10,16,26,0.55)');
  disc(g, x, y, r, '#b9c6d4');
  disc(g, x - r * 0.3, y - r * 0.35, r * 0.42, '#f4f8fc');
}

export function paintWheel(g, r, motor) {
  disc(g, 0, 0, r, '#23262d');
  g.fillStyle = '#14161b';
  for (let i = 0; i < 18; i++) {
    g.save();
    g.rotate((i / 18) * TAU);
    g.fillRect(r * 0.86, -r * 0.07, r * 0.15, r * 0.14);
    g.restore();
  }
  g.lineWidth = r * 0.05;
  g.strokeStyle = '#4a505c';
  g.beginPath();
  g.arc(0, 0, r * 0.75, 0, TAU);
  g.stroke();
  disc(g, 0, 0, r * 0.62, motor ? '#e9a92c' : '#c9d0da');
  disc(g, 0, 0, r * 0.5, motor ? '#7a4c10' : '#566070');
  g.strokeStyle = motor ? '#ffd56b' : '#eef2f7';
  g.lineWidth = r * 0.11;
  g.lineCap = 'round';
  const spokes = motor ? 4 : 6;
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * TAU;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(Math.cos(a) * r * 0.52, Math.sin(a) * r * 0.52);
    g.stroke();
  }
  disc(g, 0, 0, r * 0.2, motor ? '#ffcf4a' : '#dfe5ee');
  disc(g, 0, 0, r * 0.08, '#2a2f39');
}

export function paintTnt(g, w, h) {
  const x = -w / 2;
  const y = -h / 2;
  const stick = w / 4;
  for (let i = 0; i < 4; i++) {
    const gradient = g.createLinearGradient(x + i * stick, 0, x + (i + 1) * stick, 0);
    gradient.addColorStop(0, '#8d1f17');
    gradient.addColorStop(0.4, '#ee5a43');
    gradient.addColorStop(1, '#8d1f17');
    g.fillStyle = gradient;
    g.fillRect(x + i * stick, y + h * 0.07, stick - 1, h * 0.93);
    g.fillStyle = '#d9b98c';
    g.fillRect(x + i * stick + 2, y + h * 0.02, stick - 5, h * 0.08);
  }
  g.fillStyle = '#f2c23e';
  g.fillRect(x, -h * 0.17, w, h * 0.36);
  g.fillStyle = '#20150a';
  g.font = `900 ${h * 0.28}px system-ui, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('TNT', 0, h * 0.025);
  g.strokeStyle = '#241a10';
  g.lineWidth = 2;
  g.strokeRect(x + 1, y + h * 0.07, w - 2, h * 0.92);
}

export function paintThruster(g, w, h) {
  const x = -w / 2;
  const y = -h / 2;
  g.fillStyle = '#c9402f';
  g.beginPath();
  g.moveTo(x, y + h);
  g.lineTo(x + w * 0.24, y + h * 0.45);
  g.lineTo(x + w * 0.76, y + h * 0.45);
  g.lineTo(x + w, y + h);
  g.fill();
  const body = g.createLinearGradient(x, 0, x + w, 0);
  body.addColorStop(0, '#5d6878');
  body.addColorStop(0.35, '#e6ecf4');
  body.addColorStop(1, '#4b5565');
  g.fillStyle = body;
  g.beginPath();
  g.moveTo(x + w * 0.18, y + h * 0.86);
  g.lineTo(x + w * 0.18, y + h * 0.28);
  g.quadraticCurveTo(0, y - h * 0.16, x + w * 0.82, y + h * 0.28);
  g.lineTo(x + w * 0.82, y + h * 0.86);
  g.closePath();
  g.fill();
  g.strokeStyle = '#1c2230';
  g.lineWidth = 2.5;
  g.stroke();
  g.fillStyle = '#e9a92c';
  g.fillRect(x + w * 0.18, y + h * 0.56, w * 0.64, h * 0.1);
  disc(g, 0, y + h * 0.38, w * 0.15, '#273246');
  disc(g, -w * 0.04, y + h * 0.36, w * 0.07, '#8fd8ff');
  g.fillStyle = '#2c313c';
  g.fillRect(x + w * 0.28, y + h * 0.86, w * 0.44, h * 0.14);
}

export function paintBalloon(g, r, hue) {
  const colors = ['#e0524a', '#f0a531', '#3f9fb5', '#8d6bc4', '#6aa84f'];
  const color = colors[hue % colors.length];
  const gradient = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  gradient.addColorStop(0, '#fff3e0');
  gradient.addColorStop(0.25, color);
  gradient.addColorStop(1, '#4d1e2a');
  disc(g, 0, 0, r, gradient);
  g.strokeStyle = 'rgba(255,244,220,0.45)';
  g.lineWidth = 2;
  for (const squeeze of [0.32, 0.7]) {
    g.beginPath();
    g.ellipse(0, 0, r * squeeze, r * 0.98, 0, 0, TAU);
    g.stroke();
  }
  g.fillStyle = '#6b4a2a';
  g.fillRect(-r * 0.14, r * 0.9, r * 0.28, r * 0.12);
}

export function paintEgg(g, w, h) {
  const gradient = g.createRadialGradient(-w * 0.16, -h * 0.2, 2, 0, 0, h * 0.6);
  gradient.addColorStop(0, '#ffffff');
  gradient.addColorStop(0.55, '#f9ecd0');
  gradient.addColorStop(1, '#c4a774');
  g.beginPath();
  g.ellipse(0, 0, w / 2, h / 2, 0, 0, TAU);
  g.fillStyle = gradient;
  g.fill();
  g.strokeStyle = '#8a6c3c';
  g.lineWidth = 2;
  g.stroke();
  // The foreman painted a ribbon on it.
  g.fillStyle = '#d7453c';
  g.fillRect(-w * 0.47, h * 0.08, w * 0.94, h * 0.1);
  disc(g, 0, h * 0.13, h * 0.08, '#f2c23e');
}

export function paintShot(g, r) {
  const gradient = g.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.05, 0, 0, r);
  gradient.addColorStop(0, '#d7dee8');
  gradient.addColorStop(0.3, '#69727f');
  gradient.addColorStop(1, '#1c2129');
  disc(g, 0, 0, r, gradient);
  g.strokeStyle = '#e9a92c';
  g.lineWidth = r * 0.16;
  g.beginPath();
  g.moveTo(-r * 0.92, 0);
  g.lineTo(r * 0.92, 0);
  g.stroke();
}
