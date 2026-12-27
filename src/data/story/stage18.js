// The Iron Terrace: the twin wardens, and the errand of the old captain, which goes from hand to hand through half the country.
import { ask, lines, talk } from './say.js';

const flag = (name) => ({ type: 'flag', flag: `stage18_${name}`, value: true });
const reputation = (amount) => ({ type: 'reputation', amount });
const item = (itemId) => ({ type: 'item', itemId, count: 1 });
const gold = (amount) => ({ type: 'gold', amount });
const sold = (amount) => [{ type: 'takeItem', itemId: 'star_shard' }, gold(amount)];

export const scenes = [
  talk('stage18_intro', [
    [null, 'The sky city is behind you. Below lies the empire\'s own ground, wide and flat and full of walls.'],
    ['osmer', 'The Iron Terrace. Nobody has ever taken it. Nobody has ever stayed to try twice.'],
    ['osmer', 'Two brothers command it, Bram and Bors, giants both. They were born in one hour, and they have not agreed to die apart.'],
    ['osmer', 'It is a big country, {leader}. If we all run for the gate, they will take back every town behind us. Leave squads on the road.'],
  ], { music: 'camp' }),
  talk('stage18_boss', [
    ['bors', 'Brother. Small people on the stairs.'],
    ['bram', 'I see them. You take the ones in front.'],
    ['bors', 'I always take the ones in front.'],
    ['bram', 'And nobody ever gets to the back. That is why it works. Come up, rebel. Mind your head. It will not matter long.'],
  ], { music: 'boss' }),
  talk('stage18_won', [
    // Bram leads: with him the terrace falls, whether his brother still stands or not.
    ['bram', 'That is enough, Bors. Stay where you are, you great fool.'],
    [null, 'The big man sits down on the stairs, slowly, like a wall that has been thinking about it. He does not get up again.'],
    ['bram', 'I was the elder. By a quarter of an hour. I never let him forget it.'],
    [null, 'The Iron Terrace is yours. Beyond it lies the Sere, where the sand hides the Empress\'s knives, and Lake Hesper, with a cardinal who is said to be afraid of his own bell.'],
  ], { music: 'victory' }),

  // The errand
  ask('stage18_request', [
    [null, 'An old captain receives you among his books. His sword hangs on a nail, behind a chair.'],
    [null, '"I shall be plain. There is a map, drawn by a pirate who died rich. The bell founders have it. Bring it here, and I will give you the best book in the house."'],
    [null, '"No, it is not mine to ask for. That is why I am asking you."'],
  ], [
    ['accept', 'We will find your map.', [flag('errand'), reputation(-3)], [[null, 'He smiles for the first time. It does not improve him. "To the bell founders, then. Do not say who sent you."']]],
    ['refuse', 'We are not thieves.', [reputation(3)], [[null, 'He looks at the sword on the nail. "No," he says. "I said that too, at your age. Good day to you."']]],
  ]),
  talk('stage18_idol_wanted', [
    [null, 'The master founder listens to the end, and then he shuts the drawer.'],
    [null, '"Great-grandfather\'s map? Perhaps. My arms are failing, and I have forty bells to cast. The school at Owlstone has an idol that puts strength into whoever looks at it."'],
    [null, '"Bring me the Heaven Idol, and the map is yours. I never could swim."'],
  ]),
  talk('stage18_pelt_wanted', [
    [null, 'The last pupil of Owlstone does not look up from his page. "The idol? It is in the cupboard. It stares. I would be glad to be rid of it."'],
    [null, '"But I need the hide of a striped beast for my great work, and there is only one. The lord of Cinderwall hangs it in his hall. He uses it to keep out the draught."'],
  ]),
  ask('stage18_pelt_offer', [
    [null, 'The lord of Cinderwall strokes the striped hide on his wall.'],
    [null, '"For sale? Everything is. I am a reasonable man. I ask only for all the money you have. All of it. I shall not even count."'],
  ], [
    ['pay', 'Take it. Every coin.', [{ type: 'loseAllGold' }, item('zebra_pelt'), flag('pelt_done'), reputation(-3)], [[null, 'He counts it after all. Your soldiers watch him do it. Nobody says a word on the way out.']]],
    ['refuse', 'That is robbery.', [flag('goblet')], [[null, '"It is taste," he says. "Very well. There is a golden goblet that I have wanted for years. A dealer at Packbridge keeps it in straw. Bring me that, and take the hide."']]],
  ]),
  talk('stage18_psalter_wanted', [
    [null, 'The dealer at Packbridge moves some straw, so that something shines, and moves it back.'],
    [null, '"Solid gold, for a cup nobody should drink from. I will not take coin. There is a book of black hymns in the temple in the middle of the land. I have a buyer who does not haggle."'],
    [null, '"The priest will say no. Priests do. That part I leave to you."'],
  ]),
  { id: 'stage18_priest', start: 'a', music: 'sorrow', nodes: {
    a: { lines: lines([
      [null, 'The priest knows what you have come for. He stands in front of a small iron door.'],
      [null, '"The Black Psalter was written in praise of the thing that sleeps under the north. Every hymn in it is an invitation. While I live, it stays here."'],
    ]), next: 'choose' },
    choose: { lines: lines([[null, 'He waits. He has nothing in his hands.']]), choices: [
      { id: 'pay', text: 'Name your price.', effects: [reputation(-3)], next: 'paid' },
      { id: 'leave', text: 'Keep it. You are right.', effects: [reputation(5), flag('temple_done'), flag('gave_up')], next: 'left' },
      { id: 'kill', text: 'Draw your sword.', effects: [item('black_psalter'), reputation(-30), flag('temple_done')], next: 'killed' },
    ] },
    paid: { lines: lines([[null, '"You think there is a number," he says. He looks sad rather than angry, which is worse.']]), next: 'choose' },
    left: { lines: lines([[null, 'His knees give way a little. "Then I was right about the lock, and wrong about you," he says. "Go well."']]) },
    killed: { lines: lines([
      [null, 'It takes one blow. He does not lift a hand. The key is on a string round his neck.'],
      [null, 'The book is lighter than it looks, and warm. By evening the whole country knows.'],
    ]) },
  } },
  ask('stage18_psalter_sale', [
    [null, 'A man in Veilwick draws you into a doorway. "I hear you left the priest alive. Decent of you. Foolish, but decent."'],
    [null, '"There is a second psalter, you see. My grandfather copied it by night, and slept badly ever after. A hundred thousand, and you need not tell anybody."'],
  ], [
    ['leave', 'Not today.', [], [[null, '"It has waited three hundred years," he says. "It can wait for you."']]],
    ['buy', 'Pay 100,000.', [gold(-100000), item('black_psalter')], [[null, 'He counts quickly and wipes his fingers. "Do not read it aloud," he says. "Do not read it."']], { type: 'gold', min: 100000 }],
  ]),
  talk('stage18_goblet_swap', [
    [null, 'The dealer wraps the psalter in three cloths without touching it, and pushes the straw across to you.'],
    [null, '"The gold goblet. A pleasure. I should not mention this to anyone in Candlemere, if I were you."'],
  ]),
  talk('stage18_pelt_swap', [
    [null, 'The lord of Cinderwall holds the goblet to the light for a long time. Then he takes down the striped hide himself, and at once complains of the draught.'],
  ]),
  talk('stage18_idol_swap', [
    [null, 'The young mage buries his face in the striped hide, and sneezes. "It is real! Take the idol. Please. Turn it round when you carry it."'],
    [null, '"Come back when the war here is over. If this works I shall owe you something with more colours in it."'],
  ]),
  talk('stage18_map_swap', [
    [null, 'The founder sets the idol on his workbench. They look at each other. He rolls up his sleeves and lifts an anvil, to see.'],
    [null, '"Ha! Here is the map. Half the islands on it have sunk, and the other half never were. Great-grandfather was a dreadful liar."'],
  ]),
  talk('stage18_errand_done', [
    [null, 'The old captain unrolls the pirate\'s map and puts a book at each corner. His hands are shaking.'],
    [null, '"Now I could raise an army again. Ships. Men. One more year. Here, take this, before I think better of it."'],
    [null, 'It is the Book of Crowns, the deeds of every king who ever deserved a page. His own king is not in it.'],
  ]),

  // Two hidden towns
  talk('stage18_starfall', [
    [null, 'A child puts something into your hand. It is a small stone, and it is warm, and in the middle there is a light.'],
    [null, '"It came down the night you crossed the river," she says. "Mother says that makes it yours. I say it was mine first, but all right."'],
  ]),
  talk('stage18_star_wanted', [
    [null, 'An old mage looks at the sky over Veilwick as if it owed him something.'],
    [null, '"Somewhere in this land the stars come down to the ground. If you find a piece of one, bring it to me when the fighting is done. I shall pay whatever it takes. I am old. What else is money for?"'],
  ]),
  { id: 'stage18_star_sale', start: 'a', nodes: {
    a: { lines: lines([[null, 'The old mage sees the light through your bag. He clears his throat twice. "A star shard. Well. Rather a small one. Ten thousand?"']]), choices: [
      { id: 'ten', text: 'Ten thousand. Done.', effects: sold(10000), next: 'done' }, { id: 'more', text: 'It is worth more.', next: 'b' }] },
    b: { lines: lines([[null, '"So you do know what it is. A pity. A hundred thousand, then, and I shall eat soup this winter."']]), choices: [
      { id: 'hundred', text: 'A hundred thousand. Done.', effects: sold(100000), next: 'done' }, { id: 'more', text: 'You said whatever it takes.', next: 'c' }] },
    c: { lines: lines([[null, 'He shuts his eyes. "I did say that. Two hundred thousand. It is all there is. You may look under the bed."']]), choices: [
      { id: 'two', text: 'Two hundred thousand. Done.', effects: sold(200000), next: 'done' }, { id: 'keep', text: 'We will keep it.', next: 'kept' }] },
    done: { lines: lines([[null, 'He carries it to the window in both hands. When you leave he has not moved.']]) },
    kept: { lines: lines([[null, '"Then why did you bring it?" he says, quite reasonably. "Come again. I am not going anywhere."']]) },
  } },

  // After the victory
  talk('stage18_shell', [
    [null, 'The young mage of Owlstone meets you at the gate, with paint in his hair. "It worked! Nearly. It was meant to be a cloak."'],
    [null, 'He gives you a shell as big as a shield. Every colour there is runs slowly round it. "I promised," he says.'],
  ]),
  talk('stage18_gift_lotus', [
    [null, 'The masters of Hammerby stand in a row with their caps off. They have never done that for anyone.'],
    [null, '"For you," says the eldest. "A Black Lotus. It heals or it kills. We thought you would only ever use it to heal."'],
  ]),
  talk('stage18_gift_idol', [
    [null, '"You did well by us," say the masters of Hammerby. "Mostly." They give you an old idol, half a man and half a horse. "It keeps off bad spirits. Mostly."'],
  ]),
  talk('stage18_gift_scales', [
    [null, 'The masters of Hammerby cannot agree about you. They have argued since breakfast.'],
    [null, 'In the end they give you a pair of scales, with gods wrestling in the pans. "It never settles either," they say.'],
  ]),
  talk('stage18_gift_mill', [
    [null, 'The masters of Hammerby do not offer you a chair. They push a small stone mill over the table.'],
    [null, '"It grinds whatever you want, and it does not know how to stop. We thought of you at once."'],
  ]),
  talk('stage18_gift_cloak', [
    [null, 'The street in Hammerby is empty. On the step of the guild lies a cloak of silver thread, neatly folded.'],
    [null, 'A voice behind the door says, "Take it, and do not come in. Please."'],
  ]),
  talk('stage18_statue', [
    [null, 'The eel women of Sallow Market have had a meeting. They carry out a small stone man with his mouth shut.'],
    [null, '"The wisest man who ever lived here. He never said a thing. It has been a great comfort to us, and you look tired."'],
  ]),
];
