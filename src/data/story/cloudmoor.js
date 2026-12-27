// Cloudmoor: Dame Halla, who speaks as little as possible, a house of sugar, and a school with money for a rose.
import { ask, talk, told } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const sellRose = (price) => [{ type: 'takeItem', itemId: 'moon_rose' }, { type: 'gold', amount: price }];

export const scenes = [
  talk('cloudmoor_arrival', [
    ['osmer', 'Cloudmoor. Dame Halla made one mistake after the first war. She gave people below a weapon, to defend themselves with, and they did not only defend themselves. She has not left this place since.'],
    ['aldous_fenn', 'And those are the Empire\'s sentries.'],
    ['osmer', 'She will have been easy to turn, I fear. One would only have to tell her that it was all her fault. She believes it already.'],
  ], { music: 'camp' }),
  talk('cloudmoor_halla_meets', [
    ['dame_halla', 'Go away.'],
    ['dame_halla', 'You are still here. Then I suppose it must be done.'],
  ], { music: 'boss' }),
  talk('cloudmoor_halla_and_leader', [
    ['dame_halla', 'So somebody has given you a sword and sent you up here. Whoever gives people swords is a fool. I ought to know.'],
    ['leader', 'We came to help you.'],
    ['dame_halla', 'They always do. Then they ask for something with an edge. The old man told me what became of my gifts, every one of them. He had a list.'],
    ['dame_halla', 'I cannot make it good. But I can see to it that nobody else comes through here. Draw.'],
  ], { music: 'boss' }),
  talk('cloudmoor_halla_and_ignace', [
    ['ser_ignace', 'Halla! It is me. You look terrible.'],
    ['dame_halla', 'I know you. You talk.'],
    ['ser_ignace', 'I do, yes, all the time! And you say "Be quiet, Ignace". Say it. Come on. It does one a world of good.'],
    ['dame_halla', 'The old man says that you are dead. He says that it was my doing.'],
    ['ser_ignace', 'He told me that it was mine. We really must compare notes. But first I am afraid that we have to knock you on the head. It hurts for a bit, and then it is lovely.'],
    ['dame_halla', 'Be... quiet...'],
  ], { music: 'boss' }),
  talk('cloudmoor_halla_free', [
    [null, 'She stands up by herself, and looks at the Pole Star for a while. Then she wipes down her sword, and sits, because her knees have given way.'],
    ['dame_halla', 'So that is what it was. It is quiet in there now. I had forgotten.'],
    ['dame_halla', 'I gave the people below a weapon, once. It ended badly. I have thought since then that one had better give them nothing. But that was his thought, or he found it lying about and sharpened it.'],
    ['dame_halla', 'I am coming with you. Not as a gift. I shall be there myself, and look what is done with it.'],
  ], { music: 'victory' }),
  talk('cloudmoor_halla_gone', [
    [null, 'She stands up by herself. She looks at each of you in turn, and does not seem to find what she was looking for.'],
    ['dame_halla', 'You have done me a service. I thank you. I shall not follow you. I have followed too many people whom I was not sure of.'],
    [null, 'The mist opens for her and shuts again.'],
  ], { music: 'sorrow' }),
  // The islands can be freed in any order.
  told('cloudmoor_won', [
    [null, 'The locks fall from the hall, and from the hymn books. Somewhere in the mist somebody begins to sing, a little flat.'],
    ['aldous_fenn', 'How many more doors has that old man sat behind?'],
  ], 'stormrest', [
    ['osmer', 'There were three knights, {leader}, and one was the best of them. I have not heard anybody say his name today, and I do not like it.'],
  ], { music: 'victory' }),
  talk('cloudmoor_ark', [
    [null, 'The shepherds of Curlew Fair lift a small chest out from under the wool. It weighs nothing, and the room gets lighter when it is opened.'],
    [null, '"It is called the Ark of Mercy. The Empire was after it, so it has been a footstool. Use it when things are at their very worst. You will know. You will be too busy to doubt."'],
  ]),
  ask('cloudmoor_moon_rose', [
    [null, 'They have smelled it, they say, although it has no smell. The whole school stands in the yard. Somebody at the back is crying.'],
    [null, '"The Moon Rose. A hundred thousand. That is the roof, the library and next year\'s dinners. We have voted on it, and nobody was against."'],
  ], [
    { id: 'sell', text: 'A hundred thousand it is.', effects: [...sellRose(100000), reputation(-2)], lines: [
      [null, 'They pay, down to the last coin. It rains through the roof onto the Moon Rose, and thirty scholars hold their coats over it.']] },
    { id: 'less', text: 'Fifty, and keep your roof.', effects: sellRose(50000), lines: [
      [null, 'Nobody says a word. Then an old scholar kisses you on both cheeks, and has to sit down.']] },
    { id: 'no', text: 'We need it ourselves.', effects: [reputation(-5)], lines: [
      [null, 'They nod, and go in, one by one. It is worse than if they had shouted.']] },
  ]),
  talk('cloudmoor_sugar', [
    [null, 'The priests read the tablet and fetch the crypt key. It takes four of them to carry the thing upstairs: a house of sugar and gingerbread, with windows of barley sugar and a lamp inside that still burns.'],
    [null, '"Sister Ede baked it," they say, "for a hungry child whom she had dreamed of. A girl by a well, at a market, among hills with a prison in them. We never knew where that was."'],
  ]),
];
