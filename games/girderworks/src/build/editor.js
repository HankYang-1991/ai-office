// The mouse tools: placing, linking, selecting, moving, erasing and grabbing.
import { GrabJoint } from '../physics/joints/grabJoint.js';
import { JOINT_KINDS, LINK_KINDS, PARTS, PART_ORDER, linkCost, partCost } from '../parts/catalog.js';
import { spawnJoint, spawnLink, spawnPart } from '../run/liveSpawn.js';
import { draftPart, fits, placeJoint, placeLink, placePart, settle } from './placement.js';
import { refasten } from './refasten.js';
import { nodePoints, snapPoint } from './snapping.js';

export const ROTATE_STEP = Math.PI / 12;

export class Editor {
  constructor(game) {
    this.game = game;
    this.tool = 'beam';
    this.material = 'wood';
    this.angle = 0;
    this.flip = false;
    this.cancel();
    this.selected = null;
  }

  reset(level) {
    this.cancel();
    this.selected = null;
    this.angle = 0;
    this.tool = level.parts?.[0] ?? 'beam';
    this.material = level.materials?.[0] ?? 'wood';
  }

  cancel() {
    if (this.grab) this.releaseGrab();
    this.start = null;
    this.cursor = null;
    this.dragging = null;
    this.erasing = false;
    this.grab = null;
    this.ghost = null;
    this.marker = null;
  }

  allows(kind) {
    const { parts } = this.game.level;
    return !parts || parts.includes(kind);
  }

  allowsMaterial(key) {
    const { materials } = this.game.level;
    return !materials || materials.includes(key);
  }

  choose(tool) {
    if (PART_ORDER.includes(tool) && !this.allows(tool)) {
      this.game.say(`${PARTS[tool].name} is not issued for this contract`, 'bad');
      this.game.sfx.play('deny');
      return;
    }
    this.cancel();
    this.tool = tool;
    this.selected = null;
    const preferred = PARTS[tool]?.material;
    if (preferred && !PARTS[tool].price && this.allowsMaterial(preferred) && !this.game.level.materials) this.material = preferred;
    this.game.sfx.play('click');
  }

  chooseMaterial(key) {
    if (!this.allowsMaterial(key)) return;
    this.material = key;
    const part = this.selected && this.game.blueprint.part(this.selected);
    if (part && !PARTS[part.kind]?.price && !this.game.run) {
      this.game.history.record(this.game.blueprint);
      part.mat = key;
      this.game.edited('place');
      this.selected = part.id;
    }
    this.game.sfx.play('click');
  }

  /** Snaps a world point to nodes and grid, levelling a nearly flat girder. */
  snap(point) {
    const { game } = this;
    const info = PARTS[this.tool];
    const isSpan = info?.gesture === 'span';
    const nodes = game.run ? [] : nodePoints(game.level, game.blueprint, game.world, isSpan ? info.thickness : 0);
    const wantsNodes = info && ['span', 'link', 'joint', 'disc'].includes(info.gesture);
    const snapped = snapPoint(point, nodes, game.camera.zoom, { grid: game.options.snap, useNodes: !!wantsNodes });
    if (isSpan && this.start && game.options.snap && !snapped.node && Math.abs(point.y - this.start.y) < 0.22) snapped.y = this.start.y;
    return snapped;
  }

  draft(from, to) {
    const part = draftPart(this.tool, this.material, from, to, this.angle, this.game.options.snap);
    if (this.flip && part.kind === 'wedge') part.flip = true;
    return settle(this.game.world, part);
  }

  /** Why the drafted part cannot be built, or null if it can. */
  refusal(part) {
    const { game } = this;
    const { level, blueprint, run } = game;
    if (!run && level.startLine !== undefined && part.x > level.startLine) return 'Build behind the start line';
    if (!run && blueprint.cost() + partCost(part) > level.budget) return 'Over budget';
    const limit = level.limits?.[part.kind];
    if (limit !== undefined && blueprint.count(part.kind) >= limit) return `Only ${limit} ${PARTS[part.kind].name} issued`;
    if (part.kind !== 'balloon' && !fits(game.world, part)) return 'No room there';
    return null;
  }

  deny(reason) {
    this.game.say(reason, 'bad');
    this.game.sfx.play('deny');
  }

  commitPart(part) {
    const { game } = this;
    if (game.run) {
      if (spawnPart(game.run, part, game.options.joint)) game.sfx.play('place');
      else this.deny('No room there');
      return;
    }
    const reason = this.refusal(part);
    if (reason) return this.deny(reason);
    game.history.record(game.blueprint);
    placePart(game.level, game.blueprint, part, { joint: game.options.joint, auto: game.options.joint !== 'none' });
    game.edited('place');
    this.dustAt(part.x, part.y);
  }

  dustAt(x, y) {
    this.game.particles.burst('dust', x, y, 7, 1.6, { color: '#e8dcc0', life: 0.45, size: 0.09, drag: 4 });
  }

  commitConnector(from, to) {
    const { game } = this;
    const kind = this.tool;
    const isLink = LINK_KINDS.has(kind);
    if (game.run) {
      const done = isLink ? spawnLink(game.run, kind, from, to) : spawnJoint(game.run, kind, from);
      if (done) game.sfx.play('place');
      else this.deny(isLink ? 'Both ends must grip something' : 'Needs two overlapping parts');
      return;
    }
    if (game.blueprint.cost() + linkCost({ kind }) > game.level.budget) return this.deny('Over budget');
    game.history.record(game.blueprint);
    const made = isLink
      ? placeLink(game.level, game.blueprint, kind, from, to)
      : placeJoint(game.level, game.blueprint, kind, from);
    if (!made) {
      game.history.discardLast();
      return this.deny(isLink ? 'Both ends must grip something' : 'Needs two overlapping parts');
    }
    game.edited('place');
    this.dustAt(to.x, to.y);
  }

  /** The player's own part or joint under a point. */
  pick(point) {
    const { game } = this;
    const bp = game.blueprint;
    // Hand-placed bolts and welds first, then parts, then the lines of ropes and rods.
    const fastener = bp.links.find((l) => !l.auto && JOINT_KINDS.has(l.kind) && Math.hypot(l.ax - point.x, l.ay - point.y) < 0.2);
    if (fastener) return { link: fastener };
    const bodies = game.world.bodiesAt(point.x, point.y, 0.06);
    for (let i = bodies.length - 1; i >= 0; i--) {
      const part = bp.part(bodies[i].partId);
      if (part) return { part, body: bodies[i] };
    }
    const tie = bp.links.find((l) => LINK_KINDS.has(l.kind) && distanceToSegment(point, l) < 0.18);
    return tie ? { link: tie } : null;
  }

  erase(point) {
    const { game } = this;
    if (game.run) {
      if (game.level.id !== 'sandbox') return;
      const body = game.world.bodyAt(point.x, point.y, 0.05);
      if (body && body.dynamic) {
        game.world.remove(body);
        game.sfx.play('remove');
        this.dustAt(point.x, point.y);
      }
      return;
    }
    const found = this.pick(point);
    if (!found) return;
    game.history.record(game.blueprint);
    if (found.link) game.blueprint.removeLink(found.link.id);
    else game.blueprint.removePart(found.part.id);
    game.edited('remove');
    this.dustAt(point.x, point.y);
  }

  deleteSelected() {
    const { game } = this;
    if (game.run || !this.selected || !game.blueprint.part(this.selected)) return;
    game.history.record(game.blueprint);
    game.blueprint.removePart(this.selected);
    game.edited('remove');
  }

  rotate(direction) {
    const { game } = this;
    this.angle += direction * ROTATE_STEP;
    const part = this.selected && game.blueprint.part(this.selected);
    if (part && !game.run) {
      game.history.record(game.blueprint);
      part.a += direction * ROTATE_STEP;
      refasten(game.level, game.blueprint, part, game.options.joint);
      const id = part.id;
      game.edited('click');
      this.selected = id;
    }
    if (this.cursor) this.updateGhost(this.cursor);
  }

  flipShape() {
    this.flip = !this.flip;
    if (this.cursor) this.updateGhost(this.cursor);
  }

  releaseGrab() {
    const world = this.game.run?.sim.world;
    if (world && this.grab) world.removeJoint(this.grab);
    this.grab = null;
  }

  startGrab(point) {
    const { game } = this;
    if (!game.run) return this.deny('Press play first, then grab');
    if (game.level.id !== 'sandbox') return this.deny('Hands off during a contract test');
    const body = game.world.bodyAt(point.x, point.y, 0.1);
    if (!body || !body.dynamic) return;
    if (body.explosive) game.run.sim.fuse(body, 0.9);
    this.grab = game.world.addJoint(new GrabJoint(body, point.x, point.y));
  }

  pointerDown(raw) {
    const { game } = this;
    if (game.result) return;
    this.cursor = raw;
    if (this.tool === 'hand') return this.startGrab(raw);
    if (game.run && game.level.id !== 'sandbox') return this.deny('Stop the test (Enter) to keep building');
    if (this.tool === 'erase') {
      this.erasing = true;
      return this.erase(raw);
    }
    if (this.tool === 'select') {
      const found = game.run ? null : this.pick(raw);
      this.selected = found?.part?.id ?? null;
      if (found?.part) this.dragging = { id: found.part.id, from: raw, x: found.part.x, y: found.part.y, moved: false };
      return;
    }
    const point = this.snap(raw);
    const gesture = PARTS[this.tool].gesture;
    if (gesture === 'drop') return this.commitPart(this.draft(point, point));
    if (gesture === 'joint') return this.commitConnector(point, point);
    // Links can be dragged, or clicked once at each end.
    if (gesture === 'link' && this.start) {
      const from = this.start;
      this.start = null;
      return this.commitConnector(from, point);
    }
    this.start = { x: point.x, y: point.y };
  }

  pointerMove(raw) {
    const { game } = this;
    this.cursor = raw;
    if (this.grab) return this.grab.moveTo(raw.x, raw.y);
    if (this.erasing) return this.erase(raw);
    if (this.dragging) return this.moveSelected(raw);
    this.updateGhost(raw);
  }

  moveSelected(raw) {
    const { game, dragging } = this;
    const dx = raw.x - dragging.from.x;
    const dy = raw.y - dragging.from.y;
    if (!dragging.moved && Math.hypot(dx, dy) < 8 / game.camera.zoom) return;
    const part = game.blueprint.part(dragging.id);
    if (!part) return;
    if (!dragging.moved) {
      dragging.moved = true;
      game.history.record(game.blueprint);
    }
    const step = game.options.snap ? 0.25 : 0.001;
    const x = dragging.x + Math.round(dx / step) * step;
    const y = dragging.y + Math.round(dy / step) * step;
    // Ropes and rods tied to this part travel with it.
    for (const link of game.blueprint.links) {
      if (!LINK_KINDS.has(link.kind)) continue;
      if (link.a === part.id) {
        link.ax += x - part.x;
        link.ay += y - part.y;
      }
      if (link.b === part.id) {
        link.bx += x - part.x;
        link.by += y - part.y;
      }
    }
    part.x = x;
    part.y = y;
    // The forecast waits for the mouse to be released; it is too slow to run mid-drag.
    game.rebuild({ forecast: false });
  }

  pointerUp(raw) {
    const { game } = this;
    if (this.grab) this.releaseGrab();
    this.erasing = false;
    if (this.dragging) {
      const { id, moved } = this.dragging;
      this.dragging = null;
      if (moved) {
        refasten(game.level, game.blueprint, game.blueprint.part(id), game.options.joint);
        game.edited('place');
      }
      this.selected = id;
      return;
    }
    if (!this.start || !PARTS[this.tool]) return;
    const point = this.snap(raw);
    const from = this.start;
    if (PARTS[this.tool].gesture === 'link') {
      if (Math.hypot(point.x - from.x, point.y - from.y) > 0.4) {
        this.start = null;
        this.commitConnector(from, point);
      }
      return;
    }
    this.start = null;
    this.commitPart(this.draft(from, point));
  }

  updateGhost(raw) {
    const info = PARTS[this.tool];
    this.ghost = null;
    this.marker = null;
    if (!info || (this.game.run && this.game.level.id !== 'sandbox')) return;
    const point = this.snap(raw);
    this.marker = point;
    if (info.gesture === 'joint') return;
    if (info.gesture === 'link') {
      if (this.start) {
        const length = Math.hypot(point.x - this.start.x, point.y - this.start.y);
        this.ghost = { link: { kind: this.tool, from: this.start, to: point }, at: point, text: `${length.toFixed(2)} m · $${info.price}` };
      }
      return;
    }
    const part = this.draft(this.start ?? point, point);
    const reason = this.game.run ? null : this.refusal(part);
    const size = part.r ? `r ${part.r.toFixed(2)} m` : info.gesture === 'span' ? `${(part.w - part.h * 0.5).toFixed(2)} m · ${Math.round((-Math.atan2(Math.sin(part.a), Math.cos(part.a)) * 180) / Math.PI)}°` : `${part.w.toFixed(2)} × ${part.h.toFixed(2)} m`;
    this.ghost = { part, at: point, reason, text: reason ?? `${size} · $${partCost(part)}` };
  }
}

function distanceToSegment(p, link) {
  const ex = link.bx - link.ax;
  const ey = link.by - link.ay;
  const t = Math.max(0, Math.min(1, ((p.x - link.ax) * ex + (p.y - link.ay) * ey) / (ex * ex + ey * ey || 1)));
  return Math.hypot(p.x - link.ax - ex * t, p.y - link.ay - ey * t);
}
