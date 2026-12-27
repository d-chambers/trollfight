// Marrowick: the Baron and those whom he has wronged, the Prince of Averne behind closed shutters, and Tobit with a book for the wrong readers.
import { ask, talk, told } from './scenes.js';

const mark = (name) => ({ type: 'flag', flag: name, value: true });
const reputation = (amount) => ({ type: 'reputation', amount });
const give = (itemId, count = 1) => ({ type: 'item', itemId, count });
const princesGuard = { type: 'squadJoins', squad: { id: 'princes_guard', name: 'The Prince\'s Guard', tactic: 'strong', members: [
  { character: 'tristam', level: 16, row: 0, col: 0, leader: true }, { class: 'wizard', level: 14, row: 0, col: 2 },
  { class: 'cleric', level: 14, row: 1, col: 0 }, { class: 'wizard', level: 14, row: 1, col: 1 }, { class: 'cleric', level: 14, row: 1, col: 2 }] } };

export const scenes = [
  talk('stage14_arrival', [
    ['aldous_fenn', 'Loach. He sold the gates of Averne for a title. I knew the men who stood behind those gates.'],
    ['osmer', 'He has spent his money on walls, for he sleeps badly. The one round his house has a single gate, on the far side. He is quite safe in it, and so are we, for a while.'],
    ['aldous_fenn', 'Then nobody breaks it until I say so. We take the towns, {leader}, and let him walk to us.'],
  ], { music: 'camp' }),
  talk('stage14_servant', [
    [null, 'A grey servant blocks the stair of the inn. He has a tray in one hand, and holds it like a shield.'],
    [null, '"My master receives nobody. But if the one who leads you were to come in person, he might be found to be awake. Would you be so good as to say so?"'],
  ]),
  ask('stage14_tristam', [
    ['tristam', 'You are {leader}. I have watched you for a month from behind a shutter. Forgive me. I was brought up to be careful.'],
    ['tristam', 'I am Tristam, the son of the King of Averne. I was three when it burned. My nurse carried me out in a bread basket, and people have died ever since to keep that quiet.'],
    ['tristam', 'I do not want them to go on dying for me while I sit upstairs. May I fight beside you?'],
  ], [
    { id: 'yes', text: 'We should be honoured.', effects: [reputation(5), princesGuard], lines: [
      ['tristam', 'No. Not honoured, please. I have had that every day with my soup. Tell me where to stand, and shout if I do it wrong.']] },
    { id: 'no', text: 'Stay hidden, Prince.', effects: [reputation(-5)], lines: [
      ['tristam', 'That is what everybody says. The room is upstairs. You know where to find me. Everybody always does, it seems.']] },
  ]),
  ask('stage14_thief', [
    [null, 'A man with quick hands falls into step beside you. "You do not look particular," he says. "I mean it kindly. I have a jewel here from the moors, and the owner is not quick on his feet."'],
    [null, '"No money. Just let it be known that I am with you, if anybody asks. Yes?"'],
  ], [
    { id: 'yes', text: 'Yes. Give it here.', effects: [mark('stage14_thief_paid'), give('moor_jewel'), reputation(-5)], lines: [
      [null, 'By evening he has told everybody. By morning everybody has told everybody else.']] },
    { id: 'no', text: 'Get out of my sight.', lines: [[null, 'He is already out of it. So is one of your buckles.']] },
  ]),
  ask('stage14_bread', [
    [null, 'An old man sits before a door with a chalk mark. "My son is in there," he says. "The healers will not go in. The soldiers would not either. Will you?"'],
  ], [
    { id: 'yes', text: 'We go in.', effects: [mark('stage14_bread'), reputation(2), give('oat_loaf')], lines: [
      [null, 'It takes the whole night, clean water and all the blankets you own. The fever breaks at dawn.'],
      [null, 'The old man bakes. "Whoever eats this gets up again," he says. "My mother\'s recipe. She lived to a hundred and two, out of spite."']] },
    { id: 'no', text: 'We cannot risk the squad.', effects: [reputation(-2), { type: 'squadDies' }], lines: [
      [null, 'He looks at you for a long time. "You drank from our well this morning," he says. "All of you."']] },
  ]),
  ask('stage14_diary', [
    [null, 'An old man sits before an open door, with the last of a chalk mark on it. "My son was ill in there. He is well again, and he found this under the floor. It was written by one of the first heroes, or by somebody who walked behind them. Half of it is about his feet."'],
    [null, '"The Baron\'s heirs are asking for it. We would sooner that you had it. Would you read it, though, and not only carry it?"'],
  ], [
    { id: 'yes', text: 'Every word.', effects: [mark('stage14_diary'), reputation(2), give('old_diary')], lines: [
      [null, 'He nods. "Mind the page on blisters," he says. "It is the wisest of them."']] },
    { id: 'no', text: 'We have no time to read.', effects: [reputation(-5)], lines: [
      [null, 'He puts the book back inside his coat, and closes the door after all.']] },
  ]),
  ask('stage14_powder', [
    [null, 'The oldest of the scholars puts down her pen. "One question, for our records. You have met with a good many walls lately. Do they get on your nerves?"'],
  ], [
    { id: 'yes', text: 'Yes. Very much.', effects: [mark('stage14_powder'), give('miners_powder')], lines: [
      [null, 'All the scholars smile at the same time. They lead you to a shed that stands a long way from every other house, and give you a small keg. "Put it at the foot," they say. "Then go somewhere else."']] },
    { id: 'no', text: 'I hardly notice them.', lines: [[null, '"Remarkable," she says, and writes it down.']] },
  ]),
  ask('stage14_psalter', [
    ['tobit', 'My friend with the censer! It rained frogs for a week, but I hold no grudge. I have been hoping to do you a kindness.'],
    ['tobit', 'A book. Black leather. Do not read it aloud, and do not read it quietly. There is a man in the fens who would give two hundred thousand for it. And keep it away from the temples here. They search.'],
    ['tobit', 'It is yours, for old times\' sake. Well?'],
  ], [
    { id: 'yes', text: 'Give me the book.', effects: [mark('stage14_psalter'), reputation(-5), give('black_psalter')], lines: [
      ['tobit', 'A pleasure. Wash your hands afterwards. I always do.']] },
    { id: 'no', text: 'Keep it, Tobit.', lines: [['tobit', 'As you like! I am here on most days. It is very quiet, and nobody has a cook.']] },
  ]),
  talk('stage14_psalter_taken', [
    [null, 'The priest finds it at the bottom of the third pack. He does not shout. He takes it with the fire tongs, and carries it out into the yard.'],
    [null, 'It burns green, for an hour. "We shall say no more about it," he says, and that is worse.'],
  ]),
  talk('stage14_loach_meets', [
    ['baron_loach', 'Who let you in? Do you know what this carpet costs? No, of course you do not.'],
    ['baron_loach', 'How much, then? Everybody has a price. I had one myself, and it has done me nothing but good.'],
    ['baron_loach', 'No? Then I shall have to be unpleasant. I am told that I do it well.'],
  ], { music: 'boss' }),
  talk('stage14_loach_and_leader', [
    ['baron_loach', '{leader}! At last. Let us be sensible. You want an Empire, and I want to keep my house. That can surely be arranged.'],
    ['leader', 'Your cellars are full, and there is chalk on the doors in Pinfold.'],
    ['baron_loach', 'Pinfold? Is that one of mine? Ah, well. You are an idealist. I collect them. They keep better when they are dead.'],
  ], { music: 'boss' }),
  talk('stage14_loach_and_rosalind', [
    ['baron_loach', 'Lady Rosalind! And in boots. When I asked your father for your hand, I had pictured something in silk.'],
    ['rosalind_hask', 'He asked me what he should answer. I had to lie down, I laughed so much. That was before I saw how your people live.'],
    ['baron_loach', 'You would have had a mirror room.'],
    ['rosalind_hask', 'I have one question. The last night of Averne: who opened the gate?'],
    ['baron_loach', 'It was cold. I was only being hospitable.'],
  ], { music: 'boss' }),
  talk('stage14_loach_and_tristam', [
    ['tristam', 'Do you know me, Baron?'],
    ['baron_loach', 'Should I? You have a look of... no. No! That one was three years old. I was told that it had been seen to.'],
    ['tristam', 'You used to bring me sugared almonds. I remember those, and I remember that you had the keys on your belt that night.'],
    ['baron_loach', 'Your father was a fool, boy. He trusted people!'],
    ['tristam', 'Yes. I mean to do it too. But not you.'],
  ], { music: 'boss' }),
  // Highwing can be reached from the White Reach as well, so it may be free already.
  told('stage14_won', [
    ['baron_loach', 'My good people! Help me up! Somebody... I shall remember it... There must be somebody...'],
    [null, 'It is a full hall. Nobody moves. Afterwards they open the cellars.'],
    ['aldous_fenn', 'I had thought that I would feel more. Well. That is Averne paid for, or one night of it.'],
  ], 'stage17', [
    ['osmer', 'Something else, {leader}. The fishermen say that there is a new island in the sky, and that it is coming down. The Black Prince has Highwing, the garden of the gods, and he means to drop it on somebody. I believe that it is us.'],
  ], { music: 'victory' }),
  talk('stage14_law', [
    [null, 'Behind the mirror in the Baron\'s bedroom there is a cupboard, and in the cupboard an iron box, and in the box a roll of grey skin.'],
    ['osmer', 'The Law of the Undying. He must have hoped to stay on after his own funeral. It is no thing to read by candlelight, {leader}. Use it on the dead, or not at all.'],
  ]),
  talk('stage14_turquoise', [
    [null, 'The townspeople pass the tablet from hand to hand, and there is a short vote. Then two of them push the altar aside.'],
    [null, 'Under it is a clay pot, and in the pot a blue-green stone with a sign cut into it: turquoise, the seal of a disciple who kept goats.'],
  ]),
];
