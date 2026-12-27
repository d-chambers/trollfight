// The end of a stage, won or lost, and the end of the first part.
import { getBackground } from '../art/index.js';
import { playMusic } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { dim, outlined, rect } from '../ui/paint.js';
import { portrait } from '../ui/figure.js';
import { createScene } from '../ui/scene.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { explain, plural, signed } from '../ui/words.js';
import { confirm, openSlots } from './dialogs.js';

const heading = (ctx, text, y, color = '#dfe8ff') => drawLine(ctx, text, 320, y, { font: 'title', align: 'center', color, shadow: '#0b1030' });

export function victoryScene(app) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  const change = game.changes.findLast(({ cause, mapId }) => cause === 'map_won' && mapId === game.map.id);
  const ours = ask.sites().filter(({ now }) => now.owner === 'player').length;
  const goOn = () => {
    flow.order({ type: 'leaveMap' });
    if (game.mode === 'trial') flow.cues.push({ kind: 'end', make: () => endCardScene(app) });
    app.scenes.pop();
  };
  return createScene(app, {
    name: 'victory',
    toasts: false,
    enter: () => playMusic('victory'),
    under: (ctx) => dim(ctx, 0.6),
    build(ui) {
      ui.paint((ctx) => {
        heading(ctx, `${ask.mapDef().name} is won`, 60);
        outlined(ctx, 'The commander has fallen, and the rest lay down their arms.', 320, 108, { align: 'center', color: '#ffc870' });
      });
      const box = ui.window(150, 142, 340, 150);
      const fallen = ask.fallen().length;
      const rows = [
        ['Time', `Day ${ask.clock().day}, ${plural(game.map.noons, 'noon')} of ${ask.mapDef().deadline}`],
        ['Places in your hands', `${ours} of ${ask.sites().length}`],
        ['Money', game.gold.toLocaleString('en')],
        ['Fallen so far', fallen ? String(fallen) : 'Nobody'],
        ['Reputation', change ? `${signed(change.amount)}, now ${change.value}` : `${Math.round(game.reputation)}`],
      ];
      rows.forEach(([label, value], i) => {
        ui.text(label, box.x + 8, box.y + 8 + i * 18, { color: C.label });
        ui.text(value, box.x + 150, box.y + 8 + i * 18, { w: box.w - 160, align: 'right', color: C.gold });
      });
      if (change) ui.block(explain(content, game, change)[1], box.x + 8, box.y + 102, box.w - 16, { font: 'small', color: C.dim });
      ui.button({ id: 'continue', x: 250, y: 306, w: 140, h: 22, label: 'Go on', style: 'primary', key: 'Enter', showKey: false, onClick: goOn });
    },
  });
}

const LOST = {
  leader_fallen: ({ leaderName }) => `${leaderName} has fallen, and there is nobody else to follow.`,
  base_lost: () => 'An enemy squad has taken your base. Leave a guard there next time.',
};
export function defeatScene(app) {
  const { ask, flow, session } = app;
  const { game } = session;
  return createScene(app, {
    name: 'defeat',
    toasts: false,
    enter: () => playMusic('defeat'),
    under: (ctx) => dim(ctx, 0.74),
    build(ui) {
      ui.paint((ctx) => {
        heading(ctx, 'The stage is lost', 74, '#ffc0b0');
        outlined(ctx, (LOST[game.map.reason] ?? LOST.leader_fallen)(game), 320, 126, { align: 'center' });
        outlined(ctx, `Day ${ask.clock().day} at ${ask.mapDef().name}. Your autosave is from before this.`, 320, 146, { align: 'center', color: C.dim });
      });
      ui.button({ id: 'retry', x: 230, y: 186, w: 180, h: 24, label: 'Begin the stage again', style: 'primary', disabled: flow.canRetry() ? false : 'The start of this stage was not kept.', onClick: () => flow.retry() });
      ui.button({ id: 'load', x: 230, y: 216, w: 180, h: 22, label: 'Load', onClick: () => openSlots(app, 'load') });
      ui.button({ id: 'title', x: 230, y: 244, w: 180, h: 22, label: 'Leave for the title', onClick: () => confirm(app, { title: 'Leave', text: 'Leave for the title? You can continue from the autosave.', yes: 'Leave', onYes: () => flow.title() }) });
    },
  });
}

/** After the first stage, or after the trial. */
export function endCardScene(app) {
  const { ask, flow, session } = app;
  const { game } = session;
  const isTrial = game.mode === 'trial';
  const leader = game.units[game.leaderId];
  return createScene(app, {
    name: 'end',
    opaque: true,
    music: 'ending',
    under(ctx) {
      blit(ctx, getBackground('title_empty'), 0, 0);
      dim(ctx, 0.35);
      rect(ctx, 0, 44, 640, 58, 'rgba(8,12,40,0.55)');
    },
    build(ui) {
      ui.paint((ctx) => {
        heading(ctx, isTrial ? 'The trial is over' : 'End of part one', 52);
        outlined(ctx, isTrial ? 'The fords are yours. The real road begins with a new game.' : 'The toll at Greywatch is paid. The road inland is open.', 320, 82, { align: 'center', color: '#ffe9a8' });
      });
      const box = ui.window(130, 118, 380, 150);
      ui.paint((ctx) => portrait(ctx, ask.look(leader), box.x + 6, box.y + 6, { size: 96 }));
      ui.text(`${leader.name}, level ${leader.level} ${ask.classOf(leader).name}`, box.x + 114, box.y + 6, { color: C.gold, w: 240 });
      const { battles, won, kills, losses, freed } = game.stats;
      [['Battles', `${battles}, of which ${won} won`], ['Beaten', plural(kills, 'enemy', 'enemies')], ['Lost', losses ? plural(losses, 'comrade') : 'Nobody'], ['Places freed', String(freed)], ['Reputation', `${Math.round(game.reputation)} of 100`], ['Army', plural(Object.values(game.units).filter(({ dead }) => !dead).length, 'unit')]].forEach(([label, value], i) => {
        ui.text(label, box.x + 114, box.y + 26 + i * 16, { color: C.label });
        ui.text(value, box.x + 204, box.y + 26 + i * 16, { w: 150 });
      });
      ui.button({ id: 'camp', x: 170, y: 284, w: 146, h: 22, label: 'Stay with the army', tip: 'Look around, train, and visit freed land again.', onClick: () => app.scenes.pop() });
      ui.button({ id: 'title', x: 324, y: 284, w: 146, h: 22, label: 'To the title', style: 'primary', onClick: () => flow.title() });
    },
  });
}
