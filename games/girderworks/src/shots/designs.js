// Worked designs for each contract, built through the same placement calls the mouse
// uses. The staged screenshot scenes start from these, and scripts/solve-levels.mjs
// plays every one to prove each level can be won.
import { draftPart, placeLink, placePart, spanPart } from '../build/placement.js';
import { Blueprint } from '../parts/blueprint.js';

const pt = (x, y) => ({ x, y });

function maker(level) {
  const bp = new Blueprint();
  const api = {
    bp,
    span(kind, mat, x0, y0, x1, y1, options) {
      return placePart(level, bp, spanPart(kind, mat, pt(x0, y0), pt(x1, y1)), options);
    },
    drop(kind, x, y, angle = 0) {
      return placePart(level, bp, draftPart(kind, 'wood', pt(x, y), pt(x, y), angle));
    },
    box(kind, mat, x, y, w, h, angle = 0) {
      return placePart(level, bp, { kind, mat, x, y, a: angle, w, h });
    },
    disc(kind, mat, x, y, r) {
      return placePart(level, bp, { kind, mat, x, y, a: 0, r, w: r * 2, h: r * 2 });
    },
    link(kind, x0, y0, x1, y1) {
      return placeLink(level, bp, kind, pt(x0, y0), pt(x1, y1));
    },
  };
  return api;
}

export const DESIGNS = {
  'first-span'(level) {
    const m = maker(level);
    m.span('beam', 'wood', -5.2, 0.18, 0, 0.18);
    m.span('beam', 'wood', 0, 0.18, 5.2, 0.18);
    m.span('beam', 'wood', -4.75, 2.9, 0, 0.18);
    m.span('beam', 'wood', 4.75, 2.9, 0, 0.18);
    return m.bp;
  },

  'iron-crossing'(level) {
    const m = maker(level);
    const deck = [-9.2, -4.6, 0, 4.6, 9.2];
    for (let i = 0; i < 4; i++) m.span('beam', 'steel', deck[i], 0.18, deck[i + 1], 0.18);
    m.span('beam', 'steel', 0, 3, 0, 0.18);
    m.span('beam', 'steel', -8.8, 3.4, -4.6, 0.18);
    m.span('beam', 'steel', 8.8, 3.4, 4.6, 0.18);
    m.span('beam', 'wood', -0.5, 2.6, -4.6, 0.18);
    m.span('beam', 'wood', 0.5, 2.6, 4.6, 0.18);
    return m.bp;
  },

  'sky-scaffold'(level) {
    const m = maker(level);
    let y = 0;
    for (const half of [2, 1.6, 1.2]) {
      const top = y - 2.75;
      m.span('beam', 'wood', -half, y, -half + 0.4, top, { joint: 'weld' });
      m.span('beam', 'wood', half, y, half - 0.4, top, { joint: 'weld' });
      m.span('beam', 'wood', -half + 0.4, top, half - 0.4, top, { joint: 'weld' });
      m.span('plank', 'wood', -half, y, half - 0.4, top, { joint: 'weld' });
      y = top - 0.12;
    }
    return m.bp;
  },

  'tremor-proof'(level) {
    const m = maker(level);
    m.span('beam', 'steel', -2.6, 0.05, 0, -3.4, { joint: 'weld' });
    m.span('beam', 'steel', 2.6, 0.05, 0, -3.4, { joint: 'weld' });
    m.span('beam', 'steel', -1.3, -1.7, 1.3, -1.7, { joint: 'weld' });
    m.span('beam', 'wood', 0, -3.4, 0, -6.4, { joint: 'weld' });
    return m.bp;
  },

  'eggshell-express'(level) {
    const m = maker(level);
    m.drop('balloon', 0, -8.6);
    return m.bp;
  },

  'counterweight'(level) {
    const m = maker(level);
    m.box('block', 'stone', -1.6, -4.4, 1.5, 1.5);
    return m.bp;
  },

  'hill-hauler'(level) {
    const m = maker(level);
    m.span('plank', 'wood', -11, -0.55, -8, -0.55);
    m.disc('motor', 'rubber', -11, -0.55, 0.55);
    m.disc('motor', 'rubber', -8, -0.55, 0.55);
    return m.bp;
  },

  'balloon-freight'(level) {
    const m = maker(level);
    for (const dx of [-0.35, -0.12, 0.12, 0.35]) m.drop('balloon', -5 + dx, -0.6);
    return m.bp;
  },

  'rocket-post'(level) {
    const m = maker(level);
    m.drop('thruster', -6, -0.5, Math.PI / 12);
    return m.bp;
  },

  'wreckers-swing'(level) {
    const m = maker(level);
    m.disc('ball', 'steel', -7.4, -8.6, 0.9);
    m.link('rope', 0, -9.4, -7.4, -8.6);
    return m.bp;
  },

  'fort-grum'(level) {
    const m = maker(level);
    m.drop('tnt', 0.9, -0.35);
    m.drop('tnt', 3.1, -0.35);
    m.drop('tnt', -0.9, -0.35);
    return m.bp;
  },

  'glass-gauntlet'(level) {
    const m = maker(level);
    m.drop('tnt', 1, -0.35);
    m.disc('ball', 'steel', 0, -10, 1);
    return m.bp;
  },
};
