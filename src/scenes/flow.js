// Decides which screen is showing, and turns what the rules report into map messages, sounds and things to be shown one after another.
//
// At the bottom of the stack is a page: title, opening, stage loading, map or world chart. Everything else lies over it and closes
// itself when done; the page then calls `next`, which shows whatever comes after.
import { playSfx } from '../audio/index.js';
import { open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { hhmm, plural, signed } from '../ui/words.js';
import { accountsScene } from './accounts.js';
import { battleScene } from './battle.js';
import { chartScene } from './chart.js';
import { freedScene } from './freed.js';
import { loadingScene } from './loading.js';
import { mapScene } from './map.js';
import { openingScene } from './opening.js';
import { defeatScene, endCardScene, victoryScene } from './outcome.js';
import { createSaving } from './saving.js';
import { storyScene } from './story.js';
import { titleScene } from './title.js';

const MAX_LINES = 120;

/** @param {any} app */
export function createFlow(app) {
  const { content, session, toasts } = app;
  /** The battle whose events are coming in. */
  let fight = null;
  /** The freed place whose card and thanks are coming in. */
  let freed = null;
  /** The accounts of the last noon. */
  let noon = null;

  const flow = {
    /** Messages, oldest first: { when, text, kind, at?, age }. */
    lines: [],
    /** Things to show before the map goes on. */
    cues: [],
    /** Why the map has stopped by itself: { text, at?, squadId? }, or null. */
    hold: null,
    ...createSaving(app, () => flow.begin()),

    /** Shows the session's game, which has just been replaced. */
    begin() {
      flow.forget();
      flow.pump();
      flow.turnTo();
    },
    forget() {
      Object.assign(flow, { lines: [], cues: [], hold: null });
      fight = null;
      freed = null;
      toasts.clear();
    },
    title() {
      flow.autosave();
      session.end();
      flow.forget();
      app.scenes.replace(titleScene(app));
    },

    /** A line on the map. `hold` stops the clock there, if the player wants that. */
    say(text, kind = 'info', { at, squadId, hold = false } = {}) {
      const { game } = session;
      flow.lines.push({ text, kind, at, squadId, age: game.map ? 0 : Infinity, when: game.map ? `Day ${app.ask.clock().day}, ${hhmm(app.ask.clock())}` : 'Camp' });
      if (flow.lines.length > MAX_LINES) flow.lines.shift();
      if (hold && app.settings.autoPause) flow.hold ??= { text, at, squadId };
    },

    /** Handles everything the rules have reported since last time. */
    pump() {
      const events = session.takeEvents();
      let keep = false;
      for (const event of events) if (react[event.type]?.(event) === 'save') keep = true;
      if (keep) flow.autosave();
      return events.length;
    },

    /** After an order from any screen: true when it was accepted. A refusal is said in words. */
    order(command, sound = SFX.click) {
      const result = session.issue(command);
      if (sound) playSfx(result.ok ? sound : SFX.deny);
      flow.pump();
      return result;
    },

    // ---------------------------------------------------------------- what is on screen

    /** The page the game's state asks for. */
    page() {
      const { game } = session;
      if (!game) return titleScene(app);
      if (game.leaderType === null) return openingScene(app);
      return game.map ? loadingScene(app, () => mapScene(app)) : chartScene(app);
    },
    turnTo(scene = flow.page()) {
      app.scenes.replace(scene);
    },
    /** Whether something has to be shown before time can go on. */
    get waits() {
      return flow.cues.length > 0 || session.activity() !== 'march';
    },
    /** Called by a page that has come to the top: shows what comes next, if anything. */
    next() {
      const { game } = session;
      const isMap = ['loading', 'map'].includes(app.scenes.names[0]);
      if (isMap && !game.map) return flow.turnTo(); // the chart asks again
      const cue = flow.cues.shift();
      if (cue) return open(app, cue.make());
      if (isMap !== Boolean(game.map)) return flow.turnTo();
      switch (session.activity()) {
        case 'dialogue': return open(app, storyScene(app));
        case 'battle': return open(app, battleScene(app, { input: game.map.battle.input, fighters: structuredClone(game.map.battle.fighters), events: [], ended: null, extras: [], resumed: true }));
        case 'victory': return open(app, victoryScene(app));
        case 'defeat': return open(app, defeatScene(app));
        case 'camp': return app.scenes.names[0] === 'opening' ? flow.turnTo() : undefined;
        default: return undefined;
      }
    },
    /** The state has jumped, as in tests: show it as it is. */
    resync() {
      flow.cues = [];
      fight = null;
      freed = null;
      flow.hold = null;
      const wanted = session.game && { march: 'map', battle: 'battle', dialogue: 'story', camp: 'chart', questionnaire: 'opening', victory: 'victory', defeat: 'defeat' }[session.activity()];
      if (!wanted || app.scenes.names.includes(wanted)) return;
      while (app.scenes.names.length > 1) app.scenes.pop();
      if (app.scenes.names.length === 1 && app.scenes.top.name !== wanted) flow.next();
    },
  };

  // ---------------------------------------------------------------- events

  const spot = (squadId) => {
    const on = session.game.map?.deployed[squadId];
    return on && { x: on.x, y: on.y };
  };
  const siteSpot = (siteId) => {
    const { x, y } = app.ask.siteDef(siteId);
    return { x: x + 0.5, y: y + 0.5 };
  };
  const squadName = (id) => app.ask.squadData(id)?.name ?? 'A squad';
  const unitName = (id) => app.ask.unit(id)?.name ?? 'Somebody';
  const itemName = (id) => content.items[id].name;
  const duringFight = (event) => {
    if (!fight || fight.ended) return false;
    fight.extras.push(event);
    return true;
  };

  /** What each event leads to. Returning 'save' asks for an autosave. */
  const react = {
    mapStarted: () => 'save',
    siteFound({ siteId }) {
      playSfx(SFX.found);
      flow.say(`Found: ${app.ask.siteDef(siteId).name}, which is on no map`, 'good', { at: siteSpot(siteId) });
    },
    dug({ itemId, squadId }) {
      playSfx(SFX.found);
      flow.say(`Dug up: ${itemName(itemId)}`, 'good', { at: spot(squadId) });
    },
    templeFind: ({ siteId, itemId }) => flow.say(`The temple gives you ${itemName(itemId)}`, 'good', { at: siteSpot(siteId) }),
    spoils(event) {
      if (fight) fight.extras.push(event);
      flow.say(`Left behind by the enemy: ${itemName(event.itemId)}`, 'good');
    },
    trader({ here }) {
      flow.say(here ? 'A travelling trader has stopped for a while' : 'The travelling trader has gone', 'info', { hold: here });
    },
    message: ({ text }) => flow.say(text, 'info', { hold: false }),
    dawn: () => void playSfx(SFX.dawn),
    dusk: () => void playSfx(SFX.dusk),
    noon({ income, upkeep }) {
      noon = { income, upkeep, paid: 0, after: session.game.gold };
      const mine = noon;
      if (app.settings.accounts) flow.cues.push({ kind: 'accounts', make: () => accountsScene(app, mine) });
      else flow.say(`Noon: ${signed(income)} from towns, ${signed(-upkeep)} for squads`, income < upkeep ? 'bad' : 'good');
      return 'save';
    },

    deployed({ squadId, side, x, y }) {
      if (side === 'player') playSfx(SFX.deploy);
      else if (side === 'neutral') flow.say(`Out of cover: ${squadName(squadId)}`, 'bad', { at: { x, y } });
    },
    arrived({ squadId, siteId }) {
      if (!session.game.squads[squadId]) return;
      playSfx(SFX.arrive);
      flow.say(siteId ? `${squadName(squadId)}: we are at ${app.ask.siteDef(siteId).name}` : `${squadName(squadId)}: we are there`, 'info', {
        at: spot(squadId), squadId, hold: !siteId || session.game.map.sites[siteId].owner === 'player', // a place that is not ours yet is about to be freed
      });
    },
    pursuitEnded({ squadId, reason }) {
      flow.say(`${squadName(squadId)}: ${reason === 'gone' ? 'we have lost them' : 'we cannot reach them'}`, 'info', { at: spot(squadId), squadId, hold: true });
    },
    recalled({ squadId, reason }) {
      if (reason !== 'ordered') flow.say(`Back at the base: ${squadName(squadId)}`, 'info');
    },
    leaderless({ squadId, side }) {
      const isOurs = side === 'player';
      flow.say(isOurs ? `${squadName(squadId)}: our leader has fallen. We are going home` : `Leaderless and going home: ${squadName(squadId)}`, isOurs ? 'bad' : 'good', { at: spot(squadId), squadId, hold: isOurs });
    },
    squadLost({ side, name, reason }) {
      if (side === 'player') flow.say(`Lost: ${name}`, 'bad', { hold: true });
      else if (side === 'enemy' && reason !== 'joined') flow.say(reason === 'went_home' ? `Gone home: ${name}` : `Beaten: ${name}`, 'good');
    },
    squadJoined({ squadId }) {
      if (Object.keys(session.game.squads).length > 1) flow.say(`They have joined you: ${squadName(squadId)}`, 'good');
    },
    recruited({ unitId }) {
      const unit = session.game.units[unitId];
      if (unit.character && unit.character !== 'leader') {
        playSfx(SFX.recruit);
        flow.say(`${unit.name} has joined you`, 'good');
      }
    },
    left: ({ name }) => flow.say(`${name} has left the army`, 'info'),
    unitRevived: ({ unitId }) => void (session.game.map && flow.say(`${unitName(unitId)} is back`, 'good')),
    classChanged(event) {
      if (!duringFight(event)) flow.say(`${unitName(event.unitId)} is now a ${content.classes[event.to].name}`, 'good');
    },
    levelUp(event) {
      if (!duringFight(event)) flow.say(`${unitName(event.unitId)} has reached level ${event.level}`, 'good');
    },
    unitDied: (event) => void duringFight(event),

    siteFreed({ siteId, squadId, first }) {
      freed = { siteId, squadId, first, changes: [], card: null, kept: true };
      const mine = freed;
      flow.cues.push({ kind: 'freed', make: () => freedScene(app, mine) });
      flow.say(`Free: ${app.ask.siteDef(siteId).name}`, 'good', { at: siteSpot(siteId), squadId });
      return 'save';
    },
    siteLost({ siteId }) {
      playSfx(SFX.siteLost);
      flow.say(`The enemy has taken ${app.ask.siteDef(siteId).name}`, 'bad', { at: siteSpot(siteId), hold: true });
    },
    cardDrawn({ cardId, kept }) {
      if (freed && !freed.card) Object.assign(freed, { card: cardId, kept });
      else {
        playSfx(SFX.card);
        flow.say(`A card: ${content.cards[cardId].name}${kept ? '' : ', but your hand is full'}`, 'good');
      }
    },
    change({ change }) {
      const { what, cause, unitId, amount } = change;
      if (noon && ['income', 'upkeep'].includes(cause)) {
        noon.after = change.value;
        if (cause === 'upkeep') noon.paid = -amount;
      }
      if (freed && ['site_freed', 'card'].includes(cause)) freed.changes.push(change);
      if (['ali', 'cha'].includes(what) && fight && !fight.ended) fight.extras.push({ type: 'change', change });
      if (what === 'reputation' && ['late', 'lingering'].includes(cause)) flow.say(`Reputation ${signed(amount)}: ${cause === 'late' ? 'this is taking too long' : 'you are staying too long'}`, 'bad');
      if (cause === 'temple_rest' && unitId === session.game.leaderId) flow.say('The temple bells lighten every heart a little', 'info');
    },

    battleStarted({ input }) {
      // Nothing has happened in it yet: a fight begins in the step that reports it.
      const mine = { input, fighters: fightersOf(content, input), events: [], ended: null, extras: [] };
      fight = mine;
      freed = null;
      flow.cues.push({ kind: 'battle', make: () => battleScene(app, mine) });
    },
    battle: ({ event }) => void fight?.events.push(event),
    battleEnded(event) {
      if (!fight) return undefined;
      fight.ended = event;
      const own = fight.input.left.squadId;
      if (event.result.winner !== 'left' && !fight.input.wild && session.game.map.deployed[own]) flow.say(`${squadName(own)}: we were driven back`, 'bad', { at: spot(own), squadId: own, hold: true });
      return 'save';
    },
    dialogueEnded({ sceneId }) {
      if (sceneId === content.maps[content.rules.firstMap].camp) flow.cues.push({ kind: 'end', make: () => endCardScene(app) });
      return 'save';
    },
    mapWon: () => 'save',
    mapLost: () => undefined,
  };

  /** Keeps receiving a fight that was opened from a save. */
  flow.follow = (mine) => {
    fight = mine;
  };
  flow.countCards = () => plural(session.game.cards.length, 'card');
  return flow;
}

/** The fighters as they stand before the first blow. */
function fightersOf(content, input) {
  const out = {};
  for (const side of ['left', 'right']) {
    for (const { id, row, col, hp, actions } of input[side].units) out[id] = { side, row, col, hp, dead: false, away: false, actionsLeft: actions[row], statuses: [] };
  }
  return out;
}
