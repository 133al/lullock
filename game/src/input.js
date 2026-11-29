// Input for Lullock: drag the ring with pointer or mouse, nudge it with the
// arrow keys, let go (or press Space) to settle a petal under the star, M
// toggles the sound. Nothing here is fast: a drag turns the ring slowly, and
// the game never punishes a wrong turn.
import { DRAG_SENSITIVITY, KEY_STEP } from './config.js';

/**
 * Wire the canvas and the keyboard. `handlers` is { onDrag(dx), onRelease(),
 * onNudge(direction), onSettle(), onToggleSound(), onFirstGesture() }.
 */
export function attachInput(canvas, handlers) {
  let dragging = false;
  let lastX = 0;

  canvas.addEventListener('pointerdown', (event) => {
    dragging = true;
    lastX = event.clientX;
    canvas.setPointerCapture(event.pointerId);
    handlers.onFirstGesture();
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    const dx = event.clientX - lastX;
    lastX = event.clientX;
    handlers.onDrag(dx * DRAG_SENSITIVITY);
  });
  const release = () => {
    if (!dragging) return;
    dragging = false;
    handlers.onRelease();
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  window.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'a' || event.key === 'A') {
      handlers.onFirstGesture();
      handlers.onNudge(-KEY_STEP);
      event.preventDefault();
    } else if (event.key === 'ArrowRight' || event.key === 'd' || event.key === 'D') {
      handlers.onFirstGesture();
      handlers.onNudge(KEY_STEP);
      event.preventDefault();
    } else if (event.key === ' ' || event.key === 'Enter') {
      handlers.onFirstGesture();
      handlers.onSettle();
      event.preventDefault();
    } else if (event.key === 'm' || event.key === 'M') {
      handlers.onToggleSound();
    }
  });

  return {
    /** True while the player is holding the ring. */
    get dragging() {
      return dragging;
    },
  };
}
