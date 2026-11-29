// Generators for the things levels ask you to knock down, and sandbox scenery.
// Each returns level props with negative ids so they never clash with player parts.

let serial = -1;

function prop(kind, mat, x, y, extra) {
  return { id: serial--, kind, mat, x, y, a: 0, locked: true, ...extra };
}

export function block(mat, x, y, w, h, extra = {}) {
  return prop('block', mat, x, y, { w, h, ...extra });
}

export function plank(mat, x, y, w, h = 0.24, extra = {}) {
  return prop('plank', mat, x, y, { w, h, ...extra });
}

export function crate(x, y, size = 1, extra = {}) {
  return prop('block', 'wood', x, y, { w: size, h: size, look: 'crate', ...extra });
}

export function tnt(x, y) {
  return prop('tnt', 'tnt', x, y, { w: 0.7, h: 0.7 });
}

/** A keep of stacked stone with two turrets, timber floors and battlements. */
export function fortress(cx, ground) {
  const role = 'target';
  const out = [];
  const storey = (y, half) => {
    for (const side of [-half, 0, half]) {
      out.push(block('stone', cx + side, y - 0.45, 0.8, 0.9, { role }));
      out.push(block('stone', cx + side, y - 1.35, 0.8, 0.9, { role }));
    }
    out.push(plank('wood', cx - half / 2, y - 1.95, half + 0.7, 0.3, { role }));
    out.push(plank('wood', cx + half / 2 + 0.36, y - 1.95, half - 0.02, 0.3, { role }));
    return y - 2.1;
  };
  let y = storey(ground, 2.2);
  y = storey(y, 1.7);
  for (const side of [-1.7, -0.6, 0.6, 1.7]) out.push(block('stone', cx + side, y - 0.35, 0.6, 0.7, { role }));
  // Corner turrets.
  for (const side of [-3.6, 3.6]) {
    for (let i = 0; i < 4; i++) out.push(block('stone', cx + side, ground - 0.5 - i, 1.1, 1, { role }));
    out.push(prop('wedge', 'wood', cx + side, ground - 4.45, { w: 1.4, h: 0.9, role, flip: side > 0 }));
  }
  return out;
}

/** A tall glass-and-ice conservatory. */
export function glasshouse(cx, ground) {
  const role = 'target';
  const out = [];
  let y = ground;
  for (let floorNo = 0; floorNo < 3; floorNo++) {
    for (const side of [-3, -1, 1, 3]) out.push(block('glass', cx + side, y - 0.8, 0.28, 1.6, { role }));
    for (const side of [-2, 0, 2]) out.push(plank('ice', cx + side, y - 1.72, 1.98, 0.24, { role }));
    y -= 1.84;
  }
  for (const side of [-2, 0, 2]) out.push(block('glass', cx + side, y - 0.45, 0.9, 0.9, { role }));
  return out;
}

/** Slim tower of blocks and floors for the wrecking ball. */
export function stack(cx, ground, storeys, role = 'target') {
  const out = [];
  let y = ground;
  for (let i = 0; i < storeys; i++) {
    out.push(block('stone', cx - 0.75, y - 0.55, 0.55, 1.1, { role }));
    out.push(block('stone', cx + 0.75, y - 0.55, 0.55, 1.1, { role }));
    out.push(plank('wood', cx, y - 1.25, 2.3, 0.3, { role }));
    y -= 1.4;
  }
  return out;
}

export function pyramid(cx, ground, rows, size = 0.8, mat = 'wood') {
  const out = [];
  for (let r = 0; r < rows; r++) {
    const n = rows - r;
    for (let i = 0; i < n; i++) {
      const x = cx + (i - (n - 1) / 2) * (size + 0.02);
      out.push(mat === 'wood' ? crate(x, ground - size / 2 - r * size, size) : block(mat, x, ground - size / 2 - r * size, size, size));
    }
  }
  return out;
}
