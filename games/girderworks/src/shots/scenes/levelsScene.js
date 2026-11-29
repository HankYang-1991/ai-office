// The contract board part-way through a career (staged progress, never saved).

export function levelsShot(game) {
  const { data } = game.save;
  data.stars = {
    'first-span': 3,
    'sky-scaffold': 3,
    'fort-grum': 2,
    'hill-hauler': 3,
    'iron-crossing': 2,
    'eggshell-express': 3,
    'wreckers-swing': 1,
    counterweight: 2,
  };
  data.best = {
    'first-span': 310,
    'sky-scaffold': 485,
    'fort-grum': 450,
    'hill-hauler': 465,
    'iron-crossing': 1690,
    'eggshell-express': 90,
    'wreckers-swing': 640,
    counterweight: 210,
  };
  data.totals = { blasts: 23, shattered: 71, snapped: 41 };
  game.save.awardBadges();
  game.goTo('levels');
}
