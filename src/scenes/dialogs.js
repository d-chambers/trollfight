// Small windows that open over any screen: a question, the options, saving and loading, the menu and the controls.
import { playSfx, setMuted, setVolumes } from '../audio/index.js';
import { pickText } from '../core/files.js';
import { dim } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { DIFFICULTIES, FILE_REASONS, LOAD_REASONS, SLOT_NAMES } from '../ui/words.js';

/** @type {any} */
export const DEFAULT_SETTINGS = {
  master: 0.8, music: 0.6, sfx: 0.8, muted: false, mapSpeed: 1, battleSpeed: 1, textSpeed: 1, autoPause: true, accounts: true, showBattles: true, edgeScroll: true,
};

export function applySettings(app) {
  const { master, music, sfx, muted } = app.settings;
  setVolumes({ master, music, sfx });
  setMuted(muted);
  app.storage.saveSettings(app.settings);
}

/** A question with two answers. */
export function confirm(app, { title, text, yes = 'Yes', no = 'No', style = 'primary', onYes }) {
  const h = 74 + blockHeight(text, 'body', 262);
  const y = Math.round(180 - h / 2);
  open(app, createScene(app, {
    name: 'confirm',
    under: (ctx) => dim(ctx, 0.4),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(180, y, 280, h, { title });
      ui.block(text, box.x, box.y + 4, 262);
      ui.button({ id: 'no', x: 190, y: y + h - 30, w: 126, h: 20, label: no, onClick: () => app.scenes.pop() });
      ui.button({
        id: 'yes', x: 324, y: y + h - 30, w: 126, h: 20, label: yes, style,
        onClick() {
          app.scenes.pop();
          onYes();
        },
      });
    },
  }));
}

const BATTLE_SPEEDS = [1, 2, 4].map((value) => ({ value, label: `x${value}` }));
const TEXT_SPEEDS = [{ value: 1, label: 'Slow' }, { value: 2, label: 'Fast' }, { value: 99, label: 'At once' }];

export function openOptions(app) {
  const set = (key) => (value) => {
    app.settings[key] = value;
    applySettings(app);
    if (key === 'sfx' || key === 'master') playSfx(SFX.move);
  };
  const { settings } = app;
  open(app, createScene(app, {
    name: 'options',
    under: (ctx) => dim(ctx, 0.4),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(140, 34, 360, 292, { title: 'Options' });
      const row = (i) => box.y + 6 + i * 20;
      [['master', 'All sound'], ['music', 'Music'], ['sfx', 'Effects']].forEach(([key, label], i) => {
        ui.text(label, box.x + 6, row(i) + 1, { color: C.label });
        ui.slider({ id: `option:${key}`, x: 270, y: row(i), w: 170, value: settings[key], label, onChange: set(key) });
        ui.text(`${Math.round(settings[key] * 100)}%`, 446, row(i) + 1, { w: 38, align: 'right' });
      });
      ui.toggle({ id: 'option:muted', x: box.x + 6, y: row(3) - 2, w: 200, value: settings.muted, label: 'No sound at all', onChange: set('muted') });
      ui.rule(box.x, row(4) - 2, box.w);
      [['mapSpeed', 'Speed on the map', BATTLE_SPEEDS], ['battleSpeed', 'Speed in battle', BATTLE_SPEEDS], ['textSpeed', 'Writing', TEXT_SPEEDS]].forEach(([key, label, options], i) => {
        ui.text(label, box.x + 6, row(4 + i) + 4, { color: C.label });
        ui.choice({ id: `option:${key}`, x: 300, y: row(4 + i) + 2, w: 186, options, value: settings[key], onChange: set(key) });
      });
      ui.rule(box.x, row(7) + 1, box.w);
      [
        ['autoPause', 'Stop the clock when a decision is due', 'When a squad arrives, an enemy is sighted, a place is lost, and while you give orders.'],
        ['accounts', 'Show the accounts every noon', 'Otherwise they are one line on the map.'],
        ['showBattles', 'Show battles', 'Otherwise only the result is shown.'],
        ['edgeScroll', 'Scroll when the mouse is at the edge', ''],
      ].forEach(([key, label, tip], i) => ui.toggle({ id: `option:${key}`, x: box.x + 6, y: row(7) + 6 + i * 18, w: 330, value: settings[key], label, tip: tip || undefined, onChange: set(key) }));
      ui.button({ id: 'close', x: 380, y: 298, w: 108, h: 20, label: 'Done', style: 'primary', onClick: () => app.scenes.pop() });
    },
  }));
}

const describe = (app, { meta, ok }) => {
  if (!ok) return 'Damaged';
  const { maps } = app.content;
  const where = meta.mapId ? `${maps[meta.mapId]?.name ?? 'a stage'}, day ${meta.day}` : meta.wonId ? `after ${maps[meta.wonId]?.name ?? 'a stage'}` : 'at the beginning';
  return `${meta.leaderName}, ${where}${meta.difficulty ? `, ${DIFFICULTIES[meta.difficulty].toLowerCase()}` : ''}`;
};

/** Saving or loading. @param {'save'|'load'} mode */
export function openSlots(app, mode) {
  const slots = mode === 'save' ? ['1', '2', '3'] : ['auto', 'checkpoint', '1', '2', '3'];
  const h = 62 + slots.length * 34;
  const y = Math.round(180 - h / 2);
  const save = (slot) => {
    const { ok } = app.flow.save(slot);
    if (!ok) return;
    playSfx(SFX.save);
    app.toasts.add(`Saved in ${SLOT_NAMES[slot].toLowerCase()}`, 'good');
  };
  /** The window waits for the file, and may be gone by the time it comes. */
  const openFile = () => pickText((text) => {
    if (app.scenes.top !== scene) return;
    const file = app.flow.readFile(text);
    if (!file.ok) return void app.toasts.add(FILE_REASONS[file.reason], 'bad');
    const go = () => app.flow.playFile(file);
    if (!app.session.game?.map && !app.storage.list().length) return go();
    confirm(app, {
      title: 'Load a file', yes: 'Load', style: 'danger', onYes: go,
      text: `Play "${describe(app, file)}"? It takes the place of the autosave. Games you saved in a slot stay.`,
    });
  });
  const scene = createScene(app, {
    name: mode,
    toasts: {},
    under: (ctx) => dim(ctx, 0.4),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(122, y, 396, h, { title: mode === 'save' ? 'Save' : 'Load' });
      const saves = Object.fromEntries(app.storage.list().map((entry) => [entry.slot, entry]));
      const w = box.w - 36; // beside each game, its download
      slots.forEach((slot, i) => {
        const entry = saves[slot];
        const top = box.y + 4 + i * 34;
        ui.button({
          id: `slot:${slot}`, x: box.x, y: top, w, h: 31, style: 'plain', showKey: false,
          disabled: mode === 'load' && !entry ? LOAD_REASONS.empty : false, sfx: null,
          onClick() {
            if (mode === 'save') {
              if (entry) confirm(app, { title: 'Save', text: `Write over "${describe(app, entry)}"?`, onYes: () => save(slot) });
              else save(slot);
            } else if (app.session.game?.map) confirm(app, { title: 'Load', text: `Leave this march for "${describe(app, entry)}"? What you have done since your last save is lost.`, yes: 'Load', style: 'danger', onYes: () => app.flow.load(slot) });
            else app.flow.load(slot);
          },
          label: '',
        });
        ui.text(SLOT_NAMES[slot], box.x + 8, top + 3, { color: C.gold });
        ui.text(entry ? describe(app, entry) : 'Empty', box.x + 8, top + 16, { font: 'small', color: entry ? C.text : C.faint, w: 238 });
        if (entry?.savedAt) ui.text(new Date(entry.savedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }), box.x + 8, top + 16, { font: 'small', color: C.dim, w: w - 16, align: 'right' });
        if (entry) ui.button({ id: `download:${slot}`, x: box.x + w + 3, y: top, w: 33, h: 31, style: 'plain', icon: 'download', tip: `Download ${SLOT_NAMES[slot].toLowerCase()} as a save file`, disabled: entry.ok ? false : LOAD_REASONS.corrupt, onClick: () => app.flow.download(slot) });
      });
      const foot = { y: y + h - 28, h: 20 };
      if (mode === 'save') ui.button({ id: 'download', x: box.x, ...foot, w: 190, icon: 'download', label: 'Download this game', tip: 'A save file to keep, or to play on another computer', onClick: () => app.flow.download() });
      else ui.button({ id: 'file', x: box.x, ...foot, w: 190, label: 'Load a save file', tip: 'Opens a save file you downloaded before', onClick: openFile });
      ui.button({ id: 'close', x: box.x + box.w - 106, ...foot, w: 106, label: 'Close', onClick: () => app.scenes.pop() });
    },
  });
  open(app, scene);
}

/** The menu of the map and the world chart. */
export function openMenu(app) {
  const { flow } = app;
  const onMap = Boolean(app.session.game.map);
  const items = [
    ['resume', 'Go on', () => app.scenes.pop(), 'primary'],
    ['save', 'Save', () => openSlots(app, 'save')],
    ['load', 'Load', () => openSlots(app, 'load')],
    ['options', 'Options', () => openOptions(app)],
    ['controls', 'Controls', () => openControls(app)],
    onMap && ['restart', 'Begin this stage again', () => confirm(app, { title: 'Begin again', text: 'Go back to the start of this stage? What has happened in it is lost.', style: 'danger', yes: 'Begin again', onYes: () => flow.retry() })],
    ['title', 'Leave for the title', () => confirm(app, { title: 'Leave', text: 'The game is saved by itself. Leave for the title?', yes: 'Leave', onYes: () => flow.title() })],
  ].filter(Boolean);
  const h = 38 + items.length * 24;
  const y = Math.round(180 - h / 2);
  open(app, createScene(app, {
    name: 'menu',
    under: (ctx) => dim(ctx, 0.4),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(220, y, 200, h, { title: `Trollfight, ${DIFFICULTIES[app.session.game.difficulty].toLowerCase()}` });
      items.forEach(([id, label, onClick, style], i) => ui.button({
        id, x: box.x, y: box.y + 4 + i * 24, w: box.w, h: 21, label, style, onClick, disabled: id === 'restart' && !flow.canRetry() ? 'The start of this stage was not kept.' : false,
      }));
    },
  }));
}

const CONTROLS = [
  ['Click one of your squads', 'Its window opens; the clock waits'],
  ['Then click the ground', 'It marches there'],
  ['Then click an enemy', 'It hunts it. Right click does as well'],
  ['Drag, edges, arrows, WASD', 'Move the view'],
  ['Mouse wheel, F', 'Nearer and farther; the whole land'],
  ['Space', 'Stop and start the clock'],
  ['1, 2, 3', 'Speed'],
  ['Q  P  U  C  I  L', 'Squads, places, army, cards, things, log'],
  ['T', 'How quickly the ground is crossed'],
  ['Esc', 'Back; the menu'],
  ['Tab, arrows, Enter', 'Everything without a mouse'],
];
function openControls(app) {
  open(app, createScene(app, {
    name: 'controls',
    under: (ctx) => dim(ctx, 0.4),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(110, 54, 420, 252, { title: 'Controls' });
      CONTROLS.forEach(([what, does], i) => {
        ui.text(what, box.x + 4, box.y + 6 + i * 17, { color: C.label, w: 170 });
        ui.text(does, box.x + 184, box.y + 6 + i * 17, { w: 214 });
      });
      ui.button({ id: 'close', x: 412, y: 278, w: 108, h: 20, label: 'Close', onClick: () => app.scenes.pop() });
    },
  }));
}
