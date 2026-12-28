// Codes from the rules, in words. Only display text; no rules.
import { REASONS } from '../sim/index.js';

/** Where the player needs to hear more than the rules say. */
const FULLER = {
  squad_full: 'There is no room in the squad. It has five places, and a large unit takes two of them.',
  squad_deployed: 'The squad is on the map, where nobody changes places. Take it off the map at your base first.',
  no_squad_here: 'One of your squads has to stand here first.',
};
export const reason = (code) => FULLER[code] ?? REASONS[code] ?? `That cannot be done (${code}).`;
/** For `disabled`: false when the command would work, else why not. */
export const why = (result) => (result.ok ? false : reason(result.reason));

export const STATS = {
  hp: ['Hit points', 'HP', 'What the unit can lose before it falls.'],
  str: ['Strength', 'STR', 'Behind every blow, and what a body takes off a blow.'],
  agi: ['Agility', 'AGI', 'Acts sooner, hits more often, is hit less.'],
  int: ['Intelligence', 'INT', 'Behind magic and healing, and what a mind takes off magic.'],
  cha: ['Charisma', 'CHA', 'Asked for by many classes. Falls when a unit kills the weak or runs.'],
  ali: ['Alignment', 'ALI', '100 is light, 0 is dark. Light hearts fight best at noon, dark ones at midnight. Towns prefer light squads.'],
  luk: ['Luck', 'LUK', 'Half of it is added to agility. It also helps in finding things.'],
};

export const TACTICS = [
  { id: 'best', name: 'Best', whom: 'the biggest threat', text: 'Go for whoever is the biggest threat. Healers tend their own side first.' },
  { id: 'strong', name: 'Strong', whom: 'the most hit points', text: 'Go for whoever has the most hit points. Easy on the attacker: 4 less damage each way.' },
  { id: 'weak', name: 'Weak', whom: 'the fewest hit points', text: 'Go for whoever has the fewest hit points. All out: 4 more damage each way.' },
  { id: 'leader', name: 'Leader', whom: 'their leader', text: 'Go for their leader.' },
];
export const tacticName = (id) => TACTICS.find((t) => t.id === id)?.name ?? id;

export const ROWS = ['Front row', 'Back row'];

export const MOVES = {
  high_sky: ['High sky', 'Flies over everything.'], low_sky: ['Low sky', 'Flies, but not over the highest peaks at speed.'], plains: ['Plains', 'Quick on roads and open ground.'],
  forest: ['Forest', 'At home among trees.'], mountain: ['Mountain', 'At home on hills and cliffs.'], snow: ['Snow', 'At home on snow.'], swamp: ['Swamp', 'At home in swamps.'],
  shallows: ['Shallows', 'Wades along coasts and rivers.'], deep_sea: ['Deep sea', 'Swims anywhere, and crawls on land.'], slow: ['Slow', 'Too heavy to be quick anywhere.'],
};

export const ELEMENTS = { physical: 'Physical', fire: 'Fire', ice: 'Ice', lightning: 'Lightning', dark: 'Dark', holy: 'Holy' };

export const STATUSES = {
  stun: ['Stunned', 'Cannot act. A blow may bring it round.'],
  sleep: ['Asleep', 'Cannot act until it is hit.'],
  charm: ['Charmed', 'Fights for the other side.'],
  petrify: ['Stone', 'Cannot act for the rest of the battle.'],
  kissed: ['Lucky', 'Its blows do more.'],
};

const RESULTS = {
  wiped_out: ['Nobody is left standing on the other side.', 'Nobody of ours is left standing.'], leader_fallen: ['Their leader has fallen.', 'Our leader has fallen.'],
  damage: ['We did more damage.', 'They did more damage.'], boss_stands: ['A commander who still stands is not beaten.', 'A commander who still stands is not beaten.'],
  retreat: ['They left the field.', 'We left the field.'], card: ['A card ended it.', 'A card ended it.'], joined: ['The creature comes along.', 'The creature comes along.'],
};
/** Why a battle ended as it did, from our side. */
export const resultText = ({ winner, reason: code }) => (winner === 'draw' ? 'Both sides did the same damage.' : RESULTS[code][winner === 'left' ? 0 : 1]);

export const SITES = { base: 'Base', town: 'Town', temple: 'Temple', gate: 'Ring of stones' };

/** What a land that is won is still good for. @param {any} def the stage */
export function visitText(def) {
  const hires = !def.noHire;
  const shops = def.sites.some(({ shop }) => shop?.length);
  if (!hires && !shops) return 'This land is free. Nobody is for hire and nothing for sale, but your squads can rest.';
  return `This land is free. Go back to ${hires && shops ? 'hire, trade and rest' : hires ? 'hire and rest' : 'trade and rest'}.`;
}

/** How the ground feels, by its number from 0 to 7. */
export const paceWord = (n) => ['closed', 'very slow', 'slow', 'slow', 'fair', 'good', 'quick', 'very quick'][Math.max(0, Math.min(7, Math.round(n)))];

export const MISSING = {
  level: ({ level }) => `Needs level ${level}`,
  ali_low: ({ ali }) => `Needs alignment ${ali[0]} or more`,
  ali_high: ({ ali }) => `Needs alignment ${ali[1]} or less`,
  cha: ({ cha }) => `Needs charisma ${cha} or more`,
  item: (_, content, needs) => `Needs ${content.items[needs.item]?.name ?? 'an item'}`,
};

export const WHAT = { gold: 'Gold', reputation: 'Reputation', ali: 'Alignment', cha: 'Charisma' };

/** Why a number moved: [short cause, the sum in words]. @param {import('../core/types.js').Change} change */
export function explain(content, game, { cause, parts = {}, unitId, siteId, cardId, itemId, mapId, amount, what }) {
  const site = siteId && content.maps[mapId]?.sites.find(({ id }) => id === siteId)?.name;
  const item = content.items[itemId]?.name;
  const unit = game.units[unitId]?.name;
  switch (cause) {
    case 'deployed': return ['A squad was sent out', 'Its cost is paid at once and at every noon.'];
    case 'income': return ['Towns paid their share', 'People, how much they like your leader, their morale and your reputation decide it.'];
    case 'upkeep': return ['Squads on the map were paid', 'Every squad on the map is paid at noon.'];
    case 'bought': return [`Bought ${item}`, ''];
    case 'sold': return [`Sold ${item}`, 'Things sell for half their price.'];
    case 'hired': return [unit ? `Hired ${unit}` : 'Hired somebody', ''];
    case 'revived': return [unit ? `${unit} was brought back` : 'Somebody was brought back', 'A temple asks three times the daily cost.'];
    case 'site_freed': return [`Freed ${site}`, 'alignment' in parts
      ? `The squad's alignment ${parts.alignment}, less the town's morale ${parts.morale}, less the gap between the leader's ${parts.affinity} and the ${parts.favour} they like, divided by 20.` : ''];
    case 'site_lost': return [`Lost ${site}`, 'Every place lost costs reputation.'];
    case 'late': return ['The stage is taking too long', 'Every noon past the deadline costs reputation.'];
    case 'lingering': return ['Staying on in a freed land', 'Every noon here costs reputation.'];
    case 'map_won': return what === 'gold' ? ['The reward for the stage', 'Paid once, when its commander falls.'] : ['The stage was won', `Deadline of ${parts.deadline} noons, less the ${parts.noons} that passed, and ${Math.trunc((parts.match ?? 0) / 20)} because ${parts.match} of 100 in the freed towns like your leader.${Math.trunc((parts.deadline ?? 0) - (parts.noons ?? 0) + (parts.match ?? 0) / 20) > 5 ? ' It is never more than 5.' : ''}`];
    case 'kill': {
      const gap = parts.gap > 0 ? `The enemy was ${parts.gap} level${parts.gap > 1 ? 's' : ''} above` : parts.gap < 0 ? `The enemy was ${-parts.gap} level${parts.gap < -1 ? 's' : ''} below` : 'The enemy was of the same level';
      if (what === 'cha') return ['A killing blow', `${gap}. Brave kills raise charisma, easy ones lower it.`];
      return ['A killing blow', `${gap} (${signed(parts.gap)}). ${parts.step === 0 ? 'Their hearts were alike' : parts.step > 0 ? 'The enemy\'s heart was darker' : 'The enemy\'s heart was lighter'} (${signed(parts.step)}).`];
    }
    case 'fled': return ['Left a battle', 'Running costs everybody in the squad 1 charisma.'];
    case 'card': return [`Drew ${content.cards[cardId]?.name ?? 'a card'}`, content.cards[cardId]?.drawText ?? ''];
    case 'item': return [`Used ${item}`, ''];
    case 'temple_rest': return [`Rested at ${site}`, 'A temple lightens every heart in it a little, twice a day.'];
    case 'story': return [amount > 0 ? 'People spoke well of you' : 'People spoke badly of you', ''];
    default: return [cause, ''];
  }
}

export const DIFFICULTIES = { easy: 'Easy', normal: 'Normal', hard: 'Hard' };

export const SLOT_NAMES = { auto: 'Autosave', checkpoint: 'Start of the stage', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3' };

/** Why a save file could not be opened. */
export const FILE_REASONS = {
  corrupt: 'That is not a Trollfight save file, or it is damaged.',
  too_new: 'That file comes from a newer version of the game. Reload the page and try again.',
};

/** Why saving or loading failed. */
export const LOAD_REASONS = {
  empty: 'There is no save in this slot.',
  corrupt: 'It is damaged, and there is no good copy.',
  too_new: 'It comes from a newer version of the game.',
  full: 'The browser has no room left. Progress is not being saved.',
  unavailable: 'This browser is blocking storage. Progress will be lost when you close the page.',
};

export const signed = (n) => (n > 0 ? `+${n}` : String(n));
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const hhmm = ({ hour, minute = 0 }) => `${String(hour).padStart(2, '0')}:${String(Math.floor(minute)).padStart(2, '0')}`;
/** Hours on the march, to the quarter: "2 h 15 min". */
export function lasting(hours) {
  const quarters = Math.max(1, Math.round(hours * 4));
  const whole = Math.floor(quarters / 4);
  const rest = (quarters % 4) * 15;
  return [whole && `${whole} h`, rest && `${rest} min`].filter(Boolean).join(' ');
}
const ROMAN = [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
/** The numeral on a card. The Fool has none but 0. */
export function numeral(n) {
  if (n === 0) return '0';
  let out = '';
  for (const [value, letters] of ROMAN) for (; n >= value; n -= value) out += letters;
  return out;
}
