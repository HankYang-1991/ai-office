// Small builders for the ground in each level. World units are metres, y points down.

export function slab(x0, y0, x1, y1, style = 'grass') {
  return { points: [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], style };
}

/** Two cliffs facing each other across a gap, with rock faces that lean in below the rim. */
export function canyon(left, right, { rim = 0, depth = 11, lean = 0.45 } = {}) {
  return [
    { style: 'grass', points: [[-40, rim], [left, rim], [left + lean, rim + 3], [left - 0.5, rim + depth], [-40, rim + depth]] },
    { style: 'grass', points: [[right, rim], [60, rim], [60, rim + depth], [right + 0.5, rim + depth], [right - lean, rim + 3]] },
  ];
}

export function floor(y = 0, style = 'grass') {
  return slab(-40, y, 60, y + 6, style);
}

export function ramp(x0, y0, x1, y1, base, style = 'grass') {
  return { style, points: [[x0, y0], [x1, y1], [x1, base], [x0, base]] };
}
