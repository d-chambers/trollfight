// Shared numbers (Rules). Each path is explained in docs/GDD.md.
export const rules = {
  openingScene: 'opening',
  departureScene: 'departure',
  firstMap: 'map1',
  ticksPerHour: 200, // ten seconds an hour, four minutes a day at normal speed
  dawnHour: 6,
  duskHour: 18,
  startReputation: 50,
  startGold: 1200,
  maxLevel: 30,
  maxDeployed: 8,
  maxTurns: 40,
  maxUnits: 40,
  handLimit: 8,
  // The first draws of a campaign come from the cards that do no harm.
  firstCards: { count: 4, from: ['fool', 'magician', 'priestess', 'empress', 'emperor', 'hierophant', 'lovers', 'chariot', 'strength', 'hermit', 'justice', 'star', 'sun', 'world'] },
  cardsPerBattle: 1,
  endings: [
    { when: { type: 'flag', flag: 'story_end', is: 'hearth' }, ending: 'hearth', sceneId: 'ending_hearth' },
    { when: { type: 'flag', flag: 'story_end', is: 'crown' }, ending: 'crown', sceneId: 'ending_crown' },
    { when: { type: 'always' }, ending: 'ashes', sceneId: 'ending_ashes' },
  ],

  battle: {
    rounds: 3,
    orderSpread: 12,
    damageScale: 1.35,
    damageSpread: 0.1,
    coveredDamage: 0.7,
    coveredAccuracy: 15,
    physicalHit: 0.6,
    magicHit: 0.3,
    minHit: 25,
    maxHit: 98,
    leaderlessDamage: 0.9,
    leaderlessAccuracy: 5,
    zealDamage: 1.1,
    friendDamage: 1.2,
    rageDamage: 1.25,
    weakenDealt: 0.8,
    weakenTaken: 1.15,
    inspiredDamage: 1.2,
    shieldedDamage: 0.8,
    guardChance: 35,
    guardDamage: 0.7,
    leaderTacticAccuracy: 8,
    critBase: 4,
    critFrom: 20,
    critPerDex: 0.15,
    critKeen: 8,
    critDamage: 1.5,
    statusPerInt: 0.4,
    steadyStatus: 0.5,
    minStatus: 2,
    maxStatus: 90,
    wakeChance: 35,
    poisonPercent: 6,
    charmPower: 80,
    healBelow: 90,
    healFlatOne: 6,
    healFlatMany: 2,
    healScore: 0.75,
    raisePercent: 35,
    unquietPercent: 25,
    cardPerLevel: 1,
    cardStatusChance: 70,
    swapRounds: 1,
    statusRounds: { poison: 3, sleep: 3, stun: 3, charm: 3, weaken: 3, shielded: 2, inspired: 3 },
    idleActions: { heal: 'plain_light', raise: 'candle_bolt', buff: 'idle_brick' },
  },

  // Baked into BattleUnit.stats before a fight.
  prep: { alignment: 0.1, blood: 0.05, charismaPerPoint: 1 / 600, banner: 0.02, luckPerPoint: 0.2 },

  unit: { rollSpread: 1, traitSpread: 6, charismaEveryLevels: 3 },

  exp: { won: 24, lost: 12, killer: 44, felled: 24, perLevel: 0.2, minScale: 0.1, maxScale: 2, maxPerBattle: 200, catchUpGap: 3, catchUp: 200, bench: 0.2 },

  // Changes to a unit after a battle.
  conduct: {
    undead: 1, // killer's alignment
    dark: 1, // living, alignment up to darkMax
    darkMax: 35,
    living: -1,
    light: -2, // living, alignment from lightMin
    lightMin: 65,
    maxAlignment: 3, // most a unit's alignment can move per battle
    bullyLevels: 3, // felling something this far below
    bullyAlignment: -1,
    bullyCharisma: -1,
    braveCharisma: 1,
    leaderWin: 1,
    leaderRetreat: -1,
    freedCharisma: 1,
    freedAlignment: 1,
  },

  reputation: {
    fitGreat: 88,
    fitGood: 72,
    freedGreat: 3,
    freedGood: 2,
    freedPoor: 0,
    lostSite: -2,
    leaderFell: -2,
    unpaid: -1,
    setbackLimit: 6,
    softCap: 70, // from here on gains are halved
    fitCards: { great: 2, good: 2, poor: 1 },
    lowPrice: { below: 30, percent: 20 },
    highPrice: { from: 70, percent: -10 },
  },

  map: {
    moveSpeed: { foot: 2.2, heavy: 1.8, forest: 2.2, water: 2, snow: 1.9, mountain: 2, air: 2.6 }, // tiles per hour on a road
    stuckSpeed: 20, // percent, for a squad standing where it could not go
    contactRadius: 0.75,
    captureRadius: 0.4,
    recoverHours: 0.5,
    captureRest: 3,
    blockRadius: 0.6,
    crowdPenalty: 10,
    siegeHours: 6,
    siegeHealth: 40, // percent of its hp a squad needs to besiege a base
    pushDistance: 3,
    drawPushDistance: 1.5,
    pushSpeed: 8,
    siteDefence: { base: 20, town: 10, temple: 10, hidden: 0 },
    healPerHour: { base: 12, town: 8, temple: 15, hidden: 0 }, // percent of maximum hp, the player's squads standing still on an owned site
    enemyHealPerHour: 5, // anywhere; commanders never heal
    breakAfter: 2, // lost battles after which an enemy squad is finished
    holdHours: 3, // an enemy must stand unopposed in a freed town for so long to take it back
    retakeLimit: 1, // times a freed town can be taken back; after that it stays free
    settleHours: 2, // before a site can change hands again
    briefHours: 6, // a site held for less costs no reputation to lose
    reformPercent: 60,
    leaderReturnHour: 6,
    leaderReturnPercent: 50,
    huntRange: 14,
    captureChase: 3,
    fleeBelow: 35,
    fleeUntil: 80,
    restHours: 12,
    spawnClear: 2,
    reformRadius: 4,
    guardSlack: 2,
    woundedBelow: 50,
  },

  economy: {
    payHour: 12,
    upkeepPercent: 50,
    unpaidDamage: 10,
    reviveCostPerLevel: 25,
    reviveHealth: 50, // percent of full health after a revival at a temple
    sellPercent: 50,
    hireLevelBelow: 1, // under the average level of the living army
    fadeDay: 6, // from this day of a map on, sites pay only fadePercent
    fadePercent: 50,
    fitIncome: { great: 150, good: 125, poor: 90 }, // percent, by how well the liberator suited the town
    fitHire: { great: 50, good: 80, poor: 120 },
    hirePerLevel: 35, // a recruit costs more than reviving a fallen troll of the same level
  },

  // Stock in camp, by number of maps won.
  campShop: [
    ['old_cleaver', 'bridge_iron', 'yew_sling', 'ash_staff', 'good_ladle', 'knuckle_rags', 'oilskin', 'thick_shawl', 'pot_lid', 'soup_flask', 'honest_bread', 'bitter_root'],
    ['old_cleaver', 'bridge_iron', 'yew_sling', 'ash_staff', 'good_ladle', 'knuckle_rags', 'oilskin', 'thick_shawl', 'pot_lid', 'ember_bead', 'rime_bead', 'sky_bead', 'clay_bead', 'lucky_penny', 'saddle_bells', 'soup_flask', 'second_helping', 'honest_bread', 'bitter_root', 'songbook'],
    ['hill_axe', 'pier_hammer', 'thorn_bow', 'willow_staff', 'silver_ladle', 'iron_knuckles', 'quilted_coat', 'chain_apron', 'moss_robe', 'toll_shield', 'warm_scarf', 'hearth_charm', 'saddle_bells', 'soup_flask', 'second_helping', 'sharp_onion', 'honest_bread', 'bitter_root', 'songbook', 'grave_ribbon', 'old_banner', 'long_stilts'],
    ['pier_maul', 'causeway_blade', 'moon_bow', 'star_staff', 'grandmothers_ladle', 'iron_knuckles', 'pier_plate', 'snow_cloak', 'moss_robe', 'gate_shield', 'warm_scarf', 'hearth_charm', 'iron_harness', 'soup_flask', 'second_helping', 'sharp_onion', 'honest_bread', 'bitter_root', 'songbook', 'grave_ribbon', 'old_banner', 'long_stilts'],
  ],
  campHire: [
    ['bridgehand', 'slinger', 'mudcaller', 'souptender'],
    ['bridgehand', 'slinger', 'mudcaller', 'souptender', 'mossback'],
    ['bridgehand', 'slinger', 'mudcaller', 'souptender', 'tollwarden', 'ragemaw', 'mossback', 'cragling'],
    ['tollwarden', 'thornbow', 'hedgewitch', 'souptender', 'cragling', 'gloomgriff', 'bridgewyrm', 'banneret', 'gravedancer', 'stormcaller', 'hearthmother'],
  ],
};
