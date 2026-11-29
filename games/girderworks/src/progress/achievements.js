// Works badges, awarded from saved progress and lifetime counts.

const won = (p, ids) => ids.every((id) => p.stars[id] > 0);
const starTotal = (p) => Object.values(p.stars).reduce((a, b) => a + b, 0);

export const ACHIEVEMENTS = [
  { id: 'clocked-in', name: 'Clocked In', text: 'Complete a contract', test: (p) => Object.keys(p.stars).length > 0 },
  { id: 'penny', name: 'Penny Pincher', text: 'Earn three stars', test: (p) => Object.values(p.stars).includes(3) },
  { id: 'spans', name: 'Span Master', text: 'Finish both bridges', test: (p) => won(p, ['first-span', 'iron-crossing']) },
  { id: 'sweep', name: 'Clean Sweep', text: 'All demolition orders', test: (p) => won(p, ['fort-grum', 'wreckers-swing', 'glass-gauntlet']) },
  { id: 'powder', name: 'Powder Monkey', text: 'Set off 10 charges', test: (p) => p.totals.blasts >= 10 },
  { id: 'glazier', name: 'Glazier’s Bane', text: 'Break 60 things', test: (p) => p.totals.shattered >= 60 },
  { id: 'lesson', name: 'Hard Lessons', text: 'Snap 25 joints', test: (p) => p.totals.snapped >= 25 },
  { id: 'sky', name: 'Head for Heights', text: 'Finish both towers', test: (p) => won(p, ['sky-scaffold', 'tremor-proof']) },
  { id: 'gold', name: 'Gold Plated', text: 'Collect 30 stars', test: (p) => starTotal(p) >= 30 },
];

export { starTotal };
