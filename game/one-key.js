// The whole of the controls: one key, or the mouse, or a finger. Down is hold, up is let go.
const HOLD = new Set(['Space', 'Enter', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'KeyA', 'KeyD', 'KeyW', 'KeyS']);

export function listen(canvas) {
  const down = new Set();
  const state = { held: false, presses: 0, taps: [] };
  const refresh = () => { state.held = down.size > 0; };
  const press = (name) => { if (down.has(name)) return; if (!down.size) state.presses += 1; down.add(name); refresh(); };
  const release = (name) => { down.delete(name); refresh(); };
  window.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (HOLD.has(event.code)) { event.preventDefault(); if (!event.repeat) press(event.code); } else if (!event.repeat && (event.code === 'KeyM' || event.code === 'KeyP' || event.code === 'Escape')) state.taps.push(event.code);
  });
  window.addEventListener('keyup', (event) => { if (HOLD.has(event.code)) { event.preventDefault(); release(event.code); } });
  canvas.addEventListener('pointerdown', (event) => { event.preventDefault(); canvas.focus({ preventScroll: true }); canvas.setPointerCapture?.(event.pointerId); press('pointer'); }); // the focus: inside a frame on somebody's page the key belongs to that page until then
  for (const name of ['pointerup', 'pointercancel']) canvas.addEventListener(name, () => release('pointer'));
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  const letGo = () => { down.clear(); refresh(); };
  window.addEventListener('blur', letGo);
  document.addEventListener('visibilitychange', () => { if (document.hidden) letGo(); });
  /** A press that has not been answered yet; asking takes it. */
  state.takePress = () => { const was = state.presses > 0; state.presses = 0; return was; };
  state.takeTaps = () => state.taps.splice(0);
  return state;
}
