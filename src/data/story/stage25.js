// The Temple Below: Corvane as himself, Malvern, and the god beneath.
import { ask, talk } from './say.js';

export const scenes = [
  talk('stage25_intro', [
    [null, 'There is no country beyond this one. There is snow, and a black door in it, and the door has been opened a hand\'s breadth.'],
    ['osmer', 'Malvern sold his friend, his queen and a child to stand in front of that door. He believes that there is something behind it worth knowing.'],
    ['osmer', 'What comes out of there will not end. Do not try to end it. Go in.'],
    ['osmer', 'I have looked in the cards for this day since I was twenty. It is the last one, and it is lying face down. You turn it, {leader}.'],
  ], { music: 'camp' }),

  talk('stage25_corvane', [
    ['corvane', 'This is the good armour. I am inside it. I thought that you would like to know the difference.'],
    ['corvane', 'He has gone down already. He did not say goodbye. Come on, then. Once, and properly.'],
  ], { music: 'villain' }),
  talk('stage25_corvane_ilse_faraday', [
    ['ilse_faraday', 'You came to Saint Orra\'s with a sword, and my mother opened the door to you. She opened it to everyone.'],
    ['corvane', 'The abbess. She asked me whether I was cold. I have killed so many people, and she is the one I remember.'],
    ['ilse_faraday', 'I wanted to hate you. I have tried it every day. She would have asked you again.'],
    ['corvane', 'Then ask me, priestess. No. Do not. I might answer.'],
  ], { music: 'sorrow' }),
  talk('stage25_corvane_casimir_dray', [
    ['casimir_dray', 'I taught you to ride, my prince. You fell off, and you would not let anyone see that you were crying.'],
    ['corvane', 'You saw. You looked at the horse instead, and said that it had a stone in its hoof.'],
    ['casimir_dray', 'It is over. Your mother is asleep. Let me take you home.'],
    ['corvane', 'There is no one left in here to take, Casimir. But thank you. There was never any stone, was there?'],
  ], { music: 'sorrow' }),

  talk('stage25_malvern_leader', [
    ['malvern', 'The one in the cards. Osmer has a tidy mind, but he never could read further than the edge of the table.'],
    ['malvern', 'A god made us weak, and forbade us to ask why. I asked. That is all my crime, if you take away the kingdoms.'],
    ['malvern', 'You have a great gift. People follow you, and they do not know why. Do you? Shall we go down, and ask?'],
    ['leader', 'No.'],
    ['malvern', 'No. How short it is, when somebody else says it.'],
  ], { music: 'villain' }),
  talk('stage25_malvern_tristam', [
    ['tristam', 'My father called you his friend. He kept a chair for you at his table.'],
    ['malvern', 'He did, and I sat in it on the last evening. Edric was the best man I have ever known. He would have locked the door and thrown away the key. So you see that I had no choice.'],
    ['tristam', 'You had a chair.'],
  ], { music: 'villain' }),
  talk('stage25_malvern_selwyn_marsh', [
    ['malvern', 'Selwyn. I see that somebody has washed the stone off you. You were a better pupil when you kept still.'],
    ['selwyn_marsh', 'You taught me that there are no wicked questions. I have thought about it a good deal. I had time. I was a statue.'],
    ['selwyn_marsh', 'There are none, master. There are only wicked ways of being curious. This is my answer. You may mark it.'],
  ], { music: 'villain' }),
  talk('stage25_malvern_liriel', [
    ['liriel', 'You came to my sister when she was sad, and told her that heaven had forgotten her.'],
    ['malvern', 'And had it not? I only read the letter to her. It was heaven that did not write.'],
    ['liriel', 'I looked for her for a hundred years. I am heaven\'s answer, mage, and I am late. I shall not be late again.'],
  ], { music: 'villain' }),
  ask('stage25_malvern_asks', [
    ['malvern', 'Soldiers. How brave, and how many of you there are who will be dead by evening, for a door that you have never seen the inside of.'],
    ['malvern', 'I do not need your swords. I need people who can carry a lamp. You would live, and you would know everything. Will you fight me all the same?'],
  ], [
    ['fight', 'Yes. All the same.', [], [['malvern', 'People always say it as if it were an argument.']]],
    ['yield', 'No. We will carry the lamp.', [{ type: 'squadSurrenders' }, { type: 'reputation', amount: -5 }], [[null, 'They go down the stairs behind him, with the lamp. For a while the light can be seen on the wall, getting smaller.']]],
  ], { music: 'villain' }),

  ask('stage25_malvern_asks_again', [
    ['malvern', 'There is still a lamp to carry. Well?'],
  ], [
    ['fight', 'No lamp.', [], [['malvern', 'Then we shall do it in the dark.']]],
    ['yield', 'Give us the lamp.', [{ type: 'squadSurrenders' }, { type: 'reputation', amount: -5 }], [[null, 'He hands it over without a word. They go down, and nobody calls after them.']]],
  ], { music: 'villain' }),

  talk('stage25_baalgrim', [
    ['malvern', 'The thirteenth seal. There. It turns quite easily. All these years, and it was never even stiff.'],
    [null, 'The stairs go on, and then there are no stairs. Something the size of a hill lifts up three heads. One of them burns, one of them is ice, and the one in the middle looks at you.'],
    ['baalgrim', 'WHO SHUT THE DOOR?'],
    [null, 'Nobody can remember later who gave the order. Everyone went forward.'],
  ], { music: 'boss' }),
  talk('stage25_won', [
    ['baalgrim', 'I ONLY HAVE TO WAIT.'],
    [null, 'The ground closes, slowly, like a hand. The black door is a wall, and then it is a hill, and then it is only snow, with a great many people standing on it.'],
    [null, 'For a time nobody says anything. Then someone far away at the back begins to laugh, and cannot stop, and nobody minds.'],
    ['osmer', 'Well. Let us see that card.'],
  ], { music: 'victory' }),

  // What people here have kept, each for one sort of leader
  talk('stage25_dream_circlet', [
    [null, 'The divers of Pearlwater look at one another, and nod. They bring up a small crown from under the floor. It is so light that it seems to be made of sleep.'],
    [null, '"We are strict," they say. "You will do."'],
  ]),
  talk('stage25_blood_charter', [
    [null, 'The people of Graylag look at you properly. Then they smile, all at the same moment, and their teeth are very good.'],
    [null, '"One of ours, nearly," they say, and give you a folded parchment. The ink on it is still wet, and it is not ink.'],
  ]),
  talk('stage25_oat_loaf', [
    [null, 'The sealers give you a loaf as heavy as a stone. "You have done some good, and some harm, and you know which was which," they say. "Eat. It puts strength in the bones."'],
  ]),
  talk('stage25_old_diary', [
    [null, 'The shopkeeper of Farrow Forge pulls an old diary out from under the counter. "A captain left it here, on his way up. His name was not a good one, by the end. But he had learned things."'],
  ]),
  talk('stage25_bait_bell', [
    [null, 'The priest puts a little bell into your hand. "Ring it, and something wild will come. It may be your friend, or it may be your death. We thought that an honest sort of gift."'],
  ]),
];
