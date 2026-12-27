// Skyholm: Ser Ignace, who once saved the world and has been made to forget it, and the smiths who wait for twelve seals.
import { ask, talk } from './scenes.js';

const seals = ['agate', 'amber', 'amethyst', 'beryl', 'cross', 'garnet', 'jade', 'lapis', 'malachite', 'onyx', 'sardonyx', 'turquoise'].map((stone) => ({ type: 'takeItem', itemId: `seal_${stone}` }));

export const scenes = [
  talk('skyholm_arrival', [
    ['osmer', 'It is true, then. Three islands for three holy knights, who beat the Underworld and were asked by the gods to stay on, in case it came back.'],
    ['aldous_fenn', 'Then they are on our side, I should think?'],
    ['osmer', 'Ser Ignace was on everybody\'s side. He would talk to a tree. But those are the Empire\'s flags, and that is his hall. Malvern has a trick for the minds of good people, {leader}. Beat him if we must, but beat him awake.'],
  ], { music: 'camp' }),
  talk('skyholm_ignace_meets', [
    ['ser_ignace', 'Guests? Did I ask for guests? I had a list. There was somebody whom I was to keep out... It must be you. How very sad.'],
    ['ser_ignace', 'Do forgive me. My hands are quite certain about it, and I have nobody else to ask.'],
  ], { music: 'boss' }),
  talk('skyholm_ignace_and_leader', [
    ['ser_ignace', 'You remind me of somebody. We stood in front of a door, three of us and a few others. It was very hot. What was behind the door?'],
    ['leader', 'You closed it, Ser Ignace.'],
    ['ser_ignace', 'Did I? The old man says that I should have left it open. He says it every night, very kindly. I am so tired of listening.'],
    ['ser_ignace', 'Come here, then. Hit me as hard as you can. No, I mean it. Hard!'],
  ], { music: 'boss' }),
  talk('skyholm_ignace_free', [
    [null, 'He sits on the floor of his own hall and holds his head. The light of the Pole Star falls on him, and he squints at it.'],
    ['ser_ignace', 'I know that star. We put it there. Oh! Oh, no. What have I been doing? Was I at least polite?'],
    ['ser_ignace', 'Malvern. He sat there in that very chair, and I poured his wine. Listen: you shall have an old fool with a dragon, if you like it or not. I should like to go down there and discuss it with him.'],
    ['ser_ignace', 'My friend Halla lives on Cloudmoor, the next island. If he has been to see me, he has been to see her. She will be so cross.'],
  ], { music: 'victory' }),
  talk('skyholm_ignace_gone', [
    [null, 'He sits on the floor of his own hall and holds his head. When he looks up, the eyes are his own.'],
    ['ser_ignace', 'You have woken me. Thank you. I believe that I have done a great deal of harm, and I should be glad to be alone now. I do not know you, and I do not yet know myself.'],
    [null, 'He gets on his dragon, and flies once round the mountain, and is gone.'],
  ], { music: 'sorrow' }),
  talk('skyholm_won', [
    ['osmer', 'Malvern climbed all the way up here to turn one man. He is afraid of these three, {leader}. I find that a comfort.'],
    ['aldous_fenn', 'I find it hot. Can we go down?'],
  ], { music: 'victory' }),
  talk('skyholm_law', [
    [null, 'The box stands in the middle of an empty room. There is a chalk line round it, and nobody in Ember Gard has stepped over that line for a year.'],
    [null, 'Inside lies a roll of grey skin, the Law of the Undying. It is the only cold thing on the island.'],
  ]),
  ask('skyholm_circlet', [
    [null, 'The smiths of Wyvern Gard see the Pole Star, and put down their hammers. The oldest has something behind her back.'],
    [null, '"It is only a sample. A circlet for good dreams. Do you like it? You have to be honest."'],
  ], [
    { id: 'yes', text: 'It is beautiful.', lines: [[null, '"Then it is yours," she says, and goes red to the ears.']] },
    { id: 'no', text: 'It is a little plain.', lines: [[null, '"That is what I said!" she cries. "Take it, please. I cannot look at it any more."']] },
  ]),
  ask('skyholm_seals', [
    [null, 'Twelve seals lie on the anvil, for the first time since they were given out. Nobody in the smithy says anything for quite a while.'],
    [null, '"All twelve," says the oldest. "You could trade them. We would melt them down, and make you as many circlets as you can carry. Ninety-nine, say. But think about it. These were given for something."'],
  ], [
    { id: 'yes', text: 'Melt them down.', effects: [...seals, { type: 'item', itemId: 'dream_circlet', count: 99 }, { type: 'flag', flag: 'skyholm_circlets', value: true }], lines: [
      [null, 'It takes three days. She counts them out into sacks, and does not look at you. "Sleep well," she says.']] },
    { id: 'no', text: 'We shall keep them.', lines: [[null, 'She lets out her breath. "Good," she says. "I would have done it, you know. But good."']] },
  ]),
  talk('skyholm_lance', [
    [null, 'Ser Ignace\'s chair is empty. Leaning against it is his sword, with a note that has got a little singed: "For whoever comes after. It shines at night. I used to read by it."'],
  ]),
  talk('skyholm_malachite', [
    [null, 'The priests find the name on the tablet, and one of them reaches into the ash with a pair of long tongs.'],
    [null, 'The stone hisses when it goes into the water, and turns green, ring upon ring: malachite. "He would have laughed at that," they say. "He laughed at everything."'],
  ]),
];
