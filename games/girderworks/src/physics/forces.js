// External forces applied before solving: gravity, balloon lift, thrusters and air drag.

const MAX_SPEED = 55;

export function applyForces(world, h) {
  const g = world.gravityOn ? world.gravity : 0;
  for (const body of world.bodies) {
    if (!body.dynamic || body.sleeping) continue;
    body.vy += g * body.gravityScale * h;
    if (body.lift) body.applyImpulse(0, -body.lift * world.gravity * h);
    if (body.thrust && world.thrustersOn && body.fuel > 0) {
      const dx = Math.sin(body.a);
      const dy = -Math.cos(body.a);
      body.applyImpulse(dx * body.thrust * h, dy * body.thrust * h);
      body.fuel -= h;
      body.firing = true;
    } else if (body.thrust) {
      body.firing = false;
    }
    const linear = 1 / (1 + h * body.linearDamping);
    body.vx *= linear;
    body.vy *= linear;
    body.w *= 1 / (1 + h * body.angularDamping);
    const speed = Math.hypot(body.vx, body.vy);
    if (speed > MAX_SPEED) {
      body.vx *= MAX_SPEED / speed;
      body.vy *= MAX_SPEED / speed;
    }
  }
}

export function integrate(world, h) {
  for (const body of world.bodies) {
    if (body.isStatic || body.sleeping) continue;
    body.x += (body.vx + body.bvx) * h;
    body.y += (body.vy + body.bvy) * h;
    body.a += (body.w + body.bw) * h;
    body.bvx = 0;
    body.bvy = 0;
    body.bw = 0;
    body.updateGeometry();
  }
}
