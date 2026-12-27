// Saint Orra's Isle: Ilse, whose mother was the abbess, and a black armour with nobody in it.
import { ask, talk } from './scenes.js';

const ilseSquad = { id: 'white_sisters', name: 'The White Sisters', tactic: 'best', members: [
  { class: 'knight', level: 8, row: 0, col: 0 }, { class: 'knight', level: 8, row: 0, col: 1 }, { class: 'mermaid', level: 9, row: 0, col: 2 },
  { class: 'mermaid', level: 9, row: 1, col: 0 }, { character: 'ilse_faraday', level: 10, row: 1, col: 1, leader: true }] };

export const scenes = [
  talk('stage08_arrival', [
    ['osmer', 'Saint Orra\'s Isle. Every faith in the five kingdoms comes here to be buried or forgiven. Abbess Maud was my friend. She cheated at cards.'],
    ['garrick_stroud', 'The Black Prince. Corvane, the Empress\'s own son. I saw him once, when he was a boy. He was kind to a dog. I do not know what they have done to him since.',
      'The Black Prince is Corvane, the Empress\'s own son. He was kind to a dog once, when he was a boy. I do not know what they have done to him since.'],
    ['osmer', 'If you can, take somebody up there who can turn aside dark things. And guard the south shore. His creatures swim.'],
  ], { music: 'camp' }),
  ask('stage08_ilse', [
    ['ilse_faraday', 'You are not his. Thank heaven. I am Ilse Faraday. Abbess Maud was my mother.'],
    ['ilse_faraday', 'He asked her for the old books, the ones about the sealed door. She said no. She said it quite politely. He struck her down in front of the altar, and I was here, saying my prayers.'],
    ['ilse_faraday', 'She taught me not to hate. I am finding it difficult. If I come with you, I may at least be of some use while I try. Will you take me?'],
  ], [
    { id: 'yes', text: 'Yes. Come with us.', effects: [{ type: 'squadJoins', squad: ilseSquad }, { type: 'reputation', amount: 3 }], lines: [
      ['ilse_faraday', 'Thank you. The sisters\' guard will come too, and two friends from the bay. They are mermaids. My mother always said that a church needs somebody who is not afraid of getting wet.']] },
    { id: 'no', text: 'No. Stay with your sisters.', effects: [{ type: 'reputation', amount: -5 }], lines: [
      ['ilse_faraday', 'I see. Then I will stay, and pray for you. I would rather have done something.']] },
  ], { music: 'sorrow' }),
  talk('stage08_corvane_meets', [
    ['corvane', 'So you are the noise in the west. I expected a giant. It is only somebody who got out of bed.'],
    ['corvane', 'The old woman stood where you are standing. She told me that God would judge me. I waited. I waited quite some time.'],
    ['corvane', 'I am the sword of the Empire, and there is no end to me. Come. Let us see what you are made of. All of you are made of something. I envy you that.'],
  ], { music: 'villain' }),
  talk('stage08_corvane_and_ilse', [
    ['ilse_faraday', 'You killed my mother.'],
    ['corvane', 'Very likely. The one with the grey hair? She would not stop praying. It was for me, I think. It gave me a headache, and I no longer have a head.'],
    ['ilse_faraday', 'Then I shall go on where she left off. And after that I am going to put out whatever it is that burns in there.'],
    ['corvane', 'You have her voice. I had hoped I was rid of it.'],
  ], { music: 'villain' }),
  talk('stage08_won', [
    [null, 'The armour comes apart. The helmet rolls to your feet and is still talking.'],
    ['corvane', 'Not bad. But you have only broken a suit of clothes. My mother has others. We shall do this again, and again, and one day you will be tired. I shall not.'],
    [null, 'Then it is only iron. They bury the abbess that evening. The whole island comes, and the singing can be heard on the mainland.'],
    ['osmer', 'Two ways from here. East over the water is the Gannet Sea, and in it, if the old songs are right, the sword that opens the sky. North lies Shackle Heights, where the Empire keeps everybody it does not like.'],
  ], { music: 'victory' }),
  talk('stage08_seal', [
    [null, 'As you kneel at the saint\'s grave, the Tablet of the Twelve begins to hum, very low, like somebody at work.'],
    [null, 'In the dust beside Abbess Maud lies a small stone with a dark cross in it, which nobody has carved: the fifth of the twelve seals. Its name is Mother. The sisters swear that it was not there this morning.'],
  ]),
];
