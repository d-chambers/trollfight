// The windows that open over the stage map: a squad of ours, one of theirs, a place, and the squads to send out.
import { getStanding } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { crownMark, mini } from '../ui/figure.js';
import { bar, icon, rect } from '../ui/paint.js';
import { membersOf, moveTip, squadPanel, unitTip } from '../ui/parts.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, drawLine } from '../ui/text.js';
import { C, hpColor, SIDE } from '../ui/theme.js';
import { lasting, MOVES, plural, reason, signed, SITES, TACTICS, tacticName, why } from '../ui/words.js';
import { armyScene } from './army.js';
import { itemsScene } from './items.js';
import { siteLook } from './mapview.js';
import { hireScene, reviveScene, shopScene } from './shop.js';

const ON_THE_WAY = 'The squad has not quite arrived yet.';
const KINSHIP = 'From 0 to 100: the sort of people they warm to. The nearer your main leader\'s own kinship is to it, the more they pay every noon. A unit\'s sheet shows its kinship.';
/** Windows stay where they are until the view moves. */
const keyOf = ({ camera: { x, y, zoom } }, w, h) => [x, y, zoom, w, h].map(Math.round).join();
/**
 * Where a window of this size goes: near the middle of the top, but never over what it is about, and over as few
 * places and squads as can be. It stays there until the view moves.
 */
function spotFor(app, map, on, w, h) {
  const { view, sel } = map;
  const key = keyOf(view, w, h);
  if (sel.spot?.key === key) return sel.spot.at;
  const { ask } = app;
  const things = [...ask.sites(), ...ask.others(), ...ask.ours()].map(view.project).filter(({ x, y }) => x > 0 && x < 640 && y > 0 && y < 360);
  const own = view.project(on);
  let best = [40, 36];
  let least = Infinity;
  for (let y = 36; y + h <= 326; y += 16) {
    for (let x = 6; x + w <= 512; x += 16) {
      const hides = (p, room) => p.x > x - room && p.x < x + w + room && p.y > y - 4 && p.y - 34 < y + h;
      const cost = (hides(own, 34) ? 1000 : 0) + things.filter((p) => hides(p, 18)).length * 100 + Math.hypot(x + w / 2 - 320, y - 36) / 5 + (x < 116 && y + h > 278 ? 60 : 0);
      if (cost < least) [least, best] = [cost, [x, y]];
    }
  }
  sel.spot = { key, at: best };
  return best;
}

const BAND = { x: 6, w: 504, h: 44, top: 4, low: 224 }; // the lower one keeps clear of the small land
/** Whether the band of a chosen squad lies at the top. The next click names a target, so it lies where it hides the fewest places and squads. */
export function bandAtTop(app, map) {
  const { ask } = app;
  const { sel, view } = map;
  const key = keyOf(view, BAND.w, BAND.h);
  if (sel.band?.key === key || (sel.band && view.moving)) return sel.band.isTop;
  const on = ask.on(sel.squad);
  const things = [...ask.sites(), ...ask.others(), ...ask.ours()].map(view.project);
  const hides = (p, y) => p.x > BAND.x - 20 && p.x < BAND.x + BAND.w + 20 && p.y > y - 30 && p.y - 34 < y + BAND.h + 8;
  const cost = (y) => things.filter((p) => hides(p, y)).length + (on && hides(view.project(on), y) ? 10 : 0);
  sel.band = { key, isTop: cost(BAND.top) <= cost(BAND.low) };
  return sel.band.isTop;
}

/** One of our squads, with what it can be told to do: a band, not a window, so that whatever it may be sent to stays in sight. */
export function squadWindow(app, ui, map) {
  const { ask, session } = app;
  const { squad: squadId } = map.sel;
  const { game } = session;
  const squad = game.squads[squadId];
  const on = game.map.deployed[squadId];
  if (!on) return;
  const info = ask.squad(squadId);

  const site = on.siteId && ask.siteDef(on.siteId);
  const isOurs = site && game.map.sites[site.id].owner === 'player';
  const offers = ask.hires(squadId);
  const busy = why(session.check({ type: 'move', squadId, to: ask.sites()[0] })) && (on.leaderless || on.state === 'pushed') ? reason(on.leaderless ? 'squad_leaderless' : 'squad_busy') : false;
  const tiles = [
    { id: 'march', icon: 'move', label: 'March', key: 'KeyM', disabled: busy, onClick: map.order },
    { id: 'tactic', icon: squad.tactic, label: `Tactic: ${tacticName(squad.tactic).toLowerCase()}`, key: 'KeyG', active: map.tactics, onClick: () => map.setTactics(!map.tactics) },
    (on.path.length > 0 || on.pursuing) && { id: 'stop', icon: 'stop', label: 'Halt', key: 'KeyH', disabled: busy, onClick: () => map.send({ type: 'stop', squadId }) },
    { id: 'use', icon: 'field_kit', label: 'Use something', onClick: () => map.page(itemsScene(app, { squadId })) },
    isOurs && site.shop?.length > 0 && { id: 'shop', icon: 'shop', label: 'Shop', key: 'KeyB', disabled: ask.goods(site.id) ? false : ON_THE_WAY, onClick: () => map.page(shopScene(app, { siteId: site.id })) },
    isOurs && offers.length > 0 && { id: 'hire', icon: 'army', label: 'Hire', key: 'KeyR', onClick: () => map.page(hireScene(app, { squadId })) },
    isOurs && site.type === 'temple' && { id: 'revive', icon: 'heal', label: 'Bring back the fallen', key: 'KeyR', disabled: ask.fallenAt(site.id).length ? false : 'Nobody here has fallen.', onClick: () => map.page(reviveScene(app, { siteId: site.id })) },
    isOurs && site.type === 'base' && { id: 'recall', icon: 'recall', label: 'Take off the map', disabled: why(session.check({ type: 'recall', squadId })), onClick: () => map.send({ type: 'recall', squadId }) },
  ].filter(Boolean);
  const isTop = bandAtTop(app, map);
  const members = membersOf(app, squadId);
  const w = 178 + members.length * 27 + tiles.length * 32;
  const y = isTop ? BAND.top : BAND.low;
  const { x, h } = BAND;
  const box = ui.window(x, y, w, h);
  ui.text(squad.name, box.x, box.y, { color: C.gold, w: 152 });
  ui.text(state(app, on), box.x, box.y + 16, { font: 'small', color: on.leaderless ? C.bad : C.dim, w: 152 });
  ui.tip('move', box.x, box.y, 152, 26, () => ({ ...moveTip(info.move), lines: [{ text: `${ask.unit(info.carrierId).name} decides this.` }] }));
  const rising = ask.rising();
  members.forEach((member, i) => {
    const left = box.x + 156 + i * 27;
    ui.hot({
      id: `unit:${member.id}`, x: left, y: y + 5, w: 26, h: h - 10, label: member.name, tip: () => unitTip(app, ask.unit(member.id)), onClick: () => map.page(armyScene(app, { squadId, unitId: member.id })),
      draw(ctx, { hover, focus }) {
        rect(ctx, left, y + 5, 26, h - 10, hover || focus ? C.panelLit : C.shade);
        mini(ctx, member.look, left + 13, y + h - 10, { width: 25, height: 28, dead: member.dead });
        if (member.id === squad.leaderId) crownMark(ctx, left + 1, y + 6);
        if (rising.has(member.id)) icon(ctx, 'up', left + 15, y + 5, 10);
        if (!member.undead) bar(ctx, left + 1, y + h - 9, 24, 3.5, member.hp, member.max, hpColor(member.hp, member.max));
      },
    });
  });
  const first = box.x + 162 + members.length * 27;
  ui.tiles({ tiles, x: first, y: y + 11, w: 32, h: 22 });
  if (map.tactics) tacticList(app, ui, squadId, first, isTop ? y + h + 4 : y - 110, () => map.setTactics(false));
}

function state(app, on) {
  const { ask } = app;
  if (on.leaderless) return 'Going home, leaderless';
  if (on.state === 'pushed') return 'Driven back';
  if (on.pursuing) return `After ${ask.squadData(on.pursuing)?.name ?? 'the enemy'}`;
  if (on.path.length) {
    const way = ask.path(on.id, on.path.at(-1));
    return way ? `There in ${lasting(way.hours)}` : 'Marching';
  }
  return on.siteId ? `At ${ask.siteDef(on.siteId).name}` : 'Waiting';
}

/** The four ways to choose whom to hit. */
export function tacticList(app, ui, squadId, x, y, onDone) {
  const { tactic } = app.session.game.squads[squadId];
  const box = ui.window(x, y, 206, 106, { title: 'Tactic: go for' });
  TACTICS.forEach(({ id, name, whom, text }, i) => {
    const top = box.y + i * 18;
    ui.hot({
      id: `tactic:${id}`, x: box.x, y: top, w: box.w, h: 17, label: name, tip: text, key: `Numpad${i + 1}`, sfx: SFX.tab,
      onClick() {
        if (id !== tactic) app.flow.order({ type: 'setTactic', squadId, tactic: id }, null);
        onDone();
      },
      draw(ctx, { hover, focus }) {
        if (id === tactic || hover || focus) rect(ctx, box.x, top, box.w, 17, id === tactic ? C.chosen : C.panelLit);
        icon(ctx, id, box.x + 2, top + 1, 15);
        drawLine(ctx, `${name}: ${whom}`, box.x + 22, top + 2, { w: box.w - 24 });
      },
    });
  });
}

/** A squad of others: only its leader, until it has been fought. */
export function foeWindow(app, ui, map) {
  const { ask, session } = app;
  const { foe } = map.sel;
  const on = session.game.map.deployed[foe];
  if (!on) return;
  const squad = ask.squadData(foe);
  const leader = ask.unit(squad.leaderId);
  const cls = ask.classOf(leader);
  const known = ask.isKnown(foe);
  const w = 246;
  const h = known ? 178 : 84;
  const [x, y] = spotFor(app, map, on, w, h);
  const box = ui.window(x, y, w, h, { title: `${squad.name}${ask.isBoss(on) ? ', the commander' : ''}`, side: on.side });
  ui.paint((ctx) => {
    rect(ctx, box.x, box.y + 2, 34, 38, SIDE[on.side].deep);
    mini(ctx, ask.look(leader), box.x + 17, box.y + 40, { side: on.side, width: 34, height: 37, dead: leader.dead });
  });
  ui.text(leader.name, box.x + 42, box.y + 2, { color: C.gold, w: 180 });
  ui.text(`${cls.name}, level ${leader.level}${cls.size === 'L' ? ', large' : ''}`, box.x + 42, box.y + 16, { w: 180 });
  if (cls.undead) ui.text('Undead: only holy power ends it', box.x + 42, box.y + 31, { font: 'small' });
  else {
    ui.paint((ctx) => bar(ctx, box.x + 42, box.y + 33, 90, 6, leader.hp, leader.stats.hp, hpColor(leader.hp, leader.stats.hp)));
    ui.text(`${leader.hp} of ${leader.stats.hp}`, box.x + 138, box.y + 31, { font: 'small' });
  }
  if (known) squadPanel(ui, { x: box.x, y: box.y + 46, w: box.w, lane: 32, side: on.side, prefix: 'foe', members: membersOf(app, foe), leaderId: squad.leaderId });
  else ui.text(on.side === 'neutral' ? 'Wild. Their leader might be talked round.' : 'Whom it leads shows once you have fought.', box.x, box.y + 46, { font: 'small', color: C.dim });
}

/** A ring of stones that has opened: only where it leads matters. */
function gateWindow(app, ui, map, site) {
  const { ask, content } = app;
  const words = ask.siteText(site.id) ?? '';
  const w = 236;
  const says = blockHeight(words, 'body', w - 22);
  const h = 56 + says;
  const [x, y] = spotFor(app, map, site, w, h);
  const box = ui.window(x, y, w, h, { title: site.name });
  ui.block(words, box.x + 2, box.y + 2, box.w - 4);
  ui.text(`It opens the way to ${content.maps[ask.siteDef(site.id).opens].name}.`, box.x + 2, box.y + says + 7, { color: C.gold, w: box.w - 4 });
}

/** A town, temple or base. */
export function siteWindow(app, ui, map) {
  const { ask } = app;
  const site = ask.sites().find(({ id }) => id === map.sel.site);
  if (site.type === 'gate') return void gateWindow(app, ui, map, site);
  const isOurs = site.now.owner === 'player';
  const isTemple = site.type === 'temple';
  const w = 236;
  // What its people say, once they are free to say it.
  const words = isOurs ? ask.siteText(site.id) : null;
  const says = words ? blockHeight(words, 'small', w - 22) + 6 : 0;
  const h = (isTemple ? 86 : 140) + (isOurs ? says : isTemple ? 10 : 14);
  const [x, y] = spotFor(app, map, site, w, h + 30);
  const box = ui.window(x, y, w, h, { title: site.name, side: isOurs ? 'player' : 'enemy' });
  ui.paint((ctx) => {
    rect(ctx, box.x, box.y + 2, 62, 50, isOurs ? C.shade : SIDE.enemy.deep);
    ctx.save();
    ctx.beginPath();
    ctx.rect(box.x, box.y + 2, 62, 50);
    ctx.clip();
    drawFrame(ctx, getStanding(siteLook({ ...site, owner: ask.siteDef(site.id).owner }), { side: site.now.owner, scale: 1 }), box.x + 31, box.y + 45);
    ctx.restore();
  });
  ui.text(`${SITES[site.type]}${site.walled ? ', walled' : ''}`, box.x + 70, box.y + 4);
  ui.text(isOurs ? 'In your hands' : 'In enemy hands', box.x + 70, box.y + 19, { color: isOurs ? C.good : C.bad });
  if (isTemple) ui.text('Heals quickly, lightens hearts', box.x + 70, box.y + 36, { font: 'small', color: C.dim });
  else {
    ui.text(`Pays ${ask.income(site.id).toLocaleString('en')} at noon`, box.x + 70, box.y + 34, { color: C.gold });
    [['People', site.population.toLocaleString('en'), 'More people pay more.'], ['Morale', site.morale, 'High morale pays more, but thanks you less for freeing it.'], ['Like a kinship of', site.favour, KINSHIP]].forEach(([label, value, tip], i) => {
      const top = box.y + 60 + i * 15;
      ui.text(label, box.x + 2, top, { color: C.label });
      ui.text(String(value), box.x, top, { w: box.w - 2, align: 'right' });
      ui.tip(`site:${label}`, box.x, top, box.w, 14, tip);
    });
    if (!isOurs) {
      // What the squads on the map would be thanked with.
      const best = ask.ours().filter(({ leaderless }) => !leaderless).map(({ id }) => ({ id, ...ask.freeing(id, site.id) })).sort((a, b) => b.amount - a.amount)[0];
      if (best) ui.text(`Freed by ${ask.squadData(best.id).name}: reputation ${signed(best.amount)}`, box.x + 2, box.y + 107, { font: 'small', color: best.amount < 0 ? C.bad : C.good, w: box.w - 4 });
    }
  }
  if (words) ui.block(words, box.x + 2, box.y + box.h - says + 2, box.w - 4, { font: 'small', color: C.dim });
  const here = ask.ours().filter(({ siteId }) => siteId === site.id);
  const none = here.length ? ON_THE_WAY : reason('no_squad_here');
  const tiles = [
    isOurs && site.type === 'base' && { id: 'send', icon: 'deploy', label: 'Send out a squad', onClick: () => map.select({ list: 'squads' }) },
    isOurs && site.shop?.length > 0 && { id: 'shop', icon: 'shop', label: 'Shop', disabled: ask.goods(site.id) ? false : none, onClick: () => map.page(shopScene(app, { siteId: site.id })) },
    isOurs && isTemple && { id: 'revive', icon: 'heal', label: 'Bring back the fallen', disabled: !here.length ? none : ask.fallenAt(site.id).length ? false : 'Nobody here has fallen.', onClick: () => map.page(reviveScene(app, { siteId: site.id })) },
    here.length > 0 && { id: 'here', icon: 'army', label: plural(here.length, 'squad here', 'squads here'), onClick: () => map.select({ squad: here[0].id }) },
    ask.goods() && { id: 'trader', icon: 'gold', label: 'Travelling trader', onClick: () => map.page(shopScene(app, {})) },
  ];
  if (tiles.some(Boolean)) ui.tiles({ tiles, x: Math.round(x + w / 2 - (tiles.filter(Boolean).length * 34) / 2), y: y + h + 3, w: 34, h: 22 });
  return undefined;
}

/** Squads and places share a window, each on its own key. */
function listFrame(app, ui, map, current, title) {
  const box = ui.window(6, 5, 230, 264, { title });
  ui.tabs({
    id: 'list', x: box.x, y: box.y + 1, w: box.w, h: 17, current, onSelect: (id) => map.select({ list: id }),
    tabs: [{ id: 'squads', label: 'Squads' }, { id: 'places', label: 'Places' }],
  });
  return { ...box, y: box.y + 20, h: box.h - 20 };
}

/** Every place we know of; a click goes there. */
export function placeListWindow(app, ui, map) {
  const { ask } = app;
  const order = { base: 0, town: 1, temple: 2, gate: 3 };
  const sites = ask.sites().sort((a, b) => order[a.type] - order[b.type] || (a.now.owner === 'player') - (b.now.owner === 'player'));
  const ours = sites.filter(({ now }) => now.owner === 'player').length;
  const box = listFrame(app, ui, map, 'places', `Places: ${ours} of ${sites.length} ours`);
  ui.list({
    id: 'places', x: box.x, y: box.y + 1, w: box.w, h: Math.floor((box.h - 2) / 22) * 22, rowH: 22, count: sites.length,
    row(i, x, y, w) {
      const site = sites[i];
      const isOurs = site.now.owner === 'player';
      const crowd = ask.ours().filter(({ siteId }) => siteId === site.id).length;
      ui.hot({
        id: `place:${site.id}`, x, y, w, h: 21, label: site.name, sfx: SFX.tab, onClick: () => map.goTo(site),
        draw(ctx, { hover, focus }) {
          rect(ctx, x, y, w, 21, hover || focus ? C.panelLit : C.panel);
          rect(ctx, x, y, 3, 21, site.type === 'gate' ? C.label : SIDE[isOurs ? 'player' : 'enemy'].color);
          drawLine(ctx, site.name, x + 8, y + 4, { w: w - 98, color: isOurs ? C.text : C.gold });
          drawLine(ctx, `${SITES[site.type].split(' ')[0]}${site.type === 'gate' ? '' : isOurs ? ', ours' : ', theirs'}`, x + w - 5, y + 2, { font: 'small', align: 'right', color: isOurs || site.type === 'gate' ? C.good : C.bad });
          if (crowd) drawLine(ctx, plural(crowd, 'squad'), x + w - 5, y + 11, { font: 'small', align: 'right', color: C.dim });
        },
      });
    },
  });
}

/** Every squad: those that can be sent out, and where the others are. */
export function squadListWindow(app, ui, map) {
  const { ask, session, flow } = app;
  const { game } = session;
  const squads = Object.values(game.squads).sort((a, b) => Boolean(game.map.deployed[a.id]) - Boolean(game.map.deployed[b.id]));
  const box = listFrame(app, ui, map, 'squads', `Squads: ${ask.ours().length} of ${app.content.rules.maxDeployed} on the map`);
  const { income, upkeep } = ask.upkeep();
  const picked = ui.recall('list:picked', { id: null });
  if (!game.squads[picked.id]) picked.id = squads[0]?.id ?? null;
  ui.list({
    id: 'squads', x: box.x, y: box.y + 1, w: box.w, h: 184, rowH: 37, count: squads.length, empty: 'You have no squads. Make one in the army window.',
    row(i, x, y, w) {
      const squad = squads[i];
      const on = game.map.deployed[squad.id];
      const info = ask.squad(squad.id);
      const members = membersOf(app, squad.id);
      ui.hot({
        id: `list:${squad.id}`, x, y, w, h: 36, label: squad.name, sfx: SFX.tab,
        onClick() {
          picked.id = squad.id;
          if (on) map.select({ squad: squad.id });
        },
        draw(ctx, { hover, focus }) {
          rect(ctx, x, y, w, 36, picked.id === squad.id ? C.chosen : hover || focus ? C.panelLit : C.panel);
          drawLine(ctx, squad.name, x + 4, y + 2, { color: C.gold, w: w - 78 });
          drawLine(ctx, on ? 'On the map' : `Costs ${info.cost.toLocaleString('en')}`, x + w - 4, y + 3, { font: 'small', align: 'right', color: on ? C.good : C.text });
          members.forEach((member, j) => mini(ctx, member.look, x + 14 + j * 24, y + 36, { width: 23, height: 20, dead: member.dead }));
          drawLine(ctx, MOVES[info.move][0], x + w - 4, y + 15, { font: 'small', align: 'right', color: C.label });
          const hurt = members.filter(({ dead }) => dead).length;
          if (hurt) drawLine(ctx, `${hurt} fallen`, x + w - 4, y + 25, { font: 'small', align: 'right', color: C.bad });
        },
      });
    },
  });
  ui.text('Every noon', box.x, box.y + 191, { font: 'small', color: C.dim });
  ui.text(`${signed(income)}, squads ${signed(-upkeep)}`, box.x, box.y + 202, { font: 'small', color: C.dim });
  const command = picked.id && { type: 'deploy', squadId: picked.id };
  const isOut = picked.id && game.map.deployed[picked.id];
  ui.button({
    id: 'deploy', x: box.x + 124, y: box.y + 191, w: 88, h: 20, label: isOut ? 'On the map' : 'Send out', style: 'primary', sfx: null, key: 'Enter', showKey: false, tip: 'Costs its pay at once, and again every noon.',
    disabled: command ? why(session.check(command)) : 'Choose a squad first.',
    onClick() {
      if (!flow.order(command, SFX.deploy).ok) return;
      const sent = picked.id;
      picked.id = squads.find(({ id }) => id !== sent && !game.map.deployed[id])?.id ?? sent; // the next one, when the list is opened again
      map.select({ squad: sent });
    },
  });
}
