// A small immediate-mode toolkit on canvas: draw a button and it is clickable that frame.
import { COLORS, font } from './theme.js';

export class Ui {
  constructor() {
    this.regions = [];
    this.pointer = { x: -1, y: -1 };
    this.ctx = null;
  }

  begin(ctx) {
    this.ctx = ctx;
    this.regions.length = 0;
  }

  inside(x, y, w, h, p = this.pointer) {
    return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
  }

  /** Marks an area that swallows clicks so they do not reach the world beneath. */
  block(x, y, w, h) {
    this.regions.push({ x, y, w, h, onClick: null });
  }

  click(p) {
    for (let i = this.regions.length - 1; i >= 0; i--) {
      const r = this.regions[i];
      if (this.inside(r.x, r.y, r.w, r.h, p)) {
        r.onClick?.();
        return true;
      }
    }
    return false;
  }

  covers(p) {
    return this.regions.some((r) => this.inside(r.x, r.y, r.w, r.h, p));
  }

  box(x, y, w, h, fill, radius = 8, stroke = null, line = 1.5) {
    const ctx = this.ctx;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = line;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  panel(x, y, w, h, radius = 10) {
    this.box(x, y, w, h, COLORS.panel, radius, COLORS.panelEdge);
    this.block(x, y, w, h);
  }

  text(str, x, y, { size = 14, weight = 700, color = COLORS.ink, align = 'left', max, shadow = false } = {}) {
    const ctx = this.ctx;
    ctx.font = font(size, weight);
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    if (shadow) {
      ctx.fillStyle = 'rgba(8,10,18,0.75)';
      ctx.fillText(str, x + 1.5, y + 2, max);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y, max);
  }

  measure(str, size = 14, weight = 700) {
    this.ctx.font = font(size, weight);
    return this.ctx.measureText(str).width;
  }

  /** Word-wraps into lines no wider than `width`; returns the number drawn. */
  wrap(str, x, y, width, lineHeight, options = {}) {
    const words = str.split(' ');
    let line = '';
    let row = 0;
    for (const word of words) {
      const next = line ? `${line} ${word}` : word;
      if (line && this.measure(next, options.size, options.weight) > width) {
        this.text(line, x, y + row++ * lineHeight, options);
        line = word;
      } else line = next;
    }
    if (line) this.text(line, x, y + row++ * lineHeight, options);
    return row;
  }

  button(x, y, w, h, { onClick, active = false, disabled = false, label, size = 14, radius = 7, fill, ink } = {}) {
    const hover = !disabled && this.inside(x, y, w, h);
    const back = active ? COLORS.buttonActive : (fill ?? (hover ? COLORS.buttonHover : COLORS.button));
    this.box(x, y + 2, w, h, 'rgba(0,0,0,0.4)', radius);
    this.box(x, y, w, h, back, radius, active ? '#ffe3a0' : hover ? '#8aa6d6' : '#3c4d70');
    this.ctx.fillStyle = 'rgba(255,255,255,0.09)';
    this.ctx.fillRect(x + 3, y + 2, w - 6, h * 0.32);
    if (disabled) this.ctx.globalAlpha = 0.35;
    if (label) {
      this.text(label, x + w / 2, y + h / 2 + 1, { size, weight: 800, align: 'center', color: ink ?? (active ? COLORS.inkDark : COLORS.ink), max: w - 8 });
    }
    this.ctx.globalAlpha = 1;
    this.regions.push({ x, y, w, h, onClick: disabled ? null : onClick });
    return hover;
  }

  star(cx, cy, r, filled) {
    const ctx = this.ctx;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      const d = i % 2 ? r * 0.46 : r;
      ctx.lineTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d);
    }
    ctx.closePath();
    ctx.fillStyle = filled ? '#ffcc3d' : '#2b3854';
    ctx.fill();
    ctx.lineWidth = Math.max(1, r * 0.13);
    ctx.strokeStyle = filled ? '#8a5a06' : '#55688e';
    ctx.stroke();
  }
}
