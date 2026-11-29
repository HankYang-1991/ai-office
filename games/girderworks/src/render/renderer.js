// Composes the world view, back to front.
import { drawBackground } from './background.js';
import { drawGoalMarkers } from './goalMarkers.js';
import { drawJoint } from './jointArt.js';
import { drawGhost, drawGrid, drawSelection, drawSnapMarker, drawStress } from './overlays.js';
import { drawBody } from './sprites.js';
import { drawGorgeWall, drawScorches, drawTerrain, drawWater } from './terrainArt.js';

export function renderWorld(ctx, scale, size, scene) {
  const { camera, level, world, particles, time } = scene;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawBackground(ctx, size.w, size.h, camera, level.yard, time);
  camera.apply(ctx, scale);
  const view = camera.visible();

  if (level.water) drawGorgeWall(ctx, level.water);
  for (const body of world.bodies) if (body.kind === 'terrain') drawTerrain(ctx, body);
  if (scene.scorches) drawScorches(ctx, scene.scorches);
  if (scene.grid) drawGrid(ctx, camera, view);
  drawGoalMarkers(ctx, level, time, view);

  // A soft drop shadow keeps parts from blending into the sky.
  ctx.fillStyle = 'rgba(14,16,30,0.22)';
  for (const body of world.bodies) {
    if (body.kind === 'terrain') continue;
    ctx.beginPath();
    if (body.shape.type === 'circle') ctx.arc(body.x + 0.12, body.y + 0.14, body.shape.r, 0, Math.PI * 2);
    else for (let i = 0; i < body.wx.length; i++) ctx.lineTo(body.wx[i] + 0.12, body.wy[i] + 0.14);
    ctx.fill();
  }

  for (const joint of world.joints) if (joint.kind === 'rope') drawJoint(ctx, joint);
  // Girders first, then everything that sits on or in front of them.
  const layer = (b) => (b.kind === 'beam' ? 0 : b.kind === 'plank' ? 1 : b.kind === 'wheel' || b.kind === 'motor' || b.kind === 'thruster' ? 3 : 2);
  const bodies = world.bodies.filter((b) => b.kind !== 'terrain').sort((a, b) => layer(a) - layer(b) || a.id - b.id);
  for (const body of bodies) drawBody(ctx, body);
  for (const joint of world.joints) if (joint.kind !== 'rope') drawJoint(ctx, joint);

  if (level.water) drawWater(ctx, level.water, time, world);
  if (scene.stress) drawStress(ctx, world, scene.forecast);
  particles.draw(ctx);
  drawSelection(ctx, scene.selected, camera, time);
  drawGhost(ctx, scene.ghost, camera);
  drawSnapMarker(ctx, scene.marker, camera);

  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const vignette = ctx.createRadialGradient(size.w / 2, size.h / 2, size.h * 0.45, size.w / 2, size.h / 2, size.w * 0.72);
  vignette.addColorStop(0, 'rgba(10,8,20,0)');
  vignette.addColorStop(1, 'rgba(10,8,20,0.42)');
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, size.w, size.h);
  if (scene.flash > 0) {
    ctx.fillStyle = `rgba(255,214,150,${scene.flash * 0.45})`;
    ctx.fillRect(0, 0, size.w, size.h);
  }
}
