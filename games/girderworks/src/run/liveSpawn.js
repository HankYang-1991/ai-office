// Free Sandbox only: dropping parts into a running world without touching the blueprint.
import { fits } from '../build/placement.js';
import { ignoreOverlaps, makeJoint } from '../parts/assemble.js';
import { Blueprint } from '../parts/blueprint.js';
import { autoFasten, makeJointAt, makeLink, tieBalloon } from '../parts/fastening.js';
import { createPartBody } from '../parts/factory.js';

function partIndex(world) {
  const byId = new Map();
  for (const body of world.bodies) if (body.partId !== undefined) byId.set(body.partId, body);
  return byId;
}

function freshBlueprint(run) {
  const bp = new Blueprint();
  bp.nextId = run.spawnId;
  return bp;
}

function instantiate(run, bp) {
  const { world } = run.sim;
  const added = bp.parts.map((part) => world.add(createPartBody(part)));
  const byId = partIndex(world);
  for (const link of bp.links) makeJoint(world, link, byId);
  ignoreOverlaps(world, added);
  run.spawnId = bp.nextId;
  return added;
}

export function spawnPart(run, draft, jointKind) {
  const { world } = run.sim;
  if (!fits(world, draft)) return false;
  const bp = freshBlueprint(run);
  if (draft.kind === 'balloon') tieBalloon(bp, world, draft.x, draft.y);
  else {
    const record = bp.addPart(draft);
    if (jointKind !== 'none') autoFasten(bp, world, record, jointKind);
  }
  instantiate(run, bp);
  return true;
}

export function spawnLink(run, kind, from, to) {
  const bp = freshBlueprint(run);
  if (!makeLink(bp, run.sim.world, kind, from, to)) return false;
  instantiate(run, bp);
  return true;
}

export function spawnJoint(run, kind, point) {
  const bp = freshBlueprint(run);
  if (!makeJointAt(bp, run.sim.world, kind, point)) return false;
  instantiate(run, bp);
  return true;
}
