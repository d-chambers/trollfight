// Windows over the map: deploying, a freed town and its card, the log, reviving, and looking closely at a squad.
import { playMusic, playSfx } from '../audio/index.js';
import { act } from './army.js';
import { drawCard } from './newgame.js';
import { unitScene } from './unit.js';
import { dim, rect } from '../ui/paint.js';
import { formation, rowActions, statBlock, unitRow } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight, wrap } from '../ui/text.js';
import { C, SIDE } from '../ui/theme.js';
import { alignmentWord, MOVES, plural, reason, signed, tacticName, why } from '../ui/words.js';

export function deployScene(app, baseId) {
  const { session, ask, content } = app;
  let chosen = null;
  function send() {
    const squadId = chosen;
    if (act(app, { type: 'deploy', squadId, siteId: baseId })) app.scenes.pop({ deployed: squadId });
  }
  return createScene(app, {
    name: 'deploy',
    under: (ctx) => dim(ctx, 0.45),
    back: () => app.scenes.pop(),
    build(ui) {
      ui.window(70, 34, 500, 292, { title: `Deploy from ${ask.siteDef(baseId).name}` });
      const list = Object.values(session.game.squads).filter((squad) => !ask.deployed(squad.id));
      if (!list.some((squad) => squad.id === chosen)) chosen = (list.find((squad) => ask.squad(squad.id).valid) ?? list[0])?.id ?? null;
      ui.list({
        id: 'waiting', x: 80, y: 60, w: 216, h: 228, rowH: 38, count: list.length, empty: 'Every squad is already out.',
        row(i, x, y, w) {
          const squad = list[i];
          const info = ask.squad(squad.id);
          ui.hot({
            id: `choose:${squad.id}`, x, y, w, h: 37, label: squad.name, onClick: () => { chosen = squad.id; },
            draw(ctx, { hover }) {
              rect(ctx, x, y, w, 37, chosen === squad.id ? '#53331a' : hover ? C.panelLit : C.panel);
              drawLine(ctx, squad.name, x + 8, y + 5, { color: chosen === squad.id ? C.gold : C.text, w: w - 70 });
              drawLine(ctx, info.valid ? `${ask.unit(squad.leaderId)?.name}, ${MOVES[info.move].toLowerCase()}, ${alignmentWord(info.alignment).toLowerCase()}` : reason(info.problems[0]), x + 8, y + 22, { font: 'small', color: info.valid ? C.dim : C.bad, w: w - 14 });
              drawLine(ctx, info.cost ? `${info.cost} g` : 'Free', x + w - 58, y + 5, { color: info.cost > session.game.gold ? C.bad : C.gold, w: 50, align: 'right' });
            },
          });
        },
      });
      const squad = session.game.squads[chosen];
      const refused = squad ? why(session.check({ type: 'deploy', squadId: chosen, siteId: baseId })) : 'There is no squad to send.';
      if (squad) {
        const info = ask.squad(chosen);
        ui.text('Front', 306, 60, { font: 'small', color: C.faint, w: 252, align: 'center' });
        formation(ui, app, 331, 71, { members: squad.members, unitOf: ask.unit, leaderId: squad.leaderId, cell: [68, 50] });
        ui.text(`${Math.round(info.speed * 10) / 10} tiles an hour on a road, ${info.slots} of 5 slots`, 306, 226, { font: 'small', color: C.dim, w: 252, align: 'center' });
        const daily = Math.round((info.cost * content.rules.economy.upkeepPercent) / 100);
        ui.block(info.cost ? `Costs ${info.cost} gold now, and about ${daily} each day it stays out.` : 'Costs nothing to send or keep out.', 306, 239, 252, { font: 'small', color: C.info, align: 'center' });
        if (refused) ui.block(refused, 306, 262, 252, { font: 'small', color: C.bad, align: 'center' });
      }
      ui.button({ id: 'cancel', x: 80, y: 298, w: 120, h: 20, label: 'Cancel', onClick: () => app.scenes.pop() });
      ui.button({ id: 'send', x: 340, y: 298, w: 218, h: 20, label: squad ? `Send ${squad.name}` : 'Send', style: 'primary', key: 'Enter', disabled: refused, sfx: SFX.deploy, onClick: send });
    },
    view: () => ({ chosen }),
  });
}

/** What a moment brought, in words, from its events. */
function outcomeLines({ content, ask, session }, events) {
  const lines = [];
  for (const event of events) {
    if (event.type === 'reputation') lines.push([`Reputation ${signed(Math.round(event.amount))}`, event.amount > 0 ? C.good : C.bad]);
    if (event.type === 'gold') lines.push([`${signed(event.amount)} gold`, event.amount > 0 ? C.gold : C.bad]);
    if (event.type === 'item') lines.push([`${content.items[event.itemId].name}${event.count > 1 ? ` x${event.count}` : ''}`, C.gold]);
    if (event.type === 'recruited') lines.push([`${ask.unit(event.unitId)?.name} joins you`, C.good]);
    if (event.type === 'siteFound') lines.push([`${ask.siteDef(event.siteId).name} found`, C.good]);
    if (event.type === 'levelUp' && session.game.units[event.unitId]) lines.push([`${ask.unit(event.unitId).name}: level ${event.level}`, C.good]);
  }
  return lines.slice(0, 6);
}

/** A town is free: say so, let the player turn the card, then show what it all did. */
export function liberationScene(app, cue) {
  const { content, ask } = app;
  const site = ask.siteDef(cue.siteId);
  const cardId = cue.events.find((event) => event.type === 'cardDrawn')?.cardId;
  const card = content.cards[cardId];
  let turned = card ? 0 : 1;
  let turning = false;
  let age = 0;
  playMusic('liberation'); // plays once, then the map's music returns by itself

  function draw() {
    if (turning) return;
    turning = true;
    playSfx(SFX.card);
  }
  const close = () => app.scenes.pop({ quiet: true });

  return createScene(app, {
    name: 'liberation',
    toasts: false,
    exit: () => app.toasts.clear(), // this window has told it all
    under: (ctx) => dim(ctx, Math.min(0.6, age * 2)),
    back: () => (turned >= 1 ? close() : draw()),
    update(dt) {
      age += dt;
      if (turning) turned = Math.min(1, turned + dt * 1.8);
    },
    build(ui) {
      ui.window(96, 20, 448, 320);
      ui.text(`${site.name} is free`, 96, 30, { font: 'title', color: C.gold, w: 448, align: 'center' });
      const squad = ask.squadData(cue.squadId);
      ui.block(`${squad?.name ?? 'Your company'} opened the gates.${site.income ? ` It pays ${site.income} gold a day while you hold it.` : ''}`, 116, 58, 408, { align: 'center', color: C.info });
      if (card) ui.paint((ctx) => drawCard(ctx, card, 118, 94 + (turned < 1 ? Math.round(Math.sin(ui.time * 3) * 2) : 0), turned));
      const x = card ? 244 : 180;
      const w = 280;
      if (turned < 1) {
        ui.hot({ id: 'card', x: 118, y: 94, w: 104, h: 186, label: 'Turn the card', key: 'Space', onClick: draw, sfx: null });
        ui.block('Folk give you a card when you have done them a good turn. Its picture comes true at once. Then the card is yours, to play once in a battle.', x, 116, w);
        ui.button({ id: 'draw', x, y: 200, w, h: 24, label: 'Turn it over', style: 'primary', key: 'Enter', disabled: turning ? 'It is turning.' : false, sfx: null, onClick: draw });
        return;
      }
      let y = 96;
      if (card) {
        y += ui.text(card.name, x, y, { color: C.gold, w }) + 1;
        y += ui.block(content.story.text[`card_${cardId}`] ?? '', x, y, w, { font: 'small', color: C.dim }) + 6;
        y += ui.text('Now', x, y, { font: 'small', color: C.faint, w });
        y += ui.block(card.drawText, x, y, w, { lines: 2 }) + 4;
        y += ui.text('When you play it in a battle', x, y, { font: 'small', color: C.faint, w });
        y += ui.block(card.battleText, x, y, w, { lines: 2 }) + 6;
        ui.rule(x, y - 3, w);
      }
      outcomeLines(app, cue.events).forEach(([text, color], i) => ui.text(text, x + (i % 2) * (w / 2), y + 2 + Math.floor(i / 2) * 12, { font: 'small', color, w: w / 2 - 4 }));
      ui.button({ id: 'continue', x: 220, y: 308, w: 200, h: 22, label: 'Onward', style: 'primary', key: ['Enter', 'Space'], onClick: close });
    },
    view: () => ({ siteId: cue.siteId, cardId, turned }),
  });
}

export function logScene(app) {
  const { flow } = app;
  return createScene(app, {
    name: 'log',
    under: (ctx) => dim(ctx, 0.5),
    back: () => app.scenes.pop(),
    enter(_, ui) {
      ui.recall('scroll:log', { at: 1e6 }); // start at the newest
    },
    build(ui) {
      ui.window(60, 30, 520, 300, { title: 'What has happened' });
      // Long entries take more than one row.
      const log = flow.log.flatMap((entry) => wrap(entry.text, 'small', 404).map((text, i) => ({ ...entry, text, first: i === 0 })));
      ui.list({
        id: 'log', x: 70, y: 56, w: 500, h: 240, rowH: 14, count: log.length, empty: 'Nothing yet.',
        row(i, x, y, w) {
          const entry = log[i];
          const mark = { bad: '!', good: '+', gold: '*' }[entry.kind] ?? '';
          const color = { bad: C.bad, good: C.good, gold: C.gold }[entry.kind] ?? C.text;
          if (entry.first) ui.text(entry.when, x + 4, y + 3, { font: 'small', color: C.faint, w: 62 });
          if (entry.first) ui.text(mark, x + 68, y + 3, { font: 'small', color, w: 8 });
          ui.text(entry.text, x + 78, y + 3, { font: 'small', color, w: w - 84 });
        },
      });
      ui.button({ id: 'close', x: 260, y: 302, w: 120, h: 20, label: 'Close', style: 'primary', key: 'KeyL', showKey: false, onClick: () => app.scenes.pop() });
    },
  });
}

export function reviveScene(app, siteId) {
  const { session, ask } = app;
  return createScene(app, {
    name: 'revive',
    under: (ctx) => dim(ctx, 0.5),
    back: () => app.scenes.pop(),
    build(ui) {
      const fallen = Object.values(session.game.units).filter((unit) => unit.hp <= 0);
      ui.window(140, 50, 360, 260, { title: `The temple at ${ask.siteDef(siteId).name}` });
      ui.block(`You have ${session.game.gold} gold. The temple brings back the fallen, for a price that grows with their level.`, 152, 74, 336, { font: 'small', color: C.info });
      ui.list({
        id: 'fallen', x: 150, y: 98, w: 340, h: 176, rowH: 28, count: fallen.length, empty: 'Nobody has fallen. Long may it last.',
        row(i, x, y, w) {
          const unit = fallen[i];
          const command = { type: 'revive', unitId: unit.id, siteId };
          unitRow(ui, app, unit, x, y, w - 120, 27, { id: `fallen:${unit.id}`, onClick: () => open(app, unitScene(app, unit.id)) });
          ui.button({ id: `revive:${unit.id}`, x: x + w - 116, y: y + 4, w: 112, h: 18, label: `Revive, ${ask.reviveCost(unit.id)} g`, style: 'primary', disabled: why(session.check(command)), sfx: null, onClick: () => act(app, command) });
        },
      });
      ui.button({ id: 'close', x: 260, y: 282, w: 120, h: 20, label: 'Close', onClick: () => app.scenes.pop() });
    },
  });
}

/** Any squad on the map, ours or theirs, unit by unit. */
export function scoutScene(app, squadId) {
  const { ask, content } = app;
  let chosen = ask.squadData(squadId).leaderId;
  const elementList = (resist, sign) => Object.entries(resist).filter(([, n]) => n * sign > 0).map(([element, n]) => `${element} ${Math.abs(n)}%`).join(', ');
  return createScene(app, {
    name: 'scout',
    under: (ctx) => dim(ctx, 0.5),
    back: () => app.scenes.pop(),
    build(ui) {
      const squad = ask.squadData(squadId);
      const { side } = ask.deployed(squadId);
      const own = side === 'player';
      ui.window(40, 24, 560, 312, { title: `${squad.name}, ${SIDE[side].name}` });
      ui.text(own ? 'Front row on top, towards the enemy' : 'Their front row is on top', 52, 48, { font: 'small', color: C.faint, w: 206 });
      formation(ui, app, 52, 60, { members: squad.members, unitOf: ask.unit, leaderId: squad.leaderId, selected: chosen, cell: [68, 60], onPick: (id) => { chosen = id; } });
      const info = ask.squad(squadId);
      const units = squad.members.map((m) => ask.unit(m.unitId));
      const average = Math.round(units.reduce((sum, unit) => sum + unit.level, 0) / units.length);
      ui.text(`${plural(units.length, 'unit')}, average level ${average}`, 52, 246, { w: 206 });
      ui.text(`${MOVES[info.move]}, ${alignmentWord(info.alignment).toLowerCase()}`, 52, 260, { font: 'small', color: C.dim, w: 206 });
      ui.text(`Aims for: ${tacticName(squad.tactic).toLowerCase()}`, 52, 271, { font: 'small', color: C.dim, w: 206 });
      if (!own && units.some((unit) => content.classes[unit.class].tags.includes('undead'))) ui.block('Light and fire hurt the risen most, and they are weaker by day.', 52, 284, 206, { font: 'small', color: C.info });

      const unit = ask.unit(chosen);
      const cls = content.classes[unit.class];
      const stats = ask.stats(chosen);
      const x = 276;
      const w = 312;
      ui.text(unit.name, x, 48, { color: C.gold, w: 200 });
      ui.text(`Level ${unit.level}`, x + 200, 48, { w: w - 200, align: 'right' });
      let y = 48 + lineHeight();
      if (cls.name !== unit.name) y += ui.text(cls.name, x, y, { color: C.dim, w });
      y += ui.block(cls.description, x, y + 2, w, { font: 'small', color: C.dim, lines: 3 }) + 7;
      ui.text(`HP ${unit.hp} of ${stats.hp}`, x, y, { w: 150, color: unit.hp > 0 ? C.text : C.bad });
      ui.text(`${alignmentWord(unit.alignment)} ${Math.round(unit.alignment)}`, x + 160, y, { w: w - 160, align: 'right', color: C.dim });
      y += lineHeight() + 4;
      y += statBlock(ui, x, y, w, stats) + 4;
      y += rowActions(ui, content, x, y, w, ask.actions(chosen), squad.members.find((m) => m.unitId === chosen)?.row) + 5;
      const weak = elementList(stats.resist, -1);
      const strong = elementList(stats.resist, 1);
      if (weak) y += ui.text(`Weak to ${weak}`, x, y, { font: 'small', color: own ? C.bad : C.good, w }) + 2;
      if (strong) ui.text(`Resists ${strong}`, x, y, { font: 'small', color: own ? C.good : C.bad, w });
      if (own) ui.button({ id: 'sheet', x: x + 60, y: 308, w: 120, h: 20, label: 'Unit sheet', key: 'KeyU', onClick: () => open(app, unitScene(app, chosen)) });
      ui.button({ id: 'close', x: x + 192, y: 308, w: 120, h: 20, label: 'Close', style: 'primary', onClick: () => app.scenes.pop() });
    },
    view: () => ({ squadId, chosen }),
  });
}
