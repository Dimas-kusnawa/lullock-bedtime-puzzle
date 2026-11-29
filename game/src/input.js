// Keyboard and pointer input for the dial.
// Click (or tap) a wedge to choose it, then turn it gently with the
// arrow keys, A / D, or a slow horizontal drag. Nothing here is fast.

export const ACTION_LEFT = 'left';
export const ACTION_RIGHT = 'right';
export const ACTION_CONFIRM = 'confirm';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, handlers) {
  const keyMap = {
    ArrowLeft: ACTION_LEFT,
    a: ACTION_LEFT,
    A: ACTION_LEFT,
    ArrowRight: ACTION_RIGHT,
    d: ACTION_RIGHT,
    D: ACTION_RIGHT,
    Enter: ACTION_CONFIRM,
    ' ': ACTION_CONFIRM,
    m: ACTION_MUTE,
    M: ACTION_MUTE,
    r: ACTION_RESTART,
    R: ACTION_RESTART,
  };

  function onKey(event) {
    const action = keyMap[event.key];
    if (!action) return;
    event.preventDefault();
    handlers.onAction(action);
  }

  // A drag turns the chosen wedge: drag right to turn clockwise,
  // drag left to turn the other way. One 45-degree step per 90 px.
  let dragX = null;
  let dragAccum = 0;

  function point(event) {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  function onPointerDown(event) {
    const p = point(event);
    dragX = p.x;
    dragAccum = 0;
    handlers.onPick(p.x, p.y);
  }

  function onPointerMove(event) {
    if (dragX === null) return;
    const p = point(event);
    dragAccum += p.x - dragX;
    dragX = p.x;
    while (dragAccum >= 90) {
      dragAccum -= 90;
      handlers.onAction(ACTION_RIGHT);
    }
    while (dragAccum <= -90) {
      dragAccum += 90;
      handlers.onAction(ACTION_LEFT);
    }
  }

  function onPointerUp() {
    dragX = null;
    dragAccum = 0;
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove);
  window.addEventListener('pointerup', onPointerUp);

  return {
    destroy() {
      window.removeEventListener('keydown', onKey);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    },
  };
}
