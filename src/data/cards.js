// The 22 fate cards, by their traditional names (CardDef). `bonus` is how far each stat of the leader can move if this is the last
// card of the opening: a random amount from 0 to that number.
export const cards = {
  fool: {
    id: 'fool', number: 0, name: 'The Fool', drawText: 'Luck +1.', battleText: 'Every enemy but the leader wanders out of the battle.',
    draw: { type: 'stat', stat: 'luk', amount: 1 }, battle: { type: 'scatter' }, bonus: { hp: 2, agi: 5, int: -4, cha: 4, luk: 8 },
  },
  magician: {
    id: 'magician', number: 1, name: 'The Magician', drawText: 'Intelligence +1.', battleText: 'Fire falls on every enemy.',
    draw: { type: 'stat', stat: 'int', amount: 1 }, battle: { type: 'attack', stat: 'int', element: 'fire' }, bonus: { str: -4, int: 8, cha: 2 },
  },
  priestess: {
    id: 'priestess', number: 2, name: 'The Priestess', drawText: 'Alignment +1.', battleText: 'Your squad recovers 50 hit points each.',
    draw: { type: 'stat', stat: 'ali', amount: 1 }, battle: { type: 'heal', amount: 50 }, bonus: { int: 5, ali: 6, str: -3 },
  },
  empress: {
    id: 'empress', number: 3, name: 'The Empress', drawText: 'Charisma +1.', battleText: 'Your squad recovers completely.',
    draw: { type: 'stat', stat: 'cha', amount: 1 }, battle: { type: 'heal', amount: 'full' }, bonus: { hp: 6, cha: 7, agi: -2 },
  },
  emperor: {
    id: 'emperor', number: 4, name: 'The Emperor', drawText: 'Charisma +2.', battleText: 'Everybody in your squad acts once more.',
    draw: { type: 'stat', stat: 'cha', amount: 2 }, battle: { type: 'action' }, bonus: { str: 3, cha: 6, ali: -2 },
  },
  hierophant: {
    id: 'hierophant', number: 5, name: 'The Hierophant', drawText: 'Alignment +2.', battleText: 'The enemies fall asleep until they are hit.',
    draw: { type: 'stat', stat: 'ali', amount: 2 }, battle: { type: 'status', status: 'sleep' }, bonus: { int: 4, ali: 7, agi: -4 },
  },
  lovers: {
    id: 'lovers', number: 6, name: 'The Lovers', drawText: 'Reputation +1.', battleText: 'The enemies fight for you.',
    draw: { type: 'reputation', min: 1, max: 1 }, battle: { type: 'status', status: 'charm' }, bonus: { cha: 7, luk: 4, str: -3 },
  },
  chariot: {
    id: 'chariot', number: 7, name: 'The Chariot', drawText: 'Strength +2.', battleText: 'Hooves and wheels run every enemy down.',
    draw: { type: 'stat', stat: 'str', amount: 2 }, battle: { type: 'attack', stat: 'str', element: 'physical' }, bonus: { str: 5, agi: 6, int: -5 },
  },
  strength: {
    id: 'strength', number: 8, name: 'Strength', drawText: 'Strength +1.', battleText: 'Your squad takes a good deal less harm.',
    draw: { type: 'stat', stat: 'str', amount: 1 }, battle: { type: 'defence', side: 'own', percent: 30 }, bonus: { hp: 5, str: 7, int: -5 },
  },
  hermit: {
    id: 'hermit', number: 9, name: 'The Hermit', drawText: 'Intelligence +2.', battleText: 'Lightning strikes every enemy.',
    draw: { type: 'stat', stat: 'int', amount: 2 }, battle: { type: 'attack', stat: 'str', element: 'lightning' }, bonus: { int: 7, luk: 3, cha: -5 },
  },
  fortune: {
    id: 'fortune', number: 10, name: 'The Wheel of Fortune', drawText: 'Reputation rises or falls by up to 3.', battleText: 'The battle ends at once and nobody has won.',
    draw: { type: 'reputation', min: -3, max: 3 }, battle: { type: 'dismiss' }, bonus: { agi: 3, luk: 7, ali: -3 },
  },
  justice: {
    id: 'justice', number: 11, name: 'Justice', drawText: 'Hit points +1.', battleText: 'Ice falls on every enemy.',
    draw: { type: 'stat', stat: 'hp', amount: 1 }, battle: { type: 'attack', stat: 'int', element: 'ice' }, bonus: { str: 3, int: 3, ali: 5, luk: -3 },
  },
  hanged_man: {
    id: 'hanged_man', number: 12, name: 'The Hanged Man', drawText: 'Strength -1.', battleText: 'The enemies take a good deal more harm.',
    draw: { type: 'stat', stat: 'str', amount: -1 }, battle: { type: 'defence', side: 'enemy', percent: -30 }, bonus: { hp: -4, int: 6, ali: 4 },
  },
  death: {
    id: 'death', number: 13, name: 'Death', drawText: 'Reputation -2.', battleText: 'Enemies with half their hit points or less fall.',
    draw: { type: 'reputation', min: -2, max: -2 }, battle: { type: 'death' }, bonus: { hp: -5, str: 6, ali: -6, luk: 5 },
  },
  temperance: {
    id: 'temperance', number: 14, name: 'Temperance', drawText: 'Reputation +2.', battleText: 'Your squad shakes off sleep, stone, charm and stun.',
    draw: { type: 'reputation', min: 2, max: 2 }, battle: { type: 'cure' }, bonus: { hp: 2, str: 2, agi: 2, int: 2, cha: 2 },
  },
  devil: {
    id: 'devil', number: 15, name: 'The Devil', drawText: 'Reputation -1.', battleText: 'Darkness falls on every enemy.',
    draw: { type: 'reputation', min: -1, max: -1 }, battle: { type: 'attack', stat: 'str', element: 'dark' }, bonus: { str: 7, int: 4, ali: -8 },
  },
  tower: {
    id: 'tower', number: 16, name: 'The Tower', drawText: 'Alignment -2.', battleText: 'The earth shakes. Fliers do not mind.',
    draw: { type: 'stat', stat: 'ali', amount: -2 }, battle: { type: 'attack', stat: 'str', element: 'physical', ground: true }, bonus: { hp: 7, str: 4, luk: -6 },
  },
  star: {
    id: 'star', number: 17, name: 'The Star', drawText: 'Agility +1.', battleText: 'Your squad is much quicker and harder to hit.',
    draw: { type: 'stat', stat: 'agi', amount: 1 }, battle: { type: 'agility', amount: 50 }, bonus: { agi: 7, luk: 4, hp: -3 },
  },
  moon: {
    id: 'moon', number: 18, name: 'The Moon', drawText: 'It is midnight at once.', battleText: 'The enemy rows change places.',
    draw: { type: 'clock', hour: 0 }, battle: { type: 'swap' }, bonus: { agi: 4, int: 5, ali: -5 },
  },
  sun: {
    id: 'sun', number: 19, name: 'The Sun', drawText: 'It is noon at once.', battleText: 'Burns dark hearts on both sides, and ends the undead.',
    draw: { type: 'clock', hour: 12 }, battle: { type: 'sun' }, bonus: { hp: 4, cha: 4, ali: 6, int: -3 },
  },
  judgement: {
    id: 'judgement', number: 20, name: 'Judgement', drawText: 'Hit points +2.', battleText: 'Light falls on every enemy, and ends the undead.',
    draw: { type: 'stat', stat: 'hp', amount: 2 }, battle: { type: 'attack', stat: 'int', element: 'holy' }, bonus: { hp: 3, ali: 5, int: 3, luk: -4 },
  },
  world: {
    id: 'world', number: 21, name: 'The World', drawText: 'From now on, cards drawn on this map touch every squad out there.', battleText: 'Enemy magic cannot touch your squad.',
    draw: { type: 'world' }, battle: { type: 'ward' }, bonus: { hp: 3, str: 3, agi: 3, int: 3, luk: 3 },
  },
};
