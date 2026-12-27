// The windows that open over the stage map: a squad of ours, one of theirs, a place, and the squads to send out.
import { getStanding } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { mini } from '../ui/figure.js';
import { bar, icon, rect } from '../ui/paint.js';
import { membersOf, moveTip, squadPanel, unitTip } from '../ui/parts.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight, wrap } from '../ui/text.js';
import { C, hpColor, SIDE } from '../ui/theme.js';
import { lasting, MOVES, plural, reason, signed, SITES, TACTICS, tacticName, why } from '../ui/words.js';
import { armyScene } from './army.js';
import { itemsScene } from './items.js';
import { siteLook } from './mapview.js';
import { hireScene, reviveScene, shopScene } from './shop.js';

const W = 206;
/**
 * Where a window of this size goes: near the middle of the top, but never over what it is about, and over as few
 * places and squads as can be. It stays there until the view moves.
 */
function spotFor(app, map, on, w, h) {
  const { view, sel } = map;
  const { x: cx, y: cy, zoom } = view.camera;
  const key = [cx, cy, zoom, w, h].map(Math.round).join();
  if (sel.spot?.key === key) return sel.spot.at;
  const { ask } = app;
  const things = [...ask.sites(), ...ask.others(), ...ask.ours()].map(view.project).filter(({ x, y }) => x > 0 && x < 640 && y > 0 && y < 360);
  const own = view.project(on);
  let best = [40, 36];
  let least = Infinity;
  for (let y = 36; y + h <= 326; y += 16) {
    for (let x = 6; x + w <= 512; x += 16) {
      const hides = (p, room) => p.x > x - room && p.x < x + w + room && p.y > y - 4 && p.y - 34 < y + h;
      const cost = (hides(own, 14) ? 1000 : 0) + things.filter((p) => hides(p, 18)).length * 100 + Math.hypot(x + w / 2 - 320, y - 36) / 5 + (x < 116 && y + h > 278 ? 60 : 0);
      if (cost < least) [least, best] = [cost, [x, y]];
    }
  }
  sel.spot = { key, at: best };
  return best;
}

/** One of our squads, with what it can be told to do. */
export function squadWindow(app, ui, map) {
  const { ask, session } = app;
  const { squad: squadId } = map.sel;
  const { game } = session;
  const squad = game.squads[squadId];
  const on = game.map.deployed[squadId];
  if (!on) return;
  const info = ask.squad(squadId);
  const h = 137;
  const [x, y] = spotFor(app, map, on, W, h + 40);
  const box = ui.window(x, y, W, h, { title: squad.name });
  ui.text(MOVES[info.move][0], box.x, box.y + 1, { font: 'small', color: C.label });
  ui.tip('move', box.x, box.y, 80, 10, () => ({ ...moveTip(info.move), lines: [{ text: `${ask.unit(info.carrierId).name} decides this.` }] }));
  ui.text(state(app, on), box.x + 60, box.y + 1, { font: 'small', color: on.leaderless ? C.bad : C.dim, w: box.w - 60, align: 'right' });
  const rising = ask.rising();
  squadPanel(ui, { x: box.x, y: box.y + 13, w: box.w, lane: 31, members: membersOf(app, squadId), leaderId: squad.leaderId, signs: (id) => (rising.has(id) ? 'up' : null), tip: (id) => unitTip(app, ask.unit(id)), onPick: (unitId) => map.page(armyScene(app, { squadId, unitId })) });

  const site = on.siteId && ask.siteDef(on.siteId);
  const isOurs = site && game.map.sites[site.id].owner === 'player';
  const offers = ask.hires(squadId);
  const busy = why(session.check({ type: 'move', squadId, to: ask.sites()[0] })) && (on.leaderless || on.state === 'pushed') ? reason(on.leaderless ? 'squad_leaderless' : 'squad_busy') : false;
  const tiles = [
    { id: 'march', icon: 'move', label: 'March', key: 'KeyM', disabled: busy, onClick: map.order },
    { id: 'tactic', icon: squad.tactic, label: `Goes for: ${tacticName(squad.tactic).toLowerCase()}`, key: 'KeyG', active: map.tactics, onClick: () => map.setTactics(!map.tactics) },
    (on.path.length > 0 || on.pursuing) && { id: 'stop', icon: 'stop', label: 'Halt', key: 'KeyH', disabled: busy, onClick: () => map.send({ type: 'stop', squadId }) },
    { id: 'use', icon: 'field_kit', label: 'Use something', onClick: () => map.page(itemsScene(app, { squadId })) },
    isOurs && site.shop?.length > 0 && { id: 'shop', icon: 'shop', label: 'Shop', key: 'KeyB', disabled: ask.goods(site.id) ? false : reason('not_at_site'), onClick: () => map.page(shopScene(app, { siteId: site.id })) },
    isOurs && offers.length > 0 && { id: 'hire', icon: 'army', label: 'Hire', key: 'KeyR', onClick: () => map.page(hireScene(app, { squadId })) },
    isOurs && site.type === 'temple' && { id: 'revive', icon: 'heal', label: 'Bring back the fallen', key: 'KeyR', disabled: ask.fallenAt(site.id).length ? false : 'Nobody here has fallen.', onClick: () => map.page(reviveScene(app, { siteId: site.id })) },
    isOurs && site.type === 'base' && { id: 'recall', icon: 'recall', label: 'Take off the map', disabled: why(session.check({ type: 'recall', squadId })), onClick: () => map.send({ type: 'recall', squadId }) },
  ].filter(Boolean);
  const w = 34;
  ui.tiles({ tiles, x: Math.round(x + W / 2 - (tiles.length * w) / 2), y: y + h + 3, w, h: 22 });
  if (map.tactics) tacticList(app, ui, squadId, x + W + 4 + 176 < 512 ? x + W + 4 : x - 180, y, () => map.setTactics(false));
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
  const box = ui.window(x, y, 176, 106, { title: 'Go for' });
  TACTICS.forEach(({ id, name, text }, i) => {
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
        drawLine(ctx, { best: 'The biggest threat', strong: 'The strongest', weak: 'The weakest', leader: 'Their leader' }[id], box.x + 22, top + 2);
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
  const [w, h] = [236, 84];
  const [x, y] = spotFor(app, map, site, w, h);
  const box = ui.window(x, y, w, h, { title: site.name });
  ui.block(ask.siteText(site.id) ?? '', box.x + 2, box.y + 2, box.w - 4, { lines: 2 });
  ui.text(`It opens the way to ${content.maps[ask.siteDef(site.id).opens].name}.`, box.x + 2, box.y + 34, { color: C.gold, w: box.w - 4 });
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
  const says = words ? Math.min(3, wrap(words, 'small', w - 22).length) * lineHeight('small') + 6 : 0;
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
    [['People', site.population.toLocaleString('en'), 'More people pay more.'], ['Morale', site.morale, 'High morale pays more, but thanks you less for freeing it.'], ['Like a kinship of', site.favour, 'The nearer your main leader\'s kinship is to this, the more they pay. A unit\'s sheet shows it.']].forEach(([label, value, tip], i) => {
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
  if (words) ui.block(words, box.x + 2, box.y + box.h - says + 2, box.w - 4, { font: 'small', color: C.dim, lines: 3 });
  const here = ask.ours().filter(({ siteId }) => siteId === site.id);
  const tiles = [
    isOurs && site.type === 'base' && { id: 'send', icon: 'deploy', label: 'Send out a squad', onClick: () => map.select({ list: 'squads' }) },
    isOurs && site.shop?.length > 0 && { id: 'shop', icon: 'shop', label: 'Shop', disabled: ask.goods(site.id) ? false : reason('not_at_site'), onClick: () => map.page(shopScene(app, { siteId: site.id })) },
    isOurs && isTemple && { id: 'revive', icon: 'heal', label: 'Bring back the fallen', disabled: !here.length ? reason('not_at_site') : ask.fallenAt(site.id).length ? false : 'Nobody here has fallen.', onClick: () => map.page(reviveScene(app, { siteId: site.id })) },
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
    id: 'places', x: box.x, y: box.y + 1, w: box.w, h: box.h - 2, rowH: 22, count: sites.length,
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
  ui.text(`At noon ${signed(income)}, squads ${signed(-upkeep)}`, box.x, box.y + 192, { font: 'small', color: C.dim, w: 120 });
  const command = picked.id && { type: 'deploy', squadId: picked.id };
  const isOut = picked.id && game.map.deployed[picked.id];
  ui.button({
    id: 'deploy', x: box.x + 124, y: box.y + 191, w: 88, h: 20, label: isOut ? 'On the map' : 'Send out', style: 'primary', sfx: null, key: 'Enter', showKey: false, tip: 'Costs its pay at once, and again every noon.',
    disabled: command ? why(session.check(command)) : 'Choose a squad first.',
    onClick() {
      if (!flow.order(command, SFX.deploy).ok) return;
      const next = squads.find(({ id }) => id !== picked.id && !game.map.deployed[id]);
      if (next) picked.id = next.id;
      else map.select({ squad: picked.id });
    },
  });
}
