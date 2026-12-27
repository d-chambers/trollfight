// Stormrest: the last dragon knight, and a pearl that two people want.
import { ask, lines, talk } from './say.js';

const flag = (name) => ({ type: 'flag', flag: name, value: true });
const take = { type: 'takeItem', itemId: 'dragon_pearl' };
const gold = (amount) => ({ type: 'gold', amount });
/** Tobit pays, and remembers it if the stage was not yet won: then he can be asked for the pearl again. */
const sold = (amount) => [take, gold(amount), { type: 'when', if: { type: 'not', of: { type: 'cleared' } }, then: [flag('stormrest_pearl_sold')] }];

export const scenes = [
  talk('stormrest_intro', [
    [null, 'The stones turn cold, and then there are clouds where the grass was. You are standing on an island, and there is no sea.'],
    ['osmer', 'Three knights stood by the first heroes, and were given three islands to sleep on until they were wanted. This one is Ser Anselm\'s. He is the one who asked for no thanks.'],
    ['osmer', 'They are dragons here, mostly. Send those who can fly, {leader}. Whoever cannot, keep him away from the edge.'],
  ], { music: 'camp' }),
  talk('stormrest_boss', [
    ['ser_anselm', 'You opened the ring. So you have the sword. That proves that you found a sword.'],
    ['ser_anselm', 'I was told that somebody would come for me when the world was in need. A great many people have come. They were all in need. It is not the same.'],
    ['ser_anselm', 'I shall find out in the usual way. Mind the edge.'],
  ], { music: 'boss' }),
  talk('stormrest_won', [
    ['ser_anselm', 'Good. You looked behind you before you struck, to see where your people were. I had forgotten that anybody does that.'],
    [null, 'The storm goes on, but it has moved a little further off.'],
  ], { music: 'victory' }),
  talk('stormrest_joins', [
    [null, 'The knight looks at the little light that you carry, and for the first time he takes off his helmet.'],
    ['ser_anselm', 'The Pole Star. It would have gone out in the wrong hand. I have seen that happen.'],
    ['ser_anselm', 'I am Anselm. I have slept for three hundred years, and I am not tired. Where do you need me?'],
  ]),
  talk('stormrest_pearl', [
    [null, 'The oldest dragon of the island died in its sleep, and there was a pearl under its tongue. The people of Rainprayer have kept it wet ever since.'],
    [null, '"It wants to go down to where the water is," they say, and give you the Dragon Pearl. "You are going down."'],
  ]),
  { id: 'stormrest_tobit', start: 'a', nodes: {
    a: { lines: lines([
      ['tobit', 'Well, well! Of all the clouds in all the sky. Tobit, your old friend. I am not lost. I am ahead of the market.'],
      ['tobit', 'What is that you are hiding in your sleeve? A dragon pearl? They are not worth much, sadly. Seventy thousand, since it is you.'],
    ]), choices: [{ id: 'first', text: 'Seventy thousand. Done.', effects: sold(70000), next: 'done' }, { id: 'more', text: 'You are sweating, Tobit.', next: 'b' }, { id: 'keep', text: 'It is not for sale.', next: 'kept' }] },
    b: { lines: lines([['tobit', 'It is the altitude. Seventy-five, then, and I walk home.']]), choices: [{ id: 'second', text: 'Seventy-five thousand. Done.', effects: sold(75000), next: 'done' }, { id: 'more', text: 'You will have to walk anyway.', next: 'c' }] },
    c: { lines: lines([['tobit', 'Eighty! Eighty thousand, and my children will hear your name each evening, and spit.']]), choices: [{ id: 'third', text: 'Eighty thousand. Done.', effects: sold(80000), next: 'done' }, { id: 'keep', text: 'We will keep it after all.', next: 'kept' }] },
    done: { lines: lines([['tobit', 'A pleasure, a pleasure. No, I do not have a buyer in mind. What an odd thing to ask.']]) },
    kept: { lines: lines([['tobit', 'As you like. It will only dry out, you know. They do. Come and see me when it does.']]) },
  } },
  ask('stormrest_robed', [
    [null, 'A man in a robe stands up when you come in. He looks at your sleeve, where the pearl is.'],
    [null, '"I have waited for that for longer than you would believe. I have nothing to give for it but this." It is a ring of grey metal. The hand that holds it out has no skin.'],
  ], [
    ['give', 'Give him the pearl.', [take, { type: 'item', itemId: 'grave_ring', count: 1 }, flag('stormrest_pearl_given')], [[null, 'He puts the pearl under his tongue, and shuts his eyes. Then there is only a robe on the floor. The Grave Ring lies on top of it.']]],
    ['refuse', 'Refuse him.', [{ type: 'reputation', amount: -3 }], [[null, 'He sits down again, very slowly. "I can wait," he says. "It is only that I am so tired of it." The whole inn looks at you.']]],
  ]),
  talk('stormrest_robed_seeks', [
    [null, 'A man in a robe stands up when you come in, and looks at your sleeve, and sits down again.'],
    [null, '"I thought for a moment that you had it. A dragon pearl. It is the only thing that would let me rest. If you should ever hear of one, I have a ring that some people would kill for. Some of them did."'],
  ]),
  ask('stormrest_tobit_again', [
    ['tobit', 'The dragon pearl? What a coincidence. I happen to have one. It is in great demand. There is a gentleman in a robe.'],
    ['tobit', 'A hundred and fifty thousand. No, it was never yours. This is quite a different pearl. Yours was smaller.'],
  ], [
    ['leave', 'Keep it, Tobit.', [], [['tobit', 'I shall be here all week. I still do not know the way down.']]],
    ['buy', 'Pay 150,000.', [gold(-150000), { type: 'item', itemId: 'dragon_pearl', count: 1 }, flag('pearl_sold_back')], [['tobit', 'You have a good heart, and I am so glad that I was there when it was for sale.']], { type: 'gold', min: 150000 }],
  ]),
  talk('stormrest_ribbon', [
    [null, 'You stand on the glass. Far below there is a small green country, and somewhere in it, too small to see, a war.'],
    [null, 'The priest ties a ribbon round your wrist. "It will tug," he says, "when you are about to do something stupid."'],
  ]),
  talk('stormrest_loaf', [
    [null, 'You eat with the monks, and nobody speaks. When you leave they give you a loaf for the road. It weighs as much as a shield, and it does very nearly the same work.'],
  ]),
  talk('stormrest_crest', [
    [null, 'You lay the four winds down on the stone: north, east, south and west. For the space of a breath there is no wind in the whole world.'],
    [null, 'Then the altar burns, without any smoke. Something lies in the fire, and it lets you take it. It is a crest with a flame on it, the arms of a knight in another story.'],
    [null, 'On the back is scratched a single word: WYRMROCK. "It is the name one gives at the beginning," says the priest. "I could not tell you of what." The four winds take up their blowing again, and you take up yours.'],
  ]),
  talk('stormrest_seal', [
    [null, 'The tablet hums, and the goat stops eating. A drop of amber as big as an egg rolls out from under the altar, as if it had been waiting for somebody to stand in the right place.'],
    [null, 'The Amber Seal, the fourth of the twelve. It stands for the holy war. "We have no use for it," say the monks. "We only have the goat."'],
  ]),
  talk('stormrest_trophy', [
    [null, 'The last hunter of Thundersteps shows you the head of the beast. It takes up a whole wall, and it looks surprised.'],
    [null, '"Take it. My grandfather was proud of it until he was old, and then he used to come in here and tell it that he was sorry."'],
  ]),
  talk('stormrest_idol', [
    [null, 'A child in Loosekite has tied an old idol to a kite, to see whether it would fly. It did not. It is half a man and half a horse, and there is a hole of the same shape in the roof below.'],
    [null, '"You had better take it," says his mother.'],
  ]),
  talk('stormrest_wind', [
    [null, 'The hall of Stormrest is empty. The knight has gone back to his sleep. But a sword is standing in the floor beside the stone pillow, and it was not there before.'],
    [null, 'It is dark, and it is heavier in the evening. The West Wind. He has left no message. It would have been like him to think that this was one.'],
  ]),
];
