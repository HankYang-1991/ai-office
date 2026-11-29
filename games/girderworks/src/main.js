// GIRDERWORKS: boot, canvas sizing and the fixed-timestep loop.
import { Sfx } from './audio/sfx.js';
import { Game } from './game.js';
import { handleKey } from './input/keys.js';
import { attachPointer } from './input/pointer.js';
import { STEP } from './physics/world.js';
import { SaveData } from './progress/saveData.js';
import { drawScreen } from './screens.js';
import { stageShot } from './shots/stage.js';
import { Ui } from './ui/widgets.js';

const canvas = document.getElementById('game');
const context = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed')) || 1;

// Staged screenshot scenes never read or write the player's save.
const save = new SaveData({ persist: !shot });
const sfx = new Sfx();
sfx.muted = save.data.muted;
const game = new Game({ sfx, save, seed });
const ui = new Ui();
ui.ctx = context;
let scale = 1;

function resize() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  // The interface is laid out for 1280 x 720 and scales with the window.
  const fit = Math.max(0.55, Math.min(width / 1280, height / 720));
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  scale = fit * dpr;
  game.size = { w: width / fit, h: height / fit };
  uiScale = fit;
  if (game.screen === 'yard') game.frameCamera();
}

let uiScale = 1;

function draw() {
  ui.begin(context);
  drawScreen(ui, game, scale);
}

let last = performance.now();
let owed = 0;

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  owed += elapsed * (game.options.slow ? 0.25 : 1);
  let steps = 0;
  while (owed >= STEP && steps < 4) {
    owed -= STEP;
    steps++;
  }
  // A machine too slow to keep up drops time rather than spiralling.
  if (steps === 4) owed = 0;
  game.tick(steps);
  draw();
  requestAnimationFrame(frame);
}

window.addEventListener('resize', () => {
  resize();
  if (shot) draw();
});
window.addEventListener('keydown', (event) => {
  sfx.unlock();
  const muted = sfx.muted;
  handleKey(game, event);
  if (sfx.muted !== muted) {
    save.data.muted = sfx.muted;
    save.save();
  }
});
attachPointer(canvas, game, ui, () => uiScale);
resize();

if (shot) {
  stageShot(game, shot);
  draw();
  draw(); // a second pass so hover-free regions and cached art are settled
  document.body.dataset.ready = 'true';
} else {
  requestAnimationFrame(frame);
}

// A handle for the automated play tests.
window.girderworks = { game, ui, draw };
