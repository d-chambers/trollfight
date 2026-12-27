// The Briar Garden: Morwen Thistle, who may be let live, and the long errand that follows if she is.
import { ask, talk } from './scenes.js';

const morwenSquad = { id: 'thistle_patch', name: 'The Pumpkin Patch', tactic: 'strong', members: [
  { character: 'morwen_thistle', level: 10, row: 0, col: 1, leader: true }, { class: 'squash_head', level: 8, row: 1, col: 0 }, { class: 'squash_head', level: 8, row: 1, col: 2 }] };
const slain = [{ type: 'flag', flag: 'morwen_dead', value: true }, { type: 'reputation', amount: 5 }, { type: 'leaderAlignment', amount: -5 }];
const end = [[null, 'She closes her eyes. All over the garden, the pumpkins stop where they are, and roll over, and are only pumpkins.']];

export const scenes = [
  talk('stage06_arrival', [
    ['osmer', 'The Briar Garden. Morwen Thistle is a very great witch, and she would be the first to say so. The Empress pays for her research.'],
    ['aldous_fenn', 'Research? She turned a village green into... they had legs, Osmer. They came at us laughing.',
      'She turned a village green into something with legs. It came at the militia laughing. The militia has not laughed since.'],
    ['osmer', 'And they bite. A bite takes half of whatever life you have left. Her house lies inside the mountains. Go over them, as her people do.'],
  ], { music: 'camp' }),
  talk('stage06_morwen_meets', [
    ['morwen_thistle', 'Boots! On my camomile! Does nobody knock any more?'],
    ['morwen_thistle', 'You are the one who goes about freeing people. How sweet. Do you know what they did with their freedom, before? They threw stones at me.'],
    ['morwen_thistle', 'I am very nearly finished here. Once I can make life out of anything at all, nobody will need to be lonely, or old. So do stand still. You will make a lovely orange one.'],
  ], { music: 'boss' }),
  ask('stage06_morwen_pleads', [
    ['morwen_thistle', 'Ow. Stop. Stop! I give in. Look, I am sitting down.'],
    ['morwen_thistle', 'I never cared for the Empress. She had money, and I had ideas. I know what I did to those people. I do. I told myself that it was only for a while.'],
    [null, 'The neighbours have climbed over the wall behind you, with rakes and scythes. They want this to be over. Will you hear her out?'],
  ], [
    { id: 'yes', text: 'Let her speak.', next: 'sure' },
    { id: 'no', text: 'No. It ends here.', effects: slain, lines: [['morwen_thistle', 'Oh. Well. Somebody ought to water the roses.'], ...end] },
  ], { music: 'sorrow', more: { sure: { lines: [
    ['morwen_thistle', 'Let me stay. I will keep to my garden. No more legs, I swear. I shall make medicines, or jam. People can hate me as much as they like. They have a right to.'],
    [null, 'A woman with a scythe is looking at you. "My brother was in that field," she says. Do you let the witch live?'],
  ], answers: [
    { id: 'yes', text: 'She lives.', effects: [{ type: 'flag', flag: 'morwen_spared', value: true }, { type: 'reputation', amount: -5 }, { type: 'leaderAlignment', amount: 5 }], lines: [
      ['morwen_thistle', 'You mean it. You really do. I had a speech ready for the other thing, and now I do not know what to do with my hands.'],
      [null, 'The neighbours go home without a word. They will not forget it. Neither will she.']] },
    { id: 'no', text: 'She dies.', effects: slain, lines: [['morwen_thistle', 'I thought not. It was kind of you to listen first. Most do not.'], ...end] },
  ] } } }),
  talk('stage06_won', [
    [null, 'On the witch\'s table lies a page with a black seal. It asks, politely, how soon the dead of a whole battlefield could be made useful.'],
    ['osmer', 'Malvern\'s hand. He never asks for what he wants. He only asks how far one has got.'],
    ['osmer', 'The road from here goes north to Averne, {leader}. I have often dreamed about that road. In the dream I was always younger.'],
  ], { music: 'victory' }),
  talk('stage06_rotten_squash', [
    [null, 'The tanner\'s cousin comes out with a bucket. "They keep coming up," he says. "Nobody dares to eat them. Take one, please. Take it a long way off."'],
    [null, 'The pumpkin is rotten through. Something inside it sighs, contentedly.'],
  ]),
  ask('stage06_morwen_asks', [
    ['morwen_thistle', 'It is you! Come in, wipe your feet, mind the gate. I have been good. Ask anybody. Well, no, do not.'],
    ['morwen_thistle', 'I am trying to put some of them right again. The people, I mean. For that I need a golden bough. It grew on an island on the far side of the world, and they sell one at Shackle Heights for a shocking price.'],
    ['morwen_thistle', 'I have no money, only this black pearl. Sell it, and bring me the bough. People will talk, if you run errands for me. Will you do it anyway?'],
  ], [
    { id: 'yes', text: 'I will find it.', effects: [{ type: 'flag', flag: 'stage06_bough_promised', value: true }, { type: 'reputation', amount: -5 }, { type: 'item', itemId: 'black_pearl', count: 1 }],
      lines: [['morwen_thistle', 'You are a darling. I shall bake something. Without legs.']] },
    { id: 'no', text: 'Not now.', lines: [['morwen_thistle', 'No. Of course. I will be here. I am not allowed to be anywhere else.']] },
  ]),
  talk('stage06_bough', [
    ['morwen_thistle', 'The bough! You carried it all that way, for me? Give it here. No, you hold that end.'],
    [null, 'She works until dark. In the morning, seven people walk home down the hill, very stiff, and a little yellow.'],
    ['morwen_thistle', 'This is for you. A glass pumpkin. I made it before I was sorry, but it is good work. Any witch who carries it can call the pumpkin folk, and they will come for her. Gently, now.'],
  ]),
  ask('stage06_bough_and_offer', [
    ['morwen_thistle', 'The bough! You carried it all that way, for me? Sit down. No, you hold that end.'],
    [null, 'She works until dark. In the morning, seven people walk home down the hill. She gives you a glass pumpkin: any witch who carries it can call the pumpkin folk.'],
    ['morwen_thistle', 'They say dreadful things about you, down in the villages. I know how that is. Two such as we are might as well be hated together. Shall I come along?'],
  ], [
    { id: 'yes', text: 'Yes. Get your hat.', effects: [{ type: 'squadJoins', squad: morwenSquad }, { type: 'reputation', amount: -5 }], lines: [['morwen_thistle', 'I have it on already. I had it on when I opened the door.']] },
    { id: 'no', text: 'Better not.', lines: [['morwen_thistle', 'Oh. No, quite right. There is the garden, after all. Come by some time. No? No.']] },
  ]),
];
