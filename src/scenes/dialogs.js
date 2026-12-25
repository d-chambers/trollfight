// Small windows that sit above any screen: confirmation, naming, options, saving and loading.
import { setMuted, setVolumes } from '../audio/index.js';
import { dim } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, lineHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural, SLOT_NAMES } from '../ui/words.js';

/** Ask before doing something that cannot be undone. */
/** Yes or no. `other`, a third way out, has a line of its own: { label, onClick }. */
export function confirm(app, { title, text, yes, no = 'Cancel', danger = false, onYes, other = null }) {
  const w = 280;
  const h = blockHeight(text, 'body', w - 24) + (other ? 88 : 64);
  const x = (640 - w) / 2;
  const y = Math.round((360 - h) / 2);
  open(app, createScene(app, {
    name: 'confirm',
    under: (ctx) => dim(ctx, 0.55),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(x, y, w, h, { title });
      ui.block(text, box.x + 4, box.y + 2, w - 24);
      if (other) {
        ui.button({
          id: 'other', x: x + 10, y: y + h - 52, w: w - 20, h: 20, label: other.label, key: 'KeyR',
          onClick() {
            app.scenes.pop();
            other.onClick();
          },
        });
      }
      ui.button({ id: 'no', x: x + 10, y: y + h - 28, w: 126, h: 20, label: no, key: 'KeyN', onClick: () => app.scenes.pop() });
      ui.button({
        id: 'yes', x: x + w - 136, y: y + h - 28, w: 126, h: 20, label: yes, key: 'KeyY', style: danger ? 'danger' : 'primary',
        onClick() {
          app.scenes.pop();
          onYes();
        },
      });
    },
  }));
}

/** Ask for a short name. */
export function askName(app, { title, value, max = 16, onDone }) {
  let text = value.slice(0, max).trim(); // some names given at the start are longer than allowed here
  const start = text;
  const done = () => {
    if (!text.trim()) return;
    app.scenes.pop();
    if (text.trim() !== start) onDone(text.trim());
  };
  open(app, createScene(app, {
    name: 'rename',
    under: (ctx) => dim(ctx, 0.55),
    back: () => app.scenes.pop(),
    update(_, ui) {
      if (!ui.recall('opened', { yes: false }).yes) {
        ui.recall('opened', {}).yes = true;
        ui.edit('name');
      }
    },
    build(ui) {
      const box = ui.window(190, 130, 260, 92, { title });
      ui.input({ id: 'name', x: box.x + 4, y: box.y + 6, w: box.w - 8, value: text, max, label: 'Name', onChange: (v) => { text = v; }, onEnter: done });
      ui.button({ id: 'cancel', x: 200, y: 194, w: 114, h: 20, label: 'Cancel', key: 'Escape', sfx: SFX.back, onClick: () => app.scenes.pop() });
      ui.button({ id: 'ok', x: 326, y: 194, w: 114, h: 20, label: 'Done', style: 'primary', disabled: text.trim() ? false : 'Type a name first.', key: ['Enter', 'NumpadEnter'], onClick: done });
    },
  }));
}

// ---------------------------------------------------------------- options

export const DEFAULT_SETTINGS = {
  master: 0.8, music: 0.7, sfx: 0.8, battleSpeed: 1, mapSpeed: 1, textSpeed: 2, autoPause: true, tips: true, screenShake: true, muted: false, voices: true,
};

export function applySettings(app) {
  const { master, music, sfx } = app.settings;
  setVolumes({ master, music, sfx });
  setMuted(app.settings.muted);
}

export function options(app) {
  const change = (key) => (value) => {
    app.settings[key] = value;
    app.storage.saveSettings(app.settings);
    applySettings(app);
  };
  const s = app.settings;
  open(app, createScene(app, {
    name: 'options',
    under: (ctx) => dim(ctx, 0.6),
    back: () => app.scenes.pop(),
    view: () => ({ settings: { ...s } }),
    build(ui) {
      const box = ui.window(120, 14, 400, 334, { title: 'Options' });
      const left = box.x + 6;
      const w = box.w - 12;
      let y = box.y + 2;
      const heading = (text) => {
        ui.text(text, left, y, { color: C.gold });
        ui.rule(left, y + lineHeight() + 1, w);
        y += lineHeight() + 6;
      };
      heading('Sound');
      for (const [key, label] of [['master', 'Everything'], ['music', 'Music'], ['sfx', 'Effects']]) {
        ui.text(label, left, y + 2, { w: 100, color: C.dim });
        ui.slider({ id: key, x: left + 110, y, w: 200, value: s[key], onChange: change(key), label });
        ui.text(s[key] ? `${Math.round(s[key] * 100)}%` : 'Off', left + 320, y + 2, { w: 50, align: 'right' });
        y += 17;
      }
      ui.toggle({ id: 'muted', x: left, y, w: 180, value: s.muted, onChange: change('muted'), label: 'Silence everything' });
      y += ui.toggle({ id: 'voices', x: left + 190, y, w: 180, value: s.voices, onChange: change('voices'), label: 'Mumbling voices', tip: 'The small sounds people make while their words appear.' }) + 3;
      heading('Pace');
      const speeds = [1, 2, 4].map((value) => ({ value, label: `${value}x` }));
      for (const [key, label, choices] of [
        ['mapSpeed', 'Map speed at the start', speeds],
        ['battleSpeed', 'Battle speed', speeds],
        ['textSpeed', 'Story text', [{ value: 1, label: 'Slow' }, { value: 2, label: 'Normal' }, { value: 4, label: 'Fast' }, { value: 99, label: 'Instant' }]],
      ]) {
        ui.text(label, left, y + 4, { w: 140, color: C.dim });
        ui.choice({ id: key, x: left + 150, y, w: w - 150, options: choices, value: s[key], onChange: change(key) });
        y += 20;
      }
      y += 5;
      heading('Help');
      for (const [key, label, tip] of [
        ['autoPause', 'Pause the map when something needs you', 'Stops the clock for danger to a squad or a town, and for news that may change your plans.'],
        ['tips', 'Show hints', 'A line on the map that says what you could do next.'],
        ['screenShake', 'Shake the screen on heavy blows', 'Turn this off if movement bothers you.'],
      ]) y += ui.toggle({ id: key, x: left, y, w, value: s[key], onChange: change(key), label, tip }) + 1;
      ui.button({ id: 'done', x: 260, y: 321, w: 120, h: 20, label: 'Done', style: 'primary', key: ['Enter', 'NumpadEnter'], onClick: () => app.scenes.pop() });
    },
  }));
}

// ---------------------------------------------------------------- saving and loading

const ago = (then) => {
  const minutes = Math.max(0, Math.round((Date.now() - then) / 60000));
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 60 * 24) return `${plural(Math.round(minutes / 60), 'hour')} ago`;
  return new Date(then).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
};

/** @param {'save'|'load'} mode */
export function saves(app, mode) {
  let list = [];
  const read = () => { list = app.storage.list(); };
  read();
  const slots = mode === 'save' ? ['1', '2', '3'] : ['auto', 'checkpoint', '1', '2', '3'];
  const write = (slot) => {
    if (app.flow.save(slot).ok) app.toasts.add(`Saved in ${SLOT_NAMES[slot]}.`, 'good');
    read();
  };
  function use(slot, save) {
    if (mode === 'save') {
      if (save) confirm(app, { title: 'Replace this save?', text: `${SLOT_NAMES[slot]} will be overwritten.`, yes: 'Replace it', danger: true, onYes: () => write(slot) });
      else write(slot);
    } else if (app.session.game && app.session.activity() !== 'defeat') {
      confirm(app, { title: 'Load this game?', text: 'Anything since your last save will be lost.', yes: 'Load it', danger: true, onYes: () => app.flow.load(slot) });
    } else app.flow.load(slot);
  }
  open(app, createScene(app, {
    name: mode,
    under: (ctx) => dim(ctx, 0.6),
    back: () => app.scenes.pop(),
    uncovered: read,
    build(ui) {
      const rowH = 40;
      const h = 74 + slots.length * rowH;
      const top = Math.round((360 - h) / 2);
      const box = ui.window(130, top, 380, h, { title: mode === 'save' ? 'Save the game' : 'Load a game' });
      slots.forEach((slot, i) => {
        const y = box.y + 2 + i * rowH;
        const save = list.find((entry) => entry.slot === slot);
        ui.well(box.x, y, box.w, rowH - 4);
        ui.text(SLOT_NAMES[slot], box.x + 8, y + (save ? 5 : 10), { color: save ? C.gold : C.faint, w: 90 });
        if (save?.ok) {
          const { leaderName, mapId, day, reputation } = save.meta;
          ui.text(ago(save.savedAt), box.x + 8, y + 6 + lineHeight(), { font: 'small', color: C.dim, w: 90 });
          ui.text(leaderName, box.x + 104, y + 5, { w: 122 });
          ui.text(mapId ? `${app.content.maps[mapId]?.name ?? mapId}, day ${day}` : 'In camp', box.x + 104, y + 6 + lineHeight(), { font: 'small', color: C.dim, w: 150 });
          ui.icon('reputation', box.x + 230, y + 9, { size: 16, tip: `Reputation ${reputation}` });
          ui.text(String(reputation), box.x + 249, y + 12, { w: 26 });
        } else ui.text(save ? 'Damaged' : 'Empty', box.x + 104, y + 10, { color: C.faint });
        ui.button({
          id: `slot:${slot}`, x: box.x + 278, y: y + 9, w: 58, h: 18, label: mode === 'save' ? 'Save' : 'Load', style: 'primary',
          disabled: mode === 'load' && !save ? 'This slot is empty.' : false, onClick: () => use(slot, save),
        });
        if (save) {
          ui.button({
            id: `delete:${slot}`, x: box.x + 340, y: y + 9, w: 18, h: 18, icon: 'delete', style: 'plain', tip: 'Delete this save', label: '',
            onClick: () => confirm(app, {
              title: 'Delete this save?', text: `${SLOT_NAMES[slot]} will be gone for good.`, yes: 'Delete it', danger: true,
              onYes() { app.storage.remove(slot); read(); },
            }),
          });
        }
      });
      ui.button({ id: 'close', x: 260, y: top + h - 28, w: 120, h: 20, label: 'Close', key: 'Escape', sfx: SFX.back, onClick: () => app.scenes.pop() });
    },
  }));
}

/** Save first, so that the question tells the truth about what leaving costs. */
function quit(app) {
  const { ok } = app.flow.save('auto');
  confirm(app, {
    title: 'Leave the game?', yes: ok ? 'Leave' : 'Leave anyway', danger: !ok, onYes: app.flow.title,
    text: ok ? 'Your progress is kept in the autosave.' : 'Your progress could not be saved. If you leave now, everything since your last save is lost.',
  });
}

/** The pause menu, from the map or camp. */
/** Give up an optional journey, after a word about what that means. */
export function turnBack(app) {
  const { opens, name } = app.ask.mapDef();
  const next = app.content.maps[opens.before]?.name ?? 'the next map';
  confirm(app, { title: 'Go back to camp?', text: `Everything will be as it was before you set out for ${name}, and nothing won here is kept. You can set out again until you march to ${next}.`, yes: 'Back to camp', no: 'Stay', onYes: () => app.flow.turnBack() });
}

export function menu(app) {
  const entries = [
    ['resume', 'Back to the game', () => app.scenes.pop()],
    ['save', 'Save', () => saves(app, 'save')],
    ['load', 'Load', () => saves(app, 'load')],
    ['options', 'Options', () => options(app)],
    ['help', 'How to play', () => help(app)],
    ...(app.flow.canTurnBack() ? [['turnBack', 'Give up this journey', () => turnBack(app)]] : []),
    ['quit', 'Leave for the title', () => quit(app)],
  ];
  open(app, createScene(app, {
    name: 'menu',
    under: (ctx) => dim(ctx, 0.55),
    back: () => app.scenes.pop(),
    build(ui) {
      const h = 34 + entries.length * 26;
      const top = Math.round((360 - h) / 2);
      const box = ui.window(225, top, 190, h, { title: 'Paused' });
      entries.forEach(([id, label, act], i) => ui.button({ id, x: box.x + 4, y: box.y + 3 + i * 26, w: box.w - 8, h: 22, label, style: i ? 'normal' : 'primary', onClick: act }));
    },
  }));
}

// ---------------------------------------------------------------- help

const HELP = [
  ['The goal', 'The Parade holds this land. Send squads from your base, free the towns, and beat the commander who holds the far end. If your base falls, the map is lost. If you fall, you are back on your feet in the morning.'],
  ['The map', 'Click a base to deploy a squad. Click a squad, then a place, to send it there. Drag the map or push its edges to look around. Space pauses, and you can give orders while the clock is stopped.'],
  ['Battle', 'Squads fight on their own when they meet. You choose whom they aim for, when to play a tarot card and when to retreat. The side that deals more damage wins and pushes the other back.'],
  ['Rows', 'Where a unit stands decides what it does. Melee cannot reach the back row until everyone in front has fallen. Arrows and magic can. The unit sheet shows both rows for everyone.'],
  ['Night and day', 'The risen are stronger at night. Kindly units are stronger by day.'],
  ['The risen', 'They are weak to fire and light. Felled by anything else, most stand up again after the battle, as long as one of their squad still stands.'],
  ['Kindness', 'Towns warm to a liberator as kind as they are. Killing the weak darkens a troll. Reputation is what people think of you, and it decides how this ends.'],
];
export function help(app) {
  let page = 0;
  open(app, createScene(app, {
    name: 'help',
    under: (ctx) => dim(ctx, 0.6),
    back: () => app.scenes.pop(),
    build(ui) {
      const box = ui.window(100, 60, 440, 240, { title: 'How to play' });
      HELP.forEach(([title], i) => ui.button({ id: `page:${i}`, x: box.x + 2, y: box.y + 4 + i * 24, w: 110, h: 20, label: title, active: i === page, onClick: () => { page = i; } }));
      ui.well(box.x + 120, box.y + 4, box.w - 124, 160);
      ui.text(HELP[page][0], box.x + 130, box.y + 12, { color: C.gold });
      ui.block(HELP[page][1], box.x + 130, box.y + 16 + lineHeight(), box.w - 146);
      ui.button({ id: 'close', x: 260, y: 272, w: 120, h: 20, label: 'Close', style: 'primary', key: ['Enter', 'NumpadEnter'], onClick: () => app.scenes.pop() });
    },
  }));
}
