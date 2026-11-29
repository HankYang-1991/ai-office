// After a part is moved or turned, its automatic joints are taken off and made again.
import { assemble } from '../parts/assemble.js';
import { Blueprint } from '../parts/blueprint.js';
import { autoFasten } from '../parts/fastening.js';

export function refasten(level, blueprint, part, jointKind) {
  if (!part) return;
  blueprint.links = blueprint.links.filter((l) => !(l.auto && l.kind !== 'rope' && (l.a === part.id || l.b === part.id)));
  if (jointKind === 'none') return;
  const without = new Blueprint(blueprint.serialize());
  without.removePart(part.id);
  autoFasten(blueprint, assemble(level, without).world, part, jointKind);
  // Wheels that had lost their axle to this part look for it again.
  for (const wheel of blueprint.parts) {
    if (wheel.kind !== 'wheel' && wheel.kind !== 'motor') continue;
    if (wheel === part || blueprint.links.some((l) => l.kind === 'axle' && l.b === wheel.id)) continue;
    const bare = new Blueprint(blueprint.serialize());
    bare.removePart(wheel.id);
    autoFasten(blueprint, assemble(level, bare).world, wheel, jointKind);
  }
}
