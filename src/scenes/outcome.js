// The end of a stage, won or lost, and the end of the trial.
import { getBackground } from '../art/index.js';
import { playMusic, playSfx } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { dim, outlined, rect } from '../ui/paint.js';
import { portrait } from '../ui/figure.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { explain, plural, signed } from '../ui/words.js';
import { confirm, openSlots } from './dialogs.js';

const heading = (ctx, text, y, color = '#dfe8ff') => drawLine(ctx, text, 320, y, { font: 'title', align: 'center', color, shadow: '#0b1030' });

export function victoryScene(app) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  const won = (stat) => game.changes.findLast((entry) => entry.what === stat && entry.cause === 'map_won' && entry.mapId === game.map.id);
  const change = won('reputation');
  const bonus = won('gold')?.amount ?? 0;
  let clock = 0;
  /** The reward runs up like coins into a chest. */
  const paid = () => Math.round(bonus * Math.min(1, Math.max(0, (clock - 0.6) / 1.4)));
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
    update(dt) {
      const before = paid();
      clock += dt;
      if (paid() !== before && Math.floor(clock * 9) !== Math.floor((clock - dt) * 9)) playSfx(SFX.coin, { volume: 0.5 });
    },
    view: () => ({ bonus, paid: paid() }),
    under: (ctx) => dim(ctx, 0.6),
    build(ui) {
      ui.paint((ctx) => {
        heading(ctx, `${ask.mapDef().name} is won`, 60);
        outlined(ctx, 'The commander has fallen, and the rest lay down their arms.', 320, 108, { align: 'center', color: '#ffc870' });
      });
      const box = ui.window(150, 132, 340, 168);
      const fallen = ask.fallen().length;
      const rows = [
        ['Time', `Day ${ask.clock().day}, ${plural(game.map.noons, 'noon')} of ${ask.mapDef().deadline}`],
        ['Places in your hands', `${ours} of ${ask.sites().length}`],
        ['Reward', paid().toLocaleString('en')],
        ['Money', (game.gold - bonus + paid()).toLocaleString('en')],
        ['Fallen so far', fallen ? `${fallen}, on their feet again now` : 'Nobody'],
        ['Reputation', change ? `${signed(change.amount)}, now ${change.value}` : `${Math.round(game.reputation)}`],
      ];
      rows.forEach(([label, value], i) => {
        ui.text(label, box.x + 8, box.y + 8 + i * 18, { color: C.label });
        ui.text(value, box.x + 150, box.y + 8 + i * 18, { w: box.w - 160, align: 'right', color: C.gold });
      });
      if (change) ui.block(explain(content, game, change)[1], box.x + 8, box.y + 120, box.w - 16, { font: 'small', color: C.dim });
      ui.button({ id: 'continue', x: 250, y: 306, w: 140, h: 22, label: 'Go on', style: 'primary', key: 'Enter', showKey: false, onClick: goOn });
    },
  });
}

const LOST = {
  leader_fallen: ({ leaderName }) => `${leaderName} has fallen, and there is nobody else to follow.`,
  base_lost: () => 'An enemy squad has taken your base. The army falls back to camp.',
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
        outlined(ctx, `Day ${ask.clock().day} at ${ask.mapDef().name}.${game.map.reason === 'base_lost' ? '' : ' Your autosave is from before this.'}`, 320, 146, { align: 'center', color: C.dim });
      });
      // As long as the leader lives, a lost base costs no more than the way back.
      const canFallBack = session.check({ type: 'leaveMap' }).ok;
      const fallBack = () => {
        flow.order({ type: 'leaveMap' });
        app.scenes.pop();
      };
      const buttons = [
        canFallBack && { id: 'chart', label: 'Fall back to the chart', tip: 'The army gathers again, healed, and the stage stays open.', onClick: fallBack },
        { id: 'retry', label: 'Begin the stage again', disabled: flow.canRetry() ? false : 'The start of this stage was not kept.', onClick: () => flow.retry() },
        { id: 'load', label: 'Load', onClick: () => openSlots(app, 'load') },
        { id: 'title', label: 'Leave for the title', onClick: () => confirm(app, { title: 'Leave', text: 'Leave for the title? You can continue from the autosave.', yes: 'Leave', onYes: () => flow.title() }) },
      ].filter(Boolean);
      buttons.forEach((button, i) => ui.button({ x: 230, y: 186 + i * 28, w: 180, h: 23, style: i === 0 ? 'primary' : undefined, ...button }));
    },
  });
}

/** After the trial. */
export function endCardScene(app) {
  const { ask, flow, session } = app;
  const { game } = session;
  const leader = game.units[game.leaderId];
  return createScene(app, {
    name: 'end',
    opaque: true,
    music: 'ending',
    under(ctx) {
      blit(ctx, getBackground('title_empty'), 0, 0);
      dim(ctx, 0.35);
      rect(ctx, 0, 44, 640, 58, C.veil);
    },
    build(ui) {
      ui.paint((ctx) => {
        heading(ctx, 'The trial is over', 52);
        outlined(ctx, 'The fords are yours. The real road begins with a new game.', 320, 82, { align: 'center', color: '#ffe9a8' });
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
