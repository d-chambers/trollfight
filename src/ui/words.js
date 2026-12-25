// Codes from the simulation, in words. Only display text; no rules.

/** Why a command was refused. @type {Record<string, string>} */
export const REASONS = {
  wrong_activity: 'You cannot do that right now.',
  not_found: 'That is no longer there.',
  not_yours: 'That does not belong to your company.',
  not_enough_gold: 'You do not have enough gold.',
  squad_deployed: 'This squad is out on the map. Recall it to a base first.',
  squad_not_deployed: 'This squad is not on the map.',
  squad_full: 'A squad holds five slots, and large units use two.',
  squad_empty: 'This squad has nobody in it who can fight.',
  too_many_deployed: 'You already have as many squads on the map as you can command.',
  cell_taken: 'Someone is already standing there.',
  bad_cell: 'A large unit needs two free cells side by side.',
  needs_leader: 'A squad needs a living leader.',
  cannot_lead: 'This unit cannot lead a squad.',
  leader_in_the_way: "The squad's leader stands there. Move the leader first.",
  leader_required: 'The company cannot march without you.',
  unit_dead: 'This unit has fallen, and can do nothing until somebody brings them back.',
  unit_alive: 'This unit is alive.',
  unreachable: 'This squad cannot find a way there.',
  not_at_site: 'You need a squad standing there.',
  not_sold_here: 'That is not traded here.',
  not_enough_items: 'You have none left.',
  cannot_equip: 'This unit cannot use that.',
  requirements_not_met: 'The requirements are not met yet.',
  no_effect: 'That would do nothing.',
  hand_full: 'You hold too many cards. Give one up first.',
  card_already_played: 'You have already played a card in this battle.',
  cannot_retreat: 'There is no way to retreat from this battle.',
  squad_busy: 'This squad is falling back. Wait until it stops.',
  map_locked: 'The way there is not open yet.',
  army_full: 'The company has no room for anyone else.',
  bad_value: 'That cannot be done.',
};
export const reason = (code) => REASONS[code] ?? `That cannot be done (${code}).`;
/** For `disabled`: false when the command would work, else why not. */
export const why = (result) => (result.ok ? false : reason(result.reason));

export const STATS = {
  hp: ['Health', 'HP', 'How much damage this unit can take.'],
  str: ['Strength', 'STR', 'Power of physical attacks.'],
  vit: ['Vitality', 'VIT', 'Protection from physical attacks.'],
  int: ['Intelligence', 'INT', 'Power of magic and healing.'],
  men: ['Mind', 'MEN', 'Protection from magic.'],
  agi: ['Agility', 'AGI', 'Acts earlier and dodges more.'],
  dex: ['Dexterity', 'DEX', 'Hits more often and lands more critical blows.'],
  luck: ['Luck', 'LCK', 'A small push to agility and dexterity in battle.'],
};

export const TACTICS = [
  { id: 'best', name: 'Best odds', short: 'Best', text: 'Attack whoever each unit hurts the most.' },
  { id: 'strong', name: 'Strongest', short: 'Strong', text: 'Wear down the healthiest enemy first.' },
  { id: 'weak', name: 'Weakest', short: 'Weak', text: 'Finish off the most wounded enemy first.' },
  { id: 'leader', name: 'Leader', short: 'Leader', text: 'Go for the leader. A squad without a leader falls apart.' },
];
export const tacticName = (id) => TACTICS.find((t) => t.id === id)?.name ?? id;

export const ROWS = ['Front', 'Middle', 'Back'];

/** On the button that sends a squad to safety. */
export const backTo = ({ name }) => `Back to ${name.replace(/^The /, '')}`;

export const MOVES = { foot: 'On foot', heavy: 'Heavy', forest: 'Woodwise', water: 'Swimmer', snow: 'Snowshod', mountain: 'Climber', air: 'Flying' };

export const ELEMENTS = { physical: 'Physical', fire: 'Fire', frost: 'Frost', storm: 'Storm', earth: 'Earth', light: 'Light', dark: 'Dark' };

export const STATUSES = {
  poison: ['Poisoned', 'loses a little health each turn'],
  sleep: ['Asleep', 'cannot act until it wakes or is hit'],
  stun: ['Stunned', 'loses its next turn'],
  charm: ['Charmed', 'next turn, attacks its own side'],
  weaken: ['Weakened', 'deals less damage and takes more'],
  shielded: ['Shielded', 'takes less damage'],
  inspired: ['Inspired', 'deals more damage'],
};

export const SLOTS = { weapon: 'Weapon', armor: 'Armour', shield: 'Shield', accessory: 'Keepsake' };

export const SITES = {
  base: ['Base', 'Squads deploy and recover here. Lose it and the map is lost.'],
  town: ['Town', 'Pays its owner gold every day.'],
  temple: ['Temple', 'Fallen units can be revived here.'],
  hidden: ['Hidden place', 'Found by squads that pass nearby.'],
};

/** How well a squad's leader suits a town. */
export const FITS = {
  great: ['Fine match', 'They like you here. It pays more, and hiring is cheap.', 'good'],
  good: ['Fair match', 'They are glad enough that you came.', 'info'],
  poor: ['Poor match', 'They would rather it had been someone else. It pays less, and hiring costs more.', 'bad'],
};

export const alignmentWord = (value) => (value >= 80 ? 'Radiant' : value >= 60 ? 'Kindly' : value >= 40 ? 'Even' : value >= 20 ? 'Grim' : 'Pale');
export const reputationWord = (value) => (value >= 80 ? 'Sung about, badly' : value >= 60 ? 'Welcomed' : value >= 45 ? 'Tolerated' : value >= 30 ? 'Doubted' : 'Feared');

export const RESULT_REASONS = {
  wiped_out: 'every enemy fell',
  damage: 'more damage dealt',
  draw: 'both sides did equally well',
  retreat: 'the other side left the field',
  card: 'a tarot card ended the fighting',
  leader_lost: 'the leader fell',
};

export const SLOT_NAMES = { auto: 'Autosave', checkpoint: 'Start of map', 1: 'Slot 1', 2: 'Slot 2', 3: 'Slot 3' };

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
/** A stretch of time: "3 hours", "2 h 20 min" or "45 min". */
export function lasting(minutes) {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  if (!rest) return plural(hours, 'hour');
  return hours ? `${hours} h ${rest} min` : `${rest} min`;
}
export const hhmm = ({ hour, minute = 0 }) => `${String(hour).padStart(2, '0')}:${String(Math.floor(minute)).padStart(2, '0')}`;
