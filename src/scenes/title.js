// The title, and what is asked before a new game: name, man or woman, difficulty.
import { getBackground, getLogo, prepare } from '../art/index.js';
import { blit, drawFrame } from '../core/draw.js';
import { figure } from '../ui/figure.js';
import { dim, icon, outlined, rect } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { C } from '../ui/theme.js';
import { DIFFICULTIES } from '../ui/words.js';
import { confirm, openOptions, openSlots } from './dialogs.js';
import { isMusicRoom, musicRoomScene } from './musicroom.js';

export function titleScene(app) {
  const hasSaves = () => app.storage.list().length > 0;
  const begin = (mode) => {
    if (hasSaves()) {
      confirm(app, {
        title: mode === 'trial' ? 'Trial battle' : 'New game', yes: 'Begin',
        text: 'A new game takes the place of the autosave. Games you saved in a slot stay.', onYes: () => open(app, nameScene(app, mode)),
      });
    } else open(app, nameScene(app, mode));
  };
  return createScene(app, {
    name: 'title',
    opaque: true,
    music: 'title',
    enter: () => void prepare({ cards: ['card_back', ...Object.keys(app.content.cards)] }), // there is time for it here
    under(ctx) {
      blit(ctx, getBackground('title'), 0, 0);
      drawFrame(ctx, getLogo(), 200, 10);
    },
    build(ui) {
      const items = [
        { id: 'continue', label: 'Continue', onClick: () => app.flow.continueGame(), disabled: hasSaves() ? false : 'There is no saved game yet.' },
        { id: 'new', label: 'New game', onClick: () => begin('campaign') },
        { id: 'trial', label: 'Trial battle', tip: 'A full stage with a ready army, to try the fighting at once.', onClick: () => begin('trial') },
        { id: 'load', label: 'Load', onClick: () => openSlots(app, 'load'), disabled: hasSaves() ? false : 'There is no saved game yet.' },
        { id: 'options', label: 'Options', onClick: () => openOptions(app) },
      ];
      items.forEach((item, i) => {
        const w = 118;
        const x = 505;
        const y = 238 + i * 21;
        ui.hot({
          ...item, x, y, w, h: 20,
          draw(ctx, { hover, focus, disabled }) {
            const lit = (hover || focus) && !disabled;
            if (lit) {
              ctx.save();
              ctx.globalAlpha = 0.5;
              rect(ctx, x, y, w, 20, '#0c1440');
              ctx.restore();
              ctx.save();
              ctx.translate(x + 9, y + 10);
              ctx.rotate(-0.25);
              icon(ctx, 'worn_card', -8, -8, 16);
              ctx.restore();
            }
            outlined(ctx, item.label, x + 24, y + 4, { color: disabled ? '#7f8ab8' : lit ? C.gold : '#ffffff' });
          },
        });
      });
    },
  });
}

const LEVELS = [
  { value: 'easy', label: DIFFICULTIES.easy, text: 'Enemies are one level lower, towns pay a quarter more, and lost reputation counts half.' },
  { value: 'normal', label: DIFFICULTIES.normal, text: 'The game as it is meant to be.' },
  { value: 'hard', label: DIFFICULTIES.hard, text: 'Enemies are two levels higher and towns pay a fifth less.' },
];
const NAMES = { m: ['Corin', 'Edric', 'Tamas', 'Joss', 'Alaric', 'Bram'], f: ['Maren', 'Isolde', 'Wren', 'Ada', 'Sigrid', 'Linnet'] };

function nameScene(app, mode) {
  const chosen = { name: '', sex: 'm', difficulty: 'normal', leaderType: 'sword' };
  const { leaders } = app.content;
  const isTrial = mode === 'trial';
  const offer = () => {
    const list = NAMES[chosen.sex];
    chosen.name = list[(list.indexOf(chosen.name) + 1) % list.length];
  };
  const start = () => {
    if (!chosen.name.trim()) return;
    if (!isTrial && isMusicRoom(chosen.name)) return void app.scenes.replace(musicRoomScene(app));
    app.flow.newGame({ seed: app.seed(), leaderName: chosen.name.trim(), sex: chosen.sex, difficulty: chosen.difficulty, mode, ...(isTrial && { leaderType: chosen.leaderType }) });
  };
  offer();
  const look = () => leaders[isTrial ? chosen.leaderType : 'sword'].class;
  return createScene(app, {
    name: 'name',
    under: (ctx) => dim(ctx, 0.5),
    back: () => app.scenes.pop(),
    build(ui) {
      const h = isTrial ? 268 : 236;
      const y = Math.round(180 - h / 2);
      const box = ui.window(130, y, 380, h, { title: isTrial ? 'Trial battle' : 'Who are you?' });
      ui.text('Name', box.x + 6, box.y + 10, { color: C.label });
      ui.input({ id: 'name', x: box.x + 76, y: box.y + 4, w: 186, value: chosen.name, max: 16, label: 'Name', onChange: (value) => { chosen.name = value; }, onEnter: start });
      ui.button({ id: 'another', x: box.x + 268, y: box.y + 5, w: 90, h: 19, label: 'Another', tip: 'Suggests a name', onClick: offer });
      ['m', 'f'].forEach((sex, i) => {
        const left = box.x + 76 + i * 146;
        ui.hot({
          id: `sex:${sex}`, x: left, y: box.y + 32, w: 136, h: 74, label: sex === 'm' ? 'Man' : 'Woman',
          onClick() {
            const wasOffered = NAMES[chosen.sex].includes(chosen.name);
            chosen.sex = sex;
            if (wasOffered) offer();
          },
          draw(ctx, { hover }) {
            const on = chosen.sex === sex;
            rect(ctx, left, box.y + 32, 136, 74, on ? C.chosen : hover ? C.panelLit : C.shade);
            if (on) for (const edge of [[left, box.y + 32, 136, 1], [left, box.y + 105, 136, 1], [left, box.y + 32, 1, 74], [left + 135, box.y + 32, 1, 74]]) rect(ctx, ...edge, C.edgeLit);
            figure(ctx, sex === 'f' ? `${look()}_f` : look(), left + 32, box.y + 98, { time: on ? ui.time : 0 });
            outlined(ctx, sex === 'm' ? 'Man' : 'Woman', left + 66, box.y + 62);
          },
        });
      });
      let top = box.y + 114;
      if (isTrial) {
        ui.text('Leader', box.x + 6, top + 3, { color: C.label });
        ui.choice({ id: 'leader', x: box.x + 76, y: top, w: 283, h: 18, value: chosen.leaderType, options: Object.values(leaders).map(({ id, name, text }) => ({ value: id, label: name.replace('The ', ''), tip: text })), onChange: (value) => { chosen.leaderType = value; } });
        top += 28;
      }
      ui.text('Difficulty', box.x + 6, top + 3, { color: C.label });
      ui.choice({ id: 'difficulty', x: box.x + 76, y: top, w: 283, h: 18, value: chosen.difficulty, options: LEVELS.map(({ value, label }) => ({ value, label })), onChange: (value) => { chosen.difficulty = value; } });
      ui.block(LEVELS.find(({ value }) => value === chosen.difficulty).text, box.x + 76, top + 25, 283, { color: C.dim });
      ui.button({ id: 'back', x: box.x, y: y + h - 30, w: 110, h: 20, label: 'Back', onClick: () => app.scenes.pop() });
      ui.button({ id: 'start', x: box.x + box.w - 140, y: y + h - 30, w: 140, h: 20, label: isTrial ? 'To battle' : 'Begin', style: 'primary', disabled: chosen.name.trim() ? false : 'You need a name.', onClick: start });
    },
  });
}
