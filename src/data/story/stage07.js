// Old Averne: Garrick Stroud, Baruk, the nurse of the lost prince, and a general who serves the wrong side with all his heart.
import { ask, talk } from './scenes.js';

const garrickSquad = { id: 'old_guard', name: 'The Old Guard', tactic: 'best', members: [
  { class: 'rock_golem', level: 8, row: 0, col: 0 }, { class: 'knight', level: 7, row: 1, col: 0 }, { character: 'garrick_stroud', level: 9, row: 1, col: 1, leader: true }, { class: 'knight', level: 7, row: 1, col: 2 }] };
const barukSquad = { id: 'baruk_team', name: 'Baruk\'s Team', tactic: 'weak', members: [
  { class: 'dragon', level: 7, row: 0, col: 0 }, { class: 'dragon', level: 7, row: 0, col: 1 }, { character: 'baruk', level: 9, row: 1, col: 1, leader: true }] };
/** Baruk for a price: only offered to somebody who can pay. */
const hire = (price, text, lines) => ({ id: 'yes', text, lines, when: { type: 'gold', min: price },
  effects: [{ type: 'flag', flag: 'stage07_baruk_hired', value: true }, { type: 'gold', amount: -price }, { type: 'squadJoins', squad: barukSquad }] });

export const scenes = [
  talk('stage07_arrival', [
    ['aldous_fenn', 'There. You can see the citadel from here. I was on the south gate, the last time. I was twenty-six.',
      'There. You can see the citadel from here. I have drawn it from memory so often that I had begun to doubt it.'],
    ['osmer', 'General Casimir Dray has it now. He is young, he is honest, and he is the best sword in the Empire. I would rather you had met a worse man.'],
    ['osmer', 'There is one gate in that wall now, on the east side, as far from us as it could be. Walk round to it, or go over the top. Or find somebody who knows about walls. And, {leader}, it is a wide country. Do not leave the ferry empty.'],
  ], { music: 'camp' }),
  ask('stage07_garrick', [
    ['garrick_stroud', 'Did the Empire send you? No. The boots are wrong. Garrick Stroud. I had the king\'s guard, once.'],
    ['garrick_stroud', 'They will have told you what I did. The king, the queen, both little ones, all dead behind a door that I was guarding. I was the only man there with a sword in his hand.'],
    ['garrick_stroud', 'I never touched them. But I was guarding the door. So I have sat here, and thought it was fair. If you are going up to the citadel, I should like to see that door again. Will you have me?'],
  ], [
    { id: 'yes', text: 'Yes. I believe you.', effects: [{ type: 'squadJoins', squad: garrickSquad }, { type: 'reputation', amount: 3 }], lines: [
      ['garrick_stroud', 'You do? You had better be careful, saying that sort of thing to an old man.'],
      ['garrick_stroud', 'It was Malvern who walked past me that night. I have told that to four judges. My men are at your camp. All that would still answer to my name.']] },
    { id: 'no', text: 'No.', effects: [{ type: 'reputation', amount: -3 }], lines: [
      ['garrick_stroud', 'No. That is what I would have said. Watch the third step on the way out. It is loose.']] },
  ]),
  ask('stage07_baruk', [
    ['baruk', 'Mind the tail. No, the other tail. Baruk. These two are Butter and Knife. I tame beasts. Any beast. They call me a king at it, and I let them.'],
    ['baruk', 'I do not care who has the citadel. I fight for whoever feeds the dragons, and they eat a cow a day. Each. Twenty thousand, and we are yours.'],
  ], [
    hire(20000, 'Pay 20,000.', [['baruk', 'Done. You hear that, girls? Beef.']]),
    { id: 'no', text: 'That is too much for our purse.', lines: [['baruk', 'It is a lot of cow. I am in no hurry. Come back when the war has moved on. I shall be cheaper then.']] },
  ]),
  ask('stage07_baruk_cheap', [
    ['baruk', 'Baruk, if you have forgotten, or never asked. I tame beasts. The war has moved on, these two are getting fat, and nobody is hiring.'],
    ['baruk', 'Five thousand. That is not a price, that is the hay. Say yes, before Knife eats the inn.'],
  ], [
    hire(5000, 'Pay 5,000.', [['baruk', 'Good. I would have come for three. Do not tell the girls.']]),
    { id: 'no', text: 'No, thank you.', lines: [['baruk', 'Then lend me a cow. No? Good day.']] },
  ]),
  talk('stage07_miners_powder', [
    [null, '"WALLS?" says the abbot. "YOU WANT TO KNOW ABOUT WALLS?" The others light up. They have not been asked for thirty years.'],
    [null, 'They bring out one small barrel, wrapped in altar cloths. Set it off, and the ground will shake from here to the sea. No wall in this country will be standing afterwards.'],
    [null, '"STAND WELL BACK," says the abbot, and blesses you. He has seven fingers.'],
  ]),
  talk('stage07_casimir_meets', [
    ['casimir_dray', 'You are {leader}. I wanted to see your face. I am Casimir Dray. I hold this city for the Empress.'],
    ['casimir_dray', 'I know what this place was, and I do not call what was done here right. But I swore to her, when nobody else would give a poor man\'s son a sword. I will ask her for the truth myself, one day.'],
    ['casimir_dray', 'Today you must get past me. I shall not hold back. You would take it as an insult.'],
  ], { music: 'boss' }),
  ask('stage07_casimir_offers', [
    ['casimir_dray', 'You are not {leader}. You are soldiers who came this far because somebody told you to. Those I do not like to kill.'],
    ['casimir_dray', 'Put down your swords, and come over to us. You will be fed, and paid, and nobody will lay a hand on you. You have my word, and it is good. What do you say?'],
  ], [
    { id: 'yes', text: 'We lay down our arms.', effects: [{ type: 'reputation', amount: -5 }, { type: 'squadSurrenders' }], lines: [
      ['casimir_dray', 'You have chosen to live. I hope it was worth it to you. Take them down, and give them something hot.']] },
    { id: 'no', text: 'No.', lines: [['casimir_dray', 'Then your captain is a lucky one. On your guard.']] },
  ], { music: 'boss' }),
  ask('stage07_casimir_offers_again', [
    ['casimir_dray', 'More of you, and still not {leader}. My word stands. Will you put down your swords?'],
  ], [
    { id: 'yes', text: 'We lay down our arms.', effects: [{ type: 'reputation', amount: -5 }, { type: 'squadSurrenders' }], lines: [
      ['casimir_dray', 'Good. That is one squad that I need not bury.']] },
    { id: 'no', text: 'No.', lines: [['casimir_dray', 'No. Well, I had to ask.']] },
  ], { music: 'boss' }),
  talk('stage07_casimir_and_garrick', [
    ['garrick_stroud', 'That door behind you, general. I stood there.'],
    ['casimir_dray', 'Stroud. The man who killed his own king. I had not thought that you would come back to look at it.'],
    ['garrick_stroud', 'Ask your Empress who came through it that night, with a staff in his hand, and nodded to me. Ask her why nobody has seen the prince\'s body.'],
    ['casimir_dray', 'I have asked. She did not answer. Defend yourself, Sir Garrick. I would like to believe you, and I cannot do it while I hold this post.'],
  ], { music: 'boss' }),
  talk('stage07_won', [
    ['casimir_dray', 'Beaten. In front of everybody. No, leave the sword where it is. You have earned the room.'],
    ['casimir_dray', 'You could have burned the town to bring me out. You did not. I told myself for years that you people were only robbers. Now I shall have to think.'],
    ['casimir_dray', 'I am going north, to ask the Empress to her face. If she tells me that it is all true... then I do not know. Goodbye, {leader}.'],
    [null, 'The bells of Averne have no ropes. People climb up and hit them with hammers. It goes on all night, and nobody asks for it to stop.'],
    ['osmer', 'Saint Orra\'s Isle has sent a boat for you. The abbess has been killed. They say that it was a man in black armour, and that there was nobody inside it.'],
  ], { music: 'victory' }),
  ask('stage07_tilly', [
    ['nan_tilly', 'Who is it? Come into the light. I am Nan Tilly. I was nurse to the king\'s children. I have nothing left to steal.'],
    ['nan_tilly', 'Everybody says they are dead. All of them, the baby too. Do you say so as well? Is he dead, my little prince?'],
  ], [
    { id: 'yes', text: 'Yes. He is dead.', lines: [['nan_tilly', 'Yes. Yes, that is what they all say. Shut the door after you, dear. There is a draught.']] },
    { id: 'no', text: 'No. I think he is alive.', effects: [{ type: 'flag', flag: 'stage07_key', value: true }, { type: 'item', itemId: 'glory_key', count: 1 }], lines: [
      ['nan_tilly', 'Sit down. Oh, sit down. I carried him out under the washing. Sir Garrick\'s wife took him over the hills. Her own boy was the same age. I never heard which of them lived.'],
      ['nan_tilly', 'He will be a grown man. He will not believe that he is anybody. Show him this. The Key of Averne. The king hung it over the cradle. There is no lock that it fits. It only fits him.']] },
  ], { music: 'sorrow' }),
  talk('stage07_tilly_and_prince', [
    ['nan_tilly', 'Let me look at him. Do not tell me. I should know that chin anywhere. It was always in the porridge.'],
    ['tristam', 'They tell me that I owe you my life, madam.'],
    ['nan_tilly', 'Madam! You owe me two spoons and a blanket. Now, your father wrote a book, for the knights. How to behave. He meant to read it to you. You had better have it, and see that this one reads it too.'],
  ]),
  ask('stage07_moon_rose', [
    [null, 'A scholar with ink on his nose stops in front of you, and points at your pack. "Is that a moon rose? A real one? I have written three books about them, and I have never seen one."'],
    [null, '"I can pay you five hundred. It is all I have. It would mean a great deal to me."'],
  ], [
    { id: 'yes', text: 'Sell it to him.', effects: [{ type: 'takeItem', itemId: 'moon_rose' }, { type: 'gold', amount: 500 }], lines: [[null, 'He holds it up to the window for a long time. "I was wrong about the petals," he says, very happily. "All three books."']] },
    { id: 'no', text: 'It is not for sale.', effects: [{ type: 'reputation', amount: -5 }], lines: [[null, '"No. No, naturally." By evening all Inkwell knows that you would not let an old man hold a stone.']] },
  ]),
  talk('stage07_seal', [
    [null, 'The Tablet of the Twelve stirs in your pack. On King Edric\'s stone, the candle bends as if somebody had opened a door.'],
    [null, 'Under the wax lies a black seal, the first of the twelve. Its name is Rule. The kings of Averne swore on it, and never told anybody where it was kept.'],
  ]),
];
