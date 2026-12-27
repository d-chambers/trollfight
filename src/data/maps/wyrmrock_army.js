// Who stands ready when the leader is called WYRMROCK (ReadyArmy in src/core/types.js). The map takes it as its `army`.
export const wyrmrockArmy = {
  password: 'WYRMROCK',
  leaderName: 'Hadrec',
  gold: 300000,
  own: {
    sword: {
      id: 'ready_own_sword', name: 'The Vanguard', tactic: 'strong', members: [
        { class: 'paladin', level: 16, row: 0, col: 0 },
        { class: 'leader', character: 'leader', level: 15, row: 0, col: 1, leader: true },
        { class: 'paladin', level: 16, row: 0, col: 2 },
        { class: 'battle_maiden', level: 16, row: 1, col: 0 },
        { class: 'battle_maiden', level: 16, row: 1, col: 2 },
      ],
    },
    dark: {
      id: 'ready_own_dark', name: 'The Vanguard', tactic: 'strong', members: [
        { class: 'black_knight', level: 16, row: 0, col: 0 },
        { class: 'black_knight', level: 16, row: 0, col: 2 },
        { class: 'mage', level: 16, row: 1, col: 0 },
        { class: 'leader', character: 'leader', level: 15, row: 1, col: 1, leader: true },
        { class: 'mage', level: 16, row: 1, col: 2 },
      ],
    },
    ice: {
      id: 'ready_own_ice', name: 'The Vanguard', tactic: 'strong', members: [
        { class: 'swordmaster', level: 16, row: 0, col: 0 },
        { class: 'swordmaster', level: 16, row: 0, col: 2 },
        { class: 'cherub', level: 16, row: 1, col: 0 },
        { class: 'leader', character: 'leader', level: 15, row: 1, col: 1, leader: true },
        { class: 'cherub', level: 16, row: 1, col: 2 },
      ],
    },
    beast: {
      id: 'ready_own_beast', name: 'The Vanguard', tactic: 'strong', members: [
        { class: 'ninja_master', level: 16, row: 0, col: 0 },
        { class: 'ninja_master', level: 16, row: 0, col: 2 },
        { class: 'puppet_master', level: 16, row: 1, col: 0 },
        { class: 'leader', character: 'leader', level: 15, row: 1, col: 1, leader: true },
        { class: 'puppet_master', level: 16, row: 1, col: 2 },
      ],
    },
  },
  squads: {
    sword: [{
      id: 'ready_sword_1', name: 'The Steel Line', tactic: 'strong', members: [
        { class: 'swordsman', level: 15, row: 0, col: 0 },
        { class: 'paladin', level: 15, row: 0, col: 1, leader: true },
        { class: 'swordsman', level: 15, row: 0, col: 2 },
        { class: 'ninja', level: 15, row: 1, col: 0 },
        { class: 'ninja', level: 15, row: 1, col: 2 },
      ],
    }, {
      id: 'ready_sword_2', name: 'The Shieldmaidens', tactic: 'strong', members: [
        { class: 'paladin', level: 15, row: 0, col: 0 },
        { class: 'paladin', level: 15, row: 0, col: 2 },
        { class: 'griffin', level: 15, row: 1, col: 0 },
        { class: 'battle_maiden', level: 15, row: 1, col: 2, leader: true },
      ],
    }, {
      id: 'ready_sword_3', name: 'The Drake\'s Wing', tactic: 'strong', members: [
        { class: 'fire_drake', level: 15, row: 0, col: 0 },
        { class: 'mage', level: 15, row: 1, col: 0 },
        { class: 'eagleman', level: 15, row: 1, col: 1, leader: true },
        { class: 'mage', level: 15, row: 1, col: 2 },
      ],
    }],
    dark: [{
      id: 'ready_dark_1', name: 'The Black Mass', tactic: 'strong', members: [
        { class: 'black_knight', level: 15, row: 0, col: 0 },
        { class: 'black_knight', level: 15, row: 0, col: 2 },
        { class: 'demon', level: 15, row: 1, col: 0 },
        { class: 'mage', level: 15, row: 1, col: 1, leader: true },
        { class: 'demon', level: 15, row: 1, col: 2 },
      ],
    }, {
      id: 'ready_dark_2', name: 'The Crows', tactic: 'strong', members: [
        { class: 'ninja', level: 15, row: 0, col: 0 },
        { class: 'ninja', level: 15, row: 0, col: 2 },
        { class: 'cockatrice', level: 15, row: 1, col: 0 },
        { class: 'crowman', level: 15, row: 1, col: 2, leader: true },
      ],
    }, {
      id: 'ready_dark_3', name: 'The Coven', tactic: 'strong', members: [
        { class: 'great_squash_head', level: 15, row: 0, col: 0 },
        { class: 'dark_drake', level: 15, row: 0, col: 1 },
        { class: 'witch', level: 15, row: 1, col: 0, leader: true },
        { class: 'great_squash_head', level: 15, row: 1, col: 2 },
      ],
    }],
    ice: [{
      id: 'ready_ice_1', name: 'The Choir', tactic: 'strong', members: [
        { class: 'paladin', level: 15, row: 0, col: 0 },
        { class: 'paladin', level: 15, row: 0, col: 2 },
        { class: 'seraph', level: 15, row: 1, col: 0 },
        { class: 'high_priestess', level: 15, row: 1, col: 1, leader: true },
        { class: 'seraph', level: 15, row: 1, col: 2 },
      ],
    }, {
      id: 'ready_ice_2', name: 'The Royal Hunt', tactic: 'strong', members: [
        { class: 'weretiger', level: 15, row: 0, col: 0 },
        { class: 'weretiger', level: 15, row: 0, col: 2 },
        { class: 'princess', level: 15, row: 1, col: 0, leader: true },
        { class: 'wyvern', level: 15, row: 1, col: 1 },
      ],
    }, {
      id: 'ready_ice_3', name: 'The White Spears', tactic: 'strong', members: [
        { class: 'valkyrie', level: 15, row: 0, col: 0 },
        { class: 'valkyrie', level: 15, row: 0, col: 2 },
        { class: 'ice_drake', level: 15, row: 1, col: 0 },
        { class: 'cherub', level: 15, row: 1, col: 2, leader: true },
      ],
    }],
    beast: [{
      id: 'ready_beast_1', name: 'The Hill Breakers', tactic: 'strong', members: [
        { class: 'brawler', level: 15, row: 0, col: 0 },
        { class: 'brawler', level: 15, row: 0, col: 2 },
        { class: 'beast_master', level: 15, row: 1, col: 0, leader: true },
        { class: 'titan', level: 15, row: 1, col: 1 },
      ],
    }, {
      id: 'ready_beast_2', name: 'The Long Strings', tactic: 'strong', members: [
        { class: 'puppet_master', level: 15, row: 0, col: 0, leader: true },
        { class: 'wyvern', level: 15, row: 0, col: 1 },
        { class: 'ninja_master', level: 15, row: 1, col: 0 },
        { class: 'puppet_master', level: 15, row: 1, col: 2 },
      ],
    }, {
      id: 'ready_beast_3', name: 'Stone and Flame', tactic: 'strong', members: [
        { class: 'iron_golem', level: 15, row: 0, col: 0 },
        { class: 'great_red', level: 15, row: 0, col: 1 },
        { class: 'puppeteer', level: 15, row: 1, col: 1, leader: true },
      ],
    }],
  },
  reserve: [
    { class: 'dragon_master', level: 17 },
    { class: 'dragon_master', level: 17 },
    { class: 'dragon_master', level: 17 },
    { class: 'lich', level: 17 },
    { class: 'nixie', level: 17 },
    { class: 'nixie', level: 17 },
    { class: 'nixie', level: 17 },
    { class: 'vampire', level: 17 },
  ],
};
