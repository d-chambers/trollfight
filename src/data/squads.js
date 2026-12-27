// The squads of a new game (SquadTemplate). `own_*` is the leader's; which of the others join depends on the answers.
const at = (who, level, row, col, leader) => ({ class: who, level, row, col, ...(leader && { leader }) });
const own = (id, ...others) => ({ id, name: 'The Couriers', tactic: 'best', members: [{ class: 'leader', character: 'leader', level: 2, row: others[0].row, col: 1, leader: true }, ...others.slice(1)] });
const squad = (id, name, tactic, ...members) => ({ id, name, tactic, members });

export const squads = {
  own_sword: own('own_sword', { row: 0 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('cleric', 2, 1, 1)),
  own_dark: own('own_dark', { row: 1 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('amazon', 2, 1, 0)),
  own_ice: own('own_ice', { row: 1 }, at('fighter', 2, 0, 0), at('knight', 2, 0, 1), at('fighter', 1, 0, 2)),
  own_beast: own('own_beast', { row: 0 }, at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('cleric', 2, 1, 1)),

  oath_guard: squad('oath_guard', 'Oath Guard', 'best', at('knight', 3, 0, 1, true), at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('cleric', 2, 1, 1)),
  long_reach: squad('long_reach', 'Long Reach', 'weak', at('valkyrie', 3, 0, 1, true), at('fighter', 2, 0, 0), at('amazon', 2, 1, 0), at('amazon', 2, 1, 2)),
  market_watch: squad('market_watch', 'Market Watch', 'best', at('brawler', 3, 0, 1, true), at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('amazon', 2, 1, 1)),
  night_ledger: squad('night_ledger', 'Night Ledger', 'weak', at('wizard', 3, 1, 1, true), at('golem', 2, 0, 0), at('ninja', 2, 1, 2)),
  lodgers: squad('lodgers', 'The Lodgers', 'best', at('imp', 3, 1, 1, true), at('fighter', 2, 0, 0), at('fighter', 2, 0, 2), at('ghost', 2, 1, 0)),
  back_door: squad('back_door', 'Back Door', 'leader', at('brawler', 3, 0, 1, true), at('ninja', 2, 1, 0), at('ninja', 2, 1, 2)),
  soup_kitchen: squad('soup_kitchen', 'Soup Kitchen', 'best', at('cleric', 3, 1, 1, true), at('knight', 2, 0, 1), at('fighter', 2, 0, 0), at('fighter', 2, 0, 2)),
  white_feathers: squad('white_feathers', 'White Feathers', 'best', at('angel', 3, 1, 1, true), at('hawkman', 2, 0, 0), at('hawkman', 2, 0, 2)),
  lamp_bearers: squad('lamp_bearers', 'Lamp Bearers', 'weak', at('witch', 3, 1, 1, true), at('giant', 2, 0, 0), at('amazon', 2, 1, 2)),
  kennel: squad('kennel', 'The Kennel', 'strong', at('beast_tamer', 3, 1, 1, true), at('hellhound', 2, 0, 0), at('fighter', 2, 0, 2), at('amazon', 2, 1, 0)),
  hill_folk: squad('hill_folk', 'Hill Folk', 'strong', at('brawler', 3, 0, 2, true), at('giant', 2, 0, 0), at('amazon', 2, 1, 1), at('cleric', 2, 1, 0)),
  high_road: squad('high_road', 'High Road', 'best', at('eagleman', 3, 1, 1, true), at('griffin', 2, 0, 0), at('hawkman', 2, 0, 2), at('hawkman', 2, 1, 0)),
};
