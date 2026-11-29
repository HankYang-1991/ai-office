// Mouse and touch: the interface gets first refusal, then the camera, then the tools.

export function attachPointer(canvas, game, ui, scaleOf) {
  const touches = new Map();
  let panning = null;
  let using = false;

  const at = (event) => {
    const rect = canvas.getBoundingClientRect();
    const scale = scaleOf();
    return { x: (event.clientX - rect.left) / scale, y: (event.clientY - rect.top) / scale };
  };
  const toWorld = (p) => game.camera.toWorld(p.x, p.y);

  canvas.addEventListener('pointerdown', (event) => {
    game.sfx.unlock();
    canvas.setPointerCapture(event.pointerId);
    const p = at(event);
    ui.pointer = p;
    if (event.pointerType === 'touch') {
      touches.set(event.pointerId, p);
      if (touches.size === 2) {
        game.editor.cancel();
        using = false;
        return;
      }
    }
    if (event.button === 0 && ui.click(p)) return;
    if (game.screen !== 'yard' || game.helpOpen) return;
    if (event.button === 1 || event.button === 2) {
      panning = p;
      return;
    }
    using = true;
    game.editor.pointerDown(toWorld(p));
  });

  canvas.addEventListener('pointermove', (event) => {
    const p = at(event);
    ui.pointer = p;
    if (touches.has(event.pointerId) && touches.size === 2) {
      // Two fingers: pan with their midpoint, zoom with their spread.
      const before = [...touches.values()];
      touches.set(event.pointerId, p);
      const after = [...touches.values()];
      const mid = (t) => ({ x: (t[0].x + t[1].x) / 2, y: (t[0].y + t[1].y) / 2 });
      const span = (t) => Math.hypot(t[0].x - t[1].x, t[0].y - t[1].y) || 1;
      game.camera.pan(mid(after).x - mid(before).x, mid(after).y - mid(before).y);
      game.camera.zoomAt(mid(after).x, mid(after).y, span(after) / span(before));
      return;
    }
    if (game.screen !== 'yard') return;
    if (panning) {
      game.camera.pan(p.x - panning.x, p.y - panning.y);
      panning = p;
    } else if (using || !ui.covers(p)) game.editor.pointerMove(toWorld(p));
    else {
      game.editor.ghost = null;
      game.editor.marker = null;
    }
  });

  const release = (event) => {
    touches.delete(event.pointerId);
    panning = null;
    if (using) game.editor.pointerUp(toWorld(at(event)));
    using = false;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  canvas.addEventListener(
    'wheel',
    (event) => {
      event.preventDefault();
      if (game.screen !== 'yard') return;
      const p = at(event);
      game.camera.zoomAt(p.x, p.y, Math.exp(-event.deltaY * 0.0012));
    },
    { passive: false },
  );
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
}
