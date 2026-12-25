// Fixed-step loop: `update` always sees the same dt, whatever the display rate.

export const FRAME = 1 / 60;
const MAX_UPDATES = 5;

/**
 * @param {Object} options
 * @param {(dt: number) => void} options.update
 * @param {() => void} options.draw
 * @param {(error: unknown) => void} options.onError  the loop has already stopped
 * @param {(callback: (ms: number) => void) => number} [options.schedule]
 */
export function createLoop({ update, draw, onError, schedule = (cb) => requestAnimationFrame(cb) }) {
  let running = false;
  let generation = 0;
  let last = null;
  let owed = 0;

  function guarded(work) {
    try {
      work();
    } catch (error) {
      running = false;
      onError(error);
    }
  }

  function runUpdates(count) {
    for (let i = 0; i < count; i++) update(FRAME);
    draw();
  }

  return {
    get running() {
      return running;
    },
    start() {
      if (running) return;
      running = true;
      last = null;
      owed = 0;
      const mine = ++generation;
      const frame = (ms) => {
        if (!running || mine !== generation) return;
        if (last !== null) owed += (ms - last) / 1000;
        last = ms;
        let count = Math.floor(owed / FRAME + 1e-6);
        owed = Math.max(0, owed - count * FRAME);
        count = Math.min(count, MAX_UPDATES);
        guarded(() => runUpdates(count));
        schedule(frame);
      };
      schedule(frame);
    },
    stop() {
      running = false;
    },
    /** Run frames by hand while stopped. */
    runFrames(count) {
      guarded(() => runUpdates(count));
    },
  };
}
