// Keyboard shortcuts.
import { PARTS, PART_ORDER } from '../parts/catalog.js';
import { MATERIAL_ORDER } from '../materials.js';
import { HAND_TOOLS } from '../ui/toolbar.js';

let clearArmed = 0;

function confirmClear(game) {
  if (game.time - clearArmed < 2.5) {
    clearArmed = 0;
    game.clearDesign();
  } else {
    clearArmed = game.time;
    game.say('Press C again to clear the design', 'bad');
  }
}

function yardKey(game, key, event) {
  const { editor } = game;
  if (event.ctrlKey || event.metaKey) {
    if (key === 'z') event.shiftKey ? game.redo() : game.undo();
    else if (key === 'y') game.redo();
    else return false;
    return true;
  }
  const part = PART_ORDER.find((k) => PARTS[k].hotkey === key) ?? HAND_TOOLS.find((t) => t.hotkey === key)?.key;
  if (part) {
    editor.choose(part);
    return true;
  }
  const pan = 40;
  const actions = {
    q: () => editor.rotate(-1),
    e: () => editor.rotate(1),
    f: () => editor.flipShape(),
    tab: () => {
      const allowed = MATERIAL_ORDER.filter((m) => editor.allowsMaterial(m));
      editor.chooseMaterial(allowed[(allowed.indexOf(editor.material) + 1) % allowed.length]);
    },
    delete: () => editor.deleteSelected(),
    backspace: () => editor.deleteSelected(),
    ' ': () => game.play(),
    enter: () => game.stop(),
    '.': () => game.stepOnce(),
    k: () => game.toggle('slow'),
    g: () => game.toggle('grid'),
    n: () => game.toggle('snap'),
    z: () => game.toggle('stress'),
    j: () => game.toggle('joint'),
    l: () => game.toggle('gravity'),
    c: () => confirmClear(game),
    x: () => {
      if (!game.run) game.say('Press play first, then X', 'bad');
      else if (game.level.id === 'sandbox') game.run.sim.detonateAll();
    },
    r: () => game.run?.reverseMotors(),
    arrowleft: () => game.camera.pan(pan, 0),
    arrowright: () => game.camera.pan(-pan, 0),
    arrowup: () => game.camera.pan(0, pan),
    arrowdown: () => game.camera.pan(0, -pan),
    home: () => game.frameCamera(),
    escape: () => {
      if (editor.start || editor.selected) {
        editor.cancel();
        editor.selected = null;
      } else if (game.run) game.stop();
      else game.goTo('levels');
    },
  };
  if (!actions[key]) return false;
  actions[key]();
  return true;
}

export function handleKey(game, event) {
  const key = event.key.toLowerCase();
  let handled = true;
  if (key === 'h') game.helpOpen = !game.helpOpen;
  else if (key === 'm') game.sfx.toggleMute();
  else if (game.helpOpen) {
    if (key === 'escape') game.helpOpen = false;
    else handled = false;
  } else if (game.screen === 'yard') handled = yardKey(game, key, event);
  else if (game.screen === 'levels' && key === 'escape') game.goTo('title');
  else if (game.screen === 'title' && (key === 'enter' || key === ' ')) game.goTo('levels');
  else handled = false;
  if (handled) event.preventDefault();
}
