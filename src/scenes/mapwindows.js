// Windows over the map: deploying, a freed town and its card, the log, reviving, and looking closely at a squad.
import { getIcon } from '../art/index.js';
import { blit } from '../core/draw.js';
import { playMusic, playSfx } from '../audio/index.js';
import { act, armyScene, placing } from './army.js';
import { drawCard } from './newgame.js';
import { unitScene } from './unit.js';
import { dim, rect } from '../ui/paint.js';
import { formation, rowActions, statBlock, unitRow } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, drawLine, lineHeight, wrap } from '../ui/text.js';
import { C, SIDE } from '../ui/theme.js';
import { alignmentWord, FITS, MOVES, plural, reason, signed, tacticName, why } from '../ui/words.js';

export function deployScene(app, baseId) {
  const { session, ask, content } = app;
  let chosen = null;
  function send() {
    const squadId = chosen;
    if (act(app, { type: 'deploy', squadId, siteId: baseId })) app.scenes.pop({ deployed: squadId });
  }
  const explain = () => app.toasts.add('To move someone, hold the button on them, drag, and let go.', 'bad');
  return createScene(app, {
    name: 'deploy',
    under: (ctx) => dim(ctx, 0.45),
    back: () => app.scenes.pop(),
    build(ui) {
      ui.window(70, 34, 500, 292, { title: `Deploy from ${ask.siteDef(baseId).name}` });
      // Those who cannot go come last, and those with nobody standing after them.
      const rank = (squad) => (ask.isWipedOut(squad) ? 2 : ask.squad(squad.id).valid ? 0 : 1);
      const list = Object.values(session.game.squads).filter((squad) => !ask.deployed(squad.id)).sort((a, b) => rank(a) - rank(b));
      const spare = ask.reserve().filter((unit) => unit.hp > 0).length;
      if (spare) {
        ui.text(`${plural(spare, 'troll')} ${spare === 1 ? 'stands' : 'stand'} by in no squad.`, 82, 253, { font: 'small', color: C.gold, w: 212 });
        ui.button({ id: 'makeSquad', x: 80, y: 267, w: 216, h: 19, label: 'Make a squad', key: 'KeyF', tip: 'Put them in a squad, in Army. Then they can be sent out.', onClick: () => open(app, armyScene(app)) });
      }
      if (!list.some((squad) => squad.id === chosen)) chosen = (list.find((squad) => ask.squad(squad.id).valid) ?? list[0])?.id ?? null;
      ui.list({
        id: 'waiting', x: 80, y: 60, w: 216, h: spare ? 188 : 228, rowH: 38, count: list.length, empty: 'Every squad is already out.',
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
        ui.text('Front row on top. Drag to rearrange.', 306, 60, { font: 'small', color: C.faint, w: 252, align: 'center' });
        formation(ui, app, 331, 71, {
          members: squad.members, unitOf: ask.unit, leaderId: squad.leaderId, cell: [68, 85],
          edit: {
            emptyTip: () => 'Drag someone here.', onCell: explain, onUnit: explain,
            drop: ({ unitId }, row, col) => why(session.check(placing(app, squad.id, unitId, row, col))) || true,
            onDrop({ unitId }, row, col) { if (act(app, placing(app, squad.id, unitId, row, col))) playSfx(SFX.order); },
          },
        });
        ui.text(`${Math.round(info.speed * 10) / 10} tiles an hour on a road, ${info.slots} of 5 slots`, 306, 245, { font: 'small', color: C.dim, w: 252, align: 'center' });
        const daily = Math.round((info.cost * content.rules.economy.upkeepPercent) / 100);
        ui.block(info.cost ? `Costs ${info.cost} gold now, and about ${daily} each day it stays out.` : 'Costs nothing to send or keep out.', 306, refused ? 256 : 260, 252, { font: refused ? 'small' : 'body', color: info.cost ? C.gold : C.good, align: 'center' });
        if (refused) ui.block(refused, 306, 276, 252, { font: 'small', color: C.bad, align: 'center' });
      }
      ui.button({ id: 'cancel', x: 80, y: 298, w: 120, h: 20, label: 'Cancel', key: 'Escape', sfx: SFX.back, onClick: () => app.scenes.pop() });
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
  const cards = cue.events.filter((event) => event.type === 'cardDrawn').map((event) => event.cardId);
  const fit = FITS[cue.events.find((event) => event.type === 'freed')?.fit];
  let at = 0;
  let cardId = cards[0];
  let card = content.cards[cardId];
  let turned = card ? 0 : 1;
  let turning = false;
  let age = 0;
  playMusic('liberation'); // plays once, then the map's music returns by itself

  function draw() {
    if (turning) return;
    turning = true;
    playSfx(SFX.card);
  }
  /** On to the next card, or back to the map. */
  function close() {
    if (at + 1 >= cards.length) return app.scenes.pop({ quiet: true });
    at++;
    cardId = cards[at];
    card = content.cards[cardId];
    turned = 0;
    turning = false;
  }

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
      if (!card) return plain(ui);
      ui.window(96, 20, 448, 320);
      ui.text(`${site.name} is free`, 96, 30, { font: 'title', color: C.gold, w: 448, align: 'center' });
      const squad = ask.squadData(cue.squadId);
      ui.block(`${squad?.name ?? 'Your company'} opened the gates.${fit ? ` ${fit[1]}` : ''}${site.income ? ` It pays ${ask.income(site.id)} gold a day while you hold it.` : ''}`, 116, 54, 408, { align: 'center', color: C.info, lines: 3 });
      ui.paint((ctx) => drawCard(ctx, card, 118, 94 + (turned < 1 ? Math.round(Math.sin(ui.time * 3) * 2) : 0), turned));
      const x = 244;
      const w = 280;
      if (turned < 1) {
        ui.hot({ id: 'card', x: 118, y: 94, w: 104, h: 186, label: 'Turn the card', key: 'Space', onClick: draw, sfx: null });
        if (cards.length > 1) ui.text(`Card ${at + 1} of ${cards.length}`, x, 100, { color: C.gold, w });
        ui.block('Folk give you a card when you have done them a good turn. Its picture comes true at once. Then the card is yours, to play once in a battle.', x, 116, w);
        ui.button({ id: 'draw', x, y: 200, w, h: 24, label: 'Turn it over', style: 'primary', key: 'Enter', disabled: turning ? 'It is turning.' : false, sfx: null, onClick: draw });
        return;
      }
      let y = 96;
      y += ui.text(card.name, x, y, { color: C.gold, w }) + 1;
      y += ui.block(content.story.text[`card_${cardId}`] ?? '', x, y, w, { font: 'small', color: C.dim }) + 6;
      y += ui.text('Now', x, y, { font: 'small', color: C.faint, w });
      y += ui.block(card.drawText, x, y, w, { lines: 2 }) + 4;
      y += ui.text('When you play it in a battle', x, y, { font: 'small', color: C.faint, w });
      y += ui.block(card.battleText, x, y, w, { lines: 2 }) + 6;
      ui.rule(x, y - 3, w);
      const last = at + 1 >= cards.length;
      if (last) outcomeLines(app, cue.events).forEach(([text, color], i) => ui.text(text, x + (i % 2) * (w / 2), y + 2 + Math.floor(i / 2) * 12, { font: 'small', color, w: w / 2 - 4 }));
      ui.button({ id: 'continue', x: 220, y: 308, w: 200, h: 22, label: !last ? 'And another card' : ask.tooManyCards() ? 'Too many cards: choose' : 'Onward', style: 'primary', key: ['Enter', 'Space'], onClick: close });
    },
    view: () => ({ siteId: cue.siteId, cardId, turned }),
  });

  /** Temples, headquarters and hidden places give no card: show the place, what it is good for, and what it brought. */
  function plain(ui) {
    const squad = ask.squadData(cue.squadId);
    const [title, uses] = GAINED[site.type];
    const lines = outcomeLines(app, cue.events);
    const w = 400;
    const text = `${squad?.name ?? 'Your company'} ${site.type === 'base' ? 'walked in and sat down in the big chair.' : 'opened the gates.'}`;
    const height = 124 + uses.reduce((sum, use) => sum + blockHeight(use, 'body', w - 130) + 4, 0) + Math.ceil(lines.length / 2) * 14 + (lines.length ? 10 : 0) + (fit ? blockHeight(fit[1], 'body', w - 130) + 4 : 0);
    const x = 320 - w / 2;
    let y = Math.round(170 - height / 2);
    ui.window(x, y, w, height);
    ui.text(title.replace('{name}', site.name), x, y + 10, { font: 'title', color: C.gold, w, align: 'center' });
    ui.text(text, x + 10, y + 36, { w: w - 20, color: C.info, align: 'center' });
    const bottom = y + height - 30;
    y += 58;
    const picture = y;
    ui.paint((ctx) => {
      const frame = getIcon(`site_${site.type}_player`);
      rect(ctx, x + 14, picture, 84, 76, C.shade);
      blit(ctx, frame, x + 18, picture + 4, frame.w * 2, frame.h * 2);
    });
    if (site.income) y += ui.text(`Pays ${ask.income(site.id)} gold a day while you hold it.`, x + 112, y, { w: w - 130, color: C.gold }) + 4;
    if (fit) y += ui.block(fit[1], x + 112, y, w - 130, { color: C[fit[2]] }) + 4;
    for (const use of uses) y += ui.block(use, x + 112, y, w - 130) + 4;
    y = Math.max(y, picture + 80);
    lines.forEach(([line, color], i) => ui.text(line, x + 16 + (i % 2) * (w / 2 - 10), y + 2 + Math.floor(i / 2) * 14, { color, w: w / 2 - 24 }));
    ui.button({ id: 'continue', x: 220, y: bottom, w: 200, h: 22, label: 'Onward', style: 'primary', key: ['Enter', 'Space'], onClick: close });
  }
}

/** What each kind of place is good for once it is yours. */
const GAINED = {
  base: ['{name} is ours', ['No more of them will come, and none of them can rest and heal.', 'Your squads can deploy, rest and be recalled here.']],
  temple: ['{name} is open again', ['Squads that rest here heal much faster.', 'For gold, it brings back the fallen, wherever they fell.']],
  town: ['{name} is free', ['Squads can rest here, and stock up if there is a shop.']],
  hidden: ['{name}', ['Nobody had been here for a long time.']],
};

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
      ui.button({ id: 'close', x: 260, y: 302, w: 120, h: 20, label: 'Close', style: 'primary', key: ['Enter', 'NumpadEnter', 'KeyL'], onClick: () => app.scenes.pop() });
    },
  });
}

/** The fallen, and what it costs to bring them back: at a place on the map, or in camp when none is given. */
export function reviveScene(app, siteId = null) {
  const { session, ask, content } = app;
  const place = siteId && ask.siteDef(siteId);
  return createScene(app, {
    name: 'revive',
    under: (ctx) => dim(ctx, 0.5),
    back: () => app.scenes.pop(),
    build(ui) {
      const fallen = Object.values(session.game.units).filter((unit) => unit.hp <= 0);
      ui.window(140, 50, 360, 260, { title: place ? `${place.type === 'temple' ? 'The temple at ' : ''}${place.name}` : 'Revive the fallen' });
      ui.block(`You have ${session.game.gold} gold. The price grows with their level. They come back ${content.rules.economy.reviveHealth ? `with ${content.rules.economy.reviveHealth}% of their health` : 'weak'}, ${place ? 'so let them rest before a fight' : 'and heal once they are on a map'}.`, 152, 74, 336, { font: 'small', color: C.info });
      const total = fallen.reduce((sum, unit) => sum + ask.reviveCost(unit.id), 0);
      const all = fallen.map((unit) => ({ type: 'revive', unitId: unit.id, siteId }));
      // What stops one for want of anything but gold stops them all, so it is said once and in full.
      const { reason: code } = all.length ? session.check(all[0]) : {};
      const refused = code && code !== 'not_enough_gold' ? reason(code) : total > session.game.gold ? `You need ${total} gold for all of them.` : false;
      if (refused && fallen.length) ui.block(refused, 152, 265, 336, { font: 'small', color: C.bad, align: 'center' });
      ui.list({
        id: 'fallen', x: 150, y: 98, w: 340, h: refused ? 162 : 176, rowH: 28, count: fallen.length, empty: 'Nobody has fallen. Long may it last.',
        row(i, x, y, w) {
          const unit = fallen[i];
          const command = { type: 'revive', unitId: unit.id, siteId };
          unitRow(ui, app, unit, x, y, w - 120, 27, { id: `fallen:${unit.id}`, onClick: () => open(app, unitScene(app, unit.id)) });
          ui.button({ id: `revive:${unit.id}`, x: x + w - 116, y: y + 4, w: 112, h: 18, label: `Revive, ${ask.reviveCost(unit.id)} g`, style: 'primary', disabled: why(session.check(command)), sfx: null, onClick: () => act(app, command) });
        },
      });
      if (fallen.length > 1) {
        ui.button({
          id: 'reviveAll', x: 290, y: 282, w: 198, h: 20, label: `Revive all, ${total} g`, key: 'KeyA', style: 'primary', sfx: null, disabled: refused,
          onClick() {
            for (const command of all) session.issue(command);
            app.flow.pump();
          },
        });
      }
      ui.button({ id: 'close', x: fallen.length > 1 ? 152 : 260, y: 282, w: 120, h: 20, label: 'Close', key: 'Escape', sfx: SFX.back, onClick: () => app.scenes.pop() });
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
      formation(ui, app, 52, 60, { members: squad.members, unitOf: ask.unit, leaderId: squad.leaderId, selected: chosen, cell: [68, 90], onPick: (id) => { chosen = id; } });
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
      ui.text(`Health ${unit.hp} of ${stats.hp}`, x, y, { w: 150, color: unit.hp > 0 ? C.text : C.bad });
      ui.text(`${alignmentWord(unit.alignment)} ${Math.round(unit.alignment)}`, x + 160, y, { w: w - 160, align: 'right', color: C.dim });
      y += lineHeight() + 4;
      y += statBlock(ui, x, y, w, stats) + 4;
      y += rowActions(ui, content, x, y, w, ask.actions(chosen), squad.members.find((m) => m.unitId === chosen)?.row) + 5;
      const weak = elementList(stats.resist, -1);
      const strong = elementList(stats.resist, 1);
      if (weak) y += ui.text(`Weak to ${weak}`, x, y, { font: 'small', color: own ? C.bad : C.good, w }) + 2;
      if (strong) ui.text(`Resists ${strong}`, x, y, { font: 'small', color: own ? C.good : C.bad, w });
      if (own) ui.button({ id: 'sheet', x: x + 60, y: 308, w: 120, h: 20, label: 'Unit sheet', key: 'KeyU', onClick: () => open(app, unitScene(app, chosen)) });
      ui.button({ id: 'close', x: x + 192, y: 308, w: 120, h: 20, label: 'Close', style: 'primary', key: ['Enter', 'NumpadEnter'], onClick: () => app.scenes.pop() });
    },
    view: () => ({ squadId, chosen }),
  });
}
