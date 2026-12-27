// The Sealfen: an angel with mud on her wings, a man who buys bad books, and a teacher who raised the dead.
import { ask, talk } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const lirielsWatch = { type: 'squadJoins', squad: { id: 'liriels_watch', name: 'Liriel\'s Watch', tactic: 'best', members: [
  { class: 'iron_golem', level: 16, row: 0, col: 0 }, { class: 'angel', level: 17, row: 0, col: 2 },
  { class: 'angel', level: 17, row: 1, col: 0 }, { character: 'liriel', level: 18, row: 1, col: 2, leader: true }] } };
const sellPsalter = (price) => [{ type: 'takeItem', itemId: 'black_psalter' }, { type: 'gold', amount: price }];

export const scenes = [
  talk('stage16_arrival', [
    ['osmer', 'In the first war they drove the Underworld back to this fen, and sealed it in. After that, nobody wished to live here. So people do, of course, but they do not get asked to weddings.'],
    ['aldous_fenn', 'The dead do not tire, and they do not turn back. By day they are slow. Take plenty of holy water and stay together.'],
    ['osmer', 'Malachar was the second of Malvern\'s three pupils. I am afraid that he was the one who worked hardest.'],
  ], { music: 'camp' }),
  talk('stage16_liriel_waits', [
    [null, 'Somebody with white wings, grey at the edges, is setting a stone on a wall. She turns round, looks into your face for a while, and is sorry about something.'],
    ['liriel', 'I am looking for people whom others are glad to see. Forgive me. I do not think that it is you. Not yet.'],
  ]),
  ask('stage16_liriel', [
    [null, 'Somebody with white wings, grey at the edges, is setting a stone on a wall. It falls off again. She laughs, and then sees you.'],
    ['liriel', 'I am Liriel. I was sent for my sister. Azhira came down to help you, and something in her broke, and Malvern was standing near by to pick up the pieces.'],
    ['liriel', 'Wherever I go, people have told me about you. I am not very good at walls. But I can fight, and I should so much like not to be alone. May I come along?'],
  ], [
    { id: 'yes', text: 'Come with us, Liriel.', effects: [reputation(5), lirielsWatch], lines: [
      ['liriel', 'Thank you! Let me only finish this row. There. Do you think that it will hold?']] },
    { id: 'no', text: 'This is no war for angels.', effects: [reputation(-5)], lines: [
      ['liriel', 'No. It is not. I shall go on with the wall, then. If you should think differently, I am not hard to find. There is a light.']] },
  ]),
  ask('stage16_psalter', [
    [null, 'Eleven locks are opened, one after the other. The gentleman who looks out has soft hands and a scarf up to the eyes. "I hear," he says, "that you own a certain psalter."'],
    [null, '"I ask purely as a scholar. I could go to a hundred thousand. Do not name any other sum, or I might agree to it."'],
  ], [
    { id: 'low', text: 'A hundred thousand.', effects: sellPsalter(100000), lines: [[null, 'He pays so quickly that you know at once what you have done wrong.']] },
    { id: 'high', text: 'Two hundred thousand.', effects: sellPsalter(200000), lines: [[null, 'He groans, and pays, and holds the book under his chin like a kitten. Eleven locks close behind him.']] },
    { id: 'no', text: 'Not for sale.', lines: [[null, '"I shall be here," he says through the last of the locks. "I am always here."']] },
  ]),
  talk('stage16_malachar_meets', [
    ['malachar', 'Sit down, or fall down. It comes to the same thing here.'],
    ['malachar', 'You are afraid of them. You need not be. They are patient, they are quiet, and none of them has ever lied to me. How many of the living can you say that of?'],
  ], { music: 'boss' }),
  talk('stage16_malachar_and_leader', [
    ['malachar', 'You have come far for somebody who will lie still in the end. I say it without malice. I used to teach children. One learns to be plain.'],
    ['leader', 'Let them rest.'],
    ['malachar', 'Rest? Everybody says that it is rest. I have asked them. Shall I tell you what they answer? No. You still have to sleep.'],
    ['malachar', 'Malvern is going to open the door, and then there will be no this side and no other side. Nobody will have to wait for anybody. You ought to thank us. Class, stand up.'],
  ], { music: 'boss' }),
  talk('stage16_won', [
    ['malachar', 'Oh. It is... I had it all wrong. There is somebody here. She says that I am late...'],
    [null, 'Out in the fen they lie down, one rank after another, like corn. It makes hardly a sound.'],
    ['aldous_fenn', 'I had an uncle in that war. We never knew where he was. Well. Now I know roughly.'],
    ['osmer', 'There is nothing beyond this place, {leader}, at least nothing on a map. Let us go back to where there are roads.'],
  ], { music: 'victory' }),
  talk('stage16_staff', [
    [null, 'Malachar\'s room is tidy. There are slates, small ones, in a row, and a child\'s shoe that he used as a paperweight. In the corner stands a staff.'],
    ['osmer', 'That is the grave staff. Whoever holds it can live for ever, in a manner of speaking. It is the manner that I should worry about.'],
  ]),
];
