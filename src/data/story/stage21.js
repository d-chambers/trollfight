// Hammergate: General Sabran, and the bracelet that Tristam has kept to himself.
import { talk } from './say.js';

export const scenes = [
  talk('stage21_intro', [
    [null, 'The mountains stand like a shut door. High up, very small, there is a light in the keyhole.'],
    ['osmer', 'Hammergate. General Sabran holds it, one of the four. He was a loyal man before he was a cruel one. He has never seen where the one ended.'],
    ['osmer', 'Three passes, {leader}. He is fast, and he hits hard. Meet him on the low ground, and hold the towns at the foot of each road.'],
  ], { music: 'camp' }),
  talk('stage21_boss', [
    ['general_sabran', 'So this is what beat Dray. Then he was tired, or you are better than you look.'],
    ['general_sabran', 'He lost because he stopped to think about whether he was right. I decided that question twenty years ago, and I have been spared it ever since.'],
    ['general_sabran', 'The gate is behind me. I am in front of it. It is a simple post.'],
  ], { music: 'boss' }),
  talk('stage21_won', [
    ['general_sabran', 'Listen. Nobody is striking the gate. That is what woke me, I think.'],
    ['general_sabran', 'She was a good queen, once. Up in the snow, before the mage came to her. You will not believe me. I should like it if somebody did.'],
    [null, 'Hammergate stands open, and cold air comes through. On the other side is the old north, and the city of Dorne.'],
  ], { music: 'victory' }),
  talk('stage21_bracelet', [
    [null, 'In the evening Tristam comes to your tent. He stands in the opening for a while, as if it were somebody else\'s door.'],
    ['tristam', 'My nurse gave me this when I was seven. She said that it was my mother\'s, and that I must show it to no one.'],
    ['tristam', 'I have watched you all this time to see whether you would become like them. I am ashamed of that. You had a right to know it.'],
    [null, 'It is a plain bracelet, worn thin. The queen of Averne had it on her arm when she held the door shut, so that her son could be carried out.'],
    ['tristam', 'The third treasure of the kings. You take it. I would only look at it.'],
  ], { music: 'sorrow' }),
  talk('stage21_lady', [
    [null, 'The people of Quarrel Green carry out a lady of ivory, as tall as a child. She has been carved with great patience, and she looks as though she had some left.'],
    [null, '"We could not agree who should keep her," they say. "It was easier to agree on you."'],
  ]),
  talk('stage21_fur', [
    [null, 'The people of Quarrel Green hand you a black fur, soft as smoke, and step back again rather quickly.'],
    [null, '"There was a better present," one of them says. "We talked about it. We thought you would prefer to be warm."'],
  ]),
  talk('stage21_south_wind', [
    [null, 'The sisters open a long box, and all the candles lean over. A sword lies in it. The air around the blade is warm, and it crackles.'],
    [null, 'It is the South Wind, one of four that were made together. They say that the other three are still abroad, and that they would like to meet.'],
  ]),
  talk('stage21_tooth', [
    [null, 'Behind the saint\'s chair stands a black sword, notched like a jaw. A label is tied to it, in a small clear hand.'],
    [null, '"Taken from a dragon who had taken it from a king. Neither was improved by it. Do not leave it with anyone who likes gold."'],
  ]),
  talk('stage21_claw', [
    [null, 'The scholar comes down the stairs at last, in his socks. He sees the Book of the Open Sky under your arm, and forgets to say good day.'],
    [null, '"I had a full moon in a box for you," he says, "but it has worn down to this." He gives you a striped claw. By the time you have thanked him he is on page nine.'],
  ]),
];
