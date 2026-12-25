// A tiny, fixed world for testing rules. Its numbers never change with the game's balance.

import * as sim from '../../src/sim/index.js';

const BASE = { hp: 100, str: 30, vit: 10, int: 20, men: 10, agi: 20, dex: 20 };
const GROWTH = { hp: 5, str: 1, vit: 1, int: 1, men: 1, agi: 1, dex: 1 };

const table = (list) => Object.fromEntries(list.map((entry) => [entry.id, entry]));
const same = (action) => [0, 1, 2].map(() => ({ action, count: 2 }));

const kind = (id, extra = {}) => ({
  id, name: id, side: 'both', size: 1, tags: [], move: 'foot', canLead: true, base: BASE, growth: GROWTH, resist: {},
  rows: [{ action: 'hit', count: 2 }, { action: 'hit', count: 1 }, { action: 'throw', count: 1 }],
  slots: ['weapon', 'accessory'], equipKinds: { weapon: ['blade'], accessory: ['charm'] }, abilities: [],
  alignment: 50, charisma: 50, cost: 20, hireCost: 100, promotions: [], ...extra,
});

const action = (id, extra = {}) => ({
  id, name: id, kind: 'melee', element: 'physical', power: 100, accuracy: 90, area: 'one', target: 'enemy', anim: 'attack', ...extra,
});

const speeds = (value, extra = {}) =>
  ({ ...Object.fromEntries(['foot', 'heavy', 'forest', 'water', 'snow', 'mountain'].map((move) => [move, value])), air: 100, ...extra });

const terrain = (id, char, speed, defence = 0) => ({ id, name: id, char, speed, defence, backdrop: 'field' });

const talk = (id, extra = {}) => ({ id, start: 'a', nodes: { a: { lines: [{ speaker: null, text: `${id} {leader}` }], ...extra } } });

/** Sixteen by eight: grass, a wood in the middle, and a lake that only fliers cross. */
const field = {
  id: 'field', name: 'Field', briefing: '', width: 16, height: 8, theme: 'x', music: 'x', startHour: 8,
  terrain: [
    '................',
    '................',
    '.....tt...www...',
    '.....tt...www...',
    '.....tt...www...',
    '................',
    '................',
    '................',
  ],
  overlay: Array(8).fill('................'),
  sites: [
    { id: 'home', name: 'Home', type: 'base', x: 1, y: 3, owner: 'player', income: 100 },
    { id: 'keep', name: 'Keep', type: 'base', x: 14, y: 3, owner: 'enemy', income: 0 },
    { id: 'town', name: 'Town', type: 'town', x: 4, y: 6, owner: 'enemy', alignment: 50, income: 50, shop: ['blade'], hire: ['thug'],
      onLiberate: [{ type: 'gold', amount: 7 }] },
    { id: 'shrine', name: 'Shrine', type: 'temple', x: 4, y: 0, owner: 'player', alignment: 50, income: 0 },
    { id: 'grave', name: 'Grave', type: 'hidden', x: 8, y: 7, owner: 'neutral', searchRadius: 1, onReveal: [{ type: 'item', itemId: 'charm', count: 1 }] },
  ],
  enemies: [
    { id: 'boss', name: 'Boss', x: 14, y: 3, boss: true, order: { type: 'hold' }, gold: 50, drops: ['charm'],
      members: [{ class: 'thug', level: 1, row: 0, col: 1, leader: true }] },
  ],
  events: [], goals: [{ text: 'Beat the boss', when: { type: 'squadDefeated', squadId: 'boss' } }],
  win: { type: 'squadDefeated', squadId: 'boss' }, lose: { type: 'siteOwner', siteId: 'home', side: 'enemy' },
  onWin: [{ type: 'gold', amount: 500 }], unlocks: ['last'],
};

const rules = {
  openingScene: 'opening', departureScene: 'departure', firstMap: 'field',
  ticksPerHour: 200, dawnHour: 6, duskHour: 18, startReputation: 50, startGold: 1000,
  maxLevel: 10, maxDeployed: 2, maxTurns: 40, maxUnits: 9, handLimit: 2, cardsPerBattle: 1,
  endings: [
    { when: { type: 'flag', flag: 'good' }, ending: 'good', sceneId: 'good_end' },
    { when: { type: 'always' }, ending: 'plain', sceneId: 'plain_end' },
  ],
  battle: {
    rounds: 3, orderSpread: 12, damageScale: 1.35, damageSpread: 0.1, coveredDamage: 0.7, coveredAccuracy: 15,
    physicalHit: 0.6, magicHit: 0.3, minHit: 25, maxHit: 98, leaderlessDamage: 0.9, leaderlessAccuracy: 5,
    zealDamage: 1.1, friendDamage: 1.2, rageDamage: 1.25, weakenDealt: 0.8, weakenTaken: 1.15, inspiredDamage: 1.2, shieldedDamage: 0.8,
    guardChance: 35, guardDamage: 0.7, leaderTacticAccuracy: 8, critBase: 4, critFrom: 20, critPerDex: 0.15, critKeen: 8, critDamage: 1.5,
    statusPerInt: 0.4, steadyStatus: 0.5, minStatus: 2, maxStatus: 90, wakeChance: 35, poisonPercent: 6, charmPower: 80,
    healBelow: 90, healFlatOne: 6, healFlatMany: 2, healScore: 0.75, raisePercent: 35, unquietPercent: 25,
    cardPerLevel: 1, cardStatusChance: 70, swapRounds: 1,
    statusRounds: { poison: 3, sleep: 3, stun: 3, charm: 3, weaken: 3, shielded: 2, inspired: 3 },
    idleActions: { heal: 'spark', raise: 'spark', buff: 'throw' },
  },
  prep: { alignment: 0.1, blood: 0.05, charismaPerPoint: 1 / 600, banner: 0.02, luckPerPoint: 0.2 },
  unit: { rollSpread: 1, traitSpread: 6, charismaEveryLevels: 3 },
  exp: { won: 30, lost: 18, killer: 60, felled: 30, perLevel: 0.2, minScale: 0.2, maxScale: 2, maxPerBattle: 200, catchUpGap: 3, catchUp: 100, bench: 0 },
  conduct: {
    undead: 1, dark: 1, darkMax: 35, living: -1, light: -2, lightMin: 65, maxAlignment: 3, bullyLevels: 3, bullyAlignment: -1,
    bullyCharisma: -1, braveCharisma: 1, leaderWin: 1, leaderRetreat: -1, freedCharisma: 1, freedAlignment: 1,
  },
  reputation: {
    softCap: 70,
    fitCards: { great: 2, good: 1, poor: 0 },
    fitGreat: 85, fitGood: 65, freedGreat: 2, freedGood: 1, freedPoor: -1, setbackLimit: 3, lostSite: -2, leaderFell: -2, unpaid: -1,
    lowPrice: { below: 30, percent: 20 }, highPrice: { from: 70, percent: -10 },
  },
  map: {
    moveSpeed: { foot: 2, heavy: 2, forest: 2, water: 2, snow: 2, mountain: 2, air: 3 }, stuckSpeed: 20, contactRadius: 0.75, captureRadius: 0.4,
    pushDistance: 3, drawPushDistance: 1.5, pushSpeed: 8, recoverHours: 0.25, captureRest: 3, blockRadius: 0.6, crowdPenalty: 10, breakAfter: 2, settleHours: 2, briefHours: 6,
    siteDefence: { base: 20, town: 10, temple: 10, hidden: 0 }, healPerHour: { base: 8, town: 5, temple: 10, hidden: 0 }, enemyHealPerHour: 5, siegeHealth: 40,
    reformPercent: 60, leaderReturnHour: 6, leaderReturnPercent: 50, huntRange: 14, captureChase: 3, fleeBelow: 35, fleeUntil: 80,
    restHours: 12, spawnClear: 2, reformRadius: 4, guardSlack: 2, woundedBelow: 50, siegeHours: 2, holdHours: 2, retakeLimit: 9,
  },
  firstCards: { count: 0, from: [] },
  economy: { reviveHealth: 50, fadeDay: 99, fadePercent: 50, payHour: 12, upkeepPercent: 50, unpaidDamage: 10, reviveCostPerLevel: 25, sellPercent: 50, hireLevelBelow: 1, hirePerLevel: 20, fitIncome: { great: 150, good: 100, poor: 50 }, fitHire: { great: 50, good: 100, poor: 150 } },
  campShop: [['blade', 'soup', 'feast'], ['blade']],
  campHire: [['thug'], ['thug', 'giant']],
};

const base = {
  rules,
  classes: table([
    kind('hearthlord', { side: 'player', cost: 0, hireCost: undefined }),
    kind('thug', { promotions: [{ to: 'captain', level: 3, item: 'charm' }, { to: 'monk', level: 1, alignMin: 90 }] }),
    kind('captain', { base: { ...BASE, str: 40, hp: 120 } }),
    kind('monk', { rows: same('mend'), equipKinds: {}, slots: [] }),
    kind('mage', { rows: same('spark'), equipKinds: {}, slots: [] }),
    kind('giant', { size: 2, canLead: false, move: 'heavy', base: { ...BASE, hp: 200 } }),
    kind('bird', { move: 'air' }),
    kind('ghoul', { side: 'enemy', tags: ['undead'], abilities: ['unquiet'], alignment: 10 }),
  ]),
  actions: table([
    action('hit'),
    action('cudgel'),
    action('trip', { status: 'stun', statusChance: 90, power: 10 }),
    action('sweep', { area: 'row' }),
    action('call', { kind: 'raise', target: 'ally', power: 50 }),
    action('cheer', { kind: 'buff', target: 'ally', area: 'row', status: 'inspired', statusChance: 100, power: 0, accuracy: 100 }),
    action('throw', { kind: 'ranged', power: 60 }),
    action('spark', { kind: 'magic', element: 'fire', power: 80 }),
    action('mend', { kind: 'heal', element: 'light', target: 'ally', power: 60, accuracy: 100 }),
  ]),
  items: table([
    { id: 'blade', name: 'Blade', type: 'equipment', slot: 'weapon', kind: 'blade', stats: { str: 5 }, price: 100 },
    { id: 'charm', name: 'Charm', type: 'equipment', slot: 'accessory', kind: 'charm', stats: { hp: 20 }, price: 80 },
    { id: 'soup', name: 'Soup', type: 'consumable', use: [{ type: 'unit', scope: 'target', change: { heal: 50 } }], price: 60 },
    { id: 'feast', name: 'Feast', type: 'consumable', use: [{ type: 'unit', scope: 'target', change: { revive: 50 } }], price: 200 },
    { id: 'letter', name: 'Letter', type: 'key', price: 0 },
  ]),
  cards: table([
    { id: 'fire', number: 0, name: 'Fire', onDraw: [], battle: { type: 'damage', target: 'enemies', element: 'fire', power: 30 } },
    { id: 'turn', number: 1, name: 'Turn', onDraw: [], battle: { type: 'swap', target: 'enemies' } },
    { id: 'stop', number: 2, name: 'Stop', onDraw: [{ type: 'gold', amount: 5 }], battle: { type: 'end', target: 'all' } },
  ]),
  terrain: table([
    terrain('plain', '.', speeds(100)),
    terrain('road', '#', speeds(100)),
    terrain('bridge', '=', speeds(100)),
    terrain('wood', 't', speeds(50, { forest: 100 }), 10),
    terrain('lake', 'w', speeds(0, { water: 100 })),
  ]),
  characters: table([
    { id: 'leader', name: '{leader}', class: 'hearthlord', level: 3 },
    { id: 'pal', name: 'Pal', class: 'thug', level: 2, essential: true, charisma: 70 },
    { id: 'friend', name: 'Friend', class: 'mage', level: 2 },
  ]),
  leaders: table(['bold', 'calm'].map((id) => ({
    id, name: id, alignment: 60, charisma: 60, stats: { str: id === 'bold' ? 5 : 0 }, rows: same('hit'),
    squads: ['own', 'second'], reserve: ['mage'], items: { soup: 1 }, cards: ['fire'],
  }))),
  squads: table([
    { id: 'own', name: 'Own', members: [{ character: 'leader', row: 0, col: 1, leader: true }, { class: 'thug', level: 1, row: 0, col: 0 }] },
    { id: 'second', name: 'Second', members: [{ character: 'pal', row: 0, col: 1, leader: true }, { class: 'monk', level: 1, row: 2, col: 1 }] },
  ]),
  maps: { field, last: { ...field, id: 'last', name: 'Last', unlocks: [], onWin: [{ type: 'flag', flag: 'good', value: true }] } },
  story: {
    names: ['Ash Ann', 'Bog Bill', 'Clay Cid', 'Dew Dot', 'Elm Ed', 'Fen Flo'],
    scenes: table(['opening', 'departure', 'good_end', 'plain_end'].map((id) => talk(id))),
    questionnaire: ['one', 'two'].map((id) => ({
      id, card: 'fire', text: id,
      answers: [{ id: `${id}_bold`, text: 'Bold', points: { bold: 2, calm: 1 } }, { id: `${id}_calm`, text: 'Calm', points: { calm: 2, bold: 1 } }],
    })),
  },
};

/** A fresh copy of the test world, so that a test may change it. */
export const world = () => structuredClone(base);

/** A game in camp. `change` may alter the content first. */
export function camp(change = () => {}, seed = 1) {
  const content = world();
  change(content);
  return wrap(content, sim.createGame(content, { seed, leaderName: 'Bo', answers: ['one_bold', 'two_bold'] }));
}

/** A game on the test map. */
export function march(change, seed) {
  const play = camp(change, seed);
  play.do({ type: 'startMap', mapId: 'field' });
  return play;
}

/** A game with short ways to command it and look at it. */
export function wrap(content, game) {
  const play = {
    content,
    game,
    events: [],
    /** Issues a command that must succeed. */
    do(command) {
      const result = sim.issue(content, game, command);
      if (!result.ok) throw new Error(`${command.type}: ${result.reason}`);
      play.events.push(...sim.drainEvents(game));
    },
    /** The reason a command is refused, or null. `check` must agree and change nothing. */
    why(command) {
      const before = JSON.stringify(game);
      const result = sim.check(content, game, command);
      if (JSON.stringify(game) !== before) throw new Error(`check changed the game: ${command.type}`);
      return result.ok ? null : result.reason;
    },
    step() {
      const moved = sim.step(content, game);
      play.events.push(...sim.drainEvents(game));
      return moved;
    },
    /** Steps until `done` holds or the game waits for a command. */
    until(done, limit = 40000) {
      for (let i = 0; i < limit; i++) {
        if (done()) return true;
        if (!play.step()) return done();
      }
      return false;
    },
    hours(count) {
      const end = game.map.tick + count * content.rules.ticksPerHour;
      if (!play.until(() => game.map.tick >= end)) throw new Error('time stopped');
    },
    /** Moves a squad on the map at once. */
    drop(squadId, x, y) {
      const site = content.maps[game.map.id].sites.find((entry) => game.map.sites[entry.id].found
        && Math.abs(entry.x + 0.5 - x) + Math.abs(entry.y + 0.5 - y) <= content.rules.map.captureRadius);
      Object.assign(game.map.deployed[squadId], { x, y, path: [], state: 'idle', siteId: site?.id ?? null });
    },
    squad: (squadId) => game.map.deployed[squadId],
    unit: (test) => Object.values(game.units).find((unit) => unit.class === test || unit.character === test),
    seen: (type) => play.events.filter((event) => event.type === type),
  };
  play.events.push(...sim.drainEvents(game));
  [play.own, play.second] = Object.keys(game.squads);
  return play;
}

/** Puts an enemy squad on the fixture map. */
export const foe = (id, x, y, extra = {}) => ({
  id, name: id, x, y, order: { type: 'hold' }, members: [{ class: 'thug', level: 1, row: 0, col: 1, leader: true }], ...extra,
});

/** One side of a battle, built by hand: `[class, row, col, changes?][]`, the first of them leading. */
export function side(content, prefix, line, extra = {}) {
  const units = line.map(([classId, row, col, changes = {}], index) => {
    const { base: stats, rows, resist, alignment } = content.classes[classId];
    return {
      id: `${prefix}${index}`, name: `${prefix}${index}`, class: classId, character: null, level: 1, hp: stats.hp, stats: { ...stats },
      alignment, charisma: 50, luck: 50, element: 'physical', resist, rows, row, col, palette: 'hearth', ...changes,
    };
  });
  return { squadId: prefix, side: prefix === 'l' ? 'player' : 'enemy', name: prefix, leaderId: units[0].id, tactic: 'best', canRetreat: prefix === 'l', units, ...extra };
}

export const duel = (left, right, extra = {}) =>
  ({ seed: 1, terrain: 'plain', defence: 0, night: false, attacker: 'left', left, right, ...extra });
