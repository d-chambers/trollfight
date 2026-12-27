// Shared numbers. docs/GDD.md explains each and says which were chosen for this game.
export const rules = {
  openingScene: 'opening',
  departureScene: 'departure',
  firstMap: 'stage01',
  trialMap: 'trial',
  questionCount: 6,
  ticksPerHour: 164, // 8.2 seconds an hour at normal speed: a day of 3 minutes 17, as timed in the original
  dawnHour: 6,
  noonHour: 12,
  duskHour: 18,

  startGold: 30000,
  // Of one day's income of the places held, paid for a victory. A guess: docs/REFERENCE_FORMULAS.md, "Timed in play".
  victoryPercent: 80,
  startReputation: 50,
  maxGold: 99999999,
  maxLevel: 99,
  maxUnits: 100,
  maxSquads: 25,
  maxDeployed: 10,
  maxItems: 63,
  maxCards: 14,
  maxChanges: 60,

  /** level: added to every enemy. income and losses: percent of town gold, and of reputation lost. */
  difficulty: {
    easy: { level: -1, income: 125, losses: 50 },
    normal: { level: 0, income: 100, losses: 100 },
    hard: { level: 2, income: 80, losses: 100 },
  },
  reputation: { siteLost: -5, late: -1, lingering: -1 },

  map: {
    pace: 1.8, // tiles an hour for each point of the terrain number; set from timed marches in the original
    pushSpeed: 24, // tiles an hour while driven back
    stuckSpeed: 0.5, // terrain number for ground that is closed to a squad already on it
    push: 3, // tiles, a tenth to a seventh of the screen as in the original
    drawPush: 1,
    recoverHours: 0.2, // a breath, so that a squad with no room to give way does not fight every moment; the original shows no rest
    contactRadius: 1,
    blockRadius: 0.6,
    captureRadius: 0.5,
    searchRadius: 1.2,
    sight: 7,
    heal: { base: 8, town: 4, temple: 8 }, // hit points an hour
    templeHours: 12,
  },

  battle: { kiss: 5, cardPower: 75 },
  reviveFactor: 3,
  hireLevelsBelow: 2,
  trader: { hours: 3, goods: ['bull_horn', 'owl_primer', 'hare_foot', 'oat_loaf', 'crooked_penny'] },

  exp: { battle: 1, byGap: { 4: 99, 3: 66, 2: 49, 1: 33, 0: 24, '-1': 19, '-2': 14, '-3': 11, '-4': 9, '-5': 1 } },
  spoilsPercent: 10,
  spoils: ['herb_poultice', 'strong_poultice', 'field_kit', 'phoenix_ash', 'old_diary', 'oat_loaf', 'bull_horn', 'hare_foot', 'owl_primer', 'silver_comb', 'prayer_ribbon', 'crooked_penny', 'drake_stone', 'grave_staff', 'grave_ring', 'blood_charter', 'dream_circlet', 'rotten_squash', 'worn_card', 'bridge_whistle', 'rally_drum', 'ferry_token', 'noon_candle', 'dusk_candle', 'hazel_fork', 'smudged_map', 'miners_powder', 'bait_bell', 'paid_in_full', 'hiring_fair', 'tiger_claw', 'peddler_flag'],
  templeFind: [[10, 10], [25, 20], [40, 30], [50, 40], [60, 50], [75, 60], [90, 70], [Infinity, 80]].map(([upTo, percent]) => ({ upTo, percent })),
  wild: [[-48, 0], [-32, 1], [-16, 3], [0, 5], [16, 10], [32, 15], [48, 20], [Infinity, 25]].map(([upTo, percent]) => ({ upTo, percent })),
  persuade: [[0, 0], [16, 20], [32, 35], [48, 50], [64, 60], [80, 75], [96, 90], [Infinity, 100]].map(([upTo, percent]) => ({ upTo, percent })),
};
