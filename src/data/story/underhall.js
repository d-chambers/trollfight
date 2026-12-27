// The Underhall: a lord of the Underworld who makes good offers, and people who have forgotten what the sun looks like.
import { ask, talk } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const alignment = (amount) => ({ type: 'leaderAlignment', amount });
const azgarthJoins = { type: 'squadJoins', squad: { id: 'azgarths_court', name: 'Azgarth\'s Court', tactic: 'weak', members: [
  { class: 'phantom', level: 17, row: 0, col: 0 }, { class: 'phantom', level: 17, row: 0, col: 2 },
  { class: 'werewolf', level: 17, row: 1, col: 0 }, { character: 'azgarth', level: 18, row: 1, col: 1, leader: true }, { class: 'werewolf', level: 17, row: 1, col: 2 }] } };

export const scenes = [
  talk('underhall_arrival', [
    ['osmer', 'I have read of this place. I had hoped that the writer drank. {leader}, when the gods won the first war, this is where they swept what was left.'],
    ['aldous_fenn', 'There are lights. There are people living down here!'],
    ['osmer', 'There always are. Azgarth holds the hall in the east. He will not lie to you. That is what makes him dangerous. He will offer you just what you want.'],
  ], { music: 'camp' }),
  talk('underhall_azgarth_meets', [
    ['azgarth', 'Small lights. I used to put out ten thousand of you before breakfast.'],
    ['azgarth', 'Go up again, and say that I was in a good mood. No? You people never do. I have always liked that about you.'],
  ], { music: 'boss' }),
  talk('underhall_azgarth_and_leader', [
    ['azgarth', 'You smell of morning. You found the sword, then. Do you know what it opens?'],
    ['leader', 'It opened the way to you.'],
    ['azgarth', 'It opens every way, and it shuts them. The gods made it so, and then lost it. They are careless with things, and with people. I was one of theirs. Did your books leave that out?'],
    ['azgarth', 'Malvern prays to us. He thinks that he will be thanked. I shall eat him last. Now show me why you are worth the trouble.'],
  ], { music: 'boss' }),
  ask('underhall_bargain', [
    ['azgarth', 'Enough. I yield. Do not look so surprised. I have been watching you for some time, and I like what I have seen. They do not love you up there, do they?'],
    ['azgarth', 'You burn, and you take, and you call it freedom. Good! Why call it anything? Give me the sword that holds the door shut, and I shall walk behind you. There is not an army that will stand.'],
    ['azgarth', 'I keep my word. I have never needed to do otherwise. Well?'],
  ], [
    { id: 'yes', text: 'Take the sword. Follow me.', effects: [reputation(-15), alignment(-25), { type: 'takeItem', itemId: 'dawnbringer' }, { type: 'flag', flag: 'azgarth_pact', value: true }, azgarthJoins], lines: [
      [null, 'He takes the sword by the blade. It hisses, and goes dark, and somewhere very far down a door stops being shut.'],
      ['azgarth', 'There. How light you are, all at once. That was your soul, I expect. You will not miss it. I do not.']] },
    { id: 'no', text: 'No. Lie down and die.', effects: [reputation(5), alignment(5)], lines: [
      ['azgarth', 'Ah. A pity. So there was somebody in there, after all... How interesting...']] },
  ], { music: 'villain' }),
  talk('underhall_won', [
    [null, 'It has become quiet in the Underhall. One after another, small lights are lit along the northern shore, where nobody lives.'],
    ['osmer', 'Let us go up, {leader}. I should like to see a cow.'],
  ], { music: 'victory' }),
  talk('underhall_ark', [
    [null, 'The monks lead you down seven stairs. At the bottom there is an ark of black wood, bound in seventy-two chains, and something is knocking in it, politely.'],
    [null, '"They were caught in it by a king who was too clever," they say. "Open it once, and they will do as they are told, for as long as you can count. We should be so happy not to have to hear it any more."'],
  ]),
  ask('underhall_thief', [
    [null, 'A man without a shadow draws you into a doorway. "You are the sort that I have been waiting for," he says. "From his cellar. A book on how to go on, afterwards. There are only three in the world, and the other two have eaten their owners."'],
  ], [
    { id: 'yes', text: 'Show me.', effects: [{ type: 'flag', flag: 'underhall_book', value: true }, { type: 'item', itemId: 'forbidden_book', count: 1 }, reputation(-5)], lines: [
      [null, 'It is warm to the touch, like something asleep. When you look up, he has gone, and two children in the street are running away from you.']] },
    { id: 'no', text: 'Keep it.', effects: [{ type: 'flag', flag: 'underhall_book', value: true }, reputation(3)], lines: [
      [null, 'He shrugs, and is not there any more. From behind the shutters somebody claps, only twice, and very softly.']] },
  ]),
  talk('underhall_charter', [
    [null, 'A man without a shadow bows to you, lower than one ought to bow to a living person.'],
    [null, '"From one servant of the house to another," he says, and presses a parchment into your hand. It is written in red, and it is still wet.'],
  ]),
  talk('underhall_grave', [
    [null, 'Nobody is there. The white wall is black from top to bottom, and before it, on a clean cloth, they have laid out what they were hiding: a staff, a ring, a parchment.'],
    [null, 'Next to it is written, in chalk: "Take it. Take everything. Only do not bring him here."'],
  ]),
];
