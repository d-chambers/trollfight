// The running game: the only path from scenes, bots and the test hook to the simulation.
// Records accepted commands so any session can be replayed.

/**
 * @param {typeof import('../sim/index.js')} sim
 * @param {import('./types.js').Content} content
 */
export function createSession(sim, content) {
  /** @type {import('./types.js').GameState|null} */
  let game = null;
  let initial = null;
  let commands = [];
  let events = [];
  let mapStart = null;
  let changes = 0;

  function collect() {
    for (const event of sim.drainEvents(game)) events.push(event);
  }

  return {
    get game() {
      return game;
    },
    /** The game as it was at the start of its map, or null. Read only. */
    get mapStart() {
      return mapStart;
    },
    /** Goes up whenever the game changes, to tell whether it needs saving. */
    get changes() {
      return changes;
    },
    /** Take over a new or loaded game. */
    start(state, startOfMap = null) {
      game = state;
      mapStart = structuredClone(startOfMap);
      changes++;
      initial = structuredClone(state);
      commands = [];
      events = [];
      collect();
    },
    /** Back to no game at all. */
    end() {
      game = null;
      initial = null;
      mapStart = null;
      commands = [];
      events = [];
    },
    activity: () => (game ? sim.activity(game) : null),
    check: (command) => sim.check(content, game, command),
    issue(command) {
      const at = game.steps;
      const copy = structuredClone(command);
      const result = sim.issue(content, game, command);
      if (result.ok) {
        commands.push({ at, command: copy });
        changes++;
      }
      collect();
      if (result.ok && command.type === 'startMap') mapStart = structuredClone(game);
      else if (!game.map) mapStart = null;
      return result;
    },
    step() {
      if (!game) return false;
      const moved = sim.step(content, game);
      if (moved) changes++;
      collect();
      return moved;
    },
    takeEvents() {
      const taken = events;
      events = [];
      return taken;
    },
    replay: () => (game ? structuredClone({ initial, commands, steps: game.steps }) : null),
  };
}

/** Rebuild a state from `session.replay()`, optionally stopping early. */
export function playReplay(sim, content, replay, untilSteps = replay.steps) {
  const game = structuredClone(replay.initial);
  function stepTo(target) {
    while (game.steps < target) {
      if (!sim.step(content, game)) return false;
      sim.drainEvents(game);
    }
    return true;
  }
  for (const { at, command } of replay.commands) {
    if (at > untilSteps) break;
    if (!stepTo(at)) throw new Error(`Replay diverged: stopped at step ${game.steps}, expected ${at}`);
    const result = sim.issue(content, game, structuredClone(command));
    if (!result.ok) throw new Error(`Replay diverged at step ${at}: ${command.type} gave ${result.reason}`);
    sim.drainEvents(game);
  }
  if (!stepTo(untilSteps)) throw new Error(`Replay diverged: stopped at step ${game.steps}, expected ${untilSteps}`);
  return game;
}
