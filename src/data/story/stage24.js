// Ravenhold: the Empress, her son in his many suits of armour, and the holy knight.
import { ask, talk } from './say.js';

export const scenes = [
  talk('stage24_intro', [
    [null, 'Snow falls on Ravenhold, and does not lie there. The walls are warm.'],
    ['osmer', 'This is where it was done. Five kingdoms, in one year. I was a young man when I first read it in the cards. I shuffled them again.'],
    ['osmer', 'Her son will ride out. We shall kill him, and he will ride out again. Somewhere there must be more of him than armour.'],
    ['osmer', 'They all go for you, {leader}. All of them. Stand at the back, and to the side.'],
  ], { music: 'camp' }),
  talk('stage24_prince', [
    ['corvane', 'You again. I am quite sure that I was killed by you. It was a morning, I think.'],
    ['corvane', 'It hurts each time, if you wish to know. Mother says that it does not. She never asks.'],
  ], { music: 'villain' }),
  talk('stage24_boss', [
    ['ysolde', 'So here you are. You are so young. He told me that you would be a monster.'],
    ['ysolde', 'I took five kingdoms so that nobody\'s children would have to be afraid of the winter. I remember that quite clearly. What came after I do not remember so well.'],
    ['ysolde', 'I cannot stop. I have looked for the place where I could, and it is not there any more. Come. You shall have to do it.'],
  ], { music: 'villain' }),
  talk('stage24_casimir', [
    ['casimir_dray', 'Your Majesty. I came to you once, to tell you that the people were hungry. You had me put in chains.'],
    ['ysolde', 'Did I, Casimir? I meant to thank you. I had it all ready to say, and then somebody else was speaking.'],
    ['casimir_dray', 'I swore to serve the queen of Dorne. I am still doing it. Forgive me.'],
    ['ysolde', 'Nobody else has asked me that in years. Yes. Quickly, now, while it is I who say it.'],
  ], { music: 'sorrow' }),
  ask('stage24_offer', [
    ['ysolde', 'And who are you? Not the one I am waiting for. Somebody\'s soldiers, a long way from home.'],
    ['ysolde', 'You must be so tired. It is warm in here. Put your swords down, and nobody will ever ask you for anything again.'],
  ], [
    ['fight', 'Hold on to your swords.', [], [['ysolde', 'No? They always were stubborn in the west. Close the doors.']]],
    ['yield', 'Lay down your swords.', [{ type: 'squadSurrenders' }, { type: 'reputation', amount: -2 }], [[null, 'The swords go down, one after another. Nobody who went in at that door has been seen since.']]],
  ], { music: 'villain' }),
  ask('stage24_offer_again', [
    ['ysolde', 'Somebody has left the door open again. Are you tired, too?'],
  ], [
    ['fight', 'Hold on to your swords.', [], [['ysolde', 'As you like. I have all evening.']]],
    ['yield', 'Lay down your swords.', [{ type: 'squadSurrenders' }, { type: 'reputation', amount: -2 }], [[null, 'She nods, and somebody in black comes to collect the swords. The door closes very softly.']]],
  ], { music: 'villain' }),
  talk('stage24_won', [
    ['ysolde', 'It is snowing. I had forgotten that it was so quiet. Is the harvest in?'],
    [null, 'Somebody tells her that it is. She nods, and is a queen for a moment, and then she is only an old woman on the floor.'],
    [null, 'The throne room is empty, and the mage is not in it. He has gone out over the ice, with her son and the thirteenth seal, to the place he wanted from the beginning.'],
    ['osmer', 'She was the key, {leader}. That is all she ever was to him. He is at the Temple Below. Now it is his turn to be afraid of the door.'],
  ], { music: 'sorrow' }),
  talk('stage24_corvane', [
    [null, 'A young man sits on the chair. He has his mother\'s mouth. There are threads of black light coming out of his chest, and they go out through the wall.'],
    ['corvane', 'You found where I am kept. The others are only gloves. I put my hand in, and you cut it off, and I put it in again.'],
    ['corvane', 'I was eight. The mage said that I should never have to die. I asked if it would hurt, and he told me the truth. He always tells the truth. That is what is so terrible about him.'],
    ['corvane', 'Not here. I do not want to be killed on this chair. I shall be at the Temple, in the good armour. Come there and do it properly.'],
    [null, 'The threads go tight. The candles go out, all of them, and when you have lit another the chair is empty.'],
  ], { music: 'sorrow' }),
  talk('stage24_gawen', [
    ['ser_gawen', 'Good evening. Forgive me if I do not get up. I have made a vow about it, and there are two hours left.'],
    ['ser_gawen', 'I am called Gawen. I serve a holy order, over the southern sea. I was sent to see whether the god under the north would wake, and whether anybody would do something about it.'],
    ['ser_gawen', 'I shall report that somebody did. My masters will be pleased. Then they will look at the map, and be pleased for another reason. I am sorry about that. I thought that you should hear it from a friend.'],
  ]),
  talk('stage24_idol', [
    [null, 'A widow finds you at the edge of the market. She holds out a small old idol, a horse with a man\'s back.'],
    [null, '"It was in his boot. It is supposed to keep off evil. It did not, but he may have been holding it the wrong way up."'],
  ]),
  talk('stage24_book', [
    [null, 'The star readers of Frostlantern have packed everything they own. On the top of the last box lies the Book of the Open Sky.'],
    [null, '"We know it by heart now," they say. "You are going to a place with no sky. Take ours."'],
  ]),
];
