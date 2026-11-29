// Sleeping by island: bodies linked by contacts or joints fall asleep together, and
// wake together as soon as any of them is disturbed.

const LINEAR = 0.04;
const ANGULAR = 0.06;
const DELAY = 0.7;

const parent = new Map();

function find(body) {
  let root = body;
  while (parent.get(root) !== root) root = parent.get(root);
  while (parent.get(body) !== root) {
    const next = parent.get(body);
    parent.set(body, root);
    body = next;
  }
  return root;
}

function union(a, b) {
  if (!a.dynamic || !b.dynamic) {
    // A moving kinematic platform wakes whatever rests on it or is bolted to it.
    const k = a.kinematic ? a : b.kinematic ? b : null;
    if (k && (k.vx || k.vy)) (a.kinematic ? b : a).wake();
    return;
  }
  parent.set(find(a), find(b));
}

export function updateSleeping(world, dt) {
  parent.clear();
  for (const body of world.bodies) {
    if (!body.dynamic) continue;
    parent.set(body, body);
    const moving =
      body.vx * body.vx + body.vy * body.vy > LINEAR * LINEAR || Math.abs(body.w) > ANGULAR || body.neverSleep;
    if (!body.sleeping) body.sleepTime = moving ? 0 : body.sleepTime + dt;
  }
  for (const c of world.contacts.values()) union(c.a, c.b);
  for (const j of world.joints) if (j.kind !== 'grab') union(j.a, j.b);

  const youngest = new Map();
  for (const body of parent.keys()) {
    const root = find(body);
    youngest.set(root, Math.min(youngest.get(root) ?? Infinity, body.sleeping ? Infinity : body.sleepTime));
  }
  for (const body of parent.keys()) {
    const age = youngest.get(find(body));
    if (age > DELAY) {
      if (!body.sleeping) {
        body.sleeping = true;
        body.vx = 0;
        body.vy = 0;
        body.w = 0;
      }
    } else if (body.sleeping) {
      body.wake();
    }
  }
}
