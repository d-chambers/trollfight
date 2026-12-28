// The Isle of Bells: General Thorold, a thief, a costly secret, and the first king's cup.
import { ask, talk } from './say.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const item = (itemId) => ({ type: 'item', itemId, count: 1 });

export const scenes = [
  talk('stage22_intro', [
    [null, 'The sea is grey, and flat, and full of bells. You cannot see one of them.'],
    ['osmer', 'The kings of Dorne lie here, from the days before the Empire. The cup of the first of them is said to be with him still. It is the second of the royal treasures.'],
    ['osmer', 'General Thorold keeps the place. He is the best swordsman the Empire has. He knows it, and he does not boast. I should be happier if he did.'],
    ['osmer', 'Half of these islands are on no chart. Look into every corner, {leader}. The people here have been hiding for a long time.'],
  ], { music: 'camp' }),
  talk('stage22_boss', [
    ['general_thorold', 'Put your boots together, please, and lower your voice. There are nine kings asleep under this floor.'],
    ['general_thorold', 'I asked for this post. I wanted to stand once in my life beside something that was worth guarding.'],
    ['general_thorold', 'You may be worth something too. I shall know in a minute or so. Draw.'],
  ], { music: 'boss' }),
  talk('stage22_won', [
    ['general_thorold', 'Clean. Very clean. I could not have done that better myself, and I have tried.'],
    ['general_thorold', 'Take my sword. It was made at night, and it has never once been used in anger. See if you can say the same when you hand it on.'],
    [null, 'The general is laid in the shrine, at the foot of the kings. Nobody gives the order. The bells begin, one after another, all over the sea.'],
  ], { music: 'sorrow' }),
  // The general has fallen already: there is no secret left to sell, only the axe.
  ask('stage22_spy_late', [
    [null, 'A thin man in Glasswick holds a lens to the light, and does not look at you.'],
    [null, '"I had a secret for sale. You have seen to that. But there is a certain axe, for a hundred and fifty thousand, since I cannot lift it."'],
  ], [
    ['leave', 'Keep your axe.', [], [[null, '"I shall have to," he says. "It is on my foot."']]],
    ['pay', 'Pay 150,000.', [{ type: 'gold', amount: -150000 }, item('north_wind')], [
      [null, 'He counts the money through his lens, so that there seems to be more of it.'],
      [null, 'It takes three of you to carry the axe down to the boats. The snow melts around it. It is the North Wind.'],
    ], { type: 'gold', min: 150000 }],
  ]),
  ask('stage22_spy', [
    [null, 'A thin man in Glasswick holds a lens to the light, and does not look at you.'],
    [null, '"Every general has one thing he cannot bear. My nephew empties the slops in Thorold\'s tent. For a hundred and fifty thousand you shall know what it is, and I will add a certain axe, since I cannot lift it."'],
  ], [
    ['leave', 'We will find out ourselves.', [], [[null, '"Most people do," he says. "Usually it is the last thing they learn."']]],
    ['pay', 'Pay 150,000.', [{ type: 'gold', amount: -150000 }, item('north_wind')], [
      [null, 'He counts the money through his lens, so that there seems to be more of it.'],
      [null, '"Fire," he says. "Steel, ice, lightning, prayers, he hardly feels them. But my nephew must keep the lamp at the far end of the tent. Burn him."'],
      [null, 'It takes three of you to carry the axe down to the boats. The snow melts around it. It is the North Wind.'],
    ], { type: 'gold', min: 150000 }],
  ]),
  ask('stage22_thief', [
    [null, 'A man sits on the rock with a sack between his feet. He jumps up when he sees you, and then he sees how many you are, and sits down again.'],
    [null, '"I took it from the shrine. From a dead lady. I have been sorry ever since, only nobody will buy it. You could have it, if you had not seen me."'],
  ], [
    ['take', 'We have seen nobody.', [item('empress_cameo'), reputation(-5)], [[null, 'He pushes a cameo into your hand and is gone over the rocks. An empress looks out of it, sideways, as if she had smelled something.']]],
    ['refuse', 'It goes back to the lady.', [reputation(5)], [[null, 'He carries it back himself, with two of your soldiers beside him. They say that he wept all the way, and that it was not for show.']]],
  ]),
  talk('stage22_cup', [
    [null, 'You go down into the shrine alone. In the row of kings the empty place is not empty.'],
    ['king_ghost', 'Do not kneel. I have seen the tops of enough heads. I was the first to rule from Dorne, and the first to be sorry for it.'],
    ['king_ghost', 'I drank to peace from this cup, with a man whom I had fought for twelve years. We both lived to be old. It is the only spell in it.'],
    ['king_ghost', 'They say in the villages that you are such a person. The dead hear everything that is said in villages. Take the cup. Fill it for an enemy.'],
    [null, 'The place is empty again, and swept. The King\'s Cup is in your hands, and it is not cold.'],
  ]),
];
