// Boots the platform. Everything is imported inside `boot` so that a module that fails to load
// still reaches the recovery screen.

/** @type {string[]} */
const errors = [];
const record = (error) => errors.push(String(error?.stack ?? error));

// A stray failure, such as in audio, is recorded but does not stop the game.
window.addEventListener('error', (event) => record(event.error ?? event.message));
window.addEventListener('unhandledrejection', (event) => record(event.reason));

/** Something the game cannot continue from. */
function fail(error) {
  record(error);
  console.error(error);
  document.getElementById('failure').hidden = false;
}
document.getElementById('reload').addEventListener('click', () => window.location.reload());

async function boot() {
  const [{ createApp }, { createLoop }, { createTestHook }, { start }] = await Promise.all([
    import('./core/app.js'),
    import('./core/loop.js'),
    import('./core/testhook.js'),
    import('./scenes/index.js'),
  ]);
  const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('screen'));
  const app = createApp(canvas, new URLSearchParams(window.location.search));
  const { ctx, width, height } = app.screen;
  const loop = createLoop({
    update: (dt) => app.scenes.update(dt, app.input.drain()),
    draw() {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, width, height);
      app.scenes.draw(ctx);
    },
    onError(error) {
      app.broken = true; // so that a game that has gone wrong is not saved
      fail(error);
    },
  });
  if (app.test) window.__game = createTestHook(app, { loop, errors });
  await start(app);
  loop.start();
}

boot().catch(fail);
