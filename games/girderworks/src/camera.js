// Pan, zoom and shake. `zoom` is screen pixels (UI units) per metre.

export class Camera {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.zoom = 40;
    this.ox = 640; // screen point that the camera centre maps to
    this.oy = 360;
    this.shakeX = 0;
    this.shakeY = 0;
  }

  /** Frames a world rectangle inside a screen rectangle. */
  frame(view, screen) {
    this.ox = screen.x + screen.w / 2;
    this.oy = screen.y + screen.h / 2;
    this.zoom = Math.min(screen.w / (view.x1 - view.x0), screen.h / (view.y1 - view.y0));
    this.x = (view.x0 + view.x1) / 2;
    this.y = (view.y0 + view.y1) / 2;
  }

  toScreen(x, y) {
    return { x: (x - this.x) * this.zoom + this.ox, y: (y - this.y) * this.zoom + this.oy };
  }

  toWorld(sx, sy) {
    return { x: (sx - this.ox) / this.zoom + this.x, y: (sy - this.oy) / this.zoom + this.y };
  }

  pan(dx, dy) {
    this.x -= dx / this.zoom;
    this.y -= dy / this.zoom;
  }

  zoomAt(sx, sy, factor) {
    const before = this.toWorld(sx, sy);
    this.zoom = Math.max(14, Math.min(140, this.zoom * factor));
    const after = this.toWorld(sx, sy);
    this.x += before.x - after.x;
    this.y += before.y - after.y;
  }

  shake(trauma, time) {
    const power = trauma * trauma * 14;
    this.shakeX = Math.sin(time * 61) * Math.cos(time * 23) * power;
    this.shakeY = Math.cos(time * 53) * Math.sin(time * 31) * power;
  }

  apply(ctx, scale) {
    const z = this.zoom * scale;
    ctx.setTransform(z, 0, 0, z, (this.ox + this.shakeX - this.x * this.zoom) * scale, (this.oy + this.shakeY - this.y * this.zoom) * scale);
  }

  visible() {
    const a = this.toWorld(0, 0);
    const b = this.toWorld(this.ox * 2, this.oy * 2);
    return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
  }
}
