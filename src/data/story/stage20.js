// Lake Hesper: the frightened cardinal, and Mother Quince, the third of the wise ones.
import { talk } from './say.js';

export const scenes = [
  talk('stage20_intro', [
    [null, 'From the ridge you can see the lake, and you cannot see the other side of it.'],
    ['osmer', 'Cardinal Voss is a coward. Do not smile. A brave man knows when to stop.'],
    ['osmer', 'He will send them round by the west, round by the east, and across the middle. We need a squad on each side, and eyes on the water.'],
  ], { music: 'camp' }),
  talk('stage20_boss', [
    ['cardinal_voss', 'Stop there! Not one step more. Guards, stand closer. No, closer than that.'],
    ['cardinal_voss', 'You think I am ridiculous. You have not been told what I have been told. It is awake down there. It listens.'],
    ['cardinal_voss', 'The Empress has promised me that I shall be eaten last. What can you offer that is better?'],
  ], { music: 'boss' }),
  talk('stage20_won', [
    ['cardinal_voss', 'Is it over? It hardly hurts at all. All those locks. What a waste of good iron.'],
    [null, 'He looks quite calm. It is said that he smiled, but only the guards were close enough to see.'],
    [null, 'The boats are out on Lake Hesper, with lanterns, as if it were a feast. A sea road runs from here to the Isle of Bells.'],
  ], { music: 'victory' }),
  talk('stage20_stone', [
    ['witch_quince', 'Do not knock, I heard you on the pier. You have the walk of somebody who has been to see Ferran. Everyone comes away from him a little deaf.'],
    [null, 'You lay the red gem and the clouded orb on her table. She stops talking for a while.'],
    ['witch_quince', 'Morning, and old times. And I have the third, which is only sense. It is grey, you see. Sense is.'],
    ['witch_quince', 'Take the Sage\'s Stone. Carry all three to Highwing, to the lady there. She has waited to be asked politely for some four hundred years.'],
  ]),
  talk('stage20_quince', [
    ['witch_quince', 'Back again? Sit, then. Four of us studied together once, and Malvern was the best. He asked how the god was locked in, and then he asked how one would unlock it.'],
    ['witch_quince', 'He never wanted the Empire. He gave that to Ysolde to play with. He wants the thirteenth seal, the broken one, to open a door with. I believe he has it.'],
    ['witch_quince', 'The other twelve will help to shut it. So go and look for them, child, and stop letting my tea get cold.'],
  ]),
  talk('stage20_sword', [
    [null, 'The smiths of Harrowmere bring out a sword wrapped in a wet hide. It hums, like the air before a storm.'],
    [null, '"Oathkeeper," says the eldest. "The last man who carried it was no saint either. It did not seem to mind."'],
  ]),
  talk('stage20_coin', [
    [null, 'One of the smiths follows you to the gate and presses something into your palm. It is an old coin. The beast on it is grinning.'],
    [null, '"We made these for a warlord once," he says. "You have his way of coming into a room."'],
  ]),
  talk('stage20_seal', [
    [null, 'The tablet stirs, and the lamp flares red. When it burns low again, a stone lies in the oil, as bright as a coal and quite cool.'],
    [null, 'The Garnet Seal, the eleventh of the twelve. "It stands for splendour," says the keeper of the lamp. "We did wonder why the light was so good."'],
  ]),
];
