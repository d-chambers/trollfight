// How the campaign can end (Endings in src/core/types.js), tested from the top after the last battle.
// Points are reputation, the leader's alignment, and one for each treasure and seal in the army.
const treasures = ['dawnbringer', 'kings_cup', 'queens_bracelet'];
const seals = ['agate', 'beryl', 'lapis', 'amber', 'cross', 'onyx', 'turquoise', 'malachite', 'sardonyx', 'amethyst', 'garnet', 'jade'].map((stone) => `seal_${stone}`);

const all = (...of) => ({ type: 'all', of });
const not = (of) => ({ type: 'not', of });
const points = (min) => ({ type: 'endingPoints', min });
const has = (characterId) => ({ type: 'hasCharacter', characterId });
const carries = (items) => items.map((itemId) => ({ type: 'hasItem', itemId }));
const man = { type: 'sex', is: 'm' };
const woman = { type: 'sex', is: 'f' };
const GOOD = 125;
const FAIR = 50;

const travels = [
  'Tristam was crowned in Old Averne, in a hall that still had no roof. He looked for {leader} among the guests, and did not find what he looked for.',
  'A cloak was gone from the hook by the door, and a horse from the stables. On the table lay the seal of the commander, and no letter.',
  '{companion} caught up with {leader} at the second milestone. Nobody had asked for company. Nobody sent it away.',
  'The road goes east from there. Behind it, that morning, the land was at peace.',
];

export const endings = {
  maps: ['stage25', 'wyrmrock'],
  points: [...treasures, ...seals],
  list: [
    {
      id: 'fortune', card: 'fortune', kind: 'middling', title: 'The War Begins',
      when: { type: 'mapWon', mapId: 'wyrmrock' },
      text: [
        'Wyrmrock had fallen, and for one night there was singing.',
        'By morning the beacons were burning along the whole coast. What was won here was a single rock. The war for the five kingdoms had only begun.',
      ],
    },
    {
      id: 'world', card: 'world', kind: 'good', title: 'Two Crowns, One Road', told: ['tristam', 'rosalind_hask'],
      when: all(points(GOOD), ...carries([...treasures, ...seals]), has('tristam'), has('rosalind_hask'), not(has('azgarth'))),
      text: [
        'The Temple Below was closed, and the twelve seals were laid upon its door. This time they will hold.',
        'In Old Averne a prince without a kingdom married a daughter without a house. Tristam and Rosalind were crowned on one day, before knights who had waited twenty-five years for it.',
        'They asked {leader} to stay. But there had been ships off the southern cape, under a flag that nobody knew, and they had counted the towers and gone home.',
        '{leader} took the next tide after them. Whoever was coming would find that somebody had come first.',
      ],
    },
    {
      id: 'emperor', card: 'emperor', kind: 'good', title: 'The King Who Came from Nowhere',
      when: all(points(GOOD), ...carries(treasures), man),
      text: [
        'The sword, the cup and the bracelet had been apart for twenty-five years. They came back to Averne in one man\'s hands, and the people drew their own conclusion.',
        'The lords spoke of blood and birth for a week. Then the bells were rung, and no one could find who had ordered it.',
        'So {leader} became King of Averne. He had not asked for it. It was the best thing they knew of him.',
      ],
    },
    {
      id: 'empress', card: 'empress', kind: 'good', title: 'The Queen Who Came from Nowhere',
      when: all(points(GOOD), ...carries(treasures), woman),
      text: [
        'The sword, the cup and the bracelet had been apart for twenty-five years. They came back to Averne in one woman\'s hands, and the people drew their own conclusion.',
        'They had feared a queen for half their lives. It took them one winter to learn to love one.',
        'So {leader} became Queen of Averne. In her first year she had the gallows taken down, and the timber went to roofs.',
      ],
    },
    {
      id: 'hierophant', card: 'hierophant', kind: 'good', title: 'The General\'s Daughter', told: ['tristam', 'rosalind_hask'],
      when: all(points(GOOD), man, has('rosalind_hask')),
      text: [
        'The throne was offered to Tristam. He looked at it for a long time, and said that it had already cost him one family.',
        'He sailed south before the thaw, to see what lay behind the strange flags on the horizon.',
        'It was Rosalind Hask who took the crown: she had left the winning side when it was still winning, and the people had not forgotten.',
        'She married {leader} in the spring. The old soldiers of the Empire stood in the crowd, and took off their caps.',
      ],
    },
    {
      id: 'priestess', card: 'priestess', kind: 'good', title: 'The Prince and the Commander', told: ['tristam'],
      when: all(points(GOOD), woman, has('tristam')),
      text: [
        'Tristam of Averne was crowned with his father\'s crown. It had been cut from a bandit\'s saddle, and one of the points was bent. He would not have it mended.',
        'He had only one request to make of {leader}. He made it badly, before the whole army, and she let him finish.',
        'They were married in the chapel at Saint Orra\'s. King and queen rode home by the small roads, and it took them a month.',
      ],
    },
    { id: 'sun', card: 'sun', kind: 'good', title: 'East, in the Morning', told: ['tristam', 'garrick_stroud'], when: all(points(GOOD), man, not(has('rosalind_hask'))), text: travels },
    { id: 'moon', card: 'moon', kind: 'good', title: 'East, by Night', told: ['tristam', 'garrick_stroud'], when: all(points(GOOD), woman, not(has('tristam'))), text: travels },
    {
      id: 'chariot', card: 'chariot', kind: 'middling', title: 'Commander of the Host',
      when: all(points(FAIR), has('tristam')),
      text: [
        'Tristam was crowned King of Averne. The people cheered for him, and made way for {leader} with their eyes on the ground.',
        'There were still soldiers of the Empire in the hills, and lords who had not decided. A king needs somebody for that.',
        '{leader} was given command of the armies of Averne, a house by the wall, and a map on which most of the borders were in pencil.',
      ],
    },
    {
      id: 'hanged_man', card: 'hanged_man', kind: 'middling', title: 'A Quiet Room',
      when: points(FAIR),
      text: [
        'The Empire was gone, and the prince of Averne came out of hiding. He thanked {leader} in fine words. They had never met before.',
        'A land can have only one deliverer, and it had begun to say the wrong name.',
        'It was done at night, in a guest room of the palace, by men who had been told nothing. The prince ordered three days of mourning, and kept them himself.',
      ],
    },
    {
      id: 'devil', card: 'devil', kind: 'bad', title: 'The Bargain Kept',
      when: has('azgarth'),
      text: [
        'The gate was closed, and Baalgrim slept. Azgarth had never wanted Baalgrim to wake. He wanted a door of another kind.',
        'He asked for what he had been promised. {leader} had forgotten promising it.',
        'The one who came up the stairs had {leader}\'s face and {leader}\'s voice. The new empire was called just and orderly, for nearly a year.',
      ],
    },
    {
      id: 'death', card: 'death', kind: 'bad', title: 'The Black Armour',
      when: { type: 'leaderCharisma', min: FAIR },
      text: [
        'In the deepest room of the temple stood a suit of black armour, and there was nobody in it any more.',
        'The army waited above. It had followed {leader} through burned towns, and had stopped asking about them.',
        'The armour fitted. When {leader} came out, the soldiers knelt, as others had knelt before the last one who wore it. The banners were changed. Little else was.',
      ],
    },
    {
      id: 'tower', card: 'tower', kind: 'bad', title: 'One Year',
      when: { type: 'always' },
      text: [
        '{leader} sat down on the throne of the Empress, because it was there.',
        'The taxes stayed, and so did the gallows. In the far west some knights of Averne went back into hiding. This time they had a prince with them.',
        'It took them one year. At the end of it {leader} heard the ram at the gate, and knew the sound very well.',
      ],
    },
  ],

  partings: {
    osmer: 'Osmer laid out his cards once more, and gathered them up again without turning one over. "No," he said. "Let it be a surprise."',
    aldous_fenn: 'Aldous Fenn went back to the hidden village that had fed him for so many years. He stayed for the harvest, and then to found the new order of knights.',
    kestrin: 'Kestrin was offered a rank. He was seen at noon over the Saltmarch and at dusk over the sea, and took that for his answer.',
    halvard_brock: 'Halvard Brock drove his beasts home to Twinroads. The people came out to meet him, a little at a time, and somebody opened the gate.',
    morwen_thistle: 'Morwen Thistle returned to her garden. She has sworn to grow nothing there that can walk. Nobody has gone to look.',
    garrick_stroud: 'Garrick Stroud knelt at the grave of King Edric until it was dark. The stone had been cut again, and his own name was no longer cursed on it.',
    baruk: 'Baruk was paid in full, and counted it twice. Then he bought the lame dragon that nobody else would have.',
    ilse_faraday: 'Ilse Faraday took her mother\'s place at Saint Orra\'s. She left the door off its hinges, so that it cannot be closed to anyone.',
    vesna: 'Vesna nursed the wounded of both armies until there were none left. After that she let someone carry her bag.',
    rosalind_hask: 'Rosalind Hask rode north alone, and laid her father\'s sword beside him in the snow at Dorne. She did not take her own off when she wept.',
    selwyn_marsh: 'Selwyn Marsh burned what his old master had written, one book after another. He kept a single page, and nobody was told what was on it.',
    tristam: 'Tristam found the rooms where he was born. An old nurse was there before him. She had aired the bed.',
    liriel: 'Liriel stood a long while in the White Reach, where her sister fell. When the snow began she went up into it, and was not seen again.',
    casimir_dray: 'Casimir Dray broke his staff of office and asked for a small house. It had to be near a chapel, he said, and would not say why. Everybody knew.',
    ser_ignace: 'Ser Ignace drank to each of the fallen by name. It took the night. Then he went home to Skyholm and slept, as his kind can, until he is needed.',
    dame_halla: 'Dame Halla was let go from the promise that had held her in the sky. She stayed on the ground for a year, to feel what rain was like.',
    ser_anselm: 'Ser Anselm looked back once at the land below, and called it well defended. From him that was a speech. The sky closed behind him.',
    azgarth: 'Azgarth bowed very low at the feast. His cup was still full when he had gone. He had said only that he was patient.',
  },
};
