// Decides which screen is showing, turns simulation events into log lines and sounds, and says when to autosave.
import { playSfx } from '../audio/index.js';
import * as sim from '../sim/index.js';
import { open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { plural, signed } from '../ui/words.js';
import { createSaving } from './saving.js';
import { createWhispers } from './whispers.js';

const noBattle = () => ({ events: [], input: null, before: {}, ended: null, extras: [] });

/** Messages from the map that speak of the player: the base, whoever leads, or the King on his feet. */
const MANY_CARDS = 5; // so many in hand, and they may not know what cards are for
const URGENT = /\b(your base|the base|the reeve|the King|find you)\b/i;

/**
 * @param {any} app
 * @param {Record<string, () => any>} make  scene factories by name: camp map battle dialogue questionnaire victory defeat ending title
 */
export function createFlow(app, make) {
  const { content, session, toasts } = app;
  let previousActivity = null;
  let founding = false;
  let reminded = false; // of the cards they hold
  let risen = 0; // how many got up at once

  const flow = {
    /** Notifications of this session, newest last. @type {{when: string, text: string, kind: string, at?: {x: number, y: number}}[]} */
    log: [],
    /** Things the map must stop and show, oldest first. */
    cues: [],
    /** News that does not stop the map. */
    whispers: createWhispers(),
    /** Bases whose warning was told quietly, because somebody stood there. */
    hushed: new Set(),
    /** Whoever fought last. For a moment after the battle the map runs slowly for them. */
    fought: null,
    /** Interrupted marches that can be taken up again, by squad. */
    resumes: new Map(),
    /** The last daily sum, shown beside the gold for a moment. */
    payday: null,
    /** Battle events not yet played, and the summary once it ends. */
    battle: noBattle(),
    /** A battle that began before the player had seen how the last one ended. */
    nextBattle: null,

    // ---------------------------------------------------------------- starting

    ...createSaving(app, () => flow.begin()),
    begin() {
      flow.hushed.clear();
      warned.clear();
      flow.log = [];
      flow.whispers.clear();
      flow.resumes.clear();
      flow.cues = [];
      flow.battle = noBattle();
      flow.nextBattle = null;
      previousActivity = null;
      toasts.clear();
      flow.pump();
      flow.sync(true);
    },
    title() {
      session.end();
      app.scenes.replace(make.title());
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

    /** News worth a line in the corner, while time runs on. */
    whisper(text, kind, at, more = {}) {
      flow.note(text, kind, at);
      flow.log.at(-1).whispered = true; // already on the map in a line of its own
      flow.whispers.add({ text, kind, at, ...more });
    },
    /** Danger: stop the map and point at it. */
    alert(text, at, more = {}) {
      notice(text, 'bad', at, SFX.alarm);
      Object.assign(flow.cues.at(-1), more);
    },

    /** Handle everything the simulation has reported since last time. */
    pump() {
      const events = session.takeEvents();
      let liberation = null;
      let save = false;
      // The starting army needs no welcome.
      founding = events.some((event) => event.type === 'leaderChosen');
      risen = events.filter((event) => event.type === 'unitRevived').length;
      for (const [i, event] of events.entries()) {
        // The day's income names its own sum.
        if (event.type === 'gold' && [events[i - 1], events[i + 1]].some((near) => near?.type === 'income')) continue;
        const handler = handlers[event.type];
        if (liberation && ['cardDrawn', 'reputation', 'gold', 'item', 'recruited', 'siteFound', 'levelUp', 'freed', 'stronghold'].includes(event.type)) liberation.events.push(event);
        const did = handler?.(event);
        if (did?.liberation) liberation = did.liberation;
        if (did?.save) save = true;
      }
      const activity = session.activity();
      if (activity === 'camp' && previousActivity !== 'camp' && previousActivity !== null) save = true;
      previousActivity = activity;
      if (save) flow.autosave();
      return events.length;
    },

    // ---------------------------------------------------------------- routing

    /** Show the screens the game's state calls for. Only call when one of those screens is on top. */
    sync(fresh = false) {
      skipLearnt();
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
    /** The player has seen how the battle ended. The map shows what came of it, and then whatever is next. */
    leaveBattle() {
      flow.fought = flow.battle.input?.left.squadId ?? null;
      flow.battle = flow.nextBattle ?? noBattle();
      flow.nextBattle = null;
      app.scenes.pop();
    },
    /** After any command from a story screen: play the consequences and move on. */
    advance() {
      flow.pump();
      flow.sync();
    },
  };

  const sent = () => Object.values(session.game.map?.deployed ?? {}).filter((squad) => squad.side === 'player');
  /** Lessons about something to do, and how to tell that it has been done. */
  const learnt = {
    tut_deploy: () => sent().length > 0,
    tut_move: () => sent().some((squad) => squad.path.length > 0),
  };
  function skipLearnt() {
    for (let id = session.game?.dialogue?.sceneId; learnt[id]?.(); id = session.game.dialogue?.sceneId) {
      while (session.game.dialogue?.sceneId === id) session.issue({ type: 'dialogueNext' });
      flow.pump();
    }
  }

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
  /** Where squads were going when a battle stopped them, so a squad that is pushed back can take it up again. */
  const plans = new Map();
  /** When each message was last told, in ticks. */
  const warned = new Map();
  function rememberPlan(squadId) {
    const squad = app.ask.deployed(squadId);
    const to = squad?.path.at(-1);
    if (squad?.pursuing) plans.set(squadId, { targetId: squad.pursuing });
    else if (to) plans.set(squadId, { to: { x: to.x, y: to.y } });
  }
  /** The order that takes up an interrupted march again, or null. */
  function resumeOf(squadId) {
    const plan = plans.get(squadId);
    plans.delete(squadId);
    if (!plan) return null;
    const { targetId, to } = plan;
    if (targetId) return app.ask.deployed(targetId) ? { targetId, command: { type: 'pursue', squadId, targetId } } : null;
    const site = app.ask.mapDef().sites.find((entry) => session.game.map.sites[entry.id].found && Math.hypot(entry.x + 0.5 - to.x, entry.y + 0.5 - to.y) < 0.6);
    return { name: site?.name.replace(/^The /, '') ?? 'where they were going', command: { type: 'move', squadId, to } };
  }
  /** Whether somebody has something to say in the scene that is about to be shown. */
  function speaks(who) {
    const scene = session.activity() === 'dialogue' && content.story.scenes[session.game.dialogue.sceneId];
    return Boolean(scene) && Object.values(scene.nodes).some(({ lines = [] }) => lines.some(({ speaker }) => speaker === who));
  }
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
      flow.hushed.clear();
      plans.clear();
      warned.clear();
      flow.resumes.clear();
      flow.fought = null;
      flow.whispers.clear();
      flow.log = [];
      flow.cues = [];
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
      const told = `Towns paid ${amount} gold${upkeep ? `, squads cost ${upkeep}: ${signed(net)}` : ''}.`;
      flow.payday = { text: `+${amount} -${upkeep}`, told, net, left: 8 };
      flow.note(told, net >= 0 ? 'gold' : 'bad');
    },
    deployed({ squadId, side, x, y }) {
      if (side === 'player') {
        flow.note(`${squadName(squadId)} marches out.`, 'info', { x, y });
      } else if (session.game.map.tick > 0) flow.note(`${squadName(squadId)} has been sighted.`, 'bad', { x, y });
    },
    arrived({ squadId, siteId }) {
      const squad = app.ask.deployed(squadId);
      if (squad?.side !== 'player') return;
      flow.whisper(`${squadName(squadId)} has arrived${siteId ? ` at ${siteName(siteId)}` : ''}.`, 'info', { x: squad.x, y: squad.y }, { squadId });
      playSfx(SFX.arrive);
    },
    ready({ squadId }) {
      const squad = app.ask.deployed(squadId);
      if (!squad) return;
      const resume = resumeOf(squadId);
      if (resume) flow.resumes.set(squadId, resume);
      else flow.resumes.delete(squadId);
      flow.whisper(`${squadName(squadId)} was pushed back, and can take orders again.${squad.captureTick > session.game.map.tick ? ` It cannot take a town for ${plural(Math.ceil(app.ask.beatenFor(squad)), 'more hour')}.` : ''}`, 'info', { x: squad.x, y: squad.y }, { squadId });
      playSfx(SFX.arrive);
    },
    recalled({ squadId, reason }) {
      plans.delete(squadId);
      flow.resumes.delete(squadId);
      const name = squadName(squadId);
      const why = {
        no_leader: `${name} is home and off the map, because nobody left standing can lead it. Give it a leader in Army, then deploy it again.`,
        no_base: `${name} is off the map: it had nobody to lead it, and no base to go to. Give it a leader in Army, then deploy it again.`,
        story: `${name} has left the map. Deploy it again when you need it.`,
      }[reason];
      if (why) notice(why, 'bad', undefined, SFX.lost);
      else flow.note(`${name} returns to base.`);
    },
    squadLost({ squadId, side, name = squadName(squadId), reason }) {
      if (side === 'player') {
        plans.delete(squadId);
        flow.resumes.delete(squadId);
        if (reason === 'story') notice(`${name} is off the map: nobody is left in it.`, 'bad', undefined, SFX.lost);
        else notice(`Everyone in ${name} has fallen. They are carried home. ${app.ask.wayBack()}`.trim(), 'bad', squadAt(squadId), SFX.lost);
      } else flow.note({
        broke: `${name} gives up, and leaves the map for good.`, // the result says why
        no_base: `${name} has nowhere left to run to, and leaves the map for good.`,
        commander_fell: `${name} breaks up: its commander is beaten.`,
        story: `${name} has left the map.`,
      }[reason] ?? `${name} has been destroyed.`, 'good');
    },
    leaderChanged({ squadId, side, unitId, formerId }) {
      if (side !== 'player') return;
      const fell = app.ask.unit(formerId)?.hp <= 0;
      flow.note(`${unitName(unitId)} leads ${squadName(squadId)} ${fell ? `now that ${unitName(formerId)} has fallen` : 'again'}.`, 'info', squadAt(squadId));
    },
    rallied({ squadId }) {
      flow.whisper(`${squadName(squadId)} has a leader again, and waits for orders.`, 'good', squadAt(squadId), { squadId });
    },
    siteTaken({ siteId, side, squadId, liberated }) {
      const at = siteAt(siteId);
      if (side === 'enemy') {
        flow.whisper(`The Parade has taken ${siteName(siteId)}.`, 'bad', at, { siteId });
        playSfx(SFX.siteLost);
        return;
      }
      if (side !== 'player') return;
      if (!liberated) {
        flow.note(`${siteName(siteId)} is ours again.`, 'good', at);
        toasts.add(`${siteName(siteId)} is ours again.`, 'good');
        playSfx(SFX.siteTaken);
        return;
      }
      flow.note(`${siteName(siteId)} is free.`, 'good', at);
      flow.whispers.drop(squadId); // it has arrived, as the window will say
      const cue = { type: 'liberation', siteId, squadId, at, events: [] };
      flow.cues.push(cue);
      return { liberation: cue };
    },
    siege({ siteId, squadId, losesMap = true }) {
      const at = siteAt(siteId);
      flow.note(`${squadName(squadId)} is taking ${siteName(siteId)}. Drive them off, or ${losesMap ? 'the map is lost' : 'it falls'}.`, 'bad', at);
      flow.cues.push({ type: 'siege', siteId, squadId, losesMap, at, kind: 'bad', must: true });
    },
    stronghold({ siteId }) {
      flow.note(`${siteName(siteId)} was their headquarters. No more of them will come, and none can rest.`, 'good', siteAt(siteId));
    },
    pursuitEnded({ squadId, targetId, reason, takes }) {
      if (takes) return; // they walk on into the town, as their orders were
      const who = app.ask.squadData(targetId)?.name ?? 'the squad they were after';
      flow.whisper(`${squadName(squadId)} ${reason === 'gone' ? `has nobody left to pursue: ${who === 'the squad they were after' ? 'the enemy is' : `${who} is`} gone` : `cannot get any closer to ${who}`}.`, 'info', squadAt(squadId), { squadId });
      playSfx(SFX.arrive);
    },
    routeLost({ squadId }) {
      plans.delete(squadId);
      notice(`${squadName(squadId)} has lost whoever carried them, and there is no way on foot to where they were going. They have stopped.`, 'bad', squadAt(squadId), SFX.lost);
      flow.cues.at(-1).squadId = squadId;
    },
    siteFound({ siteId }) {
      flow.whisper(`Your scouts found ${siteName(siteId)}.`, 'good', siteAt(siteId), { siteId });
      playSfx(SFX.found);
    },
    cardDrawn({ cardId }) {
      flow.note(`Pell draws ${content.cards[cardId].name}.`, 'gold');
      const { length } = session.game.cards;
      if (length < MANY_CARDS || reminded) return;
      reminded = true;
      tell(`You hold ${length} cards. Watch a battle and press Tarot to play one: each battle takes one.`, 'gold');
    },
    battleStarted({ input }) {
      rememberPlan(input.left.squadId);
      const before = {};
      for (const unit of [...input.left.units, ...input.right.units]) {
        const real = app.ask.unit(unit.id);
        before[unit.id] = { hp: unit.hp, alignment: real?.alignment ?? unit.alignment, level: unit.level };
      }
      const battle = { ...noBattle(), input, before, name: `${input.left.name} met ${input.right.name}` };
      // The simulation goes straight from one battle to the next. The player first sees the result.
      if (flow.battle.ended) flow.nextBattle = battle;
      else flow.battle = battle;
    },
    battle({ event }) {
      flow.battle.events.push(event);
    },
    battleEnded(event) {
      flow.battle.ended = event;
      // A marshal beaten for good is a triumph, whatever the damage says.
      const foe = flow.battle.input?.right;
      const beaten = foe && event.gone.right && app.ask.mapDef().enemies.some((entry) => entry.id === foe.squadId && entry.boss);
      if (beaten) flow.battle.triumph = { name: foe.units.find((unit) => unit.id === foe.leaderId)?.name ?? foe.name, won: session.game.map.status === 'won' };
      const { winner } = event.result;
      const text = beaten ? `${flow.battle.triumph.name} is beaten` : winner === 'draw' ? 'neither side gave way' : winner === 'left' ? 'we won' : 'we were driven back';
      flow.note(`${flow.battle.name}: ${text}.`, winner === 'left' || beaten ? 'good' : winner === 'right' ? 'bad' : 'info', squadAt(flow.battle.input?.left.squadId));
      return { save: true };
    },
    levelUp({ unitId, level }) {
      if (!session.game.units[unitId]) return;
      tell(`${unitName(unitId)} reaches level ${level}${!app.ask.canRise(unitId) ? '' : app.ask.isOut(unitId) ? ' and can be promoted once their squad is off the map' : ' and can be promoted, in Army'}.`, 'good');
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
        const back = content.rules.map.leaderReturnHour;
        const hour = String(back).padStart(2, '0');
        const day = app.ask.clock().hour >= back ? 'tomorrow' : 'today';
        notice(`${unitName(unitId)} is down, but not dead. They are carried home and stand up again ${day} at ${hour}:00. The map is only lost if the base falls, so hold the base.`, 'bad');
        flow.cues.at(-1).must = true;
        return;
      }
      tell(`${unitName(unitId)} is laid out. ${app.ask.wayBack()}`.trim(), 'bad');
    },
    unitRevived({ unitId }) {
      const { hp } = app.ask.unit(unitId);
      const full = app.ask.stats(unitId).hp;
      if (risen > 1) {
        // One line for them all.
        flow.note(`${unitName(unitId)} is back on their feet.`, 'good');
        toasts.add(`${risen} trolls are back on their feet. Let them rest before a fight.`, 'good');
        playSfx(SFX.revive);
        return;
      }
      tell(`${unitName(unitId)} is back on their feet, with ${hp} of ${full} health.${hp < full * 0.75 ? ' Let them rest before a fight.' : ''}`, 'good');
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
    reputation({ amount, value, cause, siteId, cardId, itemId }) {
      const why = {
        site_lost: () => `the Parade holds ${siteName(siteId)}`,
        site_retaken: () => `${siteName(siteId)} is ours again`,
        site_freed: () => `how folk in ${siteName(siteId)} took to us`,
        deadline: () => 'folk think this map is taking too long',
        unpaid: () => 'we could not pay the squads',
        leader_fell: () => `${session.game.leaderName} fell`,
        card: () => `the card ${content.cards[cardId].name}`,
        item: () => content.items[itemId].name,
        talk: () => 'what we chose',
        map_won: () => 'we won here',
        story: () => 'word of it has gone round',
      }[cause]?.();
      tell(`Reputation ${signed(Math.round(amount))}, now ${Math.round(value)}${why ? `: ${why}` : ''}.`, amount > 0 ? 'good' : 'bad', 'reputation');
    },
    gold({ amount }) {
      // Buying, hiring and wages already say what they cost.
      if (amount > 0 && ['dialogue', 'march'].includes(session.activity())) tell(`Received ${amount} gold.`, 'gold', 'gold');
    },
    item({ itemId, count }) {
      if (count > 0 && session.activity() !== 'camp') tell(`Received ${content.items[itemId].name}${count > 1 ? ` x${count}` : ''}.`, 'gold', itemId);
    },
    message({ text }) {
      const told = text.replaceAll('{leader}', session.game.leaderName);
      // Somebody already stands where the danger is, so there is nothing to decide.
      const watched = session.game.map && app.ask.mapDef().sites.find((site) => site.type === 'base' && text.includes(site.name) && app.ask.guard(site.id));
      // The same warning again within half a day is no news.
      const now = session.game.map?.tick ?? 0;
      const again = now - (warned.get(told) ?? -Infinity) < 12 * content.rules.ticksPerHour;
      if (watched) {
        flow.hushed.add(watched.id);
        warned.delete(told); // if they leave, it is news once more
        flow.whisper(told, 'info', siteAt(watched.id), { siteId: watched.id });
        return;
      }
      warned.set(told, now);
      if (again) return void flow.whisper(told, 'info');
      // Only what is about to happen to the player stops the clock. Other news is a quiet line that leads to the place.
      const named = session.game.map ? app.ask.mapDef().sites.filter((site) => told.includes(site.name.replace(/^The /, ''))) : [];
      const ofOurs = named.some((site) => site.type === 'base' && session.game.map.sites[site.id].owner === 'player');
      if (!ofOurs && !URGENT.test(told)) {
        const place = named.find((site) => session.game.map.sites[site.id].found);
        return void flow.whisper(told, 'info', place && siteAt(place.id), place && { siteId: place.id });
      }
      // The King comes to say it himself in a moment.
      if (/\bthe King\b/i.test(told) && speaks('white_king')) return void flow.whisper(told, 'info');
      for (const { id } of named) flow.hushed.delete(id); // told aloud now; other bases still count on their guard
      notice(told, 'info');
    },
  };

  flow.deadCount = () => plural(Object.values(session.game.units).filter((unit) => unit.hp <= 0).length, 'fallen unit');
  return flow;
}
