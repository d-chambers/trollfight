// The stage: squads marching over tilted land in real time, and the orders given to them.
import { prepare, timeOf } from '../art/index.js';
import { playSfx, setIntensity, setNight } from '../audio/index.js';
import { createClock } from '../core/clock.js';
import { balloon, bar, icon, outline, outlined, rect } from '../ui/paint.js';
import { purse } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { lineHeight, textWidth } from '../ui/text.js';
import { C, hpColor, SIDE } from '../ui/theme.js';
import { hhmm, lasting, paceWord, plural, reason, signed, SITES, why } from '../ui/words.js';
import { armyScene } from './army.js';
import { cardsScene } from './cards.js';
import { openMenu } from './dialogs.js';
import { itemsScene } from './items.js';
import { logScene } from './log.js';
import { bandAtTop, foeWindow, placeListWindow, siteWindow, squadListWindow, squadWindow } from './mapwindows.js';
import { createMapView, drawDial, drawMarker, drawRoute, drawSmoke } from './mapview.js';

const EDGE = 3;
const NEAR_SITE = 1.6; // tiles within which a click beside a town means the town
const NEAR_BASE = 7; // tiles at which an enemy on its way to our base is called out
const ABREAST = 3; // squads shown side by side at one spot
const BEFORE = 9; // pixels that squads stand in front of the place they are at, so that it can be seen
const PAN = 420; // pixels a second
const LINE_LIFE = 9;
const MAX_STEPS = 24; // a frame never runs more of the rules than this

export function mapScene(app) {
  const { ask, content, flow, session } = app;
  const clock = createClock();
  const view = app.mapView ?? createMapView(app);
  app.mapView = view;
  const keys = new Set();
  /** What is open: { squad }, { foe }, { site } or { list: 'squads' | 'places' }; and whether the squad's window makes room for choosing. */
  let sel = null;
  let ordering = false;
  let clicked = null; // the marker clicked last
  let tactics = false;
  let pace = false;
  let drag = null;
  let covered = false; // something lies over the map, and the news would show through it
  let time = 0;
  let route = { key: '', found: null };
  const painted = new Set(); // battle grounds asked for
  let seen = new Set(); // enemies in sight, to call out new ones
  const sighted = new Set(); // enemies called out once already
  const threats = new Set(); // enemies called out for coming near our base
  let shown = new Map(); // where each marker is drawn, gliding between steps

  const game = () => session.game;
  const own = () => (sel?.squad && game().map.deployed[sel.squad]) || null;
  const center = () => ({ x: ask.mapDef().width / 2, y: ask.mapDef().height / 2 });
  const home = () => ask.sites().find(({ type, now }) => type === 'base' && now.owner === 'player') ?? { ...center() };
  const holding = () => app.settings.autoPause && (sel !== null || flow.hold !== null);

  // ---------------------------------------------------------------- choosing

  function clear() {
    sel = null;
    ordering = false;
    tactics = false;
  }
  function select(next) {
    clear();
    flow.hold = null;
    sel = next;
    if (!next.squad) return;
    playSfx(SFX.select);
    if (!own()) return;
    const { x, y } = view.project(own());
    if (x < 40 || x > 490 || y < 96 || y > 300) view.glide(own()); // else it stays under the mouse, for the next one of a pile
  }
  /** The view is centred a little higher, so that a place stands below its window. */
  const shift = ({ x, y }) => ({ x, y: y - (view.isFar ? 0 : 1.5) });
  const toggleList = (list) => (sel?.list === list ? clear() : select({ list }));
  /** Shows a place, and what is known of it. */
  function goTo(site) {
    select({ site: site.id });
    view.glide(shift(site), 1.6);
  }
  function jump({ at, squadId }) {
    const on = squadId && game().map.deployed[squadId];
    if (on || at) view.glide(on ?? at, 1.6);
  }

  function send(command) {
    const result = session.issue(command);
    playSfx(result.ok ? SFX.order : SFX.deny);
    if (result.ok) {
      flow.pump();
      clear();
    } else app.toasts.add(reason(result.reason), 'bad');
  }
  const march = (to) => send({ type: 'move', squadId: sel.squad, to });
  const pursue = (targetId) => send({ type: 'pursue', squadId: sel.squad, targetId });
  const commanding = () => Boolean(own()?.side === 'player');

  /** Where a click on the ground sends a squad. Beside a town, the town is meant. */
  function meant(at) {
    const near = ask.sites().map(({ x, y }) => ({ x, y, far: Math.hypot(x - at.x, y - at.y) })).sort((a, b) => a.far - b.far)[0];
    return near?.far < NEAR_SITE ? { x: near.x, y: near.y } : { x: Math.floor(at.x) + 0.5, y: Math.floor(at.y) + 0.5 };
  }
  /** The right button orders whichever squad is chosen, and never chooses. */
  function rightSquad(id) {
    if (!commanding()) return clear();
    if (game().squads[id]) return march(meant(game().map.deployed[id]));
    return pursue(id);
  }
  function rightSite(site) {
    if (commanding()) march({ x: site.x, y: site.y });
    else clear();
  }

  /** Clicked again, a pile of squads hands over the next one. */
  function nextOf(id) {
    const { on, pile } = markers().find((one) => one.on.id === id) ?? {};
    const mine = pile?.filter(({ side }) => (side === 'player') === (on.side === 'player')).map((one) => one.id) ?? [id];
    const at = mine.indexOf(sel?.squad ?? sel?.foe);
    const again = id === clicked || id === mine[at];
    clicked = id;
    return at >= 0 && again ? mine[(at + 1) % mine.length] : id;
  }
  function clickSquad(id) {
    if (ordering && commanding() && game().squads[id] && id !== sel.squad) march(meant(game().map.deployed[id])); // the place it stands at is meant
    else if (game().squads[id]) select({ squad: nextOf(id) });
    else if (commanding()) pursue(id);
    else select({ foe: nextOf(id) });
  }
  function clickSite(site) {
    if (commanding() && own().siteId !== site.id) march({ x: site.x, y: site.y });
    else select({ site: site.id });
  }

  const go = () => {
    flow.hold = null;
    clear();
    clock.paused = false;
  };
  const togglePause = () => {
    if (flow.hold || sel) go();
    else clock.paused = !clock.paused;
  };
  const setSpeed = (speed) => {
    clock.speed = speed;
    app.settings.mapSpeed = speed;
    app.storage.saveSettings(app.settings);
    go();
  };
  const leave = () => {
    flow.order({ type: 'leaveMap' });
    flow.next();
  };
  const page = (make) => {
    clear();
    open(app, make);
  };

  // ---------------------------------------------------------------- time

  function run(dt) {
    if (holding() || clock.paused) return;
    clock.speed = app.settings.mapSpeed;
    const steps = Math.min(MAX_STEPS, clock.advance(dt));
    for (let i = 0; i < steps; i++) {
      if (!session.step()) break;
      flow.pump();
      if (flow.waits) return void flow.next();
      if (flow.hold) break;
    }
    if (steps) watch();
    if (flow.hold) showHold();
  }
  /** Brings the place where something has happened into view, clear of the instruments. */
  function showHold() {
    const { at, squadId } = flow.hold;
    const point = game().map.deployed[squadId] ?? at;
    if (!point) return;
    const p = view.project(point);
    if (p.x < 60 || p.x > 480 || p.y < 110 || p.y > 300) view.glide(point);
  }
  /** Calls out enemies that have just come into sight. */
  function watch() {
    const now = ask.others();
    const fresh = now.filter(({ id }) => !seen.has(id));
    seen = new Set(now.map(({ id }) => id));
    if (fresh.length) {
      // They may be fighting before long: whoever could take part is drawn first.
      for (const { id } of [...fresh, ...ask.ours()]) {
        const side = game().squads[id] ? 'player' : ask.on(id).side;
        for (const { unitId } of ask.squadData(id).members) app.warmer.fighter(ask.look(ask.unit(unitId)), side, true);
      }
    }
    setIntensity(now.length === 0 ? 1 : now.length < 3 ? 2 : 3);
    setNight(ask.clock().night);
    guardBase(now);
    const first = fresh.find(({ id, side }) => side === 'enemy' && !threats.has(id) && !sighted.has(id));
    for (const { id } of fresh) sighted.add(id);
    if (first) playSfx(SFX.sighted);
    if (first) flow.say(`Enemy in sight: ${ask.squadData(first.id).name}`, 'bad', { at: { x: first.x, y: first.y }, hold: true });
    for (const [id] of shown) if (!game().map.deployed[id]) shown.delete(id);
    // The battle grounds our squads stand on are painted ahead, so that a battle opens without a wait.
    const time = timeOf(ask.clock().hour);
    for (const squad of ask.ours()) {
      const near = ask.mapDef().sites.find((site) => Math.hypot(site.x + 0.5 - squad.x, site.y + 0.5 - squad.y) < 2.5);
      const key = `${ask.battleground(near?.id, ask.terrain(squad))}:${time}`;
      if (painted.has(key)) continue;
      painted.add(key);
      prepare({ fields: [key.split(':')] });
    }
  }

  /** Says once for each approach that an enemy in sight comes near our base: losing it ends the stage. */
  function guardBase(inSight) {
    const base = ask.sites().find(({ type, now }) => type === 'base' && now.owner === 'player');
    if (!base) return;
    const far = (point) => Math.hypot(point.x - base.x, point.y - base.y);
    for (const id of threats) if (!inSight.some((on) => on.id === id && far(on) < NEAR_BASE + 2)) threats.delete(id);
    for (const on of inSight) {
      const isComing = on.side === 'enemy' && !on.leaderless && on.path.length > 0 && far(on.path[0]) < far(on);
      if (!isComing || far(on) > NEAR_BASE || threats.has(on.id)) continue;
      threats.add(on.id);
      flow.say(`${ask.squadData(on.id).name} is near our base. If it falls, all is lost`, 'bad', { at: { x: on.x, y: on.y }, hold: true });
    }
  }

  function moveView(dt, ui) {
    const { x, y, inside } = app.input;
    let dx = 0;
    let dy = 0;
    if (keys.has('ArrowLeft') || keys.has('KeyA')) dx--;
    if (keys.has('ArrowRight') || keys.has('KeyD')) dx++;
    if (keys.has('ArrowUp') || keys.has('KeyW')) dy--;
    if (keys.has('ArrowDown') || keys.has('KeyS')) dy++;
    if (app.settings.edgeScroll && inside && !drag && !ui.usingKeyboard) {
      if (x <= EDGE) dx--;
      if (x >= 639 - EDGE) dx++;
      if (y <= EDGE) dy--;
      if (y >= 359 - EDGE) dy++;
    }
    if (dx || dy) view.pan(dx * PAN * dt, dy * PAN * dt);
  }

  // ---------------------------------------------------------------- what is on the land

  /** Those of a side that are shown where many stand: the first ones, and always the chosen one. */
  function few(side) {
    const first = side.slice(0, ABREAST);
    const chosen = side.find(({ id }) => id === sel?.squad || id === sel?.foe);
    return chosen && !first.includes(chosen) ? [...first.slice(0, -1), chosen] : first;
  }
  /** Every squad to be drawn, from the back. Those on one spot stand side by side, ours first, with room for the flag of the others; the last one bears the number of all. */
  function markers() {
    const all = [...ask.ours(), ...ask.others()];
    const piles = [];
    for (const on of all) {
      const p = view.project(on);
      const pile = piles.find(({ at }) => Math.abs(at.x - p.x) < 20 && Math.abs(at.y - p.y) < 12);
      if (pile) pile.members.push(on);
      else piles.push({ at: p, members: [on] });
    }
    const out = [];
    for (const { members: all, at: middle } of piles) {
      const sides = [all.filter(({ side }) => side === 'player'), all.filter(({ side }) => side !== 'player')];
      const members = sides.flatMap(few);
      const ours = few(sides[0]).length;
      const at = { x: middle.x, y: middle.y + (all.some(({ siteId }) => siteId) ? BEFORE : 0) };
      const isMixed = ours > 0 && ours < members.length;
      const step = 20;
      const wide = (members.length - 1) * step + (isMixed ? 16 : 0);
      members.forEach((on, i) => {
        const p = members.length > 1 || on.siteId ? at : view.project(on);
        const x = p.x - wide / 2 + i * step + (isMixed && i >= ours ? 16 : 0);
        if (x < -30 || x > 670 || p.y < -10 || p.y > 410) return;
        const last = shown.get(on.id);
        const moved = last && Math.abs(on.y - last.y) + Math.abs(on.x - last.x) > 0.001 ? on.y - last.y : null;
        const heading = moved === null ? last?.heading : moved < -0.002 ? 'up' : 'down';
        if (!last || moved !== null) shown.set(on.id, { x: on.x, y: on.y, heading });
        const isLast = i === ours - 1 || i === members.length - 1;
        out.push({ on, x, y: p.y, moving: on.path.length ? heading ?? 'down' : null, pile: all, count: isLast ? sides[i < ours ? 0 : 1].length : 1 });
      });
    }
    const isOther = ({ on }) => Number(on.side !== 'player'); // on top, so that their red flags are never hidden
    return out.sort((a, b) => isOther(a) - isOther(b) || a.y - b.y);
  }
  function health(squadId) {
    let now = 0;
    let max = 0;
    for (const { unitId } of ask.squadData(squadId).members) {
      const unit = ask.unit(unitId);
      if (content.classes[unit.class].undead) continue;
      now += unit.dead ? 0 : unit.hp;
      max += unit.stats.hp;
    }
    return [now, max];
  }

  function land(ctx) {
    if (!game()?.map) return; // left while something still lies over it
    const { hour, minute, night } = ask.clock();
    const dug = ask.mapDef().buried.filter(({ id }) => game().map.dug.includes(id));
    const move = pace && (sel?.squad ? ask.squad(sel.squad).move : 'plains');
    view.draw(ctx, {
      hour: hour + minute / 60, night, sites: ask.sites(), found: dug,
      pace: move ? (x, y) => ask.speed(move, { x: x + 0.5, y: y + 0.5 }) : null, paceKey: move || '',
    });
  }

  /** The way a squad would take to the mouse, worked out once for every tile. */
  function preview(ui) {
    if (!commanding() || ['widget', 'window'].includes(ui.under)) return null;
    const { x, y } = ui.mouse;
    const at = view.at(x, y);
    if (!at) return null;
    const target = meant(at);
    const key = `${sel.squad}:${target.x}:${target.y}:${session.changes}`;
    if (route.key !== key) route = { key, found: ask.path(sel.squad, target), target };
    return route;
  }

  function buildWorld(ui) {
    const list = markers();
    ui.paint((ctx) => {
      for (const on of ask.ours()) if (on.path.length) flagRoute(ctx, on, on.id === sel?.squad ? '#ffe27a' : '#9cc4ff');
      const way = commanding() && !tactics ? preview(ui) : null;
      if (way?.found) {
        drawRoute(ctx, view, [own(), ...way.found.path], '#ffffff', time);
        const p = view.project(way.target);
        icon(ctx, 'flag', p.x - 3, p.y - 14, 16);
      }
    });
    ui.paint((ctx) => { for (const { smoke, x, y, id } of ask.mapDef().sites) if (smoke && !game().map.sites[id].found) drawSmoke(ctx, view.project({ x: x + 0.5, y }), time); });
    // Places.
    const far = view.camera.zoom < 1;
    const named = []; // the boxes of names: from afar one that would run into another is left out, and shows under the mouse
    const isFree = (box) => !named.some((one) => box.x < one.x + one.w && one.x < box.x + box.w && box.y < one.y + one.h && one.y < box.y + box.h);
    for (const site of ask.sites().sort((a, b) => Number(b.type === 'base') - Number(a.type === 'base'))) {
      const p = view.project(site);
      if (p.x < -40 || p.x > 680 || p.y < -10 || p.y > 390) continue;
      const w = (site.type === 'base' ? 54 : 44) * Math.max(0.6, p.scale / 1.6);
      const h = w * 0.75;
      const drop = list.some(({ on }) => on.siteId === site.id) ? 11 + BEFORE : 5; // clear of a squad's health
      const font = far ? 'small' : 'body';
      const wide = textWidth(site.name, font) + 6;
      const label = { x: p.x - wide / 2, y: p.y + drop - 2, w: wide, h: lineHeight(font) + 4 };
      const isNamed = !far || isFree(label);
      if (isNamed) named.push(label);
      const name = (ctx, { hover, focus }) => outlined(ctx, site.name, p.x, p.y + drop, { font, align: 'center', color: hover || focus ? C.gold : site.now.owner === 'enemy' ? '#ffd6c8' : '#cfe2ff' });
      ui.hot({
        id: `site:${site.id}`, x: p.x - w / 2, y: p.y - h, w, h: h + 6, label: site.name, ground: true, focusable: true, sfx: null, onClick: () => clickSite(site), onRight: () => rightSite(site),
        draw(ctx, look) {
          if (isNamed || look.hover || look.focus) name(ctx, look);
        },
      });
      if (!isNamed) continue;
      ui.hot({ id: `site:${site.id}:name`, ...label, label: site.name, ground: true, focusable: false, sfx: null, onClick: () => clickSite(site), onRight: () => rightSite(site), draw: (ctx, look) => look.hover && name(ctx, look) });
    }
    for (const { on, x, y, moving, count } of list) {
      const isOurs = on.side === 'player';
      const leader = ask.leaderOf(on.id);
      const main = isOurs && ask.isMain(on.id);
      const boss = ask.isBoss(on);
      const isSel = sel?.squad === on.id || sel?.foe === on.id;
      ui.hot({
        id: `squad:${on.id}`, x: x - 11, y: y - 32, w: 22, h: 35, label: ask.squadData(on.id).name, ground: true, sfx: null, onClick: () => clickSquad(on.id), onRight: () => rightSquad(on.id),
        draw(ctx, { hover, focus }) {
          if (isSel || hover || focus) {
            ctx.beginPath();
            ctx.ellipse(x, y, 15, 7, 0, 0, Math.PI * 2);
            ctx.strokeStyle = isSel ? C.gold : '#ffffff';
            ctx.lineWidth = 2;
            ctx.stroke();
          }
          drawMarker(ctx, ask.look(leader), x, y, { side: on.side, role: main ? 'leader' : boss ? 'boss' : null, moving, time });
          if (isOurs) {
            const [now, max] = health(on.id);
            if (max) bar(ctx, x - 11, y + 5, 22, 3.5, now, max, hpColor(now, max));
          }
          if (on.leaderless) icon(ctx, 'skull', x + 4, y - 44, 14);
          else if (boss) icon(ctx, 'boss', x + 4, y - 46, 14);
          if (count > 1) {
            rect(ctx, x + 7, y - 12, 14, 12, isOurs ? C.shade : SIDE[on.side].deep);
            outline(ctx, x + 7, y - 12, 14, 12, '#ffffff', 0.5);
            outlined(ctx, String(count), x + 14, y - 11, { font: 'small', align: 'center' });
          }
          if (hover && !far) outlined(ctx, ask.squadData(on.id).name, x, y - 56, { align: 'center', color: isOurs ? '#cfe2ff' : SIDE[on.side].color });
        },
      });
    }
  }
  function flagRoute(ctx, on, color) {
    drawRoute(ctx, view, [on, ...on.path], color, time);
    const p = view.project(on.path.at(-1));
    icon(ctx, on.pursuing ? 'attack' : 'flag', p.x - 3, p.y - 14, 16);
  }

  // ---------------------------------------------------------------- frame

  function buildFrame(ui) {
    const now = ask.clock();
    const { map, reputation } = game();
    purse(ui, app, 634, 5, 112);
    ui.paint((ctx) => {
      rect(ctx, 516, 21, 124, 78, C.veil); // names of places run under the instruments
      drawDial(ctx, 606, 52, 27, now.hour + now.minute / 60);
      outlined(ctx, `Day ${now.day}`, 574, 28, { align: 'right' });
      outlined(ctx, hhmm(now), 574, 42, { align: 'right', color: C.gold });
      if (!map.revisit) outlined(ctx, `noon ${Math.min(map.noons + 1, 99)} of ${ask.mapDef().deadline}`, 574, 58, { font: 'small', align: 'right', color: map.noons >= ask.mapDef().deadline ? C.bad : '#dfe6ff' });
      icon(ctx, 'reputation', 520, 82, 15);
      bar(ctx, 538, 86, 74, 8, reputation, 100, reputation < 30 ? C.hpLow : reputation < 55 ? C.hpMid : C.hp);
      outlined(ctx, String(Math.round(reputation)), 634, 83, { align: 'right' });
    });
    ui.tip('dial', 526, 24, 110, 56, () => ({
      title: `Day ${now.day}, ${hhmm(now)}`,
      lines: [{ text: 'Accounts are settled every noon. Light hearts fight best then, dark ones at midnight.' }, !map.revisit && { text: `Every noon after number ${ask.mapDef().deadline} costs reputation.` }],
    }));
    ui.tip('reputation', 518, 80, 118, 18, () => ({ title: `Reputation ${Math.round(reputation)} of 100`, text: 'Towns pay more when it is high. Free places with squads they like, and do not lose them again.' }));

    const stopped = clock.paused || holding();
    ui.tiles({
      x: 519, y: 101, w: 29, h: 19, align: 'right',
      tiles: [
        { id: 'pause', icon: 'pause', label: stopped ? 'Go on' : 'Stop', key: 'Space', active: stopped, sfx: SFX.tab, onClick: togglePause },
        ...[[1, 'play'], [2, 'fast'], [4, 'faster']].map(([speed, iconId], i) => ({
          id: `speed:${speed}`, icon: iconId, label: ['Slow', 'Quick', 'Very quick'][i], key: `Digit${i + 1}`, sfx: SFX.tab, active: !stopped && app.settings.mapSpeed === speed, onClick: () => setSpeed(speed),
        })),
      ],
    });

    // Squads that stand still because the clock does must not look stuck.
    if (stopped && !covered && !sel) ui.paint((ctx) => outlined(ctx, 'Stopped: press Space', 635, 124, { font: 'small', align: 'right', color: time % 1.2 < 0.8 ? C.gold : '#ffffff' }));

    const waiting = Object.values(game().squads).filter(({ id }) => !map.deployed[id]).length;
    const rising = ask.rising().size;
    ui.tiles({
      x: 354, y: 333, w: 31, h: 22, above: true, align: 'right',
      tiles: [
        { id: 'squads', icon: 'deploy', label: waiting ? 'Send out a squad' : 'Squads', key: 'KeyQ', badge: waiting || null, active: sel?.list === 'squads', onClick: () => toggleList('squads') },
        { id: 'places', icon: 'flag', label: 'Places', key: 'KeyP', active: sel?.list === 'places', onClick: () => toggleList('places') },
        { id: 'army', icon: 'army', label: rising ? `Army: ${plural(rising, 'new class', 'new classes')} open` : 'Army', key: 'KeyU', badge: rising || null, onClick: () => page(armyScene(app)) },
        { id: 'cards', icon: 'cards', label: 'Cards', key: 'KeyC', badge: game().cards.length || null, onClick: () => page(cardsScene(app)) },
        { id: 'items', icon: 'field_kit', label: 'Things', key: 'KeyI', onClick: () => page(itemsScene(app)) },
        { id: 'log', icon: 'book', label: 'Log', key: 'KeyL', onClick: () => page(logScene(app)) },
        { id: 'pace', icon: 'march', label: 'Ground', key: 'KeyT', active: pace, onClick: () => { pace = !pace; } },
        { id: 'far', icon: 'map', label: view.isFar ? 'Near view' : 'Whole land', key: 'KeyF', active: view.isFar, onClick: () => view.toggleFar(own() ?? undefined) },
        { id: 'menu', icon: 'options', label: 'Menu', onClick: () => menu() },
      ],
    });

    // The small land.
    const { w, h } = view.overviewSize();
    const top = 354 - h;
    const at = (mx, my) => ({ x: ((mx - 6) / w) * ask.mapDef().width, y: ((my - top) / h) * ask.mapDef().height });
    ui.hot({
      id: 'overview', x: 6, y: top, w, h, label: 'Overview', focusable: false, sfx: null, slide: (mx, my) => view.look(at(mx, my)),
      draw(ctx) {
        view.drawOverview(ctx, 6, top);
        const { width, height } = ask.mapDef();
        const dot = ({ x, y }, size, color, round) => {
          const [dx, dy] = [6 + (x / width) * w, top + (y / height) * h];
          rect(ctx, dx - size / 2 - 0.5, dy - size / 2 - 0.5, size + 1, size + 1, C.ink);
          rect(ctx, dx - size / 2, dy - size / 2, size, size, color);
          if (round) rect(ctx, dx - 0.5, dy - 0.5, 1, 1, '#ffffff');
        };
        for (const site of ask.sites()) dot(site, site.type === 'base' ? 5 : 3.5, { player: '#5c94f0', enemy: '#d8584a' }[site.now.owner] ?? '#8ce070');
        for (const on of ask.others()) dot(on, 2.5, on.side === 'enemy' ? '#e8e8f0' : '#8ce070', true);
        for (const on of ask.ours()) dot(on, 2.5, C.gold);
      },
    });
    buildInfo(ui, 6 + w + 8);
    buildLines(ui);
  }
  const menu = () => {
    clear();
    openMenu(app);
  };

  /** One line about what the mouse is on. */
  function buildInfo(ui, x) {
    const { x: mx, y: my } = ui.mouse;
    if (ui.usingKeyboard || ['widget', 'window'].includes(ui.under)) return;
    const at = view.at(mx, my);
    if (!at) return;
    const ground = content.terrain[ask.terrain(at)];
    const site = ask.sites().find((one) => Math.hypot(one.x - at.x, one.y - at.y) < 1);
    const move = sel?.squad ? ask.squad(sel.squad).move : null;
    const parts = [site ? `${site.name}, ${SITES[site.type].toLowerCase()}${{ player: ', ours', enemy: ', the enemy\'s' }[site.now.owner] ?? ''}` : ground.name];
    if (move) {
      const way = commanding() ? preview(ui) : null;
      if (site && own()?.siteId === site.id) parts.push('we are here');
      else parts.push(way ? (way.found ? `there in ${lasting(way.found.hours)}` : 'no way there') : `${paceWord(ask.speed(move, at))} going`);
      if (way?.found && site?.now.owner === 'enemy' && site.type === 'town' && !own().leaderless) parts.push(`reputation ${signed(ask.freeing(sel.squad, site.id).amount)}`);
    } else if (!site) parts.push(`${paceWord(ask.speed('plains', at))} going on foot`);
    const text = parts.join(': ');
    const w = Math.min(348 - x, textWidth(text, 'body') + 14);
    ui.paint((ctx) => {
      rect(ctx, x, 337, w, 17, C.veil);
      outline(ctx, x, 337, w, 17, C.edge, 0.5);
      outlined(ctx, text, x + 7, 340, { w: w - 12 });
    });
  }

  /** News, newest at the bottom. */
  function buildLines(ui) {
    if (covered || sel?.list || sel?.site || sel?.foe) return;
    const top = ordering ? 24 : sel?.squad && bandAtTop(app, hooks) ? 60 : 5; // below the prompt, or the band of the squad
    const lines = flow.lines.filter(({ age }) => age < LINE_LIFE).slice(-2);
    // At the top, or at the bottom while squads stand behind them there.
    const hides = (box) => markers().filter(({ x, y }) => x + 14 > box.x && x - 18 < box.x + 350 && y + 10 > box.y && y - 40 < box.y + 32).length;
    const places = [{ x: 5, y: top }, { x: 6 + view.overviewSize().w + 8, y: 302 }];
    const place = lines.length && hides(places[0]) > hides(places[1]) ? places[1] : places[0];
    lines.forEach((line, i) => {
      const x = place.x;
      const y = place.y + i * 16;
      const w = Math.min(350, textWidth(line.text, 'body') + 24);
      ui.hot({
        id: `line:${i}`, x, y, w, h: 15, label: line.text, focusable: Boolean(line.at), passive: !line.at, sfx: SFX.tab, onClick: () => jump(line), tip: line.at ? 'Go there' : undefined,
        draw(ctx, { hover, focus }) {
          ctx.save();
          ctx.globalAlpha = Math.min(1, (LINE_LIFE - line.age) * 1.5);
          rect(ctx, x, y, w, 15, hover || focus ? C.panelLit : C.veil);
          rect(ctx, x, y, 2.5, 15, { good: C.good, bad: C.hpLow }[line.kind] ?? C.info);
          outlined(ctx, line.text, x + 7, y + 2, { w: w - 12, color: line.kind === 'bad' ? '#ffd0c4' : '#ffffff' });
          ctx.restore();
        },
      });
    });
    if (!lines.length) {
      const goal = ask.goals().find(({ done }) => !done);
      if (goal) ui.paint((ctx) => outlined(ctx, goal.text, 8, top + 2, { color: '#ffe9a8' }));
      if (game().mapsWon.length === 0 && !ask.ours().some(({ path }) => path.length)) ui.paint((ctx) => outlined(ctx, sel?.squad ? 'Now click where it should go.' : 'Click one of your squads to give it an order.', 8, top + 18));
    }
  }

  function buildHold(ui) {
    if (covered || !flow.hold || sel || !app.settings.autoPause || session.activity() !== 'march') return;
    const { text, at, squadId } = flow.hold;
    const on = squadId && game().map.deployed[squadId];
    const p = on || at ? view.project(on ?? at) : { x: 320, y: 150 };
    const x = Math.max(30, Math.min(490, p.x));
    const w = textWidth(text, 'body') + 22;
    // Above the speaker, or wherever it hides the fewest squads and messages. The tail always points at the speaker.
    const squads = markers();
    const cost = (left, top) => squads.filter((one) => one.x + 12 > left && one.x - 12 < left + w && one.y > top && one.y - 34 < top + 26).length * 2 + (top < 40 && left < 200 ? 1 : 0);
    let best = { cost: Infinity, left: 4, y: 100, below: false };
    for (const below of [false, true]) {
      const y = below ? Math.max(20, p.y + 26) : Math.min(300, p.y - 40);
      if (below ? y > 290 : y < 36) continue;
      for (const slide of [0.5, 0.85, 0.15]) {
        const left = Math.max(4, Math.min(510 - w, x - w * slide));
        const now = cost(left, below ? y + 6 : y - 32);
        if (now < best.cost) best = { cost: now, left, y, below };
      }
    }
    const { left, y, below } = best;
    ui.hot({
      id: 'hold', x: left, y: below ? y + 6 : y - 32, w, h: 26, label: text, onClick: go, sfx: SFX.tab, tip: 'The clock has stopped. Click here to go on, or give an order.',
      draw: (ctx) => balloon(ctx, text, x, y, { left, below }),
    });
  }

  const hooks = {
    view, clear, select, send, page, goTo,
    get sel() {
      return sel;
    },
    get tactics() {
      return tactics;
    },
    setTactics: (value) => { tactics = value; },
    order: () => { ordering = true; },
    jump,
  };

  return createScene(app, {
    name: 'map',
    opaque: true,
    moving: () => view.moving,
    music: ask.tune(),
    toasts: { top: 140, overWindows: true },
    enter() {
      view.begin(home(), ask.sites());
      if (game().map.tick === 0) for (const line of flow.lines) line.age = Infinity; // what was said before belongs in the log
      seen = new Set(ask.others().map(({ id }) => id));
      for (const id of seen) sighted.add(id);
      const { lines } = flow;
      if (!lines.length) flow.say(ask.mapDef().name, 'info', { at: home() });
      setNight(ask.clock().night);
      const first = Object.values(game().squads);
      if (game().map.tick > 0) return;
      const main = ask.ours()[0];
      if (main) flow.hold = { text: 'Where to?', squadId: main.id };
      else if (first.length) sel = { list: 'squads' };
    },
    exit: () => setNight(false),
    covered() {
      covered = true;
      keys.clear();
      drag = null;
    },
    uncovered() {
      covered = false;
      if (sel?.squad && !game()?.map?.deployed[sel.squad]) clear();
      if (sel?.foe && !ask.sees(sel.foe)) clear();
      if (game()?.map) watch();
      flow.next();
    },
    resync() {
      clear();
      flow.pump();
      flow.resync();
    },
    update(dt, ui) {
      time += dt;
      for (const line of flow.lines) line.age += dt;
      moveView(dt, ui);
      view.update(dt);
      run(dt);
      if (sel?.squad && !game()?.squads[sel.squad]) clear();
      if (sel?.foe && !ask.sees(sel.foe)) clear();
      // Pictures still wanted are drawn while the clock stands; one alone can take most of a frame, so on the march they come seldom.
      const isIdle = clock.paused || holding();
      if (!view.moving && (isIdle || Math.floor(time * 60) % (app.warmer.soon ? 3 : 12) === 0)) app.warmer.run(isIdle ? 4 : 1);
    },
    early(event, ui) {
      if (event.type === 'keydown') keys.add(event.code);
      if (event.type === 'keyup') keys.delete(event.code);
      if (event.type === 'cancel') { keys.clear(); drag = null; }
      if (event.type === 'wheel' && !['widget', 'window'].includes(ui.under)) {
        view.zoomBy(event.dy < 0 ? 1 : -1, event.x, event.y);
        return true;
      }
      if (event.type === 'down' && event.button === 0 && ui.under === null) drag = { x: event.x, y: event.y, far: 0, button: 0 };
      if (event.type === 'down' && event.button === 1) drag = { x: event.x, y: event.y, far: 9, button: 1 };
      if (event.type === 'move' && drag) {
        const [dx, dy] = [event.x - drag.x, event.y - drag.y];
        drag.far += Math.hypot(dx, dy);
        Object.assign(drag, { x: event.x, y: event.y });
        if (drag.far > 4) view.pan(-dx, -dy);
      }
      return false;
    },
    late(event) {
      if (event.type !== 'up' || !drag) return;
      const { far, button } = drag;
      drag = null;
      if (far > 4 || button !== 0) return;
      const at = view.at(event.x, event.y);
      if (commanding() && at) march(meant(at));
      else if (sel) clear();
      else flow.hold = null; // a click on the land goes on, as one on the balloon does
    },
    back(ui, event) {
      const at = event.type === 'down' && ui.under !== 'window' && ui.under !== 'widget' ? view.at(event.x, event.y) : null;
      if (at && commanding()) march(meant(at));
      else if (tactics) tactics = false;
      else if (sel) clear();
      else menu();
    },
    under: land,
    view: () => ({
      paused: clock.paused, holding: holding(), hold: flow.hold?.text ?? null, selected: sel, lines: flow.lines.map(({ text }) => text), camera: view.camera, far: view.isFar,
      squads: markers().map(({ on, x, y }) => ({ id: on.id, x: Math.round(x), y: Math.round(y - 14) })),
    }),
    build(ui) {
      if (!game()?.map) return;
      buildWorld(ui);
      buildFrame(ui);
      if (sel?.list === 'places') placeListWindow(app, ui, hooks);
      else if (sel?.list) squadListWindow(app, ui, hooks);
      else if (sel?.site) siteWindow(app, ui, hooks);
      else if (sel?.foe) foeWindow(app, ui, hooks);
      else if (sel?.squad && !ordering) squadWindow(app, ui, hooks);
      else if (ordering) ui.paint((ctx) => outlined(ctx, 'Click where the squad should go', 320, 12, { align: 'center', color: C.gold }));
      buildHold(ui);
      if (game().map.revisit) ui.button({ id: 'leave', x: 519, y: 140, w: 116, h: 20, label: 'Leave this land', style: 'primary', disabled: why(session.check({ type: 'leaveMap' })), onClick: leave });
    },
  });
}

