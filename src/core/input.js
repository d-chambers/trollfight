// Collects browser input as plain events in logical pixels, handed out once per update.

/** @typedef {import('./types.js').InputEvent} InputEvent */

// Keys whose browser action (scrolling, focus, quick find, history) would disturb the game.
const CAPTURED = new Set(['Space', 'Tab', 'Backspace', 'Slash', 'Quote', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

/** @param {ReturnType<import('./screen.js').createScreen>} screen */
export function createInput(screen) {
  const { canvas } = screen;
  /** @type {InputEvent[]} */
  let queue = [];
  const held = new Set();

  const input = {
    x: 0,
    y: 0,
    /** The mouse has been seen, and has not left the page. */
    inside: false,
    /** @param {string} code KeyboardEvent.code, e.g. 'KeyW' */
    isDown: (code) => held.has(code),
    /** Events since the last call. */
    drain() {
      const events = queue;
      queue = [];
      return events;
    },
  };

  function pointer(type, event) {
    const { x, y } = screen.toLogical(event.clientX, event.clientY);
    input.x = x;
    input.y = y;
    input.inside = true;
    // Only the latest of a run of moves matters.
    if (type === 'move' && queue.at(-1)?.type === 'move') queue.pop();
    queue.push({ type, x, y, button: Math.max(0, event.button), shift: event.shiftKey, time: event.timeStamp });
  }
  function cancel() {
    held.clear();
    queue.push({ type: 'cancel' });
  }

  canvas.addEventListener('pointerdown', (event) => {
    canvas.setPointerCapture(event.pointerId); // keeps drags alive outside the canvas
    pointer('down', event);
  });
  document.documentElement.addEventListener('pointerleave', () => { input.inside = false; });
  canvas.addEventListener('pointerup', (event) => pointer('up', event));
  canvas.addEventListener('pointermove', (event) => {
    // With one button held, pressing or letting go of another arrives as a move that names the button.
    if (event.button >= 0) pointer(event.buttons & [1, 4, 2][event.button] ? 'down' : 'up', event);
    else pointer('move', event);
  });
  canvas.addEventListener('pointercancel', cancel);
  canvas.addEventListener('wheel', (event) => {
    event.preventDefault();
    const { x, y } = screen.toLogical(event.clientX, event.clientY);
    queue.push({ type: 'wheel', x, y, dy: event.deltaY });
  }, { passive: false });
  window.addEventListener('contextmenu', (event) => event.preventDefault());
  window.addEventListener('blur', cancel);

  function key(type, event) {
    const { key: name, code, shiftKey, ctrlKey, metaKey, altKey, repeat } = event;
    if (CAPTURED.has(code) && !ctrlKey && !metaKey && !altKey) event.preventDefault();
    queue.push({ type, key: name, code, shift: shiftKey, ctrl: ctrlKey || metaKey, repeat });
  }
  window.addEventListener('keydown', (event) => {
    held.add(event.code);
    key('keydown', event);
  });
  window.addEventListener('keyup', (event) => {
    held.delete(event.code);
    key('keyup', event);
  });
  return input;
}
