// Stars, best costs, badges and saved designs, kept in localStorage.
import { ACHIEVEMENTS } from './achievements.js';

const KEY = 'girderworks.save.v1';

export function emptyProgress() {
  return { stars: {}, best: {}, designs: {}, badges: [], totals: { blasts: 0, shattered: 0, snapped: 0 }, muted: false };
}

export class SaveData {
  constructor({ persist = true } = {}) {
    this.persist = persist;
    this.data = emptyProgress();
    if (!persist) return;
    try {
      const stored = JSON.parse(localStorage.getItem(KEY));
      if (stored) this.data = { ...this.data, ...stored, totals: { ...this.data.totals, ...stored.totals } };
    } catch {
      // Private windows may refuse storage; play on without saving.
    }
  }

  save() {
    if (!this.persist) return;
    try {
      localStorage.setItem(KEY, JSON.stringify(this.data));
    } catch {
      this.persist = false;
    }
  }

  recordWin(levelId, stars, cost) {
    const { data } = this;
    data.stars[levelId] = Math.max(stars, data.stars[levelId] ?? 0);
    data.best[levelId] = Math.min(cost, data.best[levelId] ?? Infinity);
    this.save();
  }

  count(stats) {
    for (const key of Object.keys(this.data.totals)) this.data.totals[key] += stats[key] ?? 0;
    this.save();
  }

  /** Newly earned badges since the last call. */
  awardBadges() {
    const fresh = ACHIEVEMENTS.filter((a) => !this.data.badges.includes(a.id) && a.test(this.data));
    for (const badge of fresh) this.data.badges.push(badge.id);
    if (fresh.length) this.save();
    return fresh;
  }
}
