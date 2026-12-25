// How things end: a map won, a map lost, the whole story, and the credits.
import { getBackground } from '../art/index.js';
import { playMusic } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { act } from './army.js';
import { confirm, saves, turnBack } from './dialogs.js';
import { dim } from '../ui/paint.js';
import { drawUnit } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { drawBlock, drawLine, lineHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural, reputationWord } from '../ui/words.js';

function bigTitle(ctx, text, y, color = C.gold) {
  ctx.save();
  ctx.scale(2, 2);
  drawLine(ctx, text, 160, y / 2 + 1, { font: 'title', color: C.ink, align: 'center' });
  drawLine(ctx, text, 160, y / 2, { font: 'title', color, align: 'center' });
  ctx.restore();
}


/** Maps whose last scene should not be followed by a fanfare. */
const QUIET = new Set(['map3', 'finale']);

export function victoryScene(app) {
  const { session, content, flow, ask } = app;
  const { id, unlocks, opens } = ask.mapDef();
  const quiet = QUIET.has(id);
  const title = content.story.text[`victory_title_${id}`] ?? (opens ? 'It was worth the walk' : unlocks.length ? 'The land is free' : 'The hall is yours');
  let age = 0;
  return createScene(app, {
    name: 'victory',
    toasts: false, // nothing may cover how it ended
    enter: () => app.toasts.clear(),
    // In the quiet form the music of the last scene plays on.
    music: quiet ? undefined : 'victory',
    under: (ctx, ui) => {
      dim(ctx, quiet ? 0.86 : 0.75);
      if (quiet) {
        // Said after a silence, and not loudly.
        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, age - 2));
        drawLine(ctx, title, 320, 84, { font: 'title', color: C.text, align: 'center' });
        ctx.restore();
        return;
      }
      bigTitle(ctx, title, 40);
      const best = Object.values(session.game.units).filter((unit) => unit.hp > 0).sort((a, b) => b.kills - a.kills).slice(0, 5);
      best.forEach((unit, i) => drawUnit(ctx, unit, 200 + i * 60, 152, { time: ui.time + i * 0.2 }));
    },
    update(dt) {
      age += dt;
      flow.pump();
      flow.sync();
    },
    build(ui) {
      const { game } = session;
      if (!game.map) return;
      const map = ask.mapDef();
      const text = content.story.text[`victory_${map.id}`];
      if (text) ui.block(text, 120, quiet ? 120 : 160, 400, { align: 'center', color: quiet ? C.text : C.info });
      const box = ui.window(190, 182, 260, 112, { title: map.name });
      const { stats } = game;
      const rows = [
        ['Days taken', String(ask.clock().day)],
        ['Battles won so far', `${stats.won} of ${stats.battles}`],
        ['Places freed so far', String(stats.liberated)],
        ['Times a troll fell', String(stats.losses)],
        ['Reputation', `${reputationWord(game.reputation)} ${Math.round(game.reputation)}`],
      ];
      rows.forEach(([name, value], i) => {
        ui.text(name, box.x + 4, box.y + 2 + i * (lineHeight() + 3), { color: C.dim, w: 130 });
        ui.text(value, box.x + 130, box.y + 2 + i * (lineHeight() + 3), { w: box.w - 134, align: 'right' });
      });
      ui.button({ id: 'leaveMap', x: 230, y: 306, w: 180, h: 24, label: map.opens ? 'Back to camp' : map.unlocks.length ? 'Make camp' : 'Go on', style: 'primary', key: 'Enter', onClick: () => { if (act(app, { type: 'leaveMap' })) flow.sync(); } });
    },
    view: () => ({ quiet, title, said: !quiet || age > 2 }),
  });
}

/** Which base fell, to whom, and what might have kept it: all read from the map as it stands. */
function whatHappened({ ask, session, content }) {
  const { map, squads, gold } = session.game;
  const base = ask.mapDef().sites.find((site) => site.type === 'base' && site.owner === 'player' && map.sites[site.id].owner !== 'player');
  if (!base) return { title: 'Your base has fallen', lines: [] };
  const { day, hour } = ask.clock();
  const at = { x: base.x + 0.5, y: base.y + 0.5 };
  const far = (squad) => Math.hypot(squad.x - at.x, squad.y - at.y);
  const out = Object.values(map.deployed);
  const taker = out.filter((squad) => squad.side === 'enemy').sort((a, b) => far(a) - far(b))[0];
  const level = taker && Math.max(...ask.squadData(taker.id).members.map(({ unitId }) => ask.unit(unitId).level));
  const lines = [`${taker ? `${ask.squadData(taker.id).name}, up to level ${level}, took it` : 'The Parade took it'} on day ${day} at ${String(hour).padStart(2, '0')}:00.`];
  const near = out.filter((squad) => squad.side === 'player').map((squad) => ({ name: ask.squadData(squad.id).name, hours: ask.path(squad.id, at)?.hours ?? Infinity })).sort((a, b) => a.hours - b.hours)[0];
  const spare = Object.values(squads).find((squad) => !map.deployed[squad.id] && ask.squad(squad.id).valid);
  if (spare && gold >= ask.squad(spare.id).cost) lines.push(`${spare.name} was inside, ready to march, and was never sent out. Deploy them when the warning comes.`);
  else if (near?.hours < 1.5) lines.push(`${near.name} stood close by, but could not hold it. Two squads at the base can cover for each other while one rests.`);
  else if (near && near.hours < Infinity) lines.push(`${near.name} was nearest, ${Math.round(near.hours)} hours away. The base holds for ${content.rules.map.siegeHours} hours after the warning, so keep a squad closer than that.`);
  else lines.push('Nobody was left to come and help. Keep a rested squad at home, and bring hurt ones back before they fall.');
  return { title: `${base.name} has fallen`, lines };
}

export function defeatScene(app) {
  const { content, flow } = app;
  const { title, lines } = whatHappened(app);
  const { id: mapId } = app.ask.mapDef();
  // The writer's line is about a bridge, which only the first map has.
  const mood = content.story.text[`defeat_${mapId}`] ?? (mapId === 'map1' ? content.story.text.defeat_base : '');
  return createScene(app, {
    name: 'defeat',
    toasts: false, // nothing may cover how it ended
    enter: () => app.toasts.clear(),
    music: 'defeat',
    under(ctx) {
      dim(ctx, 0.85);
      bigTitle(ctx, 'The Parade goes on', 40, C.bad);
    },
    build(ui) {
      let y = 92;
      y += ui.text(title, 120, y, { font: 'title', w: 400, align: 'center', color: C.gold }) + 4;
      for (const line of lines) y += ui.block(line, 120, y, 400, { align: 'center' }) + 3;
      if (mood) y += ui.block(mood, 120, y + 2, 400, { font: 'small', align: 'center', color: C.info }) + 4;
      ui.block('Nothing is lost for good. Try the map again from the start, or go back to an earlier save. You can change your squads before you march.', 120, 206, 400, { font: 'small', align: 'center', color: C.dim });
      const entries = [
        ['retry', 'Try the map again', 'KeyR', flow.retry, flow.canRetry() ? false : 'There is no saved start for this map.', 'primary'],
        ...(app.ask.mapDef()?.opens ? [['turnBack', 'Go back to camp', 'KeyC', () => turnBack(app), flow.canTurnBack() ? false : 'There is no saved start for this map.', 'normal']] : []),
        ['load', 'Load a save', 'KeyL', () => saves(app, 'load'), false, 'normal'],
        ['title', 'Leave for the title', undefined, () => confirm(app, { title: 'Leave?', text: 'Your saves stay as they are.', yes: 'Leave', onYes: () => flow.title() }), false, 'normal'],
      ];
      entries.forEach(([id, label, key, onClick, disabled, style], i) => ui.button({ id, x: 230, y: 234 + i * (entries.length > 3 ? 25 : 28), w: 180, h: 23, label, key, onClick, disabled, style }));
    },
  });
}

export function endingScene(app) {
  const { session, content } = app;
  const { ending } = session.game;
  const { text } = content.story;
  const title = text[`ending_${ending}_title`] ?? 'The end';
  let shown = 0;
  return createScene(app, {
    name: 'ending',
    toasts: false,
    opaque: true,
    enter() {
      app.toasts.clear(); // yesterday's news has no place here
      playMusic(`ending_${ending}`);
    },
    update(dt) {
      app.flow.pump();
      app.flow.sync();
      shown = Math.min(1, shown + dt / 2);
    },
    under(ctx) {
      drawFrame(ctx, getBackground({ hearth: 'bridge_spring', crown: 'standing_court', ashes: 'empty_bridges' }[ending] ?? 'bridge_dawn'), 0, 0);
      dim(ctx, 0.35);
      ctx.save();
      ctx.globalAlpha = shown;
      bigTitle(ctx, title, 6); // above the picture's people
      drawBlock(ctx, text[`ending_${ending}_subtitle`] ?? '', 120, 52, 400, { align: 'center', color: C.text });
      ctx.restore();
    },
    build(ui) {
      const { stats, leaderName, reputation } = session.game;
      const box = ui.window(180, 176, 280, 100, { title: `${leaderName}, reeve of Mudwick Span` });
      const rows = [
        `${plural(stats.battles, 'battle')}, ${stats.won} won`,
        `${plural(stats.liberated, 'place')} freed`,
        stats.losses ? `A troll fell ${plural(stats.losses, 'time')}` : 'Nobody ever fell',
        `Remembered as: ${text[`remembered_${ending}`] ?? reputationWord(reputation).toLowerCase()}`,
      ];
      rows.forEach((row, i) => ui.text(row, box.x + 4, box.y + 3 + i * (lineHeight() + 4), { w: box.w - 8 }));
      ui.button({ id: 'credits', x: 180, y: 290, w: 136, h: 24, label: 'Credits', style: 'primary', key: ['Enter', 'NumpadEnter'], onClick: () => open(app, credits(app, () => app.flow.title())) });
      ui.button({ id: 'title', x: 324, y: 290, w: 136, h: 24, label: 'Leave for the title', onClick: () => app.flow.title() });
      ui.text('Other choices lead to other endings.', 180, 322, { font: 'small', color: C.info, w: 280, align: 'center', shadow: true });
    },
  });
}

const CREDITS = [
  ['TROLLFIGHT', 'Parade of the White King'],
  ['Made at the bridge by', 'The Trollfight company: systems, story, pictures, music, rules and windows'],
  ['Starring', 'Grumma Sedge\nHodd Causey\nNettle Crake\nPell Oddment\nDob Fennel\nand four hundred of the Parade'],
  ['With thanks to', 'The strategy games of the sixteen-bit years, and everyone who fixed a loose step without being asked'],
  ['', 'No trolls were kept from crossing. Two pennies each.'],
];
export function credits(app, onDone) {
  let y = 340;
  const leave = onDone ?? (() => app.scenes.pop());
  return createScene(app, {
    name: 'credits',
    toasts: false,
    opaque: true,
    music: 'title',
    back: leave,
    update(dt, ui) {
      y -= dt * (app.input.isDown('Space') ? 90 : 24);
      if (y < -520) leave();
    },
    under(ctx) {
      drawFrame(ctx, getBackground('bridge_dawn'), 0, 0);
      dim(ctx, 0.65);
      let top = Math.round(y);
      for (const [heading, text] of CREDITS) {
        if (heading) {
          drawLine(ctx, heading, 320, top, { color: C.gold, align: 'center' });
          top += lineHeight() + 4;
        }
        top += drawBlock(ctx, text, 160, top, 320, { align: 'center', color: C.text }) + 30;
      }
    },
    build(ui) {
      ui.button({ id: 'back', x: 564, y: 336, w: 70, h: 18, label: 'Close', style: 'plain', key: 'Escape', onClick: leave });
    },
  });
}
