// Small live pictures of each contract for the board, rendered once from the level data.
import { Camera } from '../camera.js';
import { assemble } from '../parts/assemble.js';
import { Blueprint } from '../parts/blueprint.js';
import { drawBackground } from '../render/background.js';
import { drawGoalMarkers } from '../render/goalMarkers.js';
import { drawJoint } from '../render/jointArt.js';
import { drawBody } from '../render/sprites.js';
import { drawGorgeWall, drawTerrain, drawWater } from '../render/terrainArt.js';
import { makeCanvas } from '../render/textures.js';
import { DESIGNS } from '../shots/designs.js';

const cache = new Map();

/**
 * The level as its first frame, with the player's saved build in place. A solved contract
 * with no saved build shows a worked design.
 */
export function levelThumbnail(level, w, h, saved, solved) {
  const key = `${level.id}:${solved}:${saved ? JSON.stringify(saved) : ''}`;
  let canvas = cache.get(key);
  if (canvas) return canvas;
  canvas = makeCanvas(w * 2, h * 2);
  const ctx = canvas.getContext('2d');
  const camera = new Camera();
  const v = level.view;
  camera.frame({ x0: v.x0 + 1.5, x1: v.x1 - 1.5, y0: v.y0 + 0.5, y1: v.y1 - 0.5 }, { x: 0, y: 0, w, h });
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  drawBackground(ctx, w, h, camera, level.yard, 0, { skyline: false });
  camera.apply(ctx, 2);
  const design = saved ? new Blueprint(saved) : solved && DESIGNS[level.id] ? DESIGNS[level.id](level) : new Blueprint();
  const { world } = assemble(level, design);
  if (level.water) drawGorgeWall(ctx, level.water);
  for (const body of world.bodies) if (body.kind === 'terrain') drawTerrain(ctx, body);
  drawGoalMarkers(ctx, level, 0, camera.visible());
  for (const body of world.bodies) if (body.kind !== 'terrain') drawBody(ctx, body);
  for (const joint of world.joints) drawJoint(ctx, joint);
  if (level.water) drawWater(ctx, level.water, 0, world);
  cache.set(key, canvas);
  return canvas;
}
