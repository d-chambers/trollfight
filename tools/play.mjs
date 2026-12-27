// The game in words, for AI players and testers: one command a call, the game kept in a file. How to play: docs/PLAYING.md.
// What is shown comes from `playerView` and the selectors screens use; what is hidden is only read under `--all`.
// Every order goes through a session, like a click, so a report's replay is one the real game could have made.
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';
import { createSession, playReplay } from '../src/core/session.js';
import { content } from '../src/data/index.js';
import * as sim from '../src/sim/index.js';
import { suited } from './players.mjs';

const SCRIPT = fileURLToPath(import.meta.url);
const ROOT = path.resolve(path.dirname(SCRIPT), '..');
const FORMAT = 'raven-play';
const REPLAY = 'raven-replay';
const MAX_UNDO = 60;
const MAX_LOG = 600;
const MAX_LINES = 56;
const LOCK_WAIT = 10000;

/** Something the caller did wrong. `lines` say what and what to do instead. */
class Refusal extends Error {
  constructor(lines, details = {}) {
    super([lines].flat()[0]);
    this.lines = [lines].flat();
    this.details = details;
  }
}

// ---------------------------------------------------------------- words

const plural = (count, word) => `${count} ${word}${count === 1 ? '' : 's'}`;
const signed = (number) => (number > 0 ? `+${number}` : `${number}`);
const two = (number) => String(number).padStart(2, '0');
const slug = (text) => String(text).toLowerCase().replace(/'/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
const quote = (text) => (/^[\w@%+=:,./-]+$/.test(text) ? text : `'${text.replaceAll('\'', '\'\\\'\'')}'`);
const classOf = (id) => content.classes[id].name;
const cardOf = (id) => content.cards[id].name;
const itemOf = (id) => content.items[id].name;
const hoursText = (hours) => (hours < 1 ? `${Math.max(1, Math.round(hours * 60))} min` : `${hours.toFixed(1)} h`);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const tileOf = ({ x, y }) => `${Math.floor(x)},${Math.floor(y)}`;
const ROWS = ['front', 'back'];
const COLS = ['left', 'middle', 'right'];
const TACTICS = { best: 'the biggest threat', strong: 'the one with most hit points; hits softer, guards better', weak: 'the one with fewest hit points; hits harder, guards worse', leader: 'the enemy leader' };
const OWNER = { player: 'ours', enemy: 'enemy', neutral: 'wild' };
const CAUSES = {
  deployed: 'a squad was sent out', income: 'towns paid at noon', upkeep: 'squads were paid at noon', bought: 'bought', sold: 'sold', hired: 'hired', revived: 'revived in a temple',
  site_freed: 'freed', site_lost: 'lost', late: 'a noon past the deadline', lingering: 'a noon spent on a map already won', map_won: 'the stage was won', kill: 'a killing blow',
  fled: 'ran from a battle', card: 'card', item: 'used', temple_rest: 'rest in a temple', story: 'the story',
};
const WHY_PARTS = {
  site_freed: ({ alignment, morale, affinity, favour }) => `(squad alignment ${alignment} - town morale ${morale} - gap between leader's affinity ${affinity} and town's favour ${favour}) / 20`,
  map_won: ({ deadline, noons, match }) => `deadline ${deadline} - noons used ${noons} + match with the towns ${match} / 20, from -5 to 5`,
  kill: ({ gap, step }) => `victim's level less the killer's ${signed(gap)}${step === undefined ? ', plus 2, times 2' : `, and ${signed(step)} for how their alignments compare`}`,
};

/** Names of units, kept because an enemy is gone from the state once it has fallen. */
function nameBook(game) {
  const names = {};
  const add = (id, name, foe) => { names[id] = `${foe ? 'enemy ' : ''}${name} ${id}`; };
  const readBattle = (input) => { for (const { id, name } of input.right.units) add(id, name, true); };
  if (game.map?.battle) readBattle(game.map.battle.input);
  const squads = Object.fromEntries(Object.values(game.squads).map(({ id, name }) => [id, name]));
  return {
    readBattle,
    unit(id) {
      if (game.units[id]) add(id, game.units[id].name, false);
      return names[id] ?? id;
    },
    squad(id) {
      const name = game.squads[id]?.name ?? squads[id] ?? game.map?.squads[id]?.name;
      if (name) squads[id] = name;
      return name ? `${name} (${id})` : id;
    },
  };
}

const siteName = (game, id) => content.maps[game.map.id].sites.find((site) => site.id === id)?.name ?? id;
const lineText = ({ speaker, text }, game) => `${speaker === null ? '' : `${speaker === 'leader' ? game.leaderName : content.characters[speaker].name}: `}${text}`;

/** What happened, in words, one line for each thing worth telling. */
function tell(game, events, names) {
  const lines = [];
  let turn = null;
  let joining = [];
  /** Whole squads can join at once, so newcomers share a line. */
  const welcome = (squad) => {
    if (joining.length > 0) lines.push(`${squad ? `Squad ${squad} joins you` : 'New in the army'}: ${joining.join(', ')}.`);
    else if (squad) lines.push(`Squad ${squad} joins you.`);
    joining = [];
  };
  const say = (text) => { turn = null; welcome(); lines.push(text); };
  const add = (text) => {
    if (turn === null) { lines.push(`    ${text}`); turn = lines.length - 1; } else lines[turn] += `${/[:.]$/.test(lines[turn]) ? ' ' : '; '}${text}`;
  };
  for (const event of events) {
    switch (event.type) {
      case 'mapStarted': say(`${content.maps[event.mapId].name}: ${content.maps[event.mapId].briefing}`); break;
      case 'mapWon': say(`*** VICTORY at ${content.maps[event.mapId].name}.${event.bonus ? ` You are paid ${event.bonus} gold.` : ''}`); break;
      case 'mapLost': say(`*** DEFEAT: ${{ leader_fallen: 'the main leader has fallen', base_lost: 'your base was taken' }[event.reason] ?? event.reason}.`); break;
      case 'dawn': say(`Dawn of day ${event.day}.`); break;
      case 'dusk': say(`Dusk. Units with low alignment fight better at night, those with high alignment worse.`); break;
      case 'noon': say(`Noon: towns pay ${event.income}, squads cost ${event.upkeep}. Gold is now ${game.gold}.`); break;
      case 'deployed': say(`${event.side === 'player' ? '' : 'Enemy '}${names.squad(event.squadId)} enters the map at tile ${tileOf(event)}.`); break;
      case 'visited': {
        const { text } = sim.playerView(content, game).map.sites.find(({ id }) => id === event.siteId);
        say(`${names.squad(event.squadId)} visits ${siteName(game, event.siteId)}: "${text}"`);
        break;
      }
      case 'gateOpened': say(`*** The Raven Gate opens. The way to ${content.maps[event.mapId].name} is free.`); break;
      case 'mapOpened': say(`A new stage is open: ${content.maps[event.mapId].name} (${event.mapId}).`); break;
      case 'armyFull': say(`!! ${event.name} would join, but the army is full. They wait, and come as soon as there is room.`); break;
      case 'taken': say(`Given away: ${itemOf(event.itemId)}${event.count > 1 ? ` x${event.count}` : ''}.`); break;
      case 'ended': say('*** THE GAME IS OVER. This is how it ends.'); break;
      case 'arrived': say(`${game.map?.deployed[event.squadId]?.side === 'enemy' ? 'Enemy ' : ''}${names.squad(event.squadId)} arrives${event.siteId ? ` at ${siteName(game, event.siteId)}` : ''}.`); break;
      case 'halted': say(`${names.squad(event.squadId)}, driven back, comes to a halt at tile ${tileOf(event.at)} and waits for orders.`); break;
      case 'pursuitEnded': say(`${names.squad(event.squadId)} gives up the chase: ${event.reason === 'gone' ? 'its quarry is gone or out of sight' : 'there is no way there'}.`); break;
      case 'recalled': say(`${names.squad(event.squadId)} is off the map${{ no_leader: ': it had lost its leader', no_base: ': there is no base', item: '', ordered: ', back at the base' }[event.reason]}.`); break;
      case 'leaderless': say(`${event.side === 'player' ? '' : 'Enemy '}${names.squad(event.squadId)} has lost its leader. It walks home and takes no orders.`); break;
      case 'squadLost': say(`${event.side === 'player' ? '' : event.side === 'enemy' ? 'Enemy ' : ''}${event.name} (${event.squadId}) ${{ wiped_out: 'is wiped out', went_home: 'has gone home', joined: 'has joined us', boss_fallen: 'is beaten: its leader has fallen', left: 'has left', fell: 'has fallen into the open sky', surrendered: 'has surrendered, and is gone for good', killed: 'is killed to the last' }[event.reason]}.`); break;
      case 'siteFreed': say(`${siteName(game, event.siteId)} is ours, taken by ${names.squad(event.squadId)}${event.first ? `. "${content.maps[game.map.id].sites.find(({ id }) => id === event.siteId).text}"` : ' again.'}`); break;
      case 'siteLost': say(`!! ${siteName(game, event.siteId)} is lost to the enemy.`); break;
      case 'siteFound': say(`A hidden place is found: ${siteName(game, event.siteId)} (${event.siteId}).`); break;
      case 'dug': say(`Something was buried here: ${itemOf(event.itemId)} (${event.itemId}).`); break;
      case 'templeFind': say(`The temple gives us ${itemOf(event.itemId)} (${event.itemId}).`); break;
      case 'spoils': say(`Spoils: ${itemOf(event.itemId)} (${event.itemId}).`); break;
      case 'cardDrawn': say(`Card drawn: ${cardOf(event.cardId)} (${event.cardId}). At once: ${content.cards[event.cardId].drawText}${event.kept ? ` In a battle: ${content.cards[event.cardId].battleText}` : ' The hand is full, so it is not kept.'}`); break;
      case 'battleStarted': {
        names.readBattle(event.input);
        const { left, right } = event.input;
        say(`BATTLE: ${left.name} (${left.squadId}) meets ${right.side === 'neutral' ? 'a wild creature' : `the enemy ${right.name} (${right.squadId})`}.`);
        break;
      }
      case 'battle': tellBattle(event.event); break;
      case 'battleEnded': {
        const { winner, reason, damage } = event.result;
        say(`Battle over: ${{ left: 'we win', right: 'we lose', draw: 'a draw' }[winner]} (${{ wiped_out: 'a side is wiped out', leader_fallen: 'the leader that mattered fell', damage: 'by damage done', boss_stands: 'the boss still stands, which counts as his win', retreat: 'we ran', card: 'ended by a card', joined: 'it joined us' }[reason]}). We did ${damage.left} damage, they did ${damage.right}.`);
        const exp = Object.entries(event.exp);
        if (exp.length > 0) say(`Experience: ${exp.map(([id, amount]) => `${names.unit(id)} +${amount}`).join(', ')}.`);
        break;
      }
      case 'levelUp': say(`${names.unit(event.unitId)} is now level ${event.level}.`); break;
      case 'classChanged': say(`${names.unit(event.unitId)}: ${classOf(event.from)} becomes ${classOf(event.to)}.`); break;
      case 'unitDied': if (game.units[event.unitId]) say(`!! We lost ${names.unit(event.unitId)}. The dead stay in the squad until revived.`); break;
      case 'unitRevived': say(`${names.unit(event.unitId)} is alive again.`); break;
      case 'recruited': joining.push(`${names.unit(event.unitId)}${game.units[event.unitId] ? ` (${classOf(game.units[event.unitId].class)})` : ''}`); break;
      case 'left': say(`${event.name} leaves the army.`); break;
      case 'squadJoined': welcome(names.squad(event.squadId)); break;
      case 'trader': say(event.here ? 'A travelling trader is here for a few hours: `can buy`.' : 'The travelling trader has gone.'); break;
      case 'message': say(`>> ${event.text}`); break;
      case 'leaderChosen': say(`You are ${content.leaders[event.leaderType].name}: ${content.leaders[event.leaderType].text} The last card was ${cardOf(event.lastCard)}. All seven cards are in your hand.`); break;
      case 'sighted': say(`Enemy in sight: ${foeLine(event.squad)}`); break;
      case 'change': {
        const { what, amount, value, cause, siteId, cardId } = event.change;
        if (what === 'reputation' || (what === 'gold' && !['income', 'upkeep'].includes(cause))) say(`${what === 'gold' ? 'Gold' : 'Reputation'} ${signed(amount)}, now ${value} (${CAUSES[cause]}${siteId ? ` ${siteName(game, siteId)}` : cardId ? ` ${cardOf(cardId)}` : ''}).`);
        break;
      }
      default:
    }
  }
  welcome();
  return lines;

  function tellBattle(event) {
    const who = (id) => names.unit(id);
    switch (event.type) {
      case 'round': say(`  Round ${event.round}`); break;
      case 'turn': say(`    ${who(event.unitId)}, ${content.actions[event.actionId].name}:`); turn = lines.length - 1; break;
      case 'skip': say(`    ${who(event.unitId)} finds no target.`); break;
      case 'hit': add(`${who(event.target)} -${event.amount} (${event.hpAfter} left)`); break;
      case 'miss': add(`${who(event.target)} ${{ dodged: 'dodges', undead: 'is undead and unharmed', warded: 'is warded against magic' }[event.reason]}`); break;
      case 'recoil': add(`hurts itself for ${event.amount} (${event.hpAfter} left)`); break;
      case 'heal': add(`${who(event.target)} +${event.amount} (${event.hpAfter})`); break;
      case 'status': add(`${who(event.target)} ${event.on ? 'gets' : 'shakes off'} ${event.status}`); break;
      case 'bitten': add(`${who(event.target)} is bitten and will change`); break;
      case 'death': add(`${who(event.unitId)} FALLS`); break;
      case 'away': add(`${who(event.unitId)} is sent away`); break;
      case 'moved': add(`${who(event.unitId)} now stands ${ROWS[event.row]} ${COLS[event.col]}`); break;
      case 'card': say(`    Card ${cardOf(event.cardId)}: ${content.cards[event.cardId].battleText}`); turn = lines.length - 1; break;
      case 'persuade': say(`    Persuading at ${event.percent}%: ${event.success ? 'it listens!' : 'it does not listen.'}`); break;
      case 'tactic': say(`    ${event.side === 'left' ? 'We go' : 'They go'} for ${TACTICS[event.tactic].split(';')[0]} (${event.tactic}).`); break;
      default:
    }
  }
}

// ---------------------------------------------------------------- the game file

const pack = (state) => gzipSync(JSON.stringify(state)).toString('base64');
const unpack = (text) => JSON.parse(gunzipSync(Buffer.from(text, 'base64')).toString());
/** As it is after a trip through a file, with nothing waiting to be told. */
const settled = (game) => ({ ...JSON.parse(JSON.stringify(game)), events: [] });
const digest = (state) => createHash('sha256').update(JSON.stringify(sorted(settled(state)))).digest('hex').slice(0, 16);
const sorted = (value) => (Array.isArray(value) ? value.map(sorted)
  : value && typeof value === 'object' ? Object.fromEntries(Object.keys(value).sort().map((key) => [key, sorted(value[key])])) : value);

/** Changes when rules or data do: a replay is only promised to come out the same with the rules it was made with. */
function rulesMark() {
  const hash = createHash('sha256');
  const read = (at) => {
    if (fs.statSync(at).isDirectory()) for (const name of fs.readdirSync(at).sort()) read(path.join(at, name));
    else hash.update(path.relative(ROOT, at)).update(fs.readFileSync(at));
  };
  for (const at of ['src/sim', 'src/data', 'src/core/rng.js']) read(path.join(ROOT, at));
  return hash.digest('hex').slice(0, 12);
}

/** The whole file or none of it: written beside the old one, then put in its place. */
function writeWhole(file, data) {
  const temporary = `${file}.${process.pid}.tmp`;
  try {
    fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
    const handle = fs.openSync(temporary, 'wx');
    try {
      fs.writeFileSync(handle, JSON.stringify(data));
      fs.fsyncSync(handle);
    } finally {
      fs.closeSync(handle);
    }
    fs.renameSync(temporary, file);
  } finally {
    fs.rmSync(temporary, { force: true });
  }
}

/** Whether the call that made a lock was killed before it could take it away. */
function isLeftOver(at) {
  try {
    const pid = Number(fs.readFileSync(at, 'utf8'));
    if (pid > 0) process.kill(pid, 0);
    return false;
  } catch (error) {
    return error.code === 'ESRCH';
  }
}

/** Only one call at a time may clear a lock, and it looks again first: another may have cleared it and made its own since. */
function clearLeftOver(at) {
  const clearing = `${at}.clearing`;
  try {
    fs.writeFileSync(clearing, '', { flag: 'wx' });
  } catch (error) {
    if (error.code === 'EEXIST') return false;
    throw error;
  }
  try {
    if (isLeftOver(at)) fs.rmSync(at, { force: true });
  } finally {
    fs.rmSync(clearing, { force: true });
  }
  return true;
}

/**
 * Two calls at once would each write over what the other did, so the second waits.
 * A new lock counts only once nobody is clearing an old one, and only if it is still there then:
 * a caller that saw the old lock may take away the new one by mistake.
 */
function lock(file) {
  const at = `${file}.lock`;
  const clearing = `${at}.clearing`;
  const until = Date.now() + LOCK_WAIT;
  const isMine = () => { try { return fs.readFileSync(at, 'utf8') === String(process.pid); } catch { return false; } };
  const release = () => { if (isMine()) fs.rmSync(at, { force: true }); };
  const pause = () => {
    if (Date.now() > until) {
      release();
      throw new Refusal([`Another call is still working on ${file}.`, `If none is, delete ${at} (and ${clearing}, if it is there) and try again.`]);
    }
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 50);
  };
  fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  for (;;) {
    try {
      fs.writeFileSync(at, String(process.pid), { flag: 'wx' });
      while (fs.existsSync(clearing)) pause();
      if (isMine()) return release;
    } catch (error) {
      if (error.code !== 'EEXIST') throw error;
      if (!isLeftOver(at) || !clearLeftOver(at)) pause();
    }
  }
}

function readJson(file, what) {
  let text;
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') throw new Refusal([`There is no ${what} at ${file}.`, `Start one: ${callOf(file)} new   (or a full battle at once: ${callOf(file)} new --map trial)`]);
    throw error;
  }
  try {
    return JSON.parse(text);
  } catch {
    throw new Refusal(`${file} is not a ${what}: it does not hold JSON.`);
  }
}

function readBook(file) {
  const book = readJson(file, 'game');
  if (book.format !== FORMAT) throw new Refusal(`${file} is not a game of this tool.${book.initial ? ' It looks like a replay: open it with `load`.' : ''}`);
  return book;
}

/** An open game: the file's contents, a session to give orders through, and what has been told since it was opened. */
function open(file, book) {
  const problems = sim.validateGame(content, book.state);
  if (problems.length > 0) throw new Refusal(['This game no longer fits the rules, which have changed since it was saved:', ...problems.slice(0, 5)]);
  const session = createSession(sim, content);
  session.start(structuredClone(book.state));
  return { file, book, session, game: session.game, names: nameBook(session.game), told: [], events: [], seenBefore: [...book.seen], pushed: Object.values(session.game.map?.deployed ?? {}).filter(({ state }) => state === 'pushed').map(({ id }) => id) };
}

function freshBook(state, options, more = {}) {
  return { format: FORMAT, version: 1, rules: rulesMark(), options, initial: settled(state), commands: [], state: settled(state), undo: [], undone: 0, seen: [], log: { total: 0, lines: [] }, peeked: false, ...more };
}

/** Takes in what the session has to tell. Returns the new events. */
function listen(play, { look = true } = {}) {
  const { game, book } = play;
  const fresh = play.session.takeEvents();
  // The rules have no event for the end of a retreat, but the squad has nothing to do from then on.
  const pushed = Object.values(game.map?.deployed ?? {}).filter(({ id, state }) => game.squads[id] && state === 'pushed').map(({ id }) => id);
  for (const squadId of play.pushed) if (!pushed.includes(squadId) && game.map?.deployed[squadId]?.state === 'idle') fresh.push({ type: 'halted', squadId, at: { x: game.map.deployed[squadId].x, y: game.map.deployed[squadId].y } });
  play.pushed = pushed;
  if (fresh.some(({ type }) => type === 'mapStarted')) book.seen = [];
  if (look && game.map) {
    for (const id of Object.keys(game.map.deployed)) {
      if (game.map.deployed[id].side !== 'enemy' || book.seen.includes(id) || !sim.isVisible(content, game, id)) continue;
      book.seen.push(id);
      fresh.push({ type: 'sighted', squad: sim.playerView(content, game).map.others.find((other) => other.id === id) });
    }
  }
  play.events.push(...fresh);
  play.told.push(...tell(game, fresh, play.names));
  return fresh;
}

/** Writes the game back, with the way back to how it was. */
function commit(play, label) {
  const { book, session, file } = play;
  const before = { label, state: pack(book.state), count: book.commands.length, seen: play.seenBefore, said: book.log.total, ...(play.dropped && { dropped: play.dropped }) };
  if (play.dropped) book.commands = book.commands.slice(0, before.count - play.dropped.length);
  else book.commands = book.commands.concat(session.replay().commands);
  book.state = settled(play.game);
  book.undo = [...book.undo, before].slice(-MAX_UNDO);
  keepLog(book, [`> ${label}`, ...play.told]);
  writeWhole(file, book);
}

function keepLog(book, lines) {
  book.log.total += lines.length;
  book.log.lines = [...book.log.lines, ...lines].slice(-MAX_LOG);
}

// ---------------------------------------------------------------- finding things by id or name

/** What each kind of word can stand for, among what the player knows. */
const KINDS = {
  squad: (view) => view.squads.map(({ id, name }) => ({ id, name })),
  unit: (view) => view.units.map(({ id, name }) => ({ id, name })),
  enemy: (view) => (view.map?.others ?? []).map(({ id, name }) => ({ id, name })),
  place: (view) => (view.map?.sites ?? []).map(({ id, name }) => ({ id, name })),
  map: (view) => view.mapsOpen.map((id) => ({ id, name: content.maps[id].name })),
  item: () => Object.values(content.items),
  card: () => Object.values(content.cards),
  class: () => Object.values(content.classes),
};
const KIND_WORDS = { squad: 'squad of yours', unit: 'unit of yours', enemy: 'enemy in sight', place: 'known place', map: 'open stage', item: 'item', card: 'card', class: 'class' };

function matches(kind, text, view) {
  const wanted = slug(text);
  const all = KINDS[kind](view);
  for (const fits of [({ id }) => id === text || slug(id) === wanted, ({ name }) => slug(name) === wanted, ({ id, name }) => wanted.length > 2 && (slug(id).startsWith(wanted) || slug(name).split('_').includes(wanted) || slug(name).startsWith(wanted))]) {
    const found = all.filter(fits);
    if (found.length > 0) return found;
  }
  return [];
}

function find(kind, text, view) {
  const found = matches(kind, text, view);
  if (found.length === 1) return found[0].id;
  if (found.length > 1) throw new Refusal(`"${text}" could be ${found.slice(0, 12).map(({ id, name }) => `${id} (${name})`).join(', ')}. Use the id.`);
  const all = KINDS[kind](view);
  const list = all.length === 0 ? 'There is none now.' : all.length <= 20 ? `There is: ${all.map(({ id, name }) => `${id} (${name})`).join(', ')}.` : kind === 'unit' ? 'See them with `look army`.' : 'See `can`, `look items` or `look cards` for ids.';
  throw new Refusal(`"${text}" is no ${KIND_WORDS[kind]}. ${list}`);
}

// ---------------------------------------------------------------- orders

const MARCH = ['march'];
const ARMY = ['march', 'camp'];
/** How each command is written. `?` marks what may be left out. `where` is for the words of a refusal only. */
const ORDERS = {
  start: { type: 'startMap', args: ['map'], where: ['camp'], text: 'begin a stage' },
  leave: { type: 'leaveMap', args: [], where: ['victory', 'march', 'defeat'], text: 'go to camp, when the stage is won, or the base has fallen' },
  answer: { type: 'answer', args: ['answer'], where: ['questionnaire'], text: 'answer the question' },
  next: { type: 'dialogueNext', args: [], where: ['dialogue'], text: 'read on, to the next choice or the end' },
  choose: { type: 'dialogueChoose', args: ['choice'], where: ['dialogue'], text: 'choose what to say' },
  tactic: { type: 'setTactic', args: ['squad', 'tactic'], where: [...ARMY, 'battle'], text: 'whom a squad goes for: best, strong, weak, leader' },
  card: { type: 'playCard', args: ['card'], where: ['battle'], text: 'play a card in this battle, once' },
  persuade: { type: 'persuade', args: [], where: ['battle'], text: 'ask a wild creature to join, once a battle' },
  retreat: { type: 'retreat', args: [], where: ['battle'], text: 'run from the battle; costs everybody 1 charisma' },
  deploy: { type: 'deploy', args: ['squad'], where: MARCH, text: 'send a squad out from the base; costs its pay now and each noon' },
  move: { type: 'move', args: ['squad', 'to'], where: MARCH, text: 'march to a place or a tile x,y' },
  pursue: { type: 'pursue', args: ['squad', 'enemy'], where: MARCH, text: 'go after an enemy in sight' },
  stop: { type: 'stop', args: ['squad'], where: MARCH, text: 'halt' },
  recall: { type: 'recall', args: ['squad'], where: MARCH, text: 'take a squad that stands on the base off the map' },
  use: { type: 'useItem', args: ['item', 'target?', 'place?'], where: ARMY, text: 'use an item on a unit, squad or enemy' },
  buy: { type: 'buy', args: ['item', 'count?', 'shop?'], where: MARCH, text: 'buy where a squad stands in a shop town, or from the trader' },
  sell: { type: 'sell', args: ['item', 'count?', 'shop?'], where: MARCH, text: 'sell for half the price' },
  hire: { type: 'hire', args: ['squad', 'class'], where: MARCH, text: 'hire into a squad that stands in a town of yours' },
  revive: { type: 'revive', args: ['unit', 'place?'], where: MARCH, text: 'bring back the dead in a temple where a squad stands' },
  equip: { type: 'equip', args: ['unit', 'equipment'], where: ARMY, text: 'wear an item, or `nothing`' },
  promote: { type: 'promote', args: ['unit', 'class'], where: ARMY, text: 'change class' },
  place: { type: 'placeUnit', args: ['unit', 'squad', 'cell'], where: ARMY, text: 'put a unit in a formation, or swap; not while the squad is on the map' },
  remove: { type: 'removeUnit', args: ['unit'], where: ARMY, text: 'take a unit out of its squad, into the reserve' },
  'new-squad': { type: 'createSquad', args: ['unit', 'cell'], where: ARMY, text: 'make a squad with this unit as its leader' },
  disband: { type: 'disbandSquad', args: ['squad'], where: ARMY, text: 'break a squad up into the reserve' },
  leader: { type: 'setLeader', args: ['squad', 'unit'], where: ARMY, text: 'choose who leads a squad' },
  discard: { type: 'discardCard', args: ['card'], where: [...ARMY, 'battle'], text: 'throw a card away' },
  'name-squad': { type: 'renameSquad', args: ['squad', 'words'], where: ARMY, text: 'rename a squad' },
  'name-unit': { type: 'renameUnit', args: ['unit', 'words'], where: ARMY, text: 'rename a unit' },
  dismiss: { type: 'dismiss', args: ['unit'], where: ARMY, text: 'send a unit away for good' },
};
const ACTIVITY = { dialogue: 'somebody is talking', questionnaire: 'a question is waiting', battle: 'a battle is going on', march: 'the map is running', victory: 'the stage is won', defeat: 'the stage is lost', camp: 'you are in camp', ended: 'the game is over' };
const ORDER_OF = Object.fromEntries(Object.entries(ORDERS).map(([word, { type }]) => [type, word]));
const usage = (word) => `do ${word}${ORDERS[word].args.map((arg) => (arg === 'cell' ? ' <front|back> <left|middle|right>' : arg === 'to' ? ' <place or x,y>' : arg.endsWith('?') ? ` [${arg.slice(0, -1)}]` : ` <${arg}>`)).join('')}`;

/** Which entry of ORDERS a word means: ours, or the command's own name. */
function orderWord(text) {
  const plain = slug(text).replaceAll('_', '');
  return Object.keys(ORDERS).find((word) => word.replace('-', '') === plain || ORDERS[word].type.toLowerCase() === plain);
}

function parseOrder(words, view) {
  if (words.length === 1 && words[0].trim().startsWith('{')) {
    let command;
    try { command = JSON.parse(words[0]); } catch { throw new Refusal('That starts like JSON but is not.'); }
    if (!ORDER_OF[command.type]) throw new Refusal(`There is no command type "${command.type}". There are: ${Object.keys(ORDER_OF).join(', ')}.`);
    // The rules tell a squad that is not yours from one that is not there, which would give away the unseen.
    const known = JSON.stringify(view);
    for (const key of ['squadId', 'unitId', 'targetId', 'siteId']) {
      const id = command[key];
      if (id !== undefined && id !== 'trader' && !known.includes(JSON.stringify(id))) throw new Refusal(`${key} ${JSON.stringify(id)} is nothing you know of.`);
    }
    return command;
  }
  if (words.length === 1) words = words[0].trim().split(/\s+/);
  const [first = '', ...rest] = words;
  const word = orderWord(first);
  if (!word) throw new Refusal([`"${first}" is no order. Orders: ${Object.keys(ORDERS).join(', ')}.`, `What is possible now: ${call('can')}`]);
  const { type, args, where } = ORDERS[word];
  const command = { type };
  // Before the words are read, since a squad that nobody has yet is not the trouble.
  if (!where.includes(view.activity)) return command;
  const left = [...rest];
  for (const arg of args) {
    const kind = arg.replace('?', '');
    if (left.length === 0) {
      if (arg.endsWith('?')) continue;
      throw new Refusal([`Something is missing: ${usage(word)}`, ...examplesOf(type)]);
    }
    readArg(command, kind, left, view);
  }
  if (left.length > 0) throw new Refusal(`"${left.join(' ')}" is too much. ${usage(word)}. A name of several words is written with _ or as its id.`);
  if (['buy', 'sell'].includes(type)) {
    command.count ??= 1;
    if (command.siteId === undefined) {
      const at = (view.map?.sites ?? []).find(({ goods }) => goods && (type === 'sell' || goods.includes(command.itemId)));
      if (at) command.siteId = at.id;
    }
    if (command.siteId === 'trader') delete command.siteId;
  }
  if (type === 'revive') command.siteId ??= (view.map?.sites ?? []).find(({ id }) => sim.check(content, now.game, { ...command, siteId: id }).ok)?.id;
  return command;
}

function readArg(command, kind, left, view) {
  const text = left.shift();
  const among = (list, what) => {
    const found = list.find((one) => one === slug(text));
    if (!found) throw new Refusal(`"${text}" is no ${what}. Choose from: ${list.join(', ') || 'nothing now'}.`);
    return found;
  };
  switch (kind) {
    case 'squad': command.squadId = find('squad', text, view); break;
    case 'unit': command.unitId = find('unit', text, view); break;
    case 'enemy': command.targetId = find('enemy', text, view); break;
    case 'place': command.siteId = find('place', text, view); break;
    case 'shop': command.siteId = slug(text) === 'trader' ? 'trader' : find('place', text, view); break;
    case 'map': command.mapId = find('map', text, view); break;
    case 'item': command.itemId = find('item', text, view); break;
    case 'equipment': command.itemId = ['nothing', 'none', 'null'].includes(slug(text)) ? null : find('item', text, view); break;
    case 'card': command.cardId = find('card', text, view); break;
    case 'class': command.classId = find('class', text, view); break;
    case 'words': command.name = [text, ...left.splice(0)].join(' '); break;
    case 'tactic': command.tactic = among(Object.keys(TACTICS), 'tactic'); break;
    case 'answer': command.answerId = view.question ? among(view.question.answers.map(({ id }) => id), 'answer to this question') : text; break;
    case 'choice': command.choiceId = view.dialogue ? among(view.dialogue.choices.map(({ id }) => id), 'choice here') : text; break;
    case 'count':
      // `buy herb_poultice millbank` leaves the count out.
      if (/^\d+$/.test(text)) command.count = Number(text);
      else left.unshift(text);
      break;
    case 'cell': {
      const row = ROWS.indexOf(slug(text));
      const col = COLS.indexOf(slug(left.shift() ?? ''));
      if (row < 0 || col < 0) throw new Refusal('A cell is a row and a column: front or back, then left, middle or right. A large unit takes the named column and the next.');
      Object.assign(command, { row, col });
      break;
    }
    case 'to': {
      const point = /^(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)$/.exec(text);
      if (point) command.to = Object.fromEntries(['x', 'y'].map((axis, index) => [axis, Number(point[index + 1]) + (point[index + 1].includes('.') ? 0 : 0.5)]));
      else {
        const { x, y } = view.map ? view.map.sites.find(({ id }) => id === find('place', text, view)) : {};
        command.to = { x, y };
      }
      break;
    }
    case 'target': {
      const { target } = content.items[command.itemId];
      if (target === 'unit') command.unitId = find('unit', text, view);
      else if (target === 'squad' || target === 'site') command.squadId = find('squad', text, view);
      else if (target === 'enemy') command.targetId = find('enemy', text, view);
      else throw new Refusal(`${itemOf(command.itemId)} is used on nobody: do use ${command.itemId}`);
      break;
    }
    default: throw new Error(`Unknown argument kind ${kind}`);
  }
}

/** A command as the words that give it. */
function orderText(command, view) {
  const word = ORDER_OF[command.type];
  const parts = ORDERS[word].args.map((arg) => {
    const kind = arg.replace('?', '');
    switch (kind) {
      case 'squad': return command.squadId;
      case 'unit': return command.unitId;
      case 'enemy': return command.targetId;
      case 'place': return command.siteId;
      case 'shop': return command.siteId ?? 'trader';
      case 'map': return command.mapId;
      case 'item': return command.itemId;
      case 'equipment': return command.itemId ?? 'nothing';
      case 'card': return command.cardId;
      case 'class': return command.classId;
      case 'words': return quote(command.name);
      case 'tactic': return command.tactic;
      case 'answer': return command.answerId;
      case 'choice': return command.choiceId;
      case 'count': return command.count;
      case 'cell': return `${ROWS[command.row]} ${COLS[command.col]}`;
      case 'to': return view.map?.sites.find((site) => distance(site, command.to) < 1e-6)?.id ?? (command.to.x % 1 === 0.5 && command.to.y % 1 === 0.5 ? tileOf(command.to) : `${command.to.x.toFixed(2)},${command.to.y.toFixed(2)}`);
      case 'target': return command.unitId ?? command.squadId ?? command.targetId;
      default: return undefined;
    }
  });
  return [word, ...parts.filter((part) => part !== undefined)].join(' ');
}

const legal = (type, limit) => forwardFirst(sim.legalCommands(content, now.game, limit).find((entry) => entry.type === type)?.examples ?? []);
const isBack = ({ type, unitId, classId }) => type === 'promote' && sim.promotions(content, now.game, unitId).some((option) => option.classId === classId && option.back);
/** A return to an earlier class is legal but seldom wanted, so it is not the example to give. */
const forwardFirst = (examples) => [...examples.filter((one) => !isBack(one)), ...examples.filter(isBack)];

/** Up to three orders of a type that would be accepted, ready to copy. */
function examplesOf(type, limit = 3) {
  const view = sim.playerView(content, now.game);
  const examples = legal(type, limit);
  return examples.length === 0 ? [`No "${ORDER_OF[type]}" is possible now. What is: ${call('can')}`] : ['This would work:', ...examples.map((command) => `  ${call(`do ${orderText(command, view)}`)}`)];
}

/** What a refusal's few words leave open: how much is missing, who could instead, where to go. */
/** For each squad on the map, what keeps it from hiring. */
function whyNoHire(view) {
  const { game } = now;
  return view.squads.filter(({ on }) => on).map((squad) => {
    const [offer] = sim.hiringOffers(content, game, squad.id);
    const { reason } = offer ? sim.check(content, game, { type: 'hire', squadId: squad.id, classId: offer.classId }) : {};
    const words = offer ? sim.REASONS[reason] ?? 'It can.' : content.maps[game.map.id].noHire ? sim.REASONS.no_hire_here
      : view.map.sites.find(({ id }) => id === squad.on.siteId)?.type === 'town' && squad.on.state === 'idle' ? 'Its leader can hire nobody.' : 'It has to stand in a town of ours.';
    return `  ${squad.name} (${squad.id}): ${words}`;
  });
}

const aClass = (classId) => `${/^[AEIOU]/.test(classOf(classId)) ? 'an' : 'a'} ${classOf(classId)}`;

function refusalDetail(command, reason, view) {
  const { game } = now;
  const unit = view.units.find(({ id }) => id === command.unitId);
  const squad = view.squads.find(({ id }) => id === command.squadId);
  switch (reason) {
    case 'wrong_activity': return `Now ${ACTIVITY[view.activity]}. "${ORDER_OF[command.type]}" works when ${ORDERS[ORDER_OF[command.type]].where.map((where) => ACTIVITY[where]).join(', or ')}.`;
    case 'not_enough_gold': {
      const price = command.type === 'deploy' ? squad.info.cost : command.type === 'buy' ? content.items[command.itemId].price * command.count
        : command.type === 'revive' ? sim.reviveCost(content, game.units[unit.id]) : command.type === 'hire' ? sim.hiringOffers(content, game, squad.id).find(({ classId }) => classId === command.classId)?.price : null;
      return `You have ${view.gold}${price ? `, and it costs ${price}` : ''}. Towns pay at noon.`;
    }
    case 'requirements_not_met': {
      const option = sim.promotions(content, game, unit.id).find(({ classId }) => classId === command.classId);
      return promotionText(option, unit);
    }
    case 'needs_leader': return squad ? `Living members who can lead ${squad.name}: ${squad.members.map(({ unitId }) => view.units.find(({ id }) => id === unitId)).filter(({ dead, now: stats }) => !dead && stats.canLead).map(({ id, name }) => `${name} ${id}`).join(', ') || 'none'}.` : 'Its leader can only leave last, or after another leader is named.';
    case 'cannot_lead': return !unit ? null : command.type === 'promote' ? `${unit.name} leads a squad, and the class ${classOf(command.classId)} cannot. Name another leader first.` : `${unit.name} is ${aClass(unit.class)}. \`look army\` says who can lead.`;
    case 'cannot_hire': {
      const leader = view.units.find(({ id }) => id === squad.leaderId);
      return `${leader.name} leads ${squad.name} as ${aClass(leader.class)} and can hire ${sim.hiringOffers(content, game, squad.id).map(({ classId, price }) => `${classId} (${price} gold)`).join(', ') || 'nobody'}.`;
    }
    case 'not_at_site':
      if (command.type === 'hire' && squad?.on?.state === 'idle' && view.map.sites.some(({ id, type, owner }) => id === squad.on.siteId && type === 'town' && owner === 'player')) return 'It does stand in a town of yours, but its leader\'s class hires nobody.';
      return { recall: 'Recall works on your own base.', hire: 'The squad has to stand still in a town of yours.', revive: 'A squad has to stand in a temple of yours.' }[command.type] ?? 'Places with a shop show their goods in `look <place>` while a squad stands there.';
    case 'no_effect': if (command.type === 'dialogueNext') return 'They wait for an answer.';
      return command.type === 'playCard' ? 'Healing needs wounds and curing an ailment. Sleep, charm, death and the sun do nothing to named people, and a boss cannot be sent away.' : null;
    case 'not_found': return command.type === 'promote' && unit ? `${unit.name} is ${aClass(unit.class)} and cannot become that. \`look ${unit.id}\` lists what is open.` : null;
    default: return null;
  }
}

const MISSING = { level: 'a higher level', ali_low: 'more alignment', ali_high: 'less alignment', cha: 'more charisma', item: 'an item' };
function promotionText({ classId, ok, back, needs, missing }, { level, stats }) {
  if (back) return `${classOf(classId)} (${classId}): back to an earlier class, any time`;
  const parts = [needs.level && `level ${needs.level} (has ${level})`, needs.ali && `alignment ${needs.ali.join('-')} (has ${stats.ali})`, needs.cha && `charisma ${needs.cha} (has ${stats.cha})`, needs.item && `use ${itemOf(needs.item)} on it`].filter(Boolean);
  return `${classOf(classId)} (${classId}): ${ok ? 'READY' : `lacks ${missing.map((what) => MISSING[what]).join(', ')}`}. Needs ${parts.join(', ') || 'nothing'}`;
}

// ---------------------------------------------------------------- what is shown

/** The open game. One call plays one game, so there is only ever one. */
let now = null;
let flags = {};
let callPrefix = '';

function callOf(file) {
  const inside = !path.relative(ROOT, process.cwd()).startsWith('..');
  return `node ${quote(inside ? path.relative(process.cwd(), SCRIPT) : SCRIPT)} ${quote(file)}`;
}
const call = (words) => `${callPrefix} ${words}`;

const clockText = ({ day, hour, minute, night }) => `day ${day}, ${two(hour)}:${two(minute)} (${night ? 'night' : 'day'})`;

/** One line: where we are in time and money. */
function statusLine(view) {
  if (!view.leaderId) return 'A new game: the opening questions decide what kind of leader you are.';
  const where = view.map ? `${view.map.name}, ${clockText(view.map.clock)}` : 'Camp';
  return `${where}. Gold ${view.gold}. Reputation ${view.reputation}/100.`;
}

const health = (units) => {
  const living = units.filter(({ dead, stats }) => !dead && stats.hp > 0);
  const most = units.reduce((sum, { stats }) => sum + stats.hp, 0);
  return most === 0 ? 100 : Math.round((living.reduce((sum, { hp }) => sum + hp, 0) / most) * 100);
};
const membersOf = (view, squad) => squad.members.map(({ unitId }) => view.units.find(({ id }) => id === unitId));
const siteAt = (view, point, reach = 0.6) => view.map.sites.find((site) => distance(site, point) <= reach);
const spot = (view, point) => siteAt(view, point)?.name ?? `tile ${tileOf(point)}`;

function squadLine(view, squad) {
  const units = membersOf(view, squad);
  const leader = units.find(({ id }) => id === squad.leaderId);
  const dead = units.filter((unit) => unit.dead).length;
  const { on } = squad;
  let doing = `marches as ${squad.info.move.replace('_', ' ')}, pay ${squad.info.cost}`;
  if (on) {
    const end = on.path.at(-1);
    const route = end && !on.pursuing && !on.leaderless && on.state === 'moving' ? sim.previewPath(content, now.game, squad.id, end) : null;
    doing = on.leaderless ? `at ${spot(view, on)}, without a leader, walking home`
      : on.state === 'pushed' ? `at ${spot(view, on)}, being driven back`
        : on.pursuing ? `at ${spot(view, on)}, hunting ${on.pursuing}`
          : end ? `at ${spot(view, on)}, on the way to ${spot(view, end)}${route ? `, ${hoursText(route.hours)} left` : ''}`
            : `standing at ${spot(view, on)}`;
    const rest = (on.readyTick - now.game.map.tick) / content.rules.ticksPerHour;
    if (rest > 0) doing += `, regrouping: no battle for ${hoursText(rest)}`;
  }
  return `${squad.id} ${squad.name}: led by ${leader.name} (${classOf(leader.now.form)} L${leader.level}), ${plural(units.length, 'unit')}${dead ? `, ${dead} DEAD` : ''}, health ${health(units)}%, ${doing}`;
}

function siteLine(view, site) {
  const parts = [`${site.id}: ${site.name}, ${site.type === 'gate' ? 'Raven Gate' : site.type}, ${site.type === 'gate' ? (site.opens ? `open, to ${content.maps[site.opens].name}` : 'closed') : OWNER[site.owner]}, tile ${tileOf(site)}${site.needsFlight ? ', ONLY FLIERS CAN GET THERE' : ''}`];
  if (site.income) parts.push(`${site.owner === 'player' ? 'pays' : 'would pay'} ${site.income} a noon`);
  if (site.goods) parts.push('SHOP open to you');
  return parts.join(', ');
}

function foeLine(foe) {
  const { character, class: classId, level } = foe.leader;
  const state = foe.leaderless ? ', leaderless' : { moving: ', on the move', pushed: ', driven back' }[foe.state] ?? '';
  return `${foe.id}: ${foe.name}${foe.boss ? ' (THE BOSS)' : ''}, led by ${character ? `${content.characters[character].name}, ` : 'a '}${classOf(classId)} L${level}, tile ${tileOf(foe)}${state}`;
}

function battleLines(view) {
  const { battle, cards } = view;
  const names = now.names;
  const cell = (side, row, col) => {
    const here = battle.fighters.filter((one) => one.side === side && one.row === row && !one.away);
    const isLarge = (one) => content.classes[one.class].size === 'L';
    // A small one fits between two large ones, which then stand at the edges.
    const isBetween = here.some((one) => one.col === 1 && !isLarge(one)) && here.some((one) => isLarge(one));
    const spot = (one) => (isBetween && isLarge(one) && one.col === 1 ? 2 : one.col);
    const id = here.find((one) => spot(one) === col) ?? here.find((one) => isLarge(one) && !isBetween && one.col === col - 1);
    if (!id) return '-';
    if (spot(id) !== col) return `(${id.id} too)`;
    const { action } = sim.rowsOf(content, id)[row];
    const state = id.dead ? 'DEAD' : `${id.maxHp === 0 ? 'undead' : `${id.hp}/${id.maxHp}`} ${content.actions[action].name} x${id.actionsLeft}${id.statuses.length ? ` [${id.statuses.join(', ')}]` : ''}`;
    return `${id.name} ${id.id}${id.leader ? '*' : ''} L${id.level} ${state}`;
  };
  // Seen from our side: their left is on our right, so that who stands face to face is in the same column.
  const grid = [['right', 1, [2, 1, 0]], ['right', 0, [2, 1, 0]], ['left', 0, [0, 1, 2]], ['left', 1, [0, 1, 2]]]
    .map(([side, row, cols]) => [`${side === 'left' ? 'our' : 'enemy'} ${ROWS[row]}`, ...cols.map((col) => cell(side, row, col))]);
  const widths = grid[0].map((_, index) => Math.max(...grid.map((line) => line[index].length)));
  const table = grid.map((line) => `  ${line.map((text, index) => text.padEnd(widths[index])).join(' | ')}`.trimEnd());
  table.splice(2, 0, `  ${'-'.repeat(12)}`);
  const own = now.game.map.contact.left;
  const canAct = (one) => !one.dead && !one.away && one.actionsLeft > 0;
  const waiting = battle.order.filter((id) => battle.fighters.some((one) => one.id === id && canAct(one)));
  const next = waiting.map((id) => names.unit(id)).join(', ') || (battle.fighters.some(canAct) && battle.round < battle.rounds ? 'a new round begins' : 'nobody, so the battle ends with the next step');
  const { left, right } = battle.damage;
  const boss = view.map.others.find(({ id }) => id === now.game.map.contact.right)?.boss;
  const lines = [
    `BATTLE, ${battle.round === 0 ? `${plural(battle.rounds, 'round')}, no blow struck yet` : `round ${battle.round} of ${battle.rounds}`}, on ${content.terrain[battle.terrain].name.toLowerCase()}, light ${battle.light}/100${battle.wild ? ', against a wild creature' : boss ? ', against THE BOSS' : ''}. (* leads, xN actions left)`,
    ...table,
    `Damage done: by us ${left}, by them ${right}${battle.round === 0 ? '' : `; ended now, ${boss || left < right ? 'we would lose' : left > right ? 'we would win' : 'it would be a draw'}`}. ${boss ? 'The boss wins if he still stands at the end, whatever the damage.' : 'More damage wins, unless a side falls first.'}`,
    `Our tactic (${own}): ${battle.tactics.left}. Theirs: ${battle.tactics.right}. Next to act: ${next}.`,
  ];
  if (cards.length > 0) {
    lines.push('Cards in hand (each works once, and their damage does not count for winning):');
    for (const id of new Set(cards)) lines.push(`  ${id}${cards.filter((one) => one === id).length > 1 ? ` x${cards.filter((one) => one === id).length}` : ''}: ${content.cards[id].battleText}${sim.check(content, now.game, { type: 'playCard', cardId: id }).reason === 'no_effect' ? ' (no effect now)' : ''}`);
  }
  if (battle.persuade !== null) lines.push(`Persuading it to join would work with ${battle.persuade}%.`);
  return lines;
}

/** What is waiting for the player, and commands to go on with. */
function waitingLines(view) {
  const offer = (list) => ['Next:', ...list.map(([words, note]) => `  ${call(words)}${note ? `   # ${note}` : ''}`)];
  switch (view.activity) {
    case 'dialogue': {
      const { line, choices } = view.dialogue;
      return [lineText(line, now.game), '', ...offer(choices.length > 0 ? choices.map(({ id, text }) => [`do choose ${id}`, `"${text}"`]) : [['do next', 'read on']])];
    }
    case 'questionnaire': {
      const { number, of, card, text, answers } = view.question;
      return [`Question ${number} of ${of}, card ${cardOf(card)}: ${text}`, '', ...offer(answers.map(({ id, text: words }) => [`do answer ${id}`, `"${words}"`]))];
    }
    case 'battle': {
      const own = now.game.map.contact.left;
      const isSpent = view.battle.round > 0 && !view.battle.fighters.some(({ dead, away, actionsLeft }) => !dead && !away && actionsLeft > 0);
      const list = isSpent ? [['wait round', 'nobody has an action left: end the battle']] : [['wait round', 'fight one round, then decide again'], ['wait battle', 'let it run to the end']];
      if (view.battle.persuade !== null) list.push(['do persuade', `${view.battle.persuade}%`]);
      list.push([`do tactic ${own} ${view.battle.tactics.left === 'leader' ? 'best' : 'leader'}`, 'change whom we go for']);
      const [card] = legal('playCard', 1);
      if (card) list.push([`do card ${card.cardId}`, 'one of your cards']);
      list.push(['do retreat', 'run; we lose, and everybody 1 charisma']);
      return offer(list);
    }
    case 'victory': return ['The stage is won.', ...offer([['do leave', 'to camp; everybody is healed'], ['report', 'result and replay']])];
    case 'ended': return [...endedLines(view), '', ...offer([['report', 'result and replay'], ['undo', 'take the last call back']])];
    case 'defeat': if (view.map.reason === 'base_lost') return ['The stage is lost, but not the war.', ...offer([['do leave', 'to camp; everybody is healed, and the stage can be tried again'], ['retry', 'begin this stage again as if nothing had happened'], ['report', 'result and replay']])];
      return ['Your main leader is dead, and no order is left.', ...offer([['undo', 'take the last call back (undo 5 for five)'], ['retry', 'begin this stage again'], ['report', 'result and replay']])];
    case 'camp': return ['You are in camp. Put the army in order (look army, can), then begin a stage.', ...offer([...chartOf(view).filter(({ won }) => !won || view.mapsOpen.length < 5).map(({ id, name, won }) => [`do start ${id}`, `${name}${won ? ', won before: a visit without the enemy\'s army' : ''}`]), ...(view.mapsWon.length > 0 ? [['look chart', 'all stages, and what is left to find in them']] : []), ['look army', 'who is who'], ['can', 'every order']])];
    default: return offer(marchIdeas(view));
  }
}

/** The stages that are open, those still to be won first. Of the unfreed places only those already found are counted. */
const chartOf = (view) => view.mapsOpen.map((id) => {
  const def = content.maps[id];
  const { sites } = now.game.places[id] ?? {};
  return { id, name: def.name, won: view.mapsWon.includes(id), unfreed: sites ? def.sites.filter((site) => site.type !== 'gate' && sites[site.id].found && !sites[site.id].freed).map(({ name }) => name) : [] };
}).sort((a, b) => a.won - b.won);

const chartLines = (view) => [
  `Stages open: ${view.mapsOpen.length}, won: ${view.mapsWon.length}. ${plural(view.days, 'day')} gone.`,
  ...chartOf(view).map(({ id, name, won, unfreed }) => `  ${id} ${name}: ${won ? 'won; a visit costs a day, and reputation at each noon' : 'still to be won'}${unfreed.length ? `; not yet freed: ${unfreed.join(', ')}` : ''}`),
];

function endedLines({ ended }) {
  return [`${ended.title.toUpperCase()} (${cardOf(ended.card)})`, ...ended.text, ...ended.partings.map(({ text }) => text), '', `Reputation ${ended.reputation}. ${plural(ended.days, 'day')} of war. Ending: ${ended.id}, a ${{ good: 'good', middling: 'middling', bad: 'bad' }[ended.kind]} one, with ${plural(ended.points, 'point')}.`];
}

/** A squad sent out shortly before noon is paid twice. */
function noonNote({ map }) {
  const minutes = ((content.rules.noonHour + 24 - map.clock.hour) % 24 || 24) * 60 - map.clock.minute;
  return minutes < 180 ? ` (noon is ${hoursText(minutes / 60)} away: waiting for it saves one pay)` : '';
}

/** A few sensible orders on the map, not all of them. */
function marchIdeas(view) {
  const ideas = [];
  const { map } = view;
  const foes = map.others.filter(({ side }) => side === 'enemy');
  const towns = map.sites.filter(({ owner, type }) => owner !== 'player' && type !== 'gate' && type !== 'base');
  // The boss's base comes last, and the main leader only goes when nobody else is out: their fall loses the stage.
  const wanted = towns.length > 0 ? towns : map.sites.filter(({ owner, type }) => owner !== 'player' && type !== 'gate');
  const isAlone = view.squads.filter(({ on }) => on).length === 1;
  const headedFor = new Set(view.squads.filter(({ on }) => on?.path.length > 0).map(({ on }) => siteAt(view, on.path.at(-1))?.id));
  if (map.revisit) ideas.push(['do leave', 'leave when you like']);
  for (const squad of view.squads.filter(({ on, leaderId }) => on && on.state === 'idle' && !on.leaderless && (isAlone || leaderId !== view.leaderId))) {
    if (ideas.length >= 3) break;
    const foe = foes.filter((one) => !one.boss && distance(one, squad.on) < 6).sort((a, b) => distance(a, squad.on) - distance(b, squad.on))[0];
    const site = wanted.filter(({ id }) => !headedFor.has(id)).sort((a, b) => distance(a, squad.on) - distance(b, squad.on))[0];
    const command = foe ? { type: 'pursue', squadId: squad.id, targetId: foe.id } : site && { type: 'move', squadId: squad.id, to: { x: site.x, y: site.y } };
    const answer = command && sim.check(content, now.game, command);
    if (!answer?.ok) continue;
    if (site && !foe) headedFor.add(site.id);
    ideas.push([`do ${orderText(command, view)}`, `${squad.name} is idle; ${hoursText(answer.hours)} away${!foe && site.type === 'base' ? '; the enemy leader holds it' : ''}`]);
  }
  const [deploy] = legal('deploy', 1);
  if (deploy) {
    const squad = view.squads.find(({ id }) => id === deploy.squadId);
    ideas.push([`do deploy ${deploy.squadId}`, `${squad.name}, pay ${squad.info.cost} now and each noon${noonNote(view)}`]);
  }
  ideas.push(['wait event', 'run time until something happens'], ['can', 'every order possible now'], ['map', 'the lie of the land']);
  return ideas;
}

function overview(view) {
  const lines = [statusLine(view)];
  if (view.ended) return [...lines, '', ...waitingLines(view)];
  const { map } = view;
  if (!map) {
    if (view.activity !== 'camp') return [...lines, '', ...waitingLines(view)];
    return [...lines, ...armyLines(view, { short: true }), bagLine(view), cardLine(view), '', ...waitingLines(view)];
  }
  for (const { text, done } of sim.goals(content, now.game)) lines.push(`Goal: ${text}${done ? ' (done)' : ''}. ${map.revisit ? 'A visit: nothing to win.' : `Noons gone: ${map.noons}; each after ${map.deadline} costs reputation.`}`);
  lines.push(`Next noon: towns pay ${map.nextNoon.income}, squads cost ${map.nextNoon.upkeep}.`);
  if (view.battle) lines.push('', ...battleLines(view));
  else {
    const out = view.squads.filter(({ on }) => on);
    const home = view.squads.filter(({ on }) => !on);
    lines.push('', 'Your squads on the map:', ...(out.length ? out.map((squad) => `  ${squadLine(view, squad)}`) : ['  none']));
    if (home.length) lines.push('Squads waiting at the base:', ...home.map((squad) => `  ${squadLine(view, squad)}${squad.info.valid ? '' : ' (CANNOT GO: its leader is dead)'}`));
    lines.push('Places you know of:', ...map.sites.map((site) => `  ${siteLine(view, site)}`));
    const foes = map.others.filter(({ side }) => side === 'enemy');
    lines.push('Enemies in sight:', ...(foes.length ? foes.map((foe) => `  ${foeLine(foe)}`) : ['  none']));
    if (map.traderUntil > now.game.map.tick) lines.push('A travelling trader is here: can buy');
    lines.push(bagLine(view), cardLine(view));
  }
  return [...lines, '', ...waitingLines(view)];
}

const counted = (entries) => entries.map(([id, count]) => `${id}${count > 1 ? ` x${count}` : ''}`).join(', ');
const bagLine = (view) => `Bag: ${counted(Object.entries(view.items)) || 'empty'}.`;
const cardLine = (view) => `Cards: ${view.cards.join(', ') || 'none'}.`;

function unitLine(view, unit) {
  const { now: stats } = unit;
  const ready = sim.promotions(content, now.game, unit.id).filter(({ ok, back }) => ok && !back).map(({ classId }) => classId);
  return `${unit.id} ${unit.name}${unit.name === classOf(unit.class) ? '' : `, ${classOf(stats.form)}`} L${unit.level}${unit.dead ? ' DEAD' : ''} hp ${unit.hp}/${stats.hp} str ${stats.str} agi ${stats.agi} int ${stats.int} ali ${stats.ali} cha ${stats.cha}${stats.canLead ? ', can lead' : ''}${unit.equip ? `, wears ${unit.equip}` : ''}${ready.length ? `, CAN BECOME ${ready.join(', ')}` : ''}`;
}

function armyLines(view, { short = false } = {}) {
  const reserve = view.units.filter(({ squadId }) => !squadId);
  if (short) return ['Squads:', ...view.squads.map((squad) => `  ${squadLine(view, squad)}`), `Reserve: ${counted(Object.entries(Object.groupBy(reserve, ({ class: id }) => id)).map(([id, list]) => [id, list.length])) || 'nobody'}.`];
  const lines = [];
  for (const squad of view.squads) lines.push(`${squad.id} ${squad.name}${squad.on ? ' (on the map)' : ''}`, ...membersOf(view, squad).map((unit) => `  ${unit.id === squad.leaderId ? '*' : ' '}${unitLine(view, unit)}`));
  lines.push('Reserve', ...(reserve.length ? reserve.map((unit) => `   ${unitLine(view, unit)}`) : ['   nobody']));
  return lines;
}

const statList = (stats, keys = Object.keys(stats)) => keys.map((key) => `${key} ${stats[key]}`).join(', ');
const actionText = ({ action, count }) => `${content.actions[action].name} x${count} (${content.actions[action].elements.join('/')}${content.actions[action].all ? (content.actions[action].type === 'heal' ? ', all of our own' : ', all enemies') : ''}${['blow', 'halve', 'petrify'].includes(content.actions[action].type) ? ', front row first' : ''})`;

const DETAILS = {
  squad(view, id) {
    const squad = view.squads.find((one) => one.id === id);
    const at = (row, col) => {
      const member = squad.members.find((one) => one.row === row && one.col === col);
      if (member) { const unit = view.units.find((one) => one.id === member.unitId); return `${unit.name} ${unit.id}${unit.id === squad.leaderId ? '*' : ''}`; }
      const wide = squad.members.find((one) => one.row === row && one.col === col - 1);
      return wide && content.classes[view.units.find((one) => one.id === wide.unitId).class].size === 'L' ? '(same)' : '-';
    };
    const { info } = squad;
    return [
      squadLine(view, squad),
      `Tactic ${squad.tactic}: goes for ${TACTICS[squad.tactic]}. Moves as ${info.move.replace('_', ' ')}. Uses ${info.slots} of 5 places (large units take 2). Alignment ${Math.round(info.ali)}, affinity ${info.affinity}. Pay ${info.cost}.`,
      ...ROWS.map((name, row) => `  ${name.padEnd(5)} ${COLS.map((_, col) => at(row, col)).join(' | ')}`),
      ...membersOf(view, squad).flatMap((unit) => {
        const { row } = squad.members.find(({ unitId }) => unitId === unit.id);
        return [`  ${unitLine(view, unit)}`, `      does ${actionText(sim.unitActions(content, now.game, unit.id)[row])}`];
      }),
      squad.on ? 'On the map its formation cannot be changed; tactic, items and promotions can.' : `Rearrange: ${call(usage('place'))}`,
    ];
  },
  unit(view, id) {
    const unit = view.units.find((one) => one.id === id);
    const def = content.classes[unit.now.form];
    const options = sim.promotions(content, now.game, id);
    return [
      `${unitLine(view, unit)}`,
      `${def.name}: ${def.text}`,
      `Experience ${unit.exp}/100, kills ${unit.kills}, ${unit.squadId ? `in ${now.names.squad(unit.squadId)}` : 'in the reserve'}, luck ${unit.now.luk}, affinity ${unit.now.affinity}, moves as ${unit.now.move.replace('_', ' ')}, ${def.size === 'L' ? 'large, takes 2 places' : 'small'}, pay ${unit.now.cost}.`,
      `Resists: ${statList(unit.now.resist)}.`,
      ...sim.unitActions(content, now.game, id).map((action, row) => `In the ${ROWS[row]} row: ${actionText(action)}`),
      ...(options.length ? ['Classes:', ...options.map((option) => `  ${promotionText(option, unit)}`)] : ['No other class is open to it.']),
      ...(def.hires ? [`As a leader can hire in towns: ${def.hires.join(', ')}.`] : []),
    ];
  },
  place(view, id) {
    const site = view.map.sites.find((one) => one.id === id);
    const lines = [siteLine(view, site)];
    if (site.text && (site.owner === 'player' || site.type === 'gate')) lines.push(`"${site.text}"`);
    if (site.type === 'gate') return [...lines, 'Nobody can hold it. It opens for a squad that comes near while the right sword is in the bag, not worn.'];
    if (site.type === 'temple') lines.push('A temple heals 8 an hour, lifts alignment, revives the dead for three times their pay, and may hold a find.');
    else lines.push(`Population ${site.population}, morale ${site.morale}, favour ${site.favour}. A squad heals ${site.type === 'base' ? 8 : 4} an hour here once it is ours.`);
    if (site.owner !== 'player' && site.type !== 'temple') {
      lines.push('Reputation if it is freed by:');
      for (const squad of view.squads) lines.push(`  ${squad.id} ${squad.name}: ${signed(sim.freeingEffect(content, now.game, squad.id, id).amount)}`);
    }
    if (site.goods) lines.push('On sale:', ...site.goods.map((itemId) => `  ${itemId} ${content.items[itemId].price}: ${content.items[itemId].name}. ${content.items[itemId].text}`));
    else if (site.type === 'town') lines.push(site.owner === 'player' ? 'Goods show while a squad of yours stands here, if it has a shop.' : 'Whether it has a shop shows once it is ours and a squad stands in it.');
    for (const squad of view.squads.filter(({ on }) => on?.siteId === id)) {
      const offers = sim.hiringOffers(content, now.game, squad.id);
      lines.push(`Here: ${squad.name} (${squad.id}).${offers.length ? ` It could hire ${offers.map(({ classId, level, price }) => `${classId} L${level} for ${price}`).join(', ')}.` : ''}`);
    }
    const near = view.squads.filter(({ on }) => on && on.siteId !== id).flatMap((squad) => {
      const answer = sim.check(content, now.game, { type: 'move', squadId: squad.id, to: { x: site.x, y: site.y } });
      return answer.ok ? [`${squad.id} ${hoursText(answer.hours)}`] : [];
    });
    if (near.length) lines.push(`Marching time: ${near.join(', ')}.`);
    return lines;
  },
  enemy(view, id) {
    const foe = view.map.others.find((one) => one.id === id);
    return [foeLine(foe), ...(foe.members ? ['Members, as seen in battle:', ...foe.members.map(({ row, col, class: classId, level, dead }) => `  ${ROWS[row]} ${COLS[col]}: ${classOf(classId)} L${level}${dead ? ', dead' : ''}`)] : ['Whom it is made of is seen in the first battle with it.'])];
  },
  item(view, id) {
    const { name, text, type, price, element, stats, resist, target, kind } = content.items[id];
    const does = type === 'equipment' ? `Equipment, ${kind}${element ? `, ${element}` : ''}.${stats ? ` ${Object.entries(stats).map(([key, value]) => `${key} ${signed(value)}`).join(', ')}.` : ''}${resist ? ` Resists: ${Object.entries(resist).map(([key, value]) => `${key} ${signed(value)}`).join(', ')}.` : ''}` : type === 'story' ? 'It cannot be used, but somebody may ask for it.' : `Used on: ${{ unit: 'a unit', squad: 'a squad', site: 'a squad, which goes to a town of yours', enemy: 'an enemy squad', none: 'nobody' }[target]}. ${useText(content.items[id])}`;
    return [`${name} (${id}), ${view.items[id] ?? 0} in the bag, price ${price}, sells for ${sim.sellPrice(content, id)}. ${text}`, does];
  },
  card(view, id) {
    return [`${cardOf(id)} (${id}), ${view.cards.filter((one) => one === id).length} in hand.`, `In a battle: ${content.cards[id].battleText}`, `When drawn: ${content.cards[id].drawText}`];
  },
  class(view, id) {
    const def = content.classes[id];
    return [
      `${def.name} (${id}): ${def.text}`,
      `${def.size === 'L' ? 'Large, takes 2 places' : 'Small'}, ${def.canLead ? 'can lead' : 'cannot lead'}, moves as ${def.move.replace('_', ' ')}, affinity ${def.affinity}, pay ${def.cost.first} + ${def.cost.perLevel} a level.`,
      ...def.rows.map((action, row) => `In the ${ROWS[row]} row: ${actionText(action)}`),
      `Resists: ${statList(def.resist)}.`,
      ...(def.from ? [`Comes from ${def.from.join(', ')}${def.needs ? ` with ${[def.needs.level && `level ${def.needs.level}`, def.needs.ali && `alignment ${def.needs.ali.join('-')}`, def.needs.cha && `charisma ${def.needs.cha}`, def.needs.item && `the item ${def.needs.item}`].filter(Boolean).join(', ')}` : ''}.`] : []),
    ];
  },
};

/** What a consumable does, from its data. */
function useText({ use }) {
  const { amount, stat, min, max, hour } = use;
  return {
    heal: `Heals ${amount}.`, healSquad: `Heals ${amount} to everybody in the squad.`, revive: 'Brings back the dead.', level: 'One level up.', stat: `${stat} ${signed(min)}${max !== min ? ` to ${signed(max)}` : ''}.`,
    change: 'Changes the class of those it fits.', squash: 'Lets a witch hire squash heads.', card: 'Draws a card.', home: 'Takes a squad back to the base.', gather: 'Gathers the squads round the main leader.',
    warp: 'Takes a squad to a freed town.', clock: `Moves the clock to ${two(hour ?? 0)}:00.`, findBuried: 'Finds something buried.', findHidden: 'Finds a hidden place.', breakWalls: 'Breaks the walls on this map.',
    callWild: 'Calls a wild creature to a squad.', winOver: 'Wins an enemy squad over.', join: 'Somebody joins the squad.', trader: 'Calls the travelling trader.',
  }[use.type] ?? '';
}

const TOPICS = {
  chart: (view) => chartLines(view),
  battle: (view) => (view.battle ? battleLines(view) : ['There is no battle now.']),
  army: (view) => armyLines(view),
  items: (view) => (Object.keys(view.items).length ? Object.entries(view.items).flatMap(([id]) => DETAILS.item(view, id)) : ['The bag is empty.']),
  cards: (view) => (view.cards.length ? [...new Set(view.cards)].flatMap((id) => DETAILS.card(view, id)) : ['No cards in hand.']),
  shop: (view) => {
    const lines = (view.map?.sites ?? []).filter(({ goods }) => goods).flatMap(({ id }) => DETAILS.place(view, id));
    const goods = view.map && sim.goodsAt(content, now.game);
    if (goods) lines.push('The travelling trader sells:', ...goods.map((itemId) => `  ${itemId} ${content.items[itemId].price}: ${content.items[itemId].name}`));
    return lines.length ? lines : ['No shop is open to you now: a squad has to stand in a town of yours that has one.'];
  },
};

/** What `--all` adds: read from the state itself. */
function hiddenLines(game) {
  if (!game.map) return ['', 'HIDDEN (--all): nothing outside a map but the dice.'];
  const def = content.maps[game.map.id];
  const { map } = game;
  return ['', 'HIDDEN (--all, the report will say so):',
    ...def.sites.filter(({ id }) => !map.sites[id].found).map(({ id, name, x, y }) => `  hidden place ${id} (${name}) at tile ${x},${y}`),
    ...def.sites.filter(({ shop }) => shop).map(({ id, shop }) => `  shop at ${id}: ${shop.join(', ')}`),
    ...def.buried.filter(({ id }) => !map.dug.includes(id)).map(({ id, x, y, item }) => `  buried ${id} at tile ${x},${y}: ${item ?? 'random equipment'}`),
    ...Object.values(map.deployed).filter(({ id, side }) => side === 'enemy' && !sim.isVisible(content, game, id)).map(({ id, x, y }) => `  unseen ${id} at tile ${tileOf({ x, y })}: ${map.squads[id].members.map(({ unitId }) => `${map.units[unitId].class} L${map.units[unitId].level} ${map.units[unitId].hp}hp`).join(', ')}`),
    `  still to come: ${map.revisit ? '' : def.enemies.filter(({ boss, id, times }) => !boss && (times >= 255 || (map.waves[id] ?? 0) < times)).map(({ id, times }) => `${id} x${times >= 255 ? 'without end' : times - (map.waves[id] ?? 0)}`).join(', ') || 'nobody'}`,
  ];
}

// ---------------------------------------------------------------- the map in letters

const GROUND = { deep: '~', shallows: '-', reef: '=', plain: '.', forest: '*', snow_forest: '*', hill: 'n', snow_hill: 'n', cliff: '^', snow_peak: '^', volcano: '^', swamp: '"', waste: ',', desert: ',', snow: '_', wall: '%', sky: ' ' };

function mapLines(view) {
  const def = content.maps[view.map.id];
  const byChar = Object.fromEntries(Object.values(content.terrain).map((terrain) => [terrain.char, terrain]));
  const used = new Map();
  const rows = def.terrain.map((line, y) => [...line].map((char, x) => {
    const { id, name } = def.overlay[y][x] === '#' ? { id: 'road', name: 'Road' } : byChar[char];
    const mark = id === 'road' ? '#' : GROUND[id] ?? '?';
    used.set(mark, used.has(mark) && !used.get(mark).includes(name) ? `${used.get(mark)}, ${name}` : name);
    return mark;
  }));
  const key = [];
  const put = (mark, { x, y }, text) => {
    const line = rows[Math.floor(y)];
    if (line?.[Math.floor(x)] !== undefined) line[Math.floor(x)] = mark;
    key.push(`  ${mark} ${text}`);
  };
  view.map.sites.forEach((site, index) => put(String.fromCharCode(65 + index), site, siteLine(view, site)));
  view.map.others.forEach((foe, index) => put('abcdefghijklmopqrstuvwxyz'[index], foe, foeLine(foe)));
  view.squads.filter(({ on }) => on).forEach((squad, index) => put(String((index + 1) % 10), squad.on, `${squad.id} ${squad.name} at ${spot(view, squad.on)}`));
  return [
    `${def.name}, ${def.width} by ${def.height} tiles, x to the right, y down. ${clockText(view.map.clock)}.`,
    `    ${Array.from({ length: Math.ceil(def.width / 5) }, (_, index) => String(index * 5).padEnd(5)).join('')}`,
    ...rows.map((line, y) => `${String(y).padStart(3)} ${line.join('')}`),
    'Places are capitals, our squads digits, enemies small letters. A squad hides the place it stands on.',
    ...key,
    `Ground: ${[...used].map(([mark, name]) => `${mark} ${name.toLowerCase()}`).join(', ')}.`,
  ];
}

// ---------------------------------------------------------------- the commands

/** Lines for the reader and data for a program. */
const answer = (lines, data = {}) => ({ lines, data });

const DIFFICULTIES = ['easy', 'normal', 'hard'];

function startNew(file) {
  if (fs.existsSync(file) && !flags.force) throw new Refusal([`There is already something at ${file}. Take another name, or add --force to write over it.`]);
  const trial = flags.map === 'trial';
  const isLater = flags.map !== undefined && !trial && flags.map !== content.rules.firstMap;
  if (isLater && !content.maps[flags.map]) throw new Refusal(`There is no stage "${flags.map}". There are: ${Object.keys(content.maps).join(', ')}.`);
  const seed = flags.seed === undefined ? Math.floor(Math.random() * 1e9) : Number(flags.seed);
  if (!Number.isSafeInteger(seed) || seed < 0) throw new Refusal('--seed takes a whole number.');
  const difficulty = flags.difficulty ?? 'normal';
  if (!DIFFICULTIES.includes(difficulty)) throw new Refusal(`--difficulty takes one of ${DIFFICULTIES.join(', ')}.`);
  if (flags.leader !== undefined && (!trial || !content.leaders[flags.leader])) throw new Refusal(`--leader goes with --map trial and takes one of ${Object.keys(content.leaders).join(', ')}. In the campaign the questions decide.`);
  if (!['m', 'f', undefined].includes(flags.sex)) throw new Refusal('--sex takes m or f.');
  let answers;
  if (flags.answers !== undefined) {
    answers = [...flags.answers.replace(/[\s,]/g, '')];
    if (trial || isLater || answers.length !== content.rules.questionCount || answers.some((id) => !['a', 'b', 'c'].includes(id))) throw new Refusal(`--answers takes ${content.rules.questionCount} letters a, b or c for the campaign's questions, such as abcabc.`);
  }
  const options = { seed, leaderName: flags.name ?? 'Wren', sex: flags.sex ?? 'm', difficulty, mode: trial ? 'trial' : 'campaign', ...(answers && { answers }), ...(flags.leader && { leaderType: flags.leader }) };
  const book = freshBook(isLater ? suited(flags.map, options).game : sim.createGame(content, options), { ...options, ...(isLater && { map: flags.map }) });
  now = open(file, book);
  writeWhole(file, book);
  const view = sim.playerView(content, now.game);
  return answer([
    `A new game: ${{ trial: 'the trial battle', campaign: 'the campaign', bonus: 'Wyrmrock, a battle of its own' }[now.game.mode]}, ${difficulty}, seed ${seed}, kept in ${file}.${isLater ? ` You are in camp before ${content.maps[flags.map].name}, with the army that is usual there.` : ''}`,
    'You lead squads of up to five over a map in real time. Free towns for gold, cards and a good name; beat the enemy leader on his base to win.',
    'You lose if your main leader falls, and must begin the stage again if an enemy takes your base, so leave a guard. Time only runs when you say `wait`. More: help, docs/PLAYING.md.',
    '', ...overview(view),
  ], { seed, options, view });
}

function doLook(play, words) {
  const view = sim.playerView(content, play.game);
  const hidden = flags.all ? hiddenLines(play.game) : [];
  const all = flags.all && { hidden: settled(play.game) };
  if (words.length === 0) return answer([...overview(view), ...hidden], { view, ...all });
  const text = words.join(' ');
  if (TOPICS[slug(text)]) return answer([...TOPICS[slug(text)](view), ...hidden], { view, ...all });
  for (const kind of Object.keys(DETAILS)) {
    const found = matches(kind, text, view);
    if (found.length === 1) return answer([...DETAILS[kind](view, found[0].id), ...hidden], { kind, id: found[0].id, thing: thingOf(view, kind, found[0].id), ...all });
    if (found.length > 1) find(kind, text, view); // Says which there are.
  }
  throw new Refusal([`You know of nothing called "${text}".`, `Look at: ${Object.keys(TOPICS).join(', ')}, or the id or name of a squad, unit, place, enemy in sight, item, card or class. Ids are in: ${call('look')}`]);
}

function thingOf(view, kind, id) {
  return { squad: () => view.squads.find((one) => one.id === id), unit: () => ({ ...view.units.find((one) => one.id === id), promotions: sim.promotions(content, now.game, id) }), place: () => view.map.sites.find((one) => one.id === id), enemy: () => view.map.others.find((one) => one.id === id), item: () => content.items[id], card: () => content.cards[id], class: () => content.classes[id] }[kind]();
}

function doCan(play, words) {
  const view = sim.playerView(content, play.game);
  const describe = (command) => {
    if (command.type === 'dialogueChoose') return `"${view.dialogue.choices.find(({ id }) => id === command.choiceId).text}"`;
    const found = ['move', 'pursue'].includes(command.type) ? sim.check(content, play.game, command) : null;
    const { squadId, unitId, classId, itemId, cardId } = command;
    const notes = [
      squadId && view.squads.find(({ id }) => id === squadId)?.name, unitId && view.units.find(({ id }) => id === unitId)?.name, classId && `${classOf(classId)}${isBack(command) ? ' (back to an earlier class)' : ''}`,
      cardId && command.type === 'playCard' && content.cards[cardId].battleText, itemId && itemOf(itemId), found && hoursText(found.hours),
      command.type === 'buy' && `${content.items[itemId].price} gold`, command.type === 'deploy' && `pay ${view.squads.find(({ id }) => id === squadId).info.cost}`,
      command.type === 'revive' && `${sim.reviveCost(content, play.game.units[unitId])} gold`, command.type === 'hire' && `${sim.hiringOffers(content, play.game, squadId).find((offer) => offer.classId === classId).price} gold`,
    ].filter(Boolean);
    return notes.join(', ');
  };
  const useful = (command) => command.type !== 'move' || distance(view.squads.find(({ id }) => id === command.squadId).on, command.to) > 0.5;
  if (words.length > 0) {
    const word = orderWord(words[0]);
    if (!word) throw new Refusal(`"${words[0]}" is no order. Orders: ${Object.keys(ORDERS).join(', ')}.`);
    const { type, text } = ORDERS[word];
    const limit = flags.more ? 1000 : 41;
    let examples = legal(type, limit + 40).filter(useful);
    // A second word narrows it down: `can move s6`.
    if (words[1]) examples = legal(type, 2000).filter(useful).filter((command) => ` ${orderText(command, view)} `.includes(` ${words[1]} `));
    if (examples.length === 0) return answer([`${word} (${text}) is not possible now${words[1] ? ` with ${words[1]}` : ''}. Now ${ACTIVITY[view.activity]}.`, `How it is written: ${usage(word)}`, ...(type === 'hire' ? whyNoHire(view) : [])], { type, orders: [] });
    const shown = examples.slice(0, limit);
    return answer([`${usage(word)}: ${text}`, ...shown.map((command) => `  ${call(`do ${orderText(command, view)}`)}   # ${describe(command)}`),
      ...(examples.length > limit ? [`More: ${call(`can ${word} --more`)}, or narrow it: ${call(`can ${word} <id>`)}`] : []),
      ...(type === 'move' ? ['Any tile can be a goal too, as x,y from `map`.'] : [])], { type, orders: shown.map((command) => ({ command, order: `do ${orderText(command, view)}` })) });
  }
  const list = sim.legalCommands(content, play.game, 60).map(({ type, examples }) => ({ type, examples: forwardFirst(examples.filter(useful)) })).filter(({ examples }) => examples.length > 0);
  const order = Object.values(ORDERS).map(({ type }) => type);
  list.sort((a, b) => order.indexOf(a.type) - order.indexOf(b.type));
  const lines = [`Now ${ACTIVITY[view.activity]}. Orders that would be accepted, with one example each:`];
  for (const { type, examples } of list) {
    const word = ORDER_OF[type];
    lines.push(`${word}: ${ORDERS[word].text}${examples.length > 1 ? ` (${examples.length >= 60 ? '60+' : examples.length} ways: can ${word})` : ''}`, `  ${call(`do ${orderText(examples[0], view)}`)}`);
  }
  if (list.length === 0) lines.push('None.');
  if (['march', 'battle'].includes(view.activity)) lines.push(`Or let time run: ${call(view.activity === 'battle' ? 'wait round' : 'wait event')}`);
  if (view.activity === 'defeat') lines.push(`But: ${call('undo')} or ${call('retry')}`);
  return answer(lines, { activity: view.activity, orders: list.map(({ type, examples }) => ({ type, word: ORDER_OF[type], examples: examples.map((command) => ({ command, order: `do ${orderText(command, view)}` })) })) });
}

function doOrder(play, words) {
  const { session, game } = play;
  const before = sim.playerView(content, game);
  if (words.length === 0) throw new Refusal(`Which order? See ${call('can')}`);
  const command = parseOrder(words, before);
  const planned = session.check(command);
  const refuse = (reason) => new Refusal([`Refused: ${sim.REASONS[reason]}`, refusalDetail(command, reason, before), ...(reason === 'wrong_activity' ? ['', ...waitingLines(before)] : examplesOf(command.type))].filter((line) => line !== null), { reason, command });
  if (!planned.ok) throw refuse(planned.reason);
  const text = orderText(command, before);
  const result = session.issue(command);
  if (!result.ok) throw new Error(`check said yes and issue said ${result.reason}`);
  listen(play);
  if (command.type === 'dialogueNext' && !words[0].startsWith('{')) readOn(play);
  const view = sim.playerView(content, game);
  // The line before a choice stays up, and is shown with the choices.
  if (view.dialogue?.choices.length > 0 && play.told.at(-1) === lineText(view.dialogue.line, game)) play.told.pop();
  const unit = view.units.find(({ id }) => id === command.unitId);
  const lines = [`Done: ${doneText(command, planned, view, text)}`, ...play.told, ...(unit ? [unitLine(view, unit)] : []), statusLine(view)];
  if (['placeUnit', 'createSquad', 'setLeader', 'removeUnit'].includes(command.type)) {
    const changed = view.squads.find(({ members }) => members.some(({ unitId }) => unitId === command.unitId));
    if (changed) lines.push(...DETAILS.squad(view, changed.id).slice(0, 4));
  }
  if (view.activity !== before.activity || !ARMY.includes(view.activity)) lines.push('', ...(view.activity === 'march' || view.activity === 'camp' ? overview(view).slice(1) : [...(view.activity === 'battle' ? [...battleLines(view), ''] : []), ...waitingLines(view)]));
  else lines.push(`Next: more orders, or ${view.activity === 'camp' ? call('look') : call('wait event')}`);
  commit(play, `do ${text}`);
  return answer(lines, { command, ...(planned.hours !== undefined && { hours: planned.hours }), activity: view.activity });
}

/** Reads a scene to its next choice or its end, so that a talk is one call. */
function readOn(play) {
  const { session, game } = play;
  for (let line = sim.dialogueView(content, game); line && line.choices.length === 0; line = sim.dialogueView(content, game)) {
    play.told.push(lineText(line.line, game));
    session.issue({ type: 'dialogueNext' });
    listen(play);
  }
}

function doneText(command, planned, view, text) {
  const squad = view.squads.find(({ id }) => id === command.squadId);
  if (planned.hours !== undefined && squad?.on) {
    const goal = command.type === 'pursue' ? now.names.squad(command.targetId) : spot(view, command.to);
    const rest = (squad.on.readyTick - now.game.map.tick) / content.rules.ticksPerHour;
    const at = view.map.clock.hour + view.map.clock.minute / 60 + planned.hours;
    return `${squad.name} (${squad.id}) sets off for ${goal}, ${hoursText(planned.hours)} away${command.type === 'move' ? `, there about ${two(Math.floor(at) % 24)}:${two(Math.floor((at % 1) * 60))}${at >= 24 ? ' tomorrow' : ''}` : ''}.${rest > planned.hours ? ` It is regrouping, and cannot fight for ${hoursText(rest)}.` : ''}`;
  }
  return `${text}${command.type === 'setTactic' ? `: ${squad.name} goes for ${TACTICS[command.tactic]}` : ''}.`;
}

/** Events that end `wait event`, beside everything that needs an answer. */
const NEWS = ['visited', 'gateOpened', 'siteFreed', 'siteLost', 'siteFound', 'cardDrawn', 'pursuitEnded', 'recalled', 'message', 'noon', 'sighted', 'dug', 'trader', 'battleEnded', 'halted'];
/** Events that end `wait 3` early. */
const ALARMS = ['siteLost', 'sighted'];

function doWait(play, [what = 'event']) {
  const { session, game } = play;
  const before = sim.playerView(content, game);
  const isOurs = (squadId) => Boolean(game.squads[squadId]);
  // Taking a place is told on its edge, a few minutes before the squad stands in its middle: not worth a second stop.
  const wasThere = Object.fromEntries(before.squads.map(({ id, on }) => [id, on?.siteId]));
  const isNews = (event) => NEWS.includes(event.type) || (isOurs(event.squadId) && (event.type === 'leaderless' || (event.type === 'arrived' && !(event.siteId && wasThere[event.squadId] === event.siteId))));
  const until = slug(what);
  if (!['march', 'battle'].includes(before.activity)) throw new Refusal([`Time does not run now: ${ACTIVITY[before.activity]}.`, '', ...waitingLines(before)], { reason: 'wrong_activity' });
  let stopped;
  if (before.activity === 'battle') {
    if (!['event', 'turn', 'round', 'battle', 'end'].includes(until)) throw new Refusal(['A battle is going on, and the clock stands still meanwhile.', 'Wait for: turn, round, battle (to its end).', '', ...waitingLines(before)]);
    stopped = runBattle(play, until);
  } else {
    const hours = Number(what);
    const byEvent = until === 'event';
    if (!byEvent && !(hours > 0 && hours <= 72)) throw new Refusal(`Wait how long? \`wait event\`, or hours from 0.1 to 72 such as \`wait 2\`.${['turn', 'round', 'battle', 'end'].includes(until) ? ' There is no battle now.' : ''}`);
    const { ticksPerHour } = content.rules;
    const end = game.map.tick + Math.max(1, Math.round((byEvent ? 24 : hours) * ticksPerHour));
    while (stopped === undefined) {
      if (!session.step()) stopped = 'answer';
      const fresh = listen(play, { look: game.map?.tick % 5 === 0 });
      if (session.activity() !== 'march') stopped = 'answer';
      else if (fresh.some(byEvent ? isNews : (event) => ALARMS.includes(event.type) || (event.type === 'leaderless' && isOurs(event.squadId)))) stopped = 'event';
      else if (game.map.tick >= end) stopped = 'time';
    }
  }
  const view = sim.playerView(content, game);
  const lines = [play.told.length ? 'What happened:' : view.activity === 'dialogue' ? 'Somebody speaks:' : 'Nothing happened.', ...play.told.map((line) => `  ${line}`)];
  if (view.activity === 'march') {
    lines.push('', statusLine(view), ...view.squads.filter(({ on }) => on).map((squad) => `  ${squadLine(view, squad)}`));
    const foes = view.map.others.filter(({ side }) => side === 'enemy');
    if (foes.length) lines.push('Enemies in sight:', ...foes.map((foe) => `  ${foeLine(foe)}`));
    lines.push('', ...waitingLines(view));
  } else lines.push('', statusLine(view), ...(view.activity === 'battle' ? [...battleLines(view), ''] : []), ...waitingLines(view));
  commit(play, `wait ${what}`);
  return answer(lines, { stopped, activity: view.activity });
}

function runBattle(play, until) {
  const { session, game } = play;
  const { battle } = game.map;
  const first = battle.log.length;
  for (;;) {
    session.step();
    listen(play, { look: !game.map?.battle });
    if (game.map?.battle !== battle) return 'over';
    if (until === 'turn') return 'turn';
    if (['battle', 'end'].includes(until)) continue;
    const isRoundOver = !battle.order.some((id) => !battle.fighters[id].dead && !battle.fighters[id].away && battle.fighters[id].actionsLeft > 0);
    if (isRoundOver) return 'round';
    // `wait event` also stops when somebody has fallen, since that may change the plan.
    if (until === 'event' && battle.log.slice(first).some(({ type }) => type === 'death')) return 'event';
  }
}

function doWhy(play) {
  const view = sim.playerView(content, play.game);
  const shown = view.changes.slice(flags.more ? 0 : -20);
  const WHAT = { gold: 'gold', reputation: 'reputation', ali: 'alignment', cha: 'charisma' };
  const lines = shown.map(({ what, amount, value, cause, day, hour, unitId, siteId, cardId, itemId, parts, mapId }) => {
    const about = [siteId && content.maps[mapId].sites.find(({ id }) => id === siteId).name, cardId && cardOf(cardId), itemId && itemOf(itemId)].filter(Boolean).join(', ');
    return `day ${day} ${two(hour)}h  ${unitId && ['ali', 'cha'].includes(what) ? `${play.names.unit(unitId)} ` : ''}${WHAT[what]} ${signed(amount)}, now ${value}: ${CAUSES[cause]}${about ? ` ${about}` : ''}${parts && WHY_PARTS[cause] ? ` = ${WHY_PARTS[cause](parts)}` : ''}`;
  });
  return answer(lines.length ? [`The latest changes, oldest first${view.changes.length > shown.length ? ` (${view.changes.length} are kept: why --more)` : ''}:`, ...lines] : ['Nothing has changed yet.'], { changes: shown });
}

function doUndo(play, [count = '1']) {
  const { book, file } = play;
  const steps = Number(count);
  if (!Number.isInteger(steps) || steps < 1) throw new Refusal('undo takes a whole number of calls to take back.');
  if (book.undo.length === 0) throw new Refusal('There is nothing to take back.');
  if (steps > book.undo.length) throw new Refusal(`Only ${plural(book.undo.length, 'call')} can be taken back.`);
  const taken = [];
  for (let i = 0; i < steps; i++) {
    const { label, state, count: length, seen, said, dropped } = book.undo.pop();
    book.state = unpack(state);
    book.commands = dropped ? book.commands.concat(dropped) : book.commands.slice(0, length);
    book.seen = seen;
    const forget = book.log.total - said;
    book.log = { total: said, lines: forget >= book.log.lines.length ? [] : book.log.lines.slice(0, -forget) };
    taken.push(label);
  }
  book.undone += steps;
  writeWhole(file, book);
  now = open(file, book);
  const view = sim.playerView(content, now.game);
  return answer([`Taken back: ${taken.join('; ')}. ${plural(book.undo.length, 'call')} more can be.`, ...overview(view)], { taken, left: book.undo.length, activity: view.activity });
}

/** Back to the first moment of this stage, by playing the orders up to its start again. */
function doRetry(play) {
  const { book, file } = play;
  const start = play.game.map ? book.commands.findLastIndex(({ command }) => command.type === 'startMap') : -1;
  if (start < 0) throw new Refusal('There is no stage to begin again: none has been started in this game file.');
  const kept = book.commands.slice(0, start + 1);
  const state = playReplay(sim, content, { initial: book.initial, commands: kept, steps: kept.at(-1).at });
  const session = createSession(sim, content);
  session.start(state);
  const again = { ...play, session, game: session.game, names: nameBook(session.game), told: [], pushed: [], dropped: book.commands.slice(start + 1) };
  now = again;
  book.seen = [];
  book.undone += 1;
  commit(again, 'retry');
  const view = sim.playerView(content, session.game);
  return answer(['The stage begins again. `undo` takes this back.', ...overview(view)], { activity: view.activity });
}

const beside = (file, name, tail) => (/[\\/]/.test(name) ? name : path.join(path.dirname(file), `${path.basename(file, '.json')}.${name.replace(/\.json$/, '')}${tail}`));

/** The name under which `load` keeps the game it replaces. */
const BEFORE_LOAD = 'before_load';

function doSave(play, [name]) {
  if (!name) throw new Refusal('save needs a name, such as: save before_boss');
  const to = beside(play.file, name, '.json');
  if (path.resolve(to) === path.resolve(play.file)) throw new Refusal('That is the game file itself.');
  if (path.resolve(to) === path.resolve(beside(play.file, BEFORE_LOAD, '.json'))) throw new Refusal(`"${BEFORE_LOAD}" is where \`load\` keeps the game it replaces. Take another name.`);
  const release = lock(to);
  try {
    if (fs.existsSync(to) && !flags.force) throw new Refusal(`${to} exists. Take another name, or add --force.`);
    writeWhole(to, play.book);
  } finally {
    release();
  }
  return answer([`Saved to ${to}. Go back to it with: ${call(`load ${quote(name)}`)}`], { file: to });
}

/** Loads a copy made by `save`, or a replay from `report` or from the real screen, which it plays to its end or to `--at`. */
function doLoad(file, [name]) {
  if (!name) throw new Refusal('load needs the name given to `save`, or the path of a replay.');
  const from = [beside(file, name, '.json'), name].find((at) => fs.existsSync(at));
  if (!from) throw new Refusal(`There is nothing saved as "${name}" (looked for ${beside(file, name, '.json')}).`);
  const data = readJson(from, 'saved game or replay');
  let book;
  if (data.format === FORMAT) book = data;
  else {
    const replay = data.replay ?? data;
    if (!replay.initial || !replay.commands) throw new Refusal(`${from} is neither a game nor a replay.`);
    const steps = flags.at === undefined ? replay.steps : Number(flags.at);
    if (!Number.isInteger(steps) || steps < 0 || steps > replay.steps) throw new Refusal(`--at takes a step from 0 to ${replay.steps}.`);
    const state = playAgain({ ...replay, steps });
    book = freshBook(replay.initial, data.options ?? null, { state: settled(state), commands: replay.commands.filter(({ at }) => at <= steps), peeked: Boolean(data.peeked) });
  }
  // What has been seen here stays seen, whichever copy is played on.
  let outgoing = null;
  try { outgoing = fs.existsSync(file) ? readJson(file, 'game') : null; } catch { /* damaged: the copy asked for takes its place */ }
  if (outgoing?.peeked) book.peeked = true;
  const opened = open(file, book);
  // The game that was here is worth more than a file name.
  let kept = null;
  if (outgoing && path.resolve(from) !== path.resolve(file)) {
    kept = beside(file, BEFORE_LOAD, '.json');
    writeWhole(kept, outgoing);
  }
  now = opened;
  writeWhole(file, book);
  const view = sim.playerView(content, now.game);
  return answer([`Loaded ${from}.${kept ? ` The game that was here is kept: ${call(`load ${BEFORE_LOAD}`)}` : ''}`, ...overview(view)], { from, activity: view.activity });
}

function playAgain(replay) {
  try {
    return playReplay(sim, content, replay);
  } catch (error) {
    throw new Refusal([`The replay does not run: ${error.message}`, 'Either the rules have changed since it was made, or a rule is not deterministic.'], { reason: 'diverged' });
  }
}

/** Paths at which two states differ, a few. */
function differences(a, b, at = '', found = []) {
  if (found.length >= 8 || isDeepStrictEqual(a, b)) return found;
  if (a && b && typeof a === 'object' && typeof b === 'object') for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) differences(a[key], b[key], at ? `${at}.${key}` : key, found);
  else found.push(`${at}: recorded ${JSON.stringify(a)}, replayed ${JSON.stringify(b)}`);
  return found;
}

function checkReplay({ replay, end, rules }) {
  const state = settled(playAgain(replay));
  const same = digest(state) === end.digest;
  return { same, digest: digest(state), expected: end.digest, sameRules: rules === rulesMark(), differences: same || !end.state ? [] : differences(unpack(end.state), state) };
}

function verifyLines({ same, differences: list, sameRules, digest: mark }) {
  return [same ? `The replay reproduces the same end state (${mark}).` : 'THE REPLAY ENDS DIFFERENTLY.', ...list.map((line) => `  ${line}`), ...(same || list.length ? [] : ['Where they differ may give away hidden things: add --all to see it.']), ...(same || sameRules ? [] : ['The rules or data have changed since it was recorded, which can explain a difference.'])];
}

function doVerify(play, [name]) {
  let record;
  if (name) {
    record = readJson(fs.existsSync(name) ? name : beside(play.file, name, '.json'), 'replay');
    if (record.initial) throw new Refusal('This replay comes from the real screen and holds no end state to compare with. `load` plays it.');
    if (record.format !== REPLAY) throw new Refusal(`${name} is not a replay written by \`report\`.`);
  } else record = recordOf(play.book);
  const { differences: hidden, ...rest } = checkReplay(record);
  // They come from the whole state, unseen enemies and dice included.
  const result = { ...rest, differences: flags.all ? hidden : [] };
  if (!result.same) throw new Refusal(verifyLines(result), { reason: 'diverged', ...result });
  return answer(verifyLines(result), result);
}

const recordOf = (book) => ({
  format: REPLAY, version: 1, rules: book.rules, options: book.options, peeked: book.peeked, undone: book.undone,
  replay: { initial: book.initial, commands: book.commands, steps: book.state.steps }, end: { digest: digest(book.state), state: pack(book.state) },
});

function doReport(play) {
  const { book, file, game } = play;
  const view = sim.playerView(content, game);
  const { stats } = game;
  const to = flags.out ?? beside(file, 'replay', '.json');
  if (path.resolve(to) === path.resolve(file)) throw new Refusal('--out names the game file itself. Take another name.');
  const record = { ...recordOf(book), ...(flags.note && { note: flags.note }) };
  const { same, ...rest } = checkReplay(record);
  writeWhole(to, record);
  const result = { victory: 'won', defeat: 'lost', ended: `the game is over: ${view.ended?.title}` }[view.activity] ?? (view.map ? 'still going on' : `in camp, ${plural(view.mapsWon.length, 'stage')} won`);
  const dead = view.units.filter((unit) => unit.dead);
  return answer([
    `Result: ${result}${view.map?.reason ? ` (${view.map.reason.replace('_', ' ')})` : ''}. ${statusLine(view)}`,
    `Game: ${game.mode}, ${game.difficulty}, seed ${game.seed}; ${plural(book.commands.length, 'order')} over ${game.steps} steps.`,
    `Battles ${stats.battles}, won ${stats.won}; enemies killed ${stats.kills}; own units lost ${stats.losses}${dead.length ? `, dead now: ${dead.map(({ name, id }) => `${name} ${id}`).join(', ')}` : ''}; places freed ${stats.freed}.`,
    ...(book.undone ? [`${plural(book.undone, 'call')} taken back on the way, so this is not an honest first try.`] : []),
    ...(book.peeked ? ['MARKED: hidden things were shown with --all.'] : []),
    ...(flags.note ? [`Note: ${flags.note}`] : []),
    `Replay: ${to}`, ...verifyLines({ same, ...rest }),
    `Check it: ${call(`verify ${quote(to)}`)}`,
  ], { result, stats, steps: game.steps, orders: book.commands.length, undone: book.undone, peeked: book.peeked, replay: to, reproduces: same, ...rest });
}

function doLog(play, [count = '40']) {
  const wanted = Number(count);
  if (!Number.isInteger(wanted) || wanted < 1) throw new Refusal('log takes a number of lines.');
  flags.more = true;
  const lines = play.book.log.lines.slice(-wanted);
  return answer(lines.length ? lines : ['Nothing has happened yet.'], { log: lines });
}

const HELP = () => [
  'Trollfight in words. One command a call:  node tools/play.mjs <game file> <command>',
  '  new [--map trial|stage07] [--seed n] [--difficulty easy|normal|hard] [--answers abcabc] [--name Wren] [--sex m|f] [--leader sword|dark|ice|beast] [--force]',
  '                   begin: the campaign (stage01), or the trial battle, or any later stage with a fitting army; --answers skips the opening questions, --leader is for the trial',
  '  look [thing]     what you can see; or a squad, unit, place, enemy, item, card or class; or army, items, cards, shop, chart',
  '  can [order]      what is legal now, as commands to copy; `can move`, `can move s6`',
  '  do <order>       give an order: do move s6 millbank; do tactic s6 leader; do card sun',
  '  wait [event]     run time until something happens, at most a day; wait 2 for two hours, less if an enemy appears or an answer is needed',
  '                   in a battle: wait turn, wait round, wait battle',
  '  map              the stage in letters         why     why money, reputation, alignment, charisma changed',
  '  log [n]          the last n lines of what happened, in full',
  '  undo [n]         take back the last n calls   retry   begin this stage again',
  '  save <name>      keep a copy                  load <name or replay> [--at step]',
  '  report [--note "what is wrong"] [--out file]  result, and a replay to send    verify [replay]   play it again and compare',
  'Everywhere: --json for programs, --more for lists cut short, --all to show hidden things (marks the game).',
  '',
  'How the game goes:',
  '- Time stands still between calls. Give every squad its order, then `wait event`. Stop, look, decide, repeat.',
  '- Squads that touch fight by themselves in up to a few rounds. More damage wins; the loser is driven back. You choose the tactic, cards, or to run.',
  '- Win by beating the boss on the enemy base. If your main leader falls, all is over; if an enemy takes your base, the stage must be tried again: leave a guard there.',
  '- Stages that are won can be entered again: people have news, the wild creatures are still there, and what was missed can be freed. It costs a day.',
  '- Noon: towns pay you, squads on the map cost you. After the deadline each noon costs reputation.',
  '- Standing in a place of yours heals: 4 an hour in towns, 8 in temples and at the base.',
];

/** The commands. `changes` ones hold the lock. */
const COMMANDS = {
  look: { run: doLook }, can: { run: doCan }, map: { run: (play) => {
    const view = sim.playerView(content, play.game);
    if (!view.map) throw new Refusal('There is no map: no stage is being played.');
    flags.more = true;
    return answer([...mapLines(view), ...(flags.all ? hiddenLines(play.game) : [])], { map: view.map, lines: mapLines(view) });
  } },
  why: { run: doWhy }, log: { run: doLog }, verify: { run: doVerify }, save: { run: doSave }, report: { run: doReport },
  do: { run: doOrder, changes: true }, wait: { run: doWait, changes: true }, undo: { run: doUndo, changes: true }, retry: { run: doRetry, changes: true },
};

// ---------------------------------------------------------------- one call

const SWITCHES = ['json', 'all', 'more', 'force', 'help'];
const VALUES = ['seed', 'difficulty', 'map', 'answers', 'name', 'sex', 'leader', 'out', 'note', 'at'];

function readArguments(argv) {
  const words = [];
  const read = {};
  for (let i = 0; i < argv.length; i++) {
    const [, name, value] = /^--([a-z]+)(?:=(.*))?$/s.exec(argv[i]) ?? [];
    if (!name) words.push(argv[i]);
    else if (SWITCHES.includes(name)) read[name] = true;
    else if (!VALUES.includes(name)) throw new Refusal(`There is no --${name}. There are: ${[...SWITCHES, ...VALUES].map((one) => `--${one}`).join(' ')}`);
    else if (value === undefined && argv[i + 1] === undefined) throw new Refusal(`--${name} needs a value.`);
    else read[name] = value ?? argv[++i];
  }
  return { words, read };
}

function run(argv) {
  flags = { json: argv.includes('--json') };
  const { words: [file, command, ...rest], read } = readArguments(argv);
  flags = read;
  if (!file || file === 'help' || flags.help || command === 'help') return answer(HELP());
  callPrefix = callOf(file);
  if (command === undefined) throw new Refusal([COMMANDS[file] || file === 'new' ? `The game file comes first: node tools/play.mjs game.json ${file}` : 'What to do with it? Commands: new, look, can, do, wait, map, why, log, undo, retry, save, load, report, verify, help.']);
  if (ORDERS[command] && !COMMANDS[command]) throw new Refusal(`"${command}" is an order: ${call(['do', command, ...rest.map(quote)].join(' '))}`);
  if (!['new', 'load'].includes(command) && !COMMANDS[command]) throw new Refusal(`There is no command "${command}". Commands: new, load, ${Object.keys(COMMANDS).join(', ')}, help.`);
  // Looking with --all leaves a mark in the file, so it is a change as well.
  const release = ['new', 'load'].includes(command) || COMMANDS[command].changes || flags.all ? lock(file) : null;
  try {
    if (command === 'new') return startNew(file);
    if (command === 'load') return doLoad(file, rest);
    if (command === 'verify' && rest.length > 0 && !fs.existsSync(file)) return doVerify({ file }, rest); // Needs no game of its own.
    const book = readBook(file);
    if (flags.all && !book.peeked) {
      book.peeked = true;
      writeWhole(file, book);
    }
    now = open(file, book);
    return COMMANDS[command].run(now, rest);
  } finally {
    release?.();
  }
}

/** What a program gets of what happened. A battle's first event holds its dice and the enemy's numbers, which nobody may see. */
const open_ = ({ type, input, ...rest }) => (type === 'battleStarted' ? { type, squadId: input.left.squadId, enemyId: input.right.squadId, wild: input.wild } : { type, ...rest });

function cut(lines) {
  if (flags.more || lines.length <= MAX_LINES) return lines;
  // The end says what to do next, so the middle goes.
  const tail = Math.min(24, lines.length - lines.lastIndexOf('') + 6);
  const gone = lines.length - (MAX_LINES - 1);
  return [...lines.slice(0, MAX_LINES - 1 - tail), `  ... ${gone} lines left out: ${now?.told.length ? call(`log ${now.told.length + 1}`) : 'the same command with --more'} ...`, ...lines.slice(-tail)];
}

function main(argv) {
  try {
    const { lines, data } = run(argv);
    if (flags.json) console.log(JSON.stringify({ ok: true, ...data, ...(now?.events.length && { events: now.events.map(open_), told: now.told }) }));
    else console.log(cut(lines).join('\n'));
  } catch (error) {
    if (!(error instanceof Refusal)) throw error;
    if (flags.json) console.log(JSON.stringify({ ok: false, ...error.details, message: error.lines.filter(Boolean).join('\n') }));
    else console.log(error.lines.join('\n'));
    process.exitCode = 1;
  }
}

main(process.argv.slice(2));
