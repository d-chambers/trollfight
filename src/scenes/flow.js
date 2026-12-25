// Decides which screen is showing, turns simulation events into log lines and sounds, and saves the game.
import { playSfx } from '../audio/index.js';
import * as sim from '../sim/index.js';
import { open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { LOAD_REASONS, plural, signed } from '../ui/words.js';

/**
 * @param {any} app
 * @param {Record<string, () => any>} make  scene factories by name: camp map battle dialogue questionnaire victory defeat ending title
 */
export function createFlow(app, make) {
  const { content, session, storage, toasts } = app;
  let warned = false;
  let previousActivity = null;
  let founding = false;

  const flow = {
    /** Notifications of this session, newest last. @type {{when: string, text: string, kind: string, at?: {x: number, y: number}}[]} */
    log: [],
    /** Things the map must stop and show, oldest first. */
    cues: [],
    /** Battle events not yet played, and the summary once it ends. */
    battle: { events: [], input: null, before: {}, ended: null, extras: [] },

    // ---------------------------------------------------------------- starting

    newGame(options) {
      session.start(sim.createGame(content, options));
      flow.begin();
    },
    begin() {
      flow.log = [];
      flow.cues = [];
      flow.battle = { events: [], input: null, before: {}, ended: null, extras: [] };
      previousActivity = null;
      toasts.clear();
      flow.pump();
      flow.sync(true);
    },
    title() {
      app.scenes.replace(make.title());
    },

    // ---------------------------------------------------------------- saves

    saveOptions: { version: sim.SAVE_VERSION, migrations: sim.migrations, validate: (data) => sim.validateGame(content, data) },

    save(slot) {
      const { game } = session;
      const result = storage.save(slot, {
        version: sim.SAVE_VERSION,
        data: game,
        meta: {
          leaderName: game.leaderName,
          mapId: game.map?.id ?? null,
          day: game.map ? app.ask.clock().day : 1,
          reputation: Math.round(game.reputation),
          activity: session.activity(),
        },
      });
      if (!result.ok && (!warned || !['auto', 'checkpoint'].includes(slot))) {
        warned = true;
        toasts.add(LOAD_REASONS[result.reason], 'bad');
      }
      return result.ok;
    },
    load(slot) {
      const result = storage.load(slot, flow.saveOptions);
      if (!result.ok) {
        toasts.add(LOAD_REASONS[result.reason], 'bad');
        return false;
      }
      session.start(result.data);
      flow.begin();
      if (result.recovered) toasts.add('That save was damaged, so an older copy of it was loaded.', 'bad');
      return true;
    },

    // ---------------------------------------------------------------- events

    note(text, kind = 'info', at) {
      const { game } = session;
      let when = 'Camp';
      if (game.map) {
        const { day, hour } = app.ask.clock();
        when = `Day ${day} ${String(hour).padStart(2, '0')}:00`;
      }
      flow.log.push({ when, text, kind, at });
      if (flow.log.length > 200) flow.log.shift();
    },

    /** Handle everything the simulation has reported since last time. */
    pump() {
      const events = session.takeEvents();
      let liberation = null;
      let save = false;
      // The starting army needs no welcome.
      founding = events.some((event) => event.type === 'leaderChosen');
      for (const [i, event] of events.entries()) {
        // The day's income names its own sum.
        if (event.type === 'gold' && [events[i - 1], events[i + 1]].some((near) => near?.type === 'income')) continue;
        const handler = handlers[event.type];
        if (liberation && ['cardDrawn', 'reputation', 'gold', 'item', 'recruited', 'siteFound', 'levelUp'].includes(event.type)) liberation.events.push(event);
        const did = handler?.(event);
        if (did?.liberation) liberation = did.liberation;
        if (did?.save) save = true;
      }
      const activity = session.activity();
      if (activity === 'camp' && previousActivity !== 'camp' && previousActivity !== null) save = true;
      previousActivity = activity;
      if (save) flow.save('auto');
      return events.length;
    },

    // ---------------------------------------------------------------- routing

    /** Show the screens the game's state calls for. Only call when one of those screens is on top. */
    sync(fresh = false) {
      const activity = session.activity();
      if (!activity) return;
      const { game } = session;
      let base = 'camp';
      if (game.leaderType === null) base = 'questionnaire';
      else if (game.map) base = 'map';
      else if (game.ending) base = 'ending';
      const want = [base];
      // A tutorial scene can interrupt a battle; the battle stays underneath.
      if (game.map?.battle) want.push('battle');
      if (['dialogue', 'victory', 'defeat'].includes(activity)) want.push(activity);
      const have = app.scenes.names;
      let same = 0;
      while (!fresh && same < want.length && have[same] === want[same]) same++;
      if (same === want.length && have.length === want.length) return;
      if (same === 0) {
        app.scenes.replace(make[base]());
        same = 1;
      }
      while (app.scenes.names.length > same) app.scenes.pop();
      for (const name of want.slice(same)) open(app, make[name]());
    },
    /** After any command from a story screen: play the consequences and move on. */
    advance() {
      flow.pump();
      flow.sync();
    },
  };

  const unitName = (id) => app.ask.unit(id)?.name ?? 'Someone';
  const squadName = (id) => app.ask.squadData(id)?.name ?? 'A squad';
  const siteName = (id) => app.ask.siteDef(id)?.name ?? 'a site';
  const siteAt = (id) => {
    const def = app.ask.siteDef(id);
    return def && { x: def.x + 0.5, y: def.y + 0.5 };
  };
  const squadAt = (id) => {
    const found = app.ask.deployed(id);
    return found ? { x: found.x, y: found.y } : undefined;
  };
  /** Log it, and stop the map to point at it. */
  function notice(text, kind, at, sfx) {
    flow.note(text, kind, at);
    flow.cues.push({ type: 'notice', text, kind, at });
    if (sfx) playSfx(sfx);
  }
  const inBattle = () => session.activity() === 'battle' || flow.battle.input !== null;
  const tell = (text, kind, iconId) => {
    flow.note(text, kind);
    if (!inBattle()) toasts.add(text, kind, iconId);
  };

  const handlers = {
    mapStarted() {
      flow.log = [];
      flow.cues = [];
      flow.save('checkpoint');
      return { save: true };
    },
    mapWon: () => ({ save: true }),
    dawn({ day }) {
      flow.note(`Dawn of day ${day}.`);
      playSfx(SFX.dawn);
      return { save: true };
    },
    dusk() {
      flow.note('Night falls. The risen grow stronger.', 'bad');
      playSfx(SFX.dusk);
    },
    income({ amount, upkeep }) {
      const net = amount - upkeep;
      tell(`Towns paid ${amount} gold${upkeep ? `, squads cost ${upkeep}: ${signed(net)}` : ''}.`, net >= 0 ? 'gold' : 'bad', 'gold');
    },
    deployed({ squadId, side, x, y }) {
      if (side === 'player') {
        flow.note(`${squadName(squadId)} marches out.`, 'info', { x, y });
      } else if (session.game.map.tick > 0) flow.note(`${squadName(squadId)} has been sighted.`, 'bad', { x, y });
    },
    arrived({ squadId, siteId }) {
      const squad = app.ask.deployed(squadId);
      if (squad?.side !== 'player') return;
      notice(`${squadName(squadId)} has arrived${siteId ? ` at ${siteName(siteId)}` : ''}.`, 'info', { x: squad.x, y: squad.y }, SFX.arrive);
      flow.cues.at(-1).squadId = squadId;
    },
    recalled({ squadId }) {
      flow.note(`${squadName(squadId)} returns to base.`);
    },
    squadLost({ squadId, side }) {
      const name = squadName(squadId);
      if (side === 'player') notice(`Everyone in ${name} has fallen. They are carried home. A temple can bring them back.`, 'bad', squadAt(squadId), SFX.lost);
      else flow.note(`${name} has been destroyed.`, 'good');
    },
    siteTaken({ siteId, side, squadId, liberated }) {
      const at = siteAt(siteId);
      if (side === 'enemy') return void notice(`The Parade has taken ${siteName(siteId)}.`, 'bad', at, SFX.siteLost);
      if (side !== 'player') return;
      if (!liberated) {
        flow.note(`${siteName(siteId)} is ours again.`, 'good', at);
        toasts.add(`${siteName(siteId)} is ours again.`, 'good');
        playSfx(SFX.siteTaken);
        return;
      }
      flow.note(`${siteName(siteId)} is free.`, 'good', at);
      const cue = { type: 'liberation', siteId, squadId, at, events: [] };
      flow.cues.push(cue);
      return { liberation: cue };
    },
    siteFound({ siteId }) {
      notice(`Your scouts found ${siteName(siteId)}.`, 'good', siteAt(siteId), SFX.found);
    },
    cardDrawn({ cardId }) {
      flow.note(`Pell draws ${content.cards[cardId].name}.`, 'gold');
    },
    battleStarted({ input }) {
      const before = {};
      for (const unit of [...input.left.units, ...input.right.units]) {
        const real = app.ask.unit(unit.id);
        before[unit.id] = { hp: unit.hp, alignment: real?.alignment ?? unit.alignment, level: unit.level };
      }
      flow.battle = { events: [], input, before, ended: null, extras: [], name: `${input.left.name} met ${input.right.name}` };
    },
    battle({ event }) {
      flow.battle.events.push(event);
    },
    battleEnded(event) {
      flow.battle.ended = event;
      const { winner } = event.result;
      const text = winner === 'draw' ? 'neither side gave way' : winner === 'left' ? 'we won' : 'we were driven back';
      flow.note(`${flow.battle.name}: ${text}.`, winner === 'left' ? 'good' : winner === 'right' ? 'bad' : 'info', squadAt(flow.battle.input?.left.squadId));
      return { save: true };
    },
    levelUp({ unitId, level }) {
      if (!session.game.units[unitId]) return;
      tell(`${unitName(unitId)} reaches level ${level}.`, 'good');
    },
    promoted({ unitId, to }) {
      tell(`${unitName(unitId)} is now a ${content.classes[to].name}.`, 'good');
      playSfx(SFX.promote);
    },
    unitDied({ unitId }) {
      const { game } = session;
      if (!game.units[unitId]) return;
      if (unitId === game.leaderId && game.map) {
        // Players of the genre may take this for the end, so say plainly that it is not.
        const hour = String(content.rules.map.leaderReturnHour).padStart(2, '0');
        notice(`${unitName(unitId)} is down, but not dead. They are carried home and stand up again at ${hour}:00. The map is only lost if the base falls, so hold the base.`, 'bad');
        flow.cues.at(-1).must = true;
        return;
      }
      tell(content.story.text.unit_lost.replace('{unit}', unitName(unitId)), 'bad');
    },
    unitRevived({ unitId }) {
      tell(`${unitName(unitId)} is back on their feet.`, 'good');
      playSfx(SFX.revive);
    },
    recruited({ unitId }) {
      if (founding) return;
      tell(`${unitName(unitId)} joins the company. Look for them in reserve.`, 'good');
      playSfx(SFX.recruit);
    },
    left({ name }) {
      tell(`${name} has left the company.`, 'bad');
    },
    reputation({ amount, value }) {
      tell(`Reputation ${signed(Math.round(amount))}, now ${Math.round(value)}.`, amount > 0 ? 'good' : 'bad', 'reputation');
    },
    gold({ amount }) {
      // Buying, hiring and wages already say what they cost.
      if (amount > 0 && ['dialogue', 'march'].includes(session.activity())) tell(`Received ${amount} gold.`, 'gold', 'gold');
    },
    item({ itemId, count }) {
      if (count > 0 && session.activity() !== 'camp') tell(`Received ${count > 1 ? `${count} x ` : ''}${content.items[itemId].name}.`, 'gold', itemId);
    },
    message({ text }) {
      notice(text.replaceAll('{leader}', session.game.leaderName), 'info');
    },
  };

  flow.deadCount = () => plural(Object.values(session.game.units).filter((unit) => unit.hp <= 0).length, 'fallen unit');
  return flow;
}
