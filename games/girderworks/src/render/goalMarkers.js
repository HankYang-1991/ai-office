// Shows where a contract wants things to end up: flags, height lines and drop zones.

function label(ctx, text, x, y, color = '#fff3d0') {
  ctx.save();
  ctx.font = '800 0.42px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 0.36;
  ctx.fillStyle = 'rgba(18,24,36,0.82)';
  ctx.fillRect(x - w / 2, y - 0.32, w, 0.64);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y + 0.02);
  ctx.restore();
}

function flag(ctx, x, ground, time) {
  ctx.fillStyle = '#e9eef6';
  ctx.fillRect(x - 0.05, ground - 2.6, 0.1, 2.6);
  for (let col = 0; col < 5; col++) {
    for (let row = 0; row < 3; row++) {
      const wave = Math.sin(time * 4 - col * 0.8) * 0.07 * (col / 4);
      ctx.fillStyle = (col + row) % 2 ? '#1d222c' : '#ffd24a';
      ctx.fillRect(x + 0.05 + col * 0.24, ground - 2.6 + row * 0.24 + wave, 0.25, 0.25);
    }
  }
  label(ctx, 'FINISH', x, ground - 3.05);
}

function zoneBox(ctx, zone, text, time) {
  const { x0, y0, x1, y1 } = zone;
  ctx.fillStyle = `rgba(120,255,170,${0.13 + Math.sin(time * 3) * 0.04})`;
  ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  ctx.setLineDash([0.3, 0.2]);
  ctx.lineDashOffset = -time * 0.5;
  ctx.strokeStyle = '#a9ffc4';
  ctx.lineWidth = 0.08;
  ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
  ctx.setLineDash([]);
  label(ctx, text, (x0 + x1) / 2, y0 - 0.38, '#c6ffd6');
}

function startLine(ctx, x) {
  ctx.setLineDash([0.25, 0.2]);
  ctx.strokeStyle = '#ffd24a';
  ctx.lineWidth = 0.08;
  ctx.beginPath();
  ctx.moveTo(x, -3);
  ctx.lineTo(x, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  label(ctx, 'BUILD LEFT OF HERE', x, -3.35);
}

export function drawGoalMarkers(ctx, level, time, view) {
  const goal = level.goal;
  if (level.startLine !== undefined) startLine(ctx, level.startLine);
  if (goal.type === 'reach') {
    flag(ctx, goal.x, goal.ground ?? 0, time);
  } else if (goal.type === 'zone') {
    zoneBox(ctx, goal.zone, goal.who === 'payload' ? 'HOPPER' : 'DELIVER HERE', time);
  } else if (goal.type === 'egg') {
    zoneBox(ctx, { x0: goal.x0, y0: -1.6, x1: goal.x1, y1: 0 }, 'NEST BAY', time);
  } else if (goal.type === 'height' || goal.type === 'topple') {
    const y = goal.type === 'height' ? goal.y : goal.line;
    ctx.setLineDash([0.45, 0.28]);
    ctx.strokeStyle = '#ff6a55';
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(view.x0, y);
    ctx.lineTo(view.x1, y);
    ctx.stroke();
    ctx.setLineDash([]);
    label(ctx, goal.type === 'height' ? `REACH ${(-y).toFixed(0)} m` : 'BRING IT BELOW', view.x0 + (view.x1 - view.x0) * 0.18, y - 0.38, '#ffd0c6');
  }
}
