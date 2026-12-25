// Starting, saving, loading and retrying a game, and keeping two tabs from overwriting each other's saves.
import * as sim from '../sim/index.js';
import { dim } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { LOAD_REASONS, SLOT_NAMES } from '../ui/words.js';

/**
 * @param {any} app
 * @param {() => void} begin  shows the session's game, which has just been replaced
 */
export function createSaving(app, begin) {
  const { content, session, storage, toasts } = app;
  /** A scene rewritten since the save was made starts again; the rest is only looked at. */
  function validate(data) {
    sim.repairSave(content, data);
    return sim.validateGame(content, data);
  }
  const options = { version: sim.SAVE_VERSION, migrations: sim.migrations, validate };
  /** The player has been told that autosaving fails. */
  let warned = false;
  /** `session.changes` when the autosave was last up to date. */
  let kept = null;
  /** The start of the map that the checkpoint slot holds. */
  let checkpoint = null;

  /** @returns {import('../core/types.js').SaveMeta} */
  const metaOf = (game) => ({
    leaderName: game.leaderName,
    mapId: game.map?.id ?? null,
    day: game.map ? sim.clockOf(content, game).day : 1,
    reputation: Math.round(game.reputation),
    activity: sim.activity(game),
  });
  const write = (slot, game, start) => storage.save(slot, { ...options, data: game, meta: metaOf(game), start });

  /** @returns {{ok: boolean, reason?: string}} */
  function save(slot) {
    const { game, mapStart } = session;
    if (slot === 'auto' && mapStart && mapStart !== checkpoint && write('checkpoint', mapStart).ok) checkpoint = mapStart;
    const result = write(slot, game, mapStart);
    if (result.ok) {
      if (slot === 'auto') kept = session.changes;
      warned = false;
    } else if (result.reason === 'elsewhere') taken();
    else if (slot !== 'auto' || !warned) {
      warned = true;
      toasts.add(LOAD_REASONS[result.reason], 'bad');
    }
    return result;
  }

  /** Save if anything changed. A lost map is not kept, so that the autosave still holds a game that can be won. */
  function autosave() {
    if (!session.game || app.broken || session.activity() === 'defeat' || session.changes === kept) return;
    save('auto');
  }

  function play(game, mapStart = null) {
    kept = null;
    storage.claim();
    session.start(game, mapStart);
    begin();
  }

  /** The released build kept the start of the map only in a slot that all games shared. */
  function sharedStart(game, savedAt) {
    const { ok, data, savedAt: startedAt } = storage.read('checkpoint', options);
    // A map begun after this save is another attempt, perhaps with another army.
    return ok && startedAt <= savedAt && data.seed === game.seed && data.leaderId === game.leaderId && data.map?.id === game.map.id && data.steps <= game.steps ? data : null;
  }

  function load(slot) {
    const { ok, reason, data, start, savedAt, recovered } = storage.load(slot, options);
    if (!ok) {
      toasts.add(LOAD_REASONS[reason], 'bad');
      return false;
    }
    play(data, data.map && (start ?? (slot === 'checkpoint' ? data : sharedStart(data, savedAt))));
    // Looking into an old save does not replace the autosave; playing on from it does.
    kept ??= session.changes;
    if (recovered) toasts.add('That save was damaged, so an older copy of it was loaded.', 'bad');
    return true;
  }

  /** The newest save that can be played, and those newer ones that cannot. The start of a map is the last resort. */
  function newest() {
    const all = storage.list().map(({ slot, savedAt }) => ({ savedAt, ...storage.read(slot, options), slot }));
    const age = (save) => (save.slot === 'checkpoint' ? 0 : save.savedAt);
    const best = all.filter((save) => save.ok).sort((a, b) => age(b) - age(a))[0] ?? null;
    // A damaged save has lost its time, so it may be newer.
    const failed = all.filter((save) => !save.ok && (save.savedAt === 0 || save.savedAt > best?.savedAt));
    return { best, failed };
  }

  // ---------------------------------------------------------------- two tabs

  /** Another tab plays now. This waits, because whoever is saving may be about to change the scenes. */
  function taken() {
    setTimeout(() => {
      if (session.game && !storage.owned && app.scenes.top.name !== 'elsewhere') open(app, elsewhere());
    });
  }
  const elsewhere = () => createScene(app, {
    name: 'elsewhere',
    under: (ctx) => dim(ctx, 0.7),
    build(ui) {
      const box = ui.window(170, 112, 300, 136, { title: 'Playing in another tab' });
      ui.block('Trollfight is being played in another tab, so this one has stopped saving. If you go on here, this game takes over the autosave.', box.x + 4, box.y + 2, 276);
      ui.button({ id: 'title', x: 180, y: 220, w: 136, h: 20, label: 'Leave for the title', onClick: () => app.flow.title() });
      ui.button({
        id: 'here', x: 324, y: 220, w: 136, h: 20, label: 'Play here', style: 'primary',
        onClick() {
          app.scenes.pop();
          storage.claim();
          checkpoint = null;
          kept = null;
          autosave();
        },
      });
    },
  });

  storage.onTaken(taken);
  // Closing, reloading, or turning to another tab or window. Browsers do not promise to tell of any one of these.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) autosave();
  });
  window.addEventListener('pagehide', autosave);
  window.addEventListener('blur', autosave);

  return {
    save,
    autosave,
    load,
    newest,
    newGame(gameOptions) {
      play(sim.createGame(content, gameOptions));
      autosave();
    },
    /** Go on with the newest save that works, and say what became of newer ones. */
    continueGame() {
      const { best, failed } = newest();
      if (!best) return void toasts.add('None of your saves can be loaded.', 'bad');
      if (!load(best.slot)) return;
      for (const { slot, reason } of failed) toasts.add(`${SLOT_NAMES[slot]} could not be opened. ${LOAD_REASONS[reason]} ${SLOT_NAMES[best.slot]} was opened instead.`, 'bad');
    },
    canRetry: () => session.mapStart !== null,
    /** Back to the start of this map in this game. */
    retry() {
      const { mapStart } = session;
      play(structuredClone(mapStart), mapStart);
      autosave();
    },
    /** Whether this is an optional journey that can be given up. */
    canTurnBack: () => Boolean(session.game?.map && content.maps[session.game.map.id].opens && session.mapStart),
    /** Back to camp, as if the company had never set out. */
    turnBack() {
      const game = structuredClone(session.mapStart);
      sim.backToCamp(content, game);
      play(game);
      autosave();
    },
  };
}
