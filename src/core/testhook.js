// window.__game, present only with ?test=1. Documented in docs/ARCHITECTURE.md section 10.

/**
 * @param {ReturnType<import('./app.js').createApp>} app
 * @param {{loop: ReturnType<import('./loop.js').createLoop>, errors: string[]}} internals
 */
export function createTestHook(app, { loop, errors }) {
  function run(maxSteps, until) {
    const events = [];
    let steps = 0;
    /** Move waiting events into `events`; true when they or the activity match `until`. */
    function collect() {
      const fresh = app.session?.takeEvents() ?? [];
      for (const event of fresh) events.push(event);
      return until !== undefined
        && (app.session?.activity() === until || fresh.some((event) => event.type === until));
    }
    let matched = collect(); // a command may have left events behind
    while (!matched && steps < maxSteps && app.session?.step()) {
      steps++;
      matched = collect();
    }
    app.scenes.top?.resync?.();
    return { steps, matched, activity: app.session?.activity() ?? null, events };
  }

  return {
    get state() {
      return structuredClone(app.session?.game ?? null);
    },
    get activity() {
      return app.session?.activity() ?? null;
    },
    get scene() {
      return app.scenes.top?.name ?? null;
    },
    get scenes() {
      return app.scenes.names;
    },
    get view() {
      return app.scenes.top?.view?.() ?? null;
    },
    get targets() {
      return app.scenes.top?.targets?.() ?? [];
    },
    get seed() {
      return app.session?.game?.seed ?? null;
    },
    get errors() {
      return errors.slice();
    },
    toPage: (x, y) => app.screen.toPage(x, y),
    issue(command) {
      if (!app.session?.game) return { ok: false, reason: 'wrong_activity' };
      return app.session.issue(command);
    },
    step: (count = 1) => run(count),
    fastForward: ({ maxSteps = 20000, until } = {}) => run(maxSteps, until),
    setLoop: (running) => (running ? loop.start() : loop.stop()),
    runFrames: (count) => loop.runFrames(count),
    replay: () => app.session?.replay() ?? null,
  };
}
