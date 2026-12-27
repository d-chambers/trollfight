// The squads of a new game (SquadTemplate). `own_*` is the leader's; which of the others join depends on the answers.
const at = (who, level, row, col, leader) => ({ class: who, level, row, col, ...(leader && { leader }) });
const own = (id, ...others) => ({ id, name: 'The Couriers', tactic: 'strong', members: [{ class: 'leader', character: 'leader', level: 1, row: others[0].row, col: 1, leader: true }, ...others.slice(1)] });
const squad = (id, name, tactic, ...members) => ({ id, name, tactic, members });

export const squads = {
  own_sword: own('own_sword', { row: 1 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 1), at('fighter', 2, 0, 2), at('valkyrie', 2, 1, 0)),
  own_dark: own('own_dark', { row: 1 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 1), at('fighter', 2, 0, 2), at('wizard', 2, 1, 0)),
  own_ice: own('own_ice', { row: 1 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 1), at('fighter', 2, 0, 2), at('cleric', 2, 1, 0)),
  own_beast: own('own_beast', { row: 1 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 1), at('fighter', 2, 0, 2), at('beast_tamer', 2, 1, 0)),

  oath_guard: squad('oath_guard', 'Oath Guard', 'strong', at('fighter', 2, 0, 0), at('knight', 3, 0, 1, true), at('fighter', 2, 0, 2), at('amazon', 2, 1, 0), at('amazon', 2, 1, 2)),
  long_reach: squad('long_reach', 'Long Reach', 'strong', at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('valkyrie', 3, 1, 0, true), at('cleric', 2, 1, 2)),
  market_watch: squad('market_watch', 'Market Watch', 'strong', at('hellhound', 2, 0, 0), at('wizard', 2, 0, 2), at('wizard', 2, 1, 0), at('knight', 3, 1, 2, true)),
  night_ledger: squad('night_ledger', 'Night Ledger', 'strong', at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('amazon', 2, 1, 0), at('amazon', 2, 1, 2), at('wizard', 3, 1, 1, true)),
  lodgers: squad('lodgers', 'The Lodgers', 'strong', at('golem', 2, 0, 0), at('cleric', 2, 1, 0), at('cleric', 2, 1, 2), at('witch', 3, 1, 1, true)),
  back_door: squad('back_door', 'Back Door', 'strong', at('giant', 2, 0, 0), at('hellhound', 2, 1, 0), at('wizard', 3, 1, 2, true)),
  soup_kitchen: squad('soup_kitchen', 'Soup Kitchen', 'strong', at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('amazon', 2, 1, 0), at('amazon', 2, 1, 2), at('cleric', 3, 1, 1, true)),
  white_feathers: squad('white_feathers', 'White Feathers', 'strong', at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('beast_tamer', 2, 1, 0), at('beast_tamer', 2, 1, 2), at('swordsman', 3, 1, 1, true)),
  lamp_bearers: squad('lamp_bearers', 'Lamp Bearers', 'strong', at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('cleric', 3, 1, 0, true), at('hellhound', 2, 1, 1)),
  kennel: squad('kennel', 'The Kennel', 'strong', at('beast_tamer', 3, 0, 0, true), at('hellhound', 2, 0, 1), at('amazon', 2, 1, 0), at('amazon', 2, 1, 2)),
  hill_folk: squad('hill_folk', 'Hill Folk', 'strong', at('golem', 2, 0, 0), at('wizard', 2, 0, 2), at('wizard', 2, 1, 0), at('puppeteer', 3, 1, 2, true)),
  high_road: squad('high_road', 'High Road', 'strong', at('giant', 2, 0, 0), at('hellhound', 2, 1, 0), at('beast_tamer', 3, 1, 2, true)),
};
