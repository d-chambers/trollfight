// The map: time runs here, squads march, and the player decides where.
import { getPortrait } from '../art/index.js';
import { playMusic, playSfx, setNight } from '../audio/index.js';
import { createClock } from '../core/clock.js';
import { prepareMap } from './ahead.js';
import { act, armyScene } from './army.js';
import { createCrowd, CROWD } from './crowd.js';
import { help, menu } from './dialogs.js';
import { giveUpScene } from './hand.js';
import { createGround, darkness, drawGlow, drawSky, drawChase, drawPath, drawSite, drawSiteName, siteNameSpot, drawSquad, TILE, VIEW } from './mapview.js';
import { deployScene, liberationScene, logScene, reviveScene, scoutScene } from './mapwindows.js';
import { createWatch, NEAR_BASE } from './watch.js';
import { wayside } from './secrets.js';
import { siegeBanner, siegeNotice } from './siege.js';
import { shopScene } from './shop.js';
import { frameIn, outline, rect, windowFrame } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, drawLine, textWidth, wrap } from '../ui/text.js';
import { C, SIDE } from '../ui/theme.js';
import { alignmentWord, backTo, FITS, hhmm, MOVES, plural, reason, reputationWord, SITES, TACTICS, why } from '../ui/words.js';

const SIDEBAR = { x: 508, w: 132 };
const PANEL = { x: 4, y: 291, w: 398, h: 67 };
/** Ticks between looks for danger. */
const WATCH_EVERY = 10;
const PAN = 260;
const EDGE = 3;

/** How many times faster than normal the night goes by when waiting for morning. */
const WAIT_SPEED = 40;

export function mapScene(app) {
  const { session, content, ask, flow, settings } = app;
  const def = ask.mapDef();
  const ground = createGround(content, def);
  const clock = createClock();
  const watch = createWatch(app);
  const sign = wayside(def);
  clock.speed = settings.mapSpeed;
  clock.paused = true;

  const cam = { x: 0, y: 0, tx: null, ty: null };
  let selected = null; // squad id, either side
  let site = null; // site id
  let notice = null;
  let pan = null;
  let waiting = false; // running fast until dawn
  let offered = 0; // how many cards there were when the player was last asked to give some up
  const edge = { seen: false, since: 0 };
  let route = { key: '', found: null };
  let leaving = false; // this press closed the crowd's list, so on bare ground it sends nobody
  /** What the plan under the mouse says, for tests. */
  let planned = [];
  const fan = new Map(); // how far each token is drawn from its place, and who shares it
  const known = new Set(); // tips already followed

  const state = () => session.game.map;
  const mine = (id) => state()?.deployed[id]?.side === 'player';
  const toScreen = (point) => ({ x: Math.round(point.x * TILE - cam.x + VIEW.x), y: Math.round(point.y * TILE - cam.y + VIEW.y) });
  const toMap = (x, y) => ({ x: (x - VIEW.x + cam.x) / TILE, y: (y - VIEW.y + cam.y) / TILE });
  const inView = (x, y) => x >= VIEW.x && y >= VIEW.y && x < VIEW.x + VIEW.w && y < VIEW.y + VIEW.h;
  const siteState = (id) => state().sites[id];
  const visibleSites = () => def.sites.filter((entry) => siteState(entry.id).found);
  const playerSquads = () => Object.values(state().deployed).filter((entry) => entry.side === 'player');
  const bases = () => def.sites.filter((entry) => entry.type === 'base' && siteState(entry.id).owner === 'player');
  const centre = (entry) => ({ x: entry.x + 0.5, y: entry.y + 0.5 });
  /** Whoever stands for the squad: its leader, or anyone left when the leader has fallen. */
  const face = (id) => {
    const squad = ask.squadData(id);
    const leader = ask.unit(squad.leaderId);
    return leader?.hp > 0 ? leader : squad.members.map((m) => ask.unit(m.unitId)).find((unit) => unit.hp > 0) ?? leader;
  };
  const isBoss = (id) => def.enemies.some((entry) => entry.id === id && entry.boss);
  const crowd = createCrowd(app, {
    status, face,
    // The same as a click on the figure, and the same words for it.
    pick: (entry) => (entry.side !== 'player' && selected && mine(selected) ? pursue(entry.id) : (select(entry.id), true)),
    tip(entry) {
      if (entry.side === 'player' || !selected || !mine(selected)) return { title: ask.squadData(entry.id).name, lines: about(entry) };
      const [title, ...lines] = planLines({ point: entry, foe: entry, found: wayTo(entry) }, tokenAt(entry)).map(([text, color]) => ({ text, color }));
      return { title: title.text, lines };
    },
  });

  /** The nearest camera position that shows no more than the map. */
  function within(x, y) {
    const hold = (value, size, view) => (size <= view ? (size - view) / 2 : Math.max(0, Math.min(size - view, value)));
    return { x: hold(x, ground.width, VIEW.w), y: hold(y, ground.height, VIEW.h) };
  }
  function clampCam() {
    Object.assign(cam, within(cam.x, cam.y));
  }
  function look(point, now = false) {
    const { x, y } = within(point.x * TILE - VIEW.w / 2, point.y * TILE - VIEW.h / 2);
    if (now) Object.assign(cam, { x, y, tx: null, ty: null });
    else Object.assign(cam, { tx: x, ty: y });
  }

  /** Whether a click on the map is awaited for the chosen squad. Its panel then makes room, so that no place lies hidden behind it. */
  let aiming = false;
  function select(id, follow = false) {
    selected = id;
    aiming = false;
    site = null;
    route = { key: '', found: null };
    if (!id) return;
    playSfx(SFX.select);
    if (follow) look(state().deployed[id]);
  }
  function pickSite(id) {
    site = id;
    selected = null;
  }
  function cycle(direction) {
    const list = playerSquads().map((entry) => entry.id);
    if (!list.length) return app.toasts.add('No squad is on the map yet.', 'info');
    const at = list.indexOf(selected);
    select(list[at < 0 ? 0 : (at + direction + list.length) % list.length], true);
  }
  /** Whether Shift was held for the click or key being handled; by now it may have been let go. */
  let shift = false;
  /** Whether an order given now is one more stop on the way of the chosen squad. */
  const adding = () => shift && Boolean(selected) && mine(selected) && state().deployed[selected].path.length > 0;
  const NO_CHASE = 'A chase cannot be a stop on the way.';
  function order(point) {
    if (!act(app, { type: 'move', squadId: selected, to: point, ...(shift ? { append: true } : {}) })) return;
    aiming = false;
    playSfx(SFX.order);
    known.add('move');
    dismiss();
  }
  function pursue(targetId) {
    if (adding()) return deny(NO_CHASE);
    if (!act(app, { type: 'pursue', squadId: selected, targetId })) return false;
    aiming = false;
    playSfx(SFX.order);
    known.add('move');
    dismiss();
    return true;
  }
  function deny(text) {
    playSfx(SFX.deny);
    app.toasts.add(text, 'bad');
    return false;
  }
  function togglePause() {
    if (waiting) {
      waiting = false;
      clock.paused = true;
      return;
    }
    if (notice) return dismiss();
    clock.paused = !clock.paused;
    if (clock.paused) known.add('pause');
    playSfx(SFX.click);
  }
  function setSpeed(speed) {
    clock.speed = speed;
    clock.paused = false;
    waiting = false;
    notice = null;
  }
  function chooseCards() {
    offered = session.game.cards.length;
    open(app, giveUpScene(app));
  }
  const deploy = (from = bases()[0]?.id) => open(app, deployScene(app, from));

  // ---------------------------------------------------------------- notices

  /** Just after a battle nobody attacks the squad that fought, so the clock runs at its slowest and there is time to give it orders. */
  function catchingBreath() {
    return state().deployed[flow.fought]?.readyTick > state().tick;
  }
  function dismiss() {
    if (!notice) return;
    clock.paused = notice.wasPaused;
    notice = null;
  }
  /** Show the next thing that happened. Returns true when the map must wait. */
  function present() {
    const { cues } = flow;
    // A siege asks for orders, so it waits until orders can be given.
    const orders = session.activity() === 'march';
    for (;;) {
      const next = cues.findIndex((cue) => orders || cue.type !== 'siege');
      if (next < 0) return false;
      const [cue] = cues.splice(next, 1);
      if (cue.type === 'liberation') {
        // Arriving in the town it just freed needs no notice of its own.
        for (let i = cues.length - 1; i >= 0; i--) if (cues[i].squadId === cue.squadId && cues[i].type === 'notice' && !cues[i].must) cues.splice(i, 1);
        if (cue.at) look(cue.at, true);
        known.add('liberate');
        open(app, liberationScene(app, cue));
        return true;
      }
      if (cue.type === 'siege') {
        // It may be over already: a battle can end it before the news is read.
        if (!ask.sieges().some(({ siteId }) => siteId === cue.siteId)) continue;
        notice = { ...cue, text: '', wasPaused: notice ? notice.wasPaused : clock.paused };
        clock.paused = true;
        selected = null;
        look(cue.at);
        playSfx(SFX.alarm);
        return true;
      }
      if (cue.squadId && (!mine(cue.squadId) || cues.some((other) => other.type === 'liberation' && other.squadId === cue.squadId))) continue;
      if (!settings.autoPause && !cue.must) {
        flow.whispers.add(cue);
        continue;
      }
      notice = { ...cue, wasPaused: notice ? notice.wasPaused : clock.paused };
      if (cue.refuge) notice.back = ask.refuge(cue.squadId);
      clock.paused = true;
      if (cue.at) look(cue.at);
      if (cue.squadId) select(cue.squadId);
      return true;
    }
  }

  // ---------------------------------------------------------------- scene

  let besieged = [];
  /** Say when a siege is over and the base still stands. */
  function watchSieges() {
    const now = ask.sieges().map(({ siteId }) => siteId);
    for (const id of besieged) {
      if (now.includes(id) || siteState(id)?.owner !== 'player') continue;
      const at = centre(ask.siteDef(id));
      const far = (entry) => Math.hypot(entry.x - at.x, entry.y - at.y);
      const near = Object.values(state().deployed).filter((entry) => entry.side === 'enemy' && !entry.routed && far(entry) <= NEAR_BASE).sort((a, b) => far(a) - far(b))[0];
      const { name } = ask.siteDef(id);
      const text = near ? `The siege of ${name} is broken for now. ${ask.squadData(near.id).name} is still near.` : `${name} is safe. They have been driven off.`;
      flow.note(text, 'good', at);
      app.toasts.add(text, 'good');
      playSfx(SFX.siteTaken);
    }
    besieged = now;
  }
  /** Close the warning, stay stopped, and put the base in the middle with its panel open. */
  function goToSiege() {
    const { siteId } = notice;
    notice = null;
    look(centre(ask.siteDef(siteId)));
    pickSite(siteId);
  }

  let tune = null;
  /** What happens on a map may change its music. */
  function playMapMusic() {
    tune = ask.mapMusic();
    playMusic(tune);
  }

  let sky = null;
  /** Night changes the instruments. */
  function tellNight() {
    const { night } = ask.clock();
    if (night !== sky) setNight(night);
    sky = night;
  }

  return createScene(app, {
    name: 'map',
    steady: true,
    fades: true,
    toasts: { x: VIEW.x + VIEW.w / 2, top: 30, highest: 26, shown: 3, hides: hidesName },
    enter() {
      prepareMap(content, def);
      playMapMusic();
      const focus = playerSquads()[0] ?? (bases()[0] && centre(bases()[0]));
      if (focus) look(focus, true);
    },
    covered() {
      // Whatever has come up may change what the player wants, and the button may be let go up there.
      waiting = false;
      pan = null;
      crowd.close();
    },
    uncovered(result) {
      if (!result?.quiet) playMapMusic();
      if (!result?.deployed || !mine(result.deployed)) return;
      select(result.deployed, true);
      aiming = true;
    },
    back(ui, event) {
      if (notice) dismiss();
      else if (selected || site) {
        selected = null;
        site = null;
      } else if (event.type === 'keydown') menu(app);
    },
    early(event) {
      if ('shift' in event) shift = event.shift;
      if (event.type === 'down') leaving = false;
      if (event.type === 'move') edge.seen = true;
      if (event.type === 'cancel') {
        edge.seen = false;
        pan = null;
      }
      return crowd.open && leaveCrowd(event);
    },
    late(event) {
      if (event.type === 'down' && event.button < 2 && inView(event.x, event.y)) pan = { x: event.x, y: event.y, cx: cam.x, cy: cam.y, moved: false, button: event.button, closes: leaving };
      if (event.type === 'move' && pan) {
        if (Math.hypot(event.x - pan.x, event.y - pan.y) > 4) pan.moved = true;
        if (pan.moved) {
          Object.assign(cam, { x: pan.cx - (event.x - pan.x), y: pan.cy - (event.y - pan.y), tx: null, ty: null });
          clampCam();
        }
      }
      if (event.type === 'up' && pan) {
        const click = !pan.moved && pan.button === 0 && (!pan.closes || siteUnder(event.x, event.y));
        pan = null;
        if (click) clickGround(event);
      }
    },
    update(dt, ui) {
      flow.pump();
      if (session.activity() !== 'march') {
        if (notice && state()) {
          moveCamera(dt, ui);
          spread(dt);
        }
        // Freed towns and other news come before the scene they lead to.
        if (!notice && !present()) flow.sync();
        return;
      }
      moveCamera(dt, ui);
      spread(dt);
      tellNight();
      if (ask.mapMusic() !== tune) playMapMusic();
      if (!notice && present()) {
        waiting = false;
        return;
      }
      if (!notice && ask.tooManyCards() && offered !== session.game.cards.length) return chooseCards();
      flow.whispers.update(dt);
      if (flow.payday && (flow.payday.left -= dt) <= 0) flow.payday = null;
      if (clock.paused || !ask.clock().night) waiting = false;
      for (let n = clock.advance(waiting ? (dt * WAIT_SPEED) / clock.speed : catchingBreath() ? dt / clock.speed : dt); n > 0 && session.activity() === 'march'; n--) {
        session.step();
        flow.pump();
        if (state()?.tick % WATCH_EVERY === 0 && session.activity() === 'march') watch.look();
        if (flow.cues.length) break;
        if (waiting && !ask.clock().night) {
          clock.paused = true;
          app.toasts.add('It is morning. The clock is stopped.', 'info');
          break;
        }
      }
      if (selected && !state().deployed[selected]) selected = null;
      watchSieges();
    },
    resync() {
      flow.pump();
      flow.cues.length = 0;
      notice = null;
      crowd.close();
      if (selected && !state()?.deployed[selected]) selected = null;
      flow.sync();
    },
    under: drawMap,
    build(ui) {
      if (!state()) return;
      markers(ui);
      topBar(ui);
      sidebar(ui);
      if (selected && state().deployed[selected]) squadPanel(ui);
      else if (site) sitePanel(ui);
      else logLines(ui);
      if (!notice) flow.whispers.build(ui, ({ squadId, siteId, at }) => {
        if (squadId && state().deployed[squadId]) select(squadId, true);
        else if (at) look(at);
        if (siteId) pickSite(siteId);
      });
      if (!siegeBanner(ui, app, { show: (siteId) => look(centre(ask.siteDef(siteId))) })) hint(ui);
      if (notice?.type === 'siege') siegeNotice(ui, app, { siteId: notice.siteId, squadId: notice.squadId, losesMap: notice.losesMap, onShow: goToSiege, onDeploy: () => deploy(notice.siteId), onDone: dismiss, onStray: nudge, space: PANEL.y - noticeTop(), roomFor: spotFor });
      else if (notice) noticeBox(ui);
      crowds(ui);
    },
    view: () => ({
      selected, site, paused: clock.paused, speed: clock.speed, notice: notice ? notice.text || notice.type : null, sieges: ask.sieges(), camera: { x: cam.x, y: cam.y },
      // Where things are on screen, for tests that click the ground.
      points: state() ? Object.fromEntries([...visibleSites().map((entry) => [entry.id, toScreen(centre(entry))]), ...Object.values(state().deployed).map((entry) => [entry.id, tokenAt(entry)])]) : {},
      whispers: flow.whispers.texts, preview: route.found?.hours ?? null, plan: planned, payday: flow.payday?.text ?? null,
      tip: tip().text, log: flow.log.slice(-8).map((entry) => entry.text),
    }),
  });

  function moveCamera(dt, ui) {
    const held = (...codes) => codes.some((code) => app.input.isDown(code));
    const arrows = !ui.usingKeyboard;
    let dx = (held('KeyD') || (arrows && held('ArrowRight')) ? 1 : 0) - (held('KeyA') || (arrows && held('ArrowLeft')) ? 1 : 0);
    let dy = (held('KeyS') || (arrows && held('ArrowDown')) ? 1 : 0) - (held('KeyW') || (arrows && held('ArrowUp')) ? 1 : 0);
    const { x, y } = app.input;
    const ex = x <= EDGE ? -1 : x >= 639 - EDGE ? 1 : 0;
    const ey = y <= EDGE ? -1 : y >= 359 - EDGE ? 1 : 0;
    edge.since = edge.seen && !pan && (ex || ey) ? edge.since + dt : 0;
    if (edge.since > 0.2) {
      dx ||= ex;
      dy ||= ey;
    }
    if (dx || dy) {
      Object.assign(cam, { x: cam.x + dx * PAN * dt, y: cam.y + dy * PAN * dt, tx: null, ty: null });
    } else if (cam.tx !== null) {
      const ease = 1 - 0.001 ** dt;
      cam.x += (cam.tx - cam.x) * ease;
      cam.y += (cam.ty - cam.y) * ease;
      if (Math.abs(cam.tx - cam.x) + Math.abs(cam.ty - cam.y) < 1) cam.tx = cam.ty = null;
    }
    clampCam();
  }

  function clickGround({ x, y }) {
    if (!inView(x, y)) return;
    const over = siteUnder(x, y);
    if (selected && mine(selected)) return order(over ? centre(over) : toMap(x, y));
    if (over) return pickSite(over.id);
    selected = null;
    site = null;
    sign.click(toMap(x, y));
  }

  // ---------------------------------------------------------------- the ground

  function under(entry, x, y) {
    const at = tokenAt(entry);
    return x >= at.x - 11 && x < at.x + 11 && y >= at.y - 28 && y < at.y + 6;
  }
  /** A building, or the name below it. */
  function siteUnder(x, y) {
    return visibleSites().find((entry) => {
      const at = toScreen(centre(entry));
      const name = siteNameSpot(entry, at.x);
      return (Math.abs(at.x - x) < 17 && Math.abs(at.y - 5 - y) < 15) || (y >= at.y + 10 && y < at.y + 21 && Math.abs(name.x - x) < name.w / 2);
    });
  }
  /**
   * What the chosen squad would be sent to by a click here. An enemy's own figure means the enemy. The rest of a building, or its
   * name, means the place, whoever stands about in it. The plan and the click both ask this, so they always agree.
   */
  function aimAt(x, y) {
    const near = Object.values(state().deployed).filter((entry) => under(entry, x, y)).sort((a, b) => Math.abs(tokenAt(a).x - x) - Math.abs(tokenAt(b).x - x) || b.y - a.y);
    const foe = near.find((entry) => entry.side !== 'player');
    const over = siteUnder(x, y);
    // One more stop can only be a place, so there whoever stands in it does not count.
    if (over && adding()) return { over };
    if (foe && (!over || (Math.abs(tokenAt(foe).x - x) < 8 && y < tokenAt(foe).y + 3))) return { foe };
    if (over && over.id !== state().deployed[selected]?.siteId) return { over };
    return { friend: near[0] };
  }

  /** The route to whatever is under the mouse, for the selected squad. */
  function preview(ui) {
    const { x, y } = ui.mouse;
    const blocked = app.scenes.top?.name !== 'map' || !selected || !mine(selected) || !inView(x, y) || pan?.moved || notice || !ui.isFree({ x, y, w: 1, h: 1 });
    if (blocked) return null;
    const { foe, over, friend } = aimAt(x, y);
    // A click on one of your own squads picks it, and sends nobody.
    if (friend) return null;
    const point = over ? centre(over) : foe ? { x: foe.x, y: foe.y } : toMap(x, y);
    if (foe && adding()) return { point, foe, found: null };
    return { point, over, foe, found: wayTo(point) };
  }
  /** The chosen squad's way to a point, found once for as long as it stays the same. */
  function wayTo(point) {
    const from = state().deployed[selected];
    const { move, speed } = ask.squad(selected); // these change when somebody falls
    const more = adding();
    const end = more && from.path.at(-1);
    const key = `${more ? `${end.x}:${end.y}:` : ''}${selected}:${Math.floor(point.x)}:${Math.floor(point.y)}:${Math.floor(from.x)}:${Math.floor(from.y)}:${move}:${speed}`;
    if (route.key !== key) route = { key, found: more ? further(point) : ask.path(selected, point) };
    return route.found;
  }

  /** The way on from where the chosen squad is going already. */
  function further(to) {
    const { ok, path, hours } = session.check({ type: 'move', squadId: selected, to, append: true });
    return ok ? { path, hours } : null;
  }

  function drawMap(ctx, ui) {
    const map = state();
    if (!map) return;
    const { time } = ui;
    ctx.save();
    ctx.beginPath();
    ctx.rect(VIEW.x, VIEW.y, VIEW.w, VIEW.h);
    ctx.clip();
    rect(ctx, VIEW.x, VIEW.y, VIEW.w, VIEW.h, C.ink);
    ctx.drawImage(ground.layer(Math.floor(time * 3)), VIEW.x - Math.round(cam.x), VIEW.y - Math.round(cam.y), ground.width, ground.height);
    sign.draw(ctx, toScreen);

    const sites = visibleSites().map((entry) => ({ entry, at: toScreen(centre(entry)) }));
    const now = ask.clock();
    const dark = darkness(now, content.rules);
    const night = dark > 0.5;
    const place = ({ entry, at }) => drawSite(ctx, entry, map.sites[entry.id], at.x, at.y, { selected: site === entry.id, night, time });
    // By day the light falls on everything; by night lamps and squads stay bright.
    if (!night) sites.forEach(place);
    drawSky(ctx, now);
    if (night) sites.forEach(place);
    const marching = selected && map.deployed[selected];
    const quarry = marching?.pursuing && map.deployed[marching.pursuing];
    if (quarry) drawChase(ctx, [marching, ...marching.path.slice(0, -1), quarry], toScreen, time);
    else if (marching?.path.length) drawPath(ctx, [marching, ...marching.path], toScreen, { color: SIDE[marching.side].color, time });
    const plan = preview(ui);
    planned = [];
    const hunted = plan?.foe?.id ?? quarry?.id;
    if (plan?.found && plan.foe) drawChase(ctx, [map.deployed[selected], ...plan.found.path], toScreen, time);
    else if (plan?.found) drawPath(ctx, [map.deployed[selected], ...plan.found.path], toScreen, { color: C.gold, time });

    for (const squad of Object.values(map.deployed).sort((a, b) => a.y - b.y)) {
      const at = tokenAt(squad);
      if (at.x < -40 || at.y < -10 || at.x > VIEW.w + 40 || at.y > VIEW.y + VIEW.h + 50) continue;
      drawSquad(ctx, {
        leader: face(squad.id), entry: squad, health: ask.health(squad.id), resting: squad.captureTick > map.tick, boss: isBoss(squad.id),
      }, at.x, at.y, { time, moving: !clock.paused && squad.path.length > 0, selected: selected === squad.id, hunted: hunted === squad.id });
    }
    for (const [id, { group }] of fan) {
      if (group.length < 2 || group.length >= CROWD || group[0] !== id) continue; // a bigger crowd has a button
      const spots = group.map((one) => map.deployed[one]).filter(Boolean).map(tokenAt);
      const right = Math.max(...spots.map((at) => at.x)) + 13;
      const top = Math.min(...spots.map((at) => at.y)) - 36;
      rect(ctx, right - 1, top - 1, 18, 11, C.ink);
      outline(ctx, right - 1, top - 1, 18, 11, C.edgeLit);
      drawLine(ctx, `x${group.length}`, right + 8, top + 1, { font: 'small', color: C.text, align: 'center' });
    }
    if (dark > 0.2) for (const { entry, at } of sites) if (map.sites[entry.id].owner !== 'enemy') drawGlow(ctx, at.x, at.y - 4, 34, dark * (0.9 + 0.1 * Math.sin(time * 5 + entry.x)));
    for (const { entry, at } of sites) if (inView(at.x, Math.max(at.y, VIEW.y))) drawSiteName(ctx, entry, at.x, at.y, site === entry.id);
    if (plan) drawPlan(ctx, ui, plan);
    drawGround(ctx, ui);
    ctx.restore();
  }

  /** What the ground under the mouse means for a movement type. */
  function groundLine({ x, y }, move) {
    const terrain = ground.terrainAt(x, y);
    if (!terrain) return '';
    const speed = terrain.speed[move];
    const pace = !speed ? 'no way through' : speed === 100 ? 'full speed' : `${speed}% speed`;
    return `${terrain.name}: ${pace} ${MOVES[move].toLowerCase()}${terrain.defence ? `, ${terrain.beneath ? `${terrain.beneath.toLowerCase()} ` : ''}defence +${terrain.defence}%` : ''}`;
  }

  /** With nothing chosen, a line in the corner of the map names the ground. */
  function drawGround(ctx, ui) {
    const { x, y } = ui.mouse;
    if (selected || site || notice || !inView(x, y) || app.scenes.top?.name !== 'map') return;
    if (sign.tell(ctx, toMap(x, y), toScreen, VIEW)) return;
    const text = groundLine(toMap(x, y), 'foot');
    const w = textWidth(text, 'small') + 10;
    const top = VIEW.y + 3 + (ask.clock().night ? 19 : 0) + (ask.tooManyCards() ? 19 : 0);
    const left = VIEW.x + VIEW.w - w - 3;
    rect(ctx, left, top, w, 13, 'rgba(13,10,20,0.8)');
    drawLine(ctx, text, left + 5, top + 2, { font: 'small', color: C.text });
  }

  /** What would come of sending the chosen squad there, and what is known about whoever it is sent after. */
  function planLines({ point, over, foe, found }, { x, y }) {
    const lines = [];
    const terrain = groundLine(point, ask.squad(selected).move);
    const takes = foe && session.check({ type: 'pursue', squadId: selected, targetId: foe.id }).takes;
    if (foe && adding()) lines.push([NO_CHASE, C.bad], [`Let go of Shift to pursue ${ask.squadData(foe.id).name}`, C.text]);
    else if (found) {
      const { hour, minute, day } = ask.clock();
      const at = hour + minute / 60 + found.hours;
      const arrive = Math.floor(at) % 24;
      const later = Math.floor(at / 24);
      lines.push(foe ? [takes ? `Beat ${ask.squadData(foe.id).name} and take ${ask.siteDef(takes).name}` : `Pursue ${ask.squadData(foe.id).name}`, C.bad] : [adding() ? `Then on to ${over ? over.name : 'here'}` : `Send ${ask.squadData(selected).name}${over ? ` to ${over.name}` : ' here'}`, C.gold]);
      const town = over ?? siteUnder(x, y); // an enemy may be standing in it
      const fit = town && ask.fit(selected, town.id);
      if (fit) lines.push([`${foe && !takes ? `${town.name}, ` : ''}${FITS[fit.grade][0]}: ${fit.income} gold a day${fit.cards === null ? '' : `, ${fit.cards ? plural(fit.cards, 'card') : 'no card'}`}`, C[FITS[fit.grade][2]]]);
      const other = over && Object.values(state().deployed).sort((a, b) => a.y - b.y).findLast((entry) => under(entry, x, y)); // the one on top
      if (other && other.id !== selected) lines.push([`Right click: ${other.side === 'player' ? 'pick' : 'pursue'} ${ask.squadData(other.id).name}`, C.dim]);
      lines.push([`${found.hours < 1 ? 'Under an hour' : plural(Math.round(found.hours), 'hour')}, about ${hhmm({ hour: arrive })}${later ? ` on day ${day + later}` : ''}`, C.text]);
      if (arrive < content.rules.dawnHour || arrive >= content.rules.duskHour) lines.push(['After dark: the risen are stronger', C.bad]);
    } else lines.push([reason('unreachable'), C.bad]);
    if (foe) lines.push(...about(foe).map(({ text, color = C.text }) => [text, color]));
    lines.push([terrain, C.info]);
    return lines;
  }

  function drawPlan(ctx, ui, plan) {
    const { x, y } = ui.mouse;
    const lines = planLines(plan, ui.mouse);
    planned = lines.map(([text]) => text);
    const w = Math.max(...lines.map(([text]) => textWidth(text, 'small'))) + 10;
    const left = Math.min(x + 14, VIEW.w - w - 2);
    let top = Math.min(y + 12, VIEW.y + VIEW.h - lines.length * 10 - 8);
    // Never over the panel.
    if (left < PANEL.x + PANEL.w && top + lines.length * 10 + 5 > PANEL.y) top = Math.min(y - 8, PANEL.y - 2) - lines.length * 10 - 5;
    rect(ctx, left, top, w, lines.length * 10 + 5, 'rgba(13,10,20,0.88)');
    lines.forEach(([text, color], i) => drawLine(ctx, text, left + 5, top + 4 + i * 10, { font: 'small', color }));
  }

  // ---------------------------------------------------------------- widgets on the ground

  function markers(ui) {
    const choosing = selected && mine(selected);
    /** Do what the plan under the mouse says. False when there is none, or the keyboard has picked something itself. */
    const aimed = () => {
      if (!choosing || ui.usingKeyboard) return false;
      const { foe, over } = aimAt(ui.mouse.x, ui.mouse.y);
      if (foe) pursue(foe.id);
      else if (over) order(centre(over));
      return Boolean(foe || over);
    };
    ui.clipped(VIEW.x, VIEW.y, VIEW.w, VIEW.h, () => {
      for (const entry of visibleSites()) {
        const at = toScreen(centre(entry));
        const { owner } = siteState(entry.id);
        ui.hot({
          id: `site:${entry.id}`, ground: true, x: at.x - 17, y: at.y - 20, w: 34, h: 30, label: entry.name, sfx: null,
          tip: choosing ? undefined : { title: entry.name, lines: [{ text: `${SITES[entry.type][0]}, ${holder(owner)}` }, entry.income && { text: `Pays ${ask.income(entry.id)} gold a day` }] },
          onClick() {
            if (aimed()) return;
            if (choosing && state().deployed[selected].siteId !== entry.id) order(centre(entry));
            else pickSite(entry.id);
          },
        });
      }
      for (const entry of Object.values(state().deployed).sort((a, b) => a.y - b.y)) {
        const at = tokenAt(entry);
        const squad = ask.squadData(entry.id);
        ui.hot({
          id: `token:${entry.id}`, ground: true, x: at.x - 11, y: at.y - 28, w: 22, h: 34, label: squad.name, sfx: null,
          // Where the plan for the chosen squad is shown, it says it all.
          tip: () => !(choosing && !ui.usingKeyboard && preview(ui)) && { title: squad.name, lines: about(entry) },
          onClick() {
            if (aimed()) return;
            if (entry.side !== 'player' && choosing) pursue(entry.id);
            else if (selected === entry.id) {
              // Clicking again goes round everyone on this spot, then to the place itself.
              const { group } = fan.get(entry.id) ?? { group: [entry.id] };
              const next = group[group.indexOf(entry.id) + 1];
              if (next) select(next);
              else if (entry.siteId) pickSite(entry.siteId);
            }
            else select(entry.id);
          },
          // Always about the squad itself, even when it stands in a town.
          onRight: selected === entry.id || !choosing ? undefined : () => (entry.side === 'player' ? select(entry.id) : pursue(entry.id)),
        });
      }
    });
  }
  /** Escape, a right click, or a click on anything else closes the list. True when that is all it does. */
  function leaveCrowd(event) {
    const right = event.type === 'down' && event.button === 2;
    if (right || (event.type === 'keydown' && event.code === 'Escape' && !event.repeat)) {
      playSfx(SFX.back);
      crowd.close();
      return true;
    }
    if (event.type === 'down' && event.button === 0 && !crowd.covers(event)) {
      crowd.close();
      leaving = true;
    }
    return false;
  }
  function crowds(ui) {
    const { deployed } = state();
    const groups = [...fan].filter(([id, { group }]) => group[0] === id).map(([, { group }]) => group.filter((id) => deployed[id])).filter((group) => group.length);
    const things = [
      ...Object.values(deployed).map(tokenAt).map(({ x, y }) => ({ x: x - 11, y: y - 28, w: 22, h: 34 })),
      ...visibleSites().flatMap((entry) => {
        const at = toScreen(centre(entry));
        return [{ x: at.x - 17, y: at.y - 20, w: 34, h: 30 }, nameBox(entry)];
      }),
    ];
    const above = noticeTop() + (ask.clock().night ? 18 : 0) + (ask.tooManyCards() ? 18 : 0);
    crowd.build(ui, { groups, tokenAt, things, cam, top: above, selected, blocked: Boolean(notice) });
  }
  function nameBox(entry) {
    const at = toScreen(centre(entry));
    const { x, w } = siteNameSpot(entry, at.x);
    return { x: x - w / 2, y: at.y + 10, w, h: 11 };
  }
  /** Whether a message there would cover the name of a place. */
  function hidesName(box) {
    return Boolean(state()) && visibleSites().map(nameBox).some((name) => box.x < name.x + name.w && name.x < box.x + box.w && box.y < name.y + name.h && name.y < box.y + box.h);
  }
  /** What there is to know about a squad at a glance. */
  function about(entry) {
    const { members } = ask.squadData(entry.id);
    const beaten = ask.beatenFor(entry);
    return [
      { text: `${SIDE[entry.side].name}, ${plural(members.filter((m) => ask.unit(m.unitId).hp > 0).length, 'fighter')}` },
      { text: entry.routed ? (entry.side === 'player' ? 'Nobody left in it can lead, so it walks home' : 'Their leader is down, so they walk home') : status(entry), color: C.dim },
      beaten > 0 && { text: `Beaten: cannot take a town for ${plural(Math.ceil(beaten), 'hour')}`, color: C.info },
      entry.side === 'enemy' && entry.losses > 0 && { text: 'Shaken: one more defeat finishes them', color: C.good },
    ].filter(Boolean);
  }
  function holder(owner) {
    return owner === 'neutral' ? 'held by nobody' : `held by the ${SIDE[owner].name}`;
  }

  /** What a squad is doing. With `room`, in pixels, short enough for the squad list. */
  function status(entry, room = Infinity) {
    const brief = room < Infinity;
    /** "To Mile Nine". A long name keeps only its last part when there is little room: "At the Good Spade", then "At Good Spade". */
    const place = (word, { name }) => {
      const last = name.replace(/^.* of /, '');
      const ways = [name.replace(/^The /, ''), last, last.replace(/^(the|an?) /i, ''), last.replace(/^\S+'s /, '')].map((way) => `${word} ${way}`);
      return ways.find((way) => textWidth(way, 'small') <= room) ?? ways.at(-1);
    };
    if (entry.routed) return 'Nobody can lead';
    if (entry.state === 'pushed') return 'Falling back';
    if (entry.side !== 'player') return { hold: 'Holding its ground', guard: 'On guard', patrol: 'On patrol', capture: 'After a town', hunt: 'Hunting your squads' }[entry.order?.type] ?? 'Waiting';
    // The town is what they are after; whoever holds it is on the way.
    if (entry.takes) return brief ? place('To', ask.siteDef(entry.takes)) : `Off to take ${ask.siteDef(entry.takes).name}`;
    if (entry.pursuing) return brief ? 'Pursuing the enemy' : `Pursuing ${ask.squadData(entry.pursuing)?.name ?? 'them'}`;
    const goal = entry.path.at(-1);
    if (goal) {
      const target = visibleSites().find((s) => Math.hypot(s.x + 0.5 - goal.x, s.y + 0.5 - goal.y) < 0.6);
      return target ? place('To', target) : 'Marching';
    }
    return entry.siteId ? place('At', ask.siteDef(entry.siteId)) : 'Waiting for orders';
  }

  // ---------------------------------------------------------------- top bar

  /** What a day brings and costs. */
  function daily() {
    const { income, upkeep } = ask.upkeep();
    const net = income - upkeep;
    return {
      income, upkeep, net,
      tip: { title: `${session.game.gold} gold`, lines: [{ text: `At ${hhmm({ hour: content.rules.economy.payHour })} towns pay ${income} and squads on the map cost ${upkeep}.` }, { text: net >= 0 ? `You gain ${net} a day.` : `You lose ${-net} a day.`, color: net >= 0 ? C.good : C.bad }] },
    };
  }
  function topBar(ui) {
    const { game } = session;
    ui.paint((ctx) => {
      rect(ctx, 0, 0, 640, 23, C.panel);
      rect(ctx, 0, 23, 640, 1, C.edge);
    });
    ui.button({ id: 'menu', x: 3, y: 3, w: 50, h: 17, label: 'Menu', style: 'plain', tip: 'Save, load, options and help. Escape opens it too.', onClick: () => menu(app) });
    const now = ask.clock();
    const { dawnHour, duskHour } = content.rules;
    ui.text(def.name, 60, 6, { color: C.gold, w: 116, tip: def.briefing });
    ui.icon(now.night ? 'night' : 'day', 180, 4);
    ui.text(`Day ${now.day}, ${hhmm({ hour: now.hour })}`, 199, 6, { w: 88 });
    ui.tip('clock', 180, 3, 107, 18, {
      title: now.night ? 'Night' : 'Day',
      text: `Day runs from ${hhmm({ hour: dawnHour })} to ${hhmm({ hour: duskHour })}. The risen and grim trolls are stronger at night, kindly trolls by day.`,
    });
    ui.icon('gold', 290, 4);
    ui.text(String(game.gold), 308, 6, { color: C.gold, w: 44 });
    ui.tip('gold', 290, 3, 62, 18, daily().tip);
    if (flow.payday) {
      const { text, told, net: gained } = flow.payday;
      const w = textWidth(text, 'small') + 12;
      ui.hot({
        id: 'payday', x: 288, y: 24, w, h: 13, label: told, tip: told, focusable: false, sfx: null, onClick: () => open(app, logScene(app)),
        draw(ctx) {
          rect(ctx, 288, 24, w, 13, C.ink);
          drawLine(ctx, text, 294, 26, { font: 'small', color: gained >= 0 ? C.good : C.bad });
        },
      });
    }
    if (now.night) ui.button({ id: 'untilDawn', x: 404, y: 28, w: 100, h: 15, font: 'small', label: waiting ? 'Stop waiting' : 'Wait for morning', key: 'KeyN', active: waiting, disabled: notice ? 'Deal with the news first.' : false, tip: 'Let time run fast until dawn. It stops if anything happens.', onClick: () => { waiting = !waiting; clock.paused = !waiting; } });
    if (ask.tooManyCards()) ui.button({ id: 'tooManyCards', x: 390, y: now.night ? 46 : 28, w: 114, h: 15, font: 'small', label: `Too many cards: ${session.game.cards.length}`, disabled: notice ? 'Deal with the news first.' : false, tip: 'You can play none until you give some up.', onClick: chooseCards });
    ui.icon('reputation', 354, 4);
    ui.text(reputationWord(game.reputation), 372, 6, { w: 92, color: game.reputation >= 60 ? C.gold : game.reputation < 30 ? C.bad : C.text });
    ui.tip('reputation', 354, 3, 110, 18, { title: `Reputation ${Math.round(game.reputation)} of 100`, text: content.story.text.tip_reputation });
    ui.button({ id: 'pause', x: 468, y: 3, w: 62, h: 17, label: clock.paused ? 'Go' : 'Pause', icon: clock.paused ? 'play' : 'pause', style: clock.paused ? 'primary' : 'plain', key: 'Space', showKey: false, tip: clock.paused ? 'Start the clock.' : 'Stop the clock. You can still give orders.', onClick: togglePause, sfx: null });
    [1, 2, 4].forEach((speed, i) => ui.button({ id: `speed:${speed}`, x: 533 + i * 26, y: 3, w: 25, h: 17, label: `${speed}x`, style: 'plain', key: `Digit${i + 1}`, showKey: false, active: clock.speed === speed, tip: speed === 1 ? 'Normal speed' : `${speed} times as fast`, onClick: () => setSpeed(speed) }));
    ui.button({ id: 'help', x: 614, y: 3, w: 22, h: 17, label: '?', style: 'plain', key: 'KeyH', showKey: false, tip: 'How to play', onClick: () => help(app) });
  }

  // ---------------------------------------------------------------- right column

  function sidebar(ui) {
    const { x, w } = SIDEBAR;
    ui.paint((ctx) => {
      rect(ctx, x - 2, 24, 134, 336, C.panel);
      rect(ctx, x - 2, 24, 1, 336, C.edge);
    });
    let y = minimap(ui, x, w) + 7;
    for (const goal of ask.goals().slice(0, 4)) {
      const top = y;
      ui.paint((ctx) => {
        outline(ctx, x + 4, top, 7, 7, goal.done ? C.good : C.edge);
        if (goal.done) for (const [i, j] of [[1, 3], [2, 4], [3, 3], [4, 2], [5, 1]]) rect(ctx, x + 4 + i, top + j, 1, 2, C.good);
      });
      y += ui.block(goal.text, x + 15, y, w - 20, { font: 'small', color: goal.done ? C.faint : C.text, lines: 3 }) + 2;
    }
    ui.rule(x + 2, y + 1, w - 6);
    y += 5;
    const list = playerSquads();
    ui.text(`Squads ${list.length} of ${content.rules.maxDeployed}`, x + 4, y, { font: 'small', color: C.gold, w: 90 });
    for (const [id, label, key, dir, left] of [['previousSquad', 'Previous squad', 'KeyQ', -1, x + w - 28], ['nextSquad', 'Next squad', 'KeyE', 1, x + w - 15]]) {
      const top = y - 1;
      ui.hot({ id, x: left, y: top, w: 11, h: 10, label, key, tip: label, sfx: null, onClick: () => cycle(dir), draw: (ctx, { hover }) => { for (let i = 0; i < 4; i++) rect(ctx, dir > 0 ? left + 3 + i : left + 7 - i, top + 1 + i, 1, 8 - i * 2, hover ? C.gold : C.dim); } });
    }
    y += 11;
    const threatened = ask.sieges().find(({ isBase }) => isBase);
    ui.list({
      id: 'roster', x: x + 1, y, w: w - 4, h: 302 - y, rowH: 25, count: list.length, empty: threatened ? `${ask.siteDef(threatened.siteId).name} is under attack. Deploy a squad to defend it.` : 'Nobody is out yet. Deploy a squad from your base.',
      emptyColor: threatened ? C.bad : undefined,
      row(i, left, top, width) {
        const entry = list[i];
        const squad = ask.squadData(entry.id);
        const waiting = !entry.path.length && entry.state === 'idle' && !entry.siteId;
        ui.hot({
          id: `roster:${entry.id}`, x: left, y: top, w: width, h: 24, label: squad.name, onClick: () => select(entry.id, true), tip: `${squad.name}: ${status(entry)}`, sfx: null,
          draw(ctx, { hover }) {
            rect(ctx, left, top, width, 24, selected === entry.id ? '#53331a' : hover ? C.panelLit : C.shade);
            const leader = face(entry.id);
            frameIn(ctx, getPortrait(ask.portraitId(leader), { palette: leader.palette }), left + 1, top + 1, 22, 22, { scale: 0.5 });
            // In the list of squads, "Pease Lowther's squad" may go by its leader's name.
            const name = textWidth(squad.name, 'small') <= width - 28 ? squad.name : squad.name.replace(/'s squad$/, '');
            drawLine(ctx, name, left + 26, top + 2, { font: 'small', color: selected === entry.id ? C.gold : C.text, w: width - 28 });
            drawLine(ctx, status(entry, width - 28), left + 26, top + 11, { font: 'small', color: waiting ? C.bad : C.dim, w: width - 28 });
            const { now, max } = ask.health(entry.id);
            rect(ctx, left + 26, top + 20, width - 30, 3, C.ink);
            rect(ctx, left + 26, top + 20, Math.round(((width - 30) * now) / max), 3, now * 2 <= max ? C.hpMid : C.hp);
          },
        });
      },
    });
    const money = daily();
    ui.text(`Towns +${money.income}, squads ${money.upkeep ? `-${money.upkeep}` : 0}`, x + 3, 305, { font: 'small', color: money.net >= 0 ? C.good : C.bad, w: w - 8, tip: money.tip });
    const todo = ask.suggestions();
    const free = Object.values(session.game.squads).filter((squad) => !state().deployed[squad.id]);
    ui.button({ id: 'deploy', x: x + 1, y: 318, w: w - 4, h: 19, label: 'Deploy', key: 'KeyB', style: list.length ? 'normal' : 'primary', disabled: !bases().length ? 'You hold no base to deploy from.' : !free.length ? 'Every squad is already on the map.' : false, tip: 'Send a squad out from your base.', onClick: () => deploy() });
    ui.button({ id: 'army', x: x + 1, y: 339, w: 84, h: 18, label: ask.rising().length ? `Promote (${ask.rising().length})` : 'Army', key: 'KeyF', style: todo.length ? 'primary' : 'normal', tip: { text: 'Change squads that are not on the map.', lines: todo.map((text) => ({ text: `${text}.`, color: C.gold })) }, onClick: () => open(app, armyScene(app)) });
    ui.button({ id: 'log', x: x + 86, y: 339, w: 42, h: 18, label: 'Log', key: 'KeyL', showKey: false, tip: 'Everything that has happened on this map.', onClick: () => open(app, logScene(app)) });
  }

  /** Returns the y below it. */
  function minimap(ui, x, w) {
    const scale = Math.min((w - 8) / def.width, 88 / def.height);
    const mw = Math.round(def.width * scale);
    const mh = Math.round(def.height * scale);
    const mx = x + Math.round((w - 2 - mw) / 2);
    const my = 29;
    ui.hot({
      id: 'minimap', x: mx, y: my, w: mw, h: mh, label: 'Minimap', focusable: false, sfx: null, slide: (px, py) => look({ x: (px - mx) / scale, y: (py - my) / scale }, true),
      draw(ctx) {
        rect(ctx, mx - 2, my - 2, mw + 4, mh + 4, C.ink);
        outline(ctx, mx - 2, my - 2, mw + 4, mh + 4, C.edge);
        ctx.drawImage(ground.shrunk(mw, mh), mx, my, mw, mh);
        rect(ctx, mx, my, mw, mh, `rgba(20,20,60,${darkness(ask.clock(), content.rules) * 0.4})`);
        // Places are squares, hollow when the Parade holds them. Squads are diamonds.
        for (const entry of visibleSites()) {
          const px = Math.round(mx + (entry.x + 0.5) * scale);
          const py = Math.round(my + (entry.y + 0.5) * scale);
          const { owner } = siteState(entry.id);
          rect(ctx, px - 3, py - 3, 6, 6, C.ink);
          rect(ctx, px - 2, py - 2, 4, 4, SIDE[owner].color);
          if (owner === 'enemy') rect(ctx, px - 1, py - 1, 2, 2, C.ink);
        }
        // A base under siege blinks inside a wide frame.
        for (const { siteId } of ask.sieges()) {
          const { x: sx, y: sy } = centre(ask.siteDef(siteId));
          const px = Math.round(mx + sx * scale);
          const py = Math.round(my + sy * scale);
          const r = 6 + (Math.floor(ui.time * 3) % 2) * 2;
          outline(ctx, px - r - 1, py - r - 1, r * 2 + 2, r * 2 + 2, C.ink);
          outline(ctx, px - r, py - r, r * 2, r * 2, C.bad);
          drawLine(ctx, '!', px + r + 2, py - 5, { color: C.bad, shadow: true });
        }
        const diamond = (px, py, r, color) => { for (let i = -r; i <= r; i++) rect(ctx, px - (r - Math.abs(i)), py + i, (r - Math.abs(i)) * 2 + 1, 1, color); };
        for (const entry of Object.values(state().deployed)) {
          const px = Math.round(mx + entry.x * scale);
          const py = Math.round(my + entry.y * scale);
          diamond(px, py, 3, C.ink);
          diamond(px, py, 2, entry.id === selected ? '#ffffff' : SIDE[entry.side].color);
        }
        ctx.save();
        ctx.beginPath();
        ctx.rect(mx, my, mw, mh);
        ctx.clip();
        outline(ctx, Math.round(mx + (cam.x / TILE) * scale), Math.round(my + (cam.y / TILE) * scale), Math.round((VIEW.w / TILE) * scale), Math.round((VIEW.h / TILE) * scale), '#ffffff');
        ctx.restore();
      },
    });
    return my + mh;
  }

  // ---------------------------------------------------------------- panels at the bottom

  function panelFrame(ui, onClick) {
    ui.hot({ id: 'panel', ...PANEL, label: '', focusable: false, sfx: null, onClick, draw: (ctx) => windowFrame(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h) });
  }

  /** One line in place of the panel, while the map waits for a click. */
  function aimStrip(ui, name) {
    const at = { x: PANEL.x, y: 341, w: PANEL.w, h: 17 };
    ui.hot({
      id: 'aim', ...at, label: '', focusable: false, sfx: null,
      draw(ctx) {
        rect(ctx, at.x, at.y, at.w, at.h, C.panel);
        outline(ctx, at.x, at.y, at.w, at.h, C.gold);
      },
    });
    ui.text(adding() ? `Click the next stop for ${name}` : `Click where to send ${name}, Esc to stop`, at.x + 7, at.y + 3, { color: C.gold, w: at.w - 80 });
    if (!adding()) ui.button({ id: 'showSquad', x: at.x + at.w - 68, y: at.y + 2, w: 66, h: 13, label: 'Orders', font: 'small', style: 'plain', tip: 'Back to the squad itself: whom it attacks first, Halt and Recall.', onClick: () => { aiming = false; } });
  }

  function squadPanel(ui) {
    const entry = state().deployed[selected];
    const squad = ask.squadData(selected);
    const own = entry.side === 'player';
    const { x, y } = PANEL;
    if (own && !entry.routed && (aiming || adding())) return aimStrip(ui, squad.name);
    // Whoever clicks on the panel, and on nothing in it, may have meant a place behind it.
    panelFrame(ui, own && !entry.routed ? () => { aiming = true; } : undefined);
    // Tiny formation, front row on top.
    ui.paint((ctx) => {
      for (let row = 0; row < 2; row++) for (let col = 0; col < 3; col++) rect(ctx, x + 8 + col * 16, y + 16 + row * 16, 15, 15, C.shade);
      for (const member of squad.members) {
        const unit = ask.unit(member.unitId);
        const mw = content.classes[unit.class].size * 16 - 1;
        const max = ask.stats(unit.id).hp;
        const px = x + 8 + member.col * 16;
        const py = y + 16 + member.row * 16;
        rect(ctx, px, py, mw, 15, C.panelLit);
        if (unit.hp > 0) frameIn(ctx, getPortrait(ask.portraitId(unit), { palette: unit.palette }), px, py, mw, 12, { scale: 0.25 });
        rect(ctx, px, py + 12, Math.round((mw * unit.hp) / max), 3, unit.hp * 2 <= max ? C.hpMid : C.hp);
        if (unit.id === squad.leaderId) outline(ctx, px, py, mw, 15, C.gold);
      }
    });
    ui.tip('formation', x + 8, y + 16, 48, 32, 'The front row is on top. The leader has a gold frame.');
    const info = ask.squad(selected);
    ui.side(entry.side, x + 62, y + 8, SIDE[entry.side].name);
    ui.text(squad.name, x + 75, y + 6, { color: C.gold, w: 128 });
    const doing = status(entry);
    // A long name loses "The", then all but its last part.
    const shorter = [doing, doing.replace(/^(Pursuing|Off to take) The /, '$1 '), doing.replace(/^(Off to take) .* of /, '$1 '), doing.replace(/^(Off to take) .* of the /, '$1 ')];
    ui.text(shorter.find((words) => textWidth(words, 'small') <= 142) ?? shorter.at(-1), x + 62, y + 20, { font: 'small', w: 142 });
    const beaten = Math.ceil(ask.beatenFor(entry));
    if (beaten) ui.text(`Beaten: no towns for ${plural(beaten, 'hour')}`, x + 62, y + 30, { font: 'small', color: C.info, w: 142, tip: 'A beaten squad needs a few hours before it can take a place. It can still march and fight.' });
    else ui.text(`${MOVES[info.move]}, ${alignmentWord(info.alignment).toLowerCase()}`, x + 62, y + 30, { font: 'small', color: C.dim, w: 142, tip: `Average alignment ${Math.round(info.alignment)} of 100.` });
    const { now, max } = ask.health(selected);
    ui.text(`Health ${now} of ${max}`, x + 62, y + 40, { font: 'small', color: C.dim, w: 142 });
    ui.button({ id: 'details', x: x + 60, y: y + 50, w: 70, h: 12, label: own ? 'Inspect' : 'Scout', font: 'small', style: 'plain', key: 'KeyI', showKey: false, tip: own ? 'See everyone in this squad.' : 'Look closely at who is in this squad.', onClick: () => open(app, scoutScene(app, selected)) });
    const right = x + 210;
    if (!own) {
      ui.block(entry.side === 'enemy' && entry.losses > 0 ? 'Shaken: one more defeat and they are finished. Pick one of your squads, then click this one to pursue it.' : 'Pick one of your squads, then click this one to pursue it. Ground and time of day matter as much as numbers.', right, y + 8, 156, { font: 'small', color: C.info, lines: 5 });
      return;
    }
        ui.choice({ id: 'tactic', x: right, y: y + 5, w: 182, h: 14, font: 'small', value: squad.tactic, onChange: (tactic) => act(app, { type: 'setTactic', squadId: selected, tactic }), options: TACTICS.map((t) => ({ value: t.id, label: t.short, tip: { title: t.name, text: t.text } })) });
    const cannotRecall = why(session.check({ type: 'recall', squadId: selected }));
    if (entry.path.length || entry.pursuing) flow.resumes.delete(selected);
    const resume = flow.resumes.get(selected);
    if (resume) {
      ui.button({
        id: 'resume', x: right, y: y + 22, w: 89, h: 17, font: 'small', label: 'March on', key: 'KeyG', style: 'primary', sfx: null, disabled: why(session.check(resume.command)),
        tip: { title: resume.targetId ? `After ${ask.squadData(resume.targetId)?.name ?? 'them'}` : `To ${resume.name}`, text: 'They were on their way there before they were pushed back.' },
        onClick: () => { if (act(app, resume.command)) playSfx(SFX.order); },
      });
    } else ui.button({ id: 'stop', x: right, y: y + 22, w: 89, h: 17, label: 'Halt', key: 'KeyX', disabled: entry.path.length ? why(session.check({ type: 'stop', squadId: selected })) : 'This squad is not marching.', onClick: () => act(app, { type: 'stop', squadId: selected }) });
    ui.button({ id: 'recall', x: right + 92, y: y + 22, w: 89, h: 17, label: 'Recall', key: 'KeyR', disabled: cannotRecall && 'Bring the squad to a base you hold first.', tip: 'Take this squad off the map. It stops costing money, and you can change it in Army.', onClick: () => act(app, { type: 'recall', squadId: selected }) });
    const here = entry.siteId && siteState(entry.siteId).owner === 'player' ? ask.siteDef(entry.siteId) : null;
    ui.button({ id: 'here', x: right, y: y + 42, w: 181, h: 17, label: here ? `See ${here.name}` : 'Not in a town', tip: here && content.rules.map.healPerHour[here.type] ? `While they stand still here, they heal ${content.rules.map.healPerHour[here.type]}% an hour.` : undefined, disabled: here ? false : 'March into a place you hold to trade or rest there.', onClick: () => pickSite(here.id) });
  }

  function sitePanel(ui) {
    const entry = ask.siteDef(site);
    const { owner } = siteState(site);
    const { x, y } = PANEL;
    panelFrame(ui);
    ui.icon(`site_${entry.type}_${owner}`, x + 7, y + 3, { size: 38, tip: SITES[entry.type][1] });
    ui.side(owner, x + 48, y + 8, SIDE[owner].name);
    ui.text(entry.name, x + 61, y + 6, { color: C.gold, w: 146 });
    const facts = [entry.income && `${ask.income(site)} gold a day`, entry.alignment !== undefined && `folk are ${alignmentWord(entry.alignment).toLowerCase()}`].filter(Boolean).join(', ');
    if (facts) ui.text(facts, x + 48, y + 30, { font: 'small', color: C.dim, w: 160, tip: entry.alignment === undefined ? undefined : `Alignment ${Math.round(entry.alignment)} of 100. A leader close to that is welcomed.` });
    const rank = ['great', 'good', 'poor'];
    const best = owner === 'player' ? undefined : Object.keys(session.game.squads).map((id) => ({ id, fit: ask.fit(id, site) })).filter(({ fit }) => fit).sort((a, b) => rank.indexOf(a.fit.grade) - rank.indexOf(b.fit.grade))[0];
    const about = entry.text ?? SITES[entry.type][1];
    ui.block(about, x + 8, y + 42, 232, { font: 'small', color: C.info });
    if (!best) ui.text(`${SITES[entry.type][0]}, ${holder(owner)}`, x + 48, y + 20, { font: 'small', w: 160 });
    else ui.text(`Best freed by ${ask.squadData(best.id).name}`, x + 48, y + 20, { font: 'small', color: C[FITS[best.fit.grade][2]], w: 160, tip: `${FITS[best.fit.grade][0]}: ${best.fit.income} gold a day. A leader whose alignment is close to the town's is welcomed, and brings more.` });
    const present_ = playerSquads().find((squad) => squad.siteId === site);
    const free = 'Free this place first.';
    const buttons = [];
    if (entry.type === 'base') buttons.push({ id: 'deployHere', label: 'Deploy a squad', style: 'primary', disabled: owner === 'player' ? false : 'You do not hold this base.', onClick: () => deploy(site) });
    const stock = ask.trade(site);
    if (stock.items.length || stock.hires.length) buttons.push({ id: 'trade', label: 'Trade', key: 'KeyT', disabled: owner !== 'player' ? free : present_ || entry.type === 'base' ? false : 'A squad of yours must stand here to trade.', onClick: () => open(app, shopScene(app, site)) });
    if (ask.revives(entry)) buttons.push({ id: 'revive', label: 'Revive the fallen', key: 'KeyV', disabled: owner !== 'player' ? free : Object.values(session.game.units).some((unit) => unit.hp <= 0) ? false : 'Nobody in the company has fallen.', onClick: () => open(app, reviveScene(app, site)) });
    if (!present_ && playerSquads().length) {
      buttons.push({
        id: 'send', label: 'Send a squad here', onClick() {
          const pick = playerSquads().find((squad) => !squad.path.length && squad.state === 'idle') ?? playerSquads()[0];
          select(pick.id);
          aiming = true;
          look(centre(entry));
          app.toasts.add(`${ask.squadData(pick.id).name} is chosen. Click ${entry.name} to send it, or press E for another squad.`, 'info');
        },
      });
    }
    buttons.slice(0, 3).forEach((button, i) => ui.button({ ...button, x: x + 246, y: y + 5 + i * 19, w: 146, h: 17 }));
    if (!buttons.length) ui.block(owner === 'player' ? 'It is yours. Nothing more to do here for now.' : 'March a squad in to take it.', x + 246, y + 10, 146, { font: 'small', color: C.dim });
  }

  function logLines(ui) {
    // The newest entries that fit in four rows, each in full.
    const lines = [];
    for (const { text, ...entry } of flow.log.filter((entry) => !entry.whispered).slice(-5).reverse()) {
      const rows = wrap(text, 'small', 326).map((row, i) => ({ ...entry, when: i ? '' : entry.when, text: row }));
      if (lines.length && lines.length + rows.length > 4) break;
      lines.unshift(...rows);
    }
    if (!lines.length) return;
    const h = lines.length * 11 + 4;
    const top = 358 - h;
    ui.hot({
      id: 'logLines', x: 4, y: top, w: 400, h, label: 'Log', focusable: false, tip: 'Open the full log', onClick: () => open(app, logScene(app)),
      draw(ctx, { hover }) {
        rect(ctx, 4, top, 400, h, hover ? 'rgba(42,36,52,0.92)' : 'rgba(13,10,20,0.75)');
        lines.forEach((entry, i) => {
          drawLine(ctx, entry.when, 9, top + 3 + i * 11, { font: 'small', color: C.faint, w: 60 });
          drawLine(ctx, entry.text, 72, top + 3 + i * 11, { font: 'small', color: { bad: C.bad, good: C.good, gold: C.gold }[entry.kind] ?? C.text, w: 330 });
        });
      },
    });
  }

  // ---------------------------------------------------------------- what to do next

  /** The most useful next step, from the state alone. */
  function tip() {
    const { text } = content.story;
    if (!state()) return { text: '' };
    const squads = playerSquads();
    if (!squads.length) return { text: text.tip_deploy, at: bases()[0]?.id };
    if (selected && mine(selected)) {
      const entry = state().deployed[selected];
      if (entry.routed) return { text: 'Nobody left in it can lead, so it walks home. Bring back anyone who can lead, and it stops and takes orders.' };
      if (entry.state === 'pushed') return { text: reason('squad_busy') };
      if (!entry.path.length) return { text: `Click where ${ask.squadData(selected).name} should go. Hold Shift to add a stop. Right click lets go.` };
    }
    if (!squads.some((entry) => entry.path.length)) {
      if (!known.has('move')) return { text: text.tip_move, at: squads[0].id };
      const idle = squads.find((entry) => entry.state === 'idle' && !entry.siteId);
      if (idle) return { text: `${ask.squadData(idle.id).name} is waiting for orders. Click it, then a place.`, at: idle.id };
    }
    if (clock.paused) return { text: known.has('move') ? 'The clock is stopped. Press Space, or Go, to let time run.' : text.tip_pause };
    if (!known.has('liberate')) return { text: text.tip_liberate };
    const now = ask.clock();
    if (!bases().some((base) => squads.some((entry) => entry.siteId === base.id))) return { text: text.tip_guard };
    if (now.night) return { text: text.tip_night };
    const others = [...(ask.hasPlace('temple') ? ['tip_temple'] : []), 'tip_reputation', 'tip_alignment', 'tip_rows', 'tip_promote', 'tip_cards'];
    return { text: text[others[Math.floor((now.day * 24 + now.hour) / 4) % others.length]] };
  }

  function hint(ui) {
    if (!settings.tips || notice || crowd.open) return;
    const { text, at } = tip();
    if (!text) return;
    const w = 280;
    const h = blockHeight(text, 'small', w - 26) + 7;
    // It takes the clicks, so that none reaches what it covers.
    ui.hot({
      id: 'hint', x: 4, y: 28, w, h, label: '', focusable: false, sfx: null,
      draw(ctx) {
        rect(ctx, 4, 28, w, h, 'rgba(13,10,20,0.82)');
        rect(ctx, 4, 28, 2, h, C.gold);
      },
    });
    ui.block(text, 12, 32, w - 26, { font: 'small' });
    ui.button({ id: 'hideTips', x: w - 9, y: 29, w: 12, h: 12, label: 'x', font: 'small', style: 'plain', tip: 'Hide hints. You can bring them back in Options.', onClick: () => { settings.tips = false; app.storage.saveSettings(settings); } });
    if (!at) return;
    ui.paint((ctx) => {
      const p = toScreen(state().deployed[at] ?? centre(ask.siteDef(at)));
      if (!inView(p.x, p.y)) return;
      const bob = Math.round(Math.sin(ui.time * 5) * 3);
      rect(ctx, p.x - 4, p.y - 53 + bob, 8, 9, C.ink);
      rect(ctx, p.x - 3, p.y - 52 + bob, 6, 8, C.gold);
      for (let i = 0; i < 7; i++) rect(ctx, p.x - 7 + i, p.y - 44 + i + bob, 14 - i * 2, 1, C.gold);
    });
  }

  function noticeBox(ui) {
    const w = 300;
    const h = blockHeight(notice.text, 'body', w - 24) + (notice.back ? 64 : 42);
    const { x, y } = spotFor(w, h);
    const { kind } = notice;
    ui.hot({
      id: 'noticePanel', x, y, w, h, label: '', focusable: false, sfx: SFX.deny, onClick: nudge,
      draw(ctx) {
        windowFrame(ctx, x, y, w, h);
        rect(ctx, x + 3, y + 3, 3, h - 6, { bad: C.bad, good: C.good }[kind] ?? C.info);
      },
    });
    ui.block(notice.text, x + 14, y + 9, w - 24);
    const { back } = notice;
    if (back) {
      ui.button({
        id: 'fallBack', x: x + 14, y: y + h - 49, w: w - 22, h: 19, label: backTo(back.site), key: 'KeyG', sfx: SFX.order, tip: 'The squad goes to the nearest place you hold, to rest.',
        onClick: () => { if (act(app, back.command)) dismiss(); },
      });
    }
    ui.text(notice.squadId ? 'Click where they should go next, or:' : 'The clock is stopped.', x + 14, y + h - 21, { font: 'small', color: C.dim, w: 184 });
    ui.button({ id: 'continue', x: x + w - 104, y: y + h - 26, w: 96, h: 19, label: 'Carry on', key: ['Enter', 'NumpadEnter'], style: 'primary', onClick: dismiss });
    nudged(ui, x + w - 104, y + h - 26, 96);
  }

  /** Squads on one spot stand side by side, so each can be seen and clicked. */
  function spread(dt) {
    const left = Object.values(state().deployed).sort((a, b) => (a.side === 'player' ? 0 : 1) - (b.side === 'player' ? 0 : 1) || a.id.localeCompare(b.id));
    for (const id of fan.keys()) if (!state().deployed[id]) fan.delete(id);
    while (left.length) {
      const group = [left.shift()];
      for (let i = 0; i < left.length; i++) {
        if (group.some((one) => Math.hypot(one.x - left[i].x, one.y - left[i].y) * TILE < 13)) {
          group.push(...left.splice(i, 1));
          i = -1;
        }
      }
      const gap = Math.min(26, 96 / group.length);
      const middle = group.reduce((sum, one) => sum + one.x, 0) / group.length;
      group.forEach((one, i) => {
        const goal = group.length === 1 ? 0 : (middle - one.x) * TILE + (i - (group.length - 1) / 2) * gap;
        const was = fan.get(one.id)?.x ?? goal;
        fan.set(one.id, { x: Math.abs(goal - was) < 1 ? goal : was + (goal - was) * Math.min(1, dt * 10), group: group.map(({ id }) => id) });
      });
    }
  }
  function tokenAt(entry) {
    const at = toScreen(entry);
    return { x: Math.round(at.x + (fan.get(entry.id)?.x ?? 0)), y: at.y };
  }

  /** Below the lines that count down a siege. */
  function noticeTop() {
    return 30 + ask.sieges().length * 22;
  }
  /** Where the notice is. It stays put for as long as it keeps its size. */
  function spotFor(w, h) {
    if (notice.spot?.h !== h) notice.spot = { ...roomFor(w, h), h };
    return notice.spot;
  }
  /** Where a notice hides the fewest towns and squads, once the camera has stopped. */
  function roomFor(w, h) {
    const shift = { x: cam.x - (cam.tx ?? cam.x), y: cam.y - (cam.ty ?? cam.y) };
    const things = [...visibleSites().map((entry) => ({ ...toScreen(centre(entry)), weight: notice.siteId === entry.id ? 50 : 3 })), ...Object.values(state().deployed).map((entry) => ({ ...toScreen(entry), weight: entry.id === notice.squadId ? 4 : 2 }))]
      .map(({ x, y, weight }) => ({ x: x + shift.x, y: y + shift.y, weight }));
    const top = noticeTop();
    let best = null;
    const heights = [top, PANEL.y - h - 6, top + 40, top + 90].filter((at) => at >= top && at + h < PANEL.y);
    // One too tall for the map still has to be read and answered, so it may cover what lies below.
    if (!heights.length) heights.push(Math.max(0, Math.min(top, 358 - h)));
    for (const y of heights) {
      for (const x of [104, 6, VIEW.x + VIEW.w - w - 6]) {
        const hidden = things.reduce((sum, at) => sum + (at.x > x - 18 && at.x < x + w + 18 && at.y > y - 12 && at.y < y + h + 26 ? at.weight : 0), 0);
        if (!best || hidden < best.hidden) best = { x, y, hidden };
      }
    }
    return best;
  }

  /** A click on the notice itself does nothing, so point at what does. */
  function nudge() {
    notice.nudge = performance.now();
  }
  function nudged(ui, x, y, w) {
    const since = performance.now() - (notice.nudge ?? -Infinity);
    if (since < 900 && Math.floor(since / 150) % 2 === 0) ui.paint((ctx) => { outline(ctx, x - 2, y - 2, w + 4, 23, '#ffffff'); outline(ctx, x - 3, y - 3, w + 6, 25, C.gold); });
  }
}
