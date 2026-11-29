// Draws what holds a structure together: bolts, weld plates, ropes, rods and springs.
const TAU = Math.PI * 2;

function bolt(ctx, x, y) {
  ctx.fillStyle = '#20252f';
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU + 0.3;
    ctx.lineTo(x + Math.cos(a) * 0.15, y + Math.sin(a) * 0.15);
  }
  ctx.fill();
  ctx.fillStyle = '#c9d3df';
  ctx.beginPath();
  ctx.arc(x, y, 0.088, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#596475';
  ctx.beginPath();
  ctx.arc(x + 0.012, y + 0.016, 0.038, 0, TAU);
  ctx.fill();
}

function weldPlate(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#4b5668';
  ctx.strokeStyle = '#161b24';
  ctx.lineWidth = 0.03;
  ctx.beginPath();
  ctx.rect(-0.16, -0.13, 0.32, 0.26);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dbe4ef';
  for (const sx of [-0.09, 0.09]) for (const sy of [-0.065, 0.065]) ctx.fillRect(sx - 0.022, sy - 0.022, 0.044, 0.044);
  ctx.restore();
}

function line(ctx, p, q, width, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(p.x, p.y);
  ctx.lineTo(q.x, q.y);
  ctx.stroke();
}

export function drawRope(ctx, p, q, length, color = '#c9a36a') {
  const d = Math.hypot(q.x - p.x, q.y - p.y);
  const sag = Math.sqrt(Math.max(0, length * length - d * d)) * 0.42;
  const mid = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + sag * 1.6 };
  ctx.lineCap = 'round';
  for (const [width, stroke, dash] of [[0.13, '#4a3417', []], [0.085, color, []], [0.085, 'rgba(80,52,20,0.55)', [0.07, 0.11]]]) {
    ctx.setLineDash(dash);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    ctx.quadraticCurveTo(mid.x, mid.y, q.x, q.y);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

export function drawRod(ctx, p, q) {
  ctx.lineCap = 'round';
  line(ctx, p, q, 0.17, '#1c222d');
  line(ctx, p, q, 0.11, '#8996a8');
  line(ctx, { x: p.x, y: p.y - 0.022 }, { x: q.x, y: q.y - 0.022 }, 0.03, '#dfe7f1');
  bolt(ctx, p.x, p.y);
  bolt(ctx, q.x, q.y);
}

export function drawSpring(ctx, p, q) {
  const dx = q.x - p.x;
  const dy = q.y - p.y;
  const d = Math.hypot(dx, dy) || 1;
  const nx = (-dy / d) * 0.19;
  const ny = (dx / d) * 0.19;
  ctx.lineJoin = 'round';
  for (const [width, color] of [[0.12, '#3a2408'], [0.065, '#f0b53c']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
    const coils = 9;
    for (let i = 1; i < coils * 2; i++) {
      const t = 0.08 + (i / (coils * 2)) * 0.84;
      const side = i % 2 ? 1 : -1;
      ctx.lineTo(p.x + dx * t + nx * side, p.y + dy * t + ny * side);
    }
    ctx.lineTo(q.x, q.y);
    ctx.stroke();
  }
  bolt(ctx, p.x, p.y);
  bolt(ctx, q.x, q.y);
}

export function drawJoint(ctx, joint) {
  switch (joint.kind) {
    case 'rope': {
      const p = joint.anchorA();
      const q = joint.anchorB();
      drawRope(ctx, p, q, joint.length);
      break;
    }
    case 'rod':
      drawRod(ctx, joint.anchorA(), joint.anchorB());
      break;
    case 'spring':
      drawSpring(ctx, joint.anchorA(), joint.anchorB());
      break;
    case 'bolt': {
      const p = joint.anchorB();
      bolt(ctx, p.x, p.y);
      break;
    }
    case 'weld': {
      // Unbreakable welds hold vehicles and props together and stay hidden.
      if (joint.breakForce === Infinity) break;
      const p = joint.anchorB();
      weldPlate(ctx, p.x, p.y, joint.b.a);
      break;
    }
    case 'axle': {
      const p = joint.anchorB();
      ctx.fillStyle = '#e7edf5';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 0.06, 0, TAU);
      ctx.fill();
      break;
    }
    case 'grab': {
      const p = joint.anchorB();
      ctx.setLineDash([0.12, 0.1]);
      line(ctx, p, { x: joint.tx, y: joint.ty }, 0.05, '#ffe9a8');
      ctx.setLineDash([]);
      ctx.strokeStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(joint.tx, joint.ty, 0.18, 0, TAU);
      ctx.stroke();
      break;
    }
    default:
      break;
  }
}

/** Green through amber to red, for loads from nothing up to breaking point. */
export function stressColor(stress, alpha = 1) {
  const t = Math.max(0, Math.min(1, stress));
  const hue = 130 - 130 * Math.min(1, t * 1.15);
  return `hsla(${hue}, 92%, ${54 - t * 4}%, ${alpha})`;
}
