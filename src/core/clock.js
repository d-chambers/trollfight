// Turns real time into simulation steps, with speed and pause.

export const TICKS_PER_SECOND = 20;

export function createClock() {
  let owed = 0;
  return {
    /** @type {1|2|4} */
    speed: 1,
    paused: false,
    /** @param {number} dt seconds @returns {number} simulation steps to run now */
    advance(dt) {
      if (this.paused) return 0;
      // The small constant stops rounding error from delaying a step that is due.
      owed += dt * TICKS_PER_SECOND * this.speed;
      const steps = Math.floor(owed + 1e-9);
      owed = Math.max(0, owed - steps);
      return steps;
    },
  };
}
