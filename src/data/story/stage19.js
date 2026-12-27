// The Sere: the master of the Empress's assassins, and Ferran, the second of the three wise ones.
import { talk, lines } from './say.js';

export const scenes = [
  talk('stage19_intro', [
    [null, 'The grass ends as if it had been cut. After that there is only sand, and the wind moving it from one place to another.'],
    ['osmer', 'The Sere. The Empress has a man here who has never lost a fight, because the other side has never known that there was one.'],
    ['osmer', 'Our people will be slow on the sand. Send those with wings, and keep the wells.'],
  ], { music: 'camp' }),
  talk('stage19_boss', [
    [null, 'The hall seems empty. Then you see that the shadows do not match the pillars.'],
    ['iwaro', 'You asked for me by name at the gate. In thirty years nobody has done that.'],
    ['iwaro', 'I have killed four kings, and not one of them ever saw my face. I find that I am glad somebody will.'],
  ], { music: 'boss' }),
  talk('stage19_won', [
    ['iwaro', 'So that is what it is like. I had always wondered, from the other side.'],
    [null, 'He is a small man with grey hair. He might have been anybody\'s uncle.'],
    [null, 'The desert is free. In the mountains to the north they are already lighting the watch fires, all the way up to Hammergate.'],
  ], { music: 'victory' }),
  // He sends nobody away who comes when the war here is over.
  { id: 'stage19_ferran', start: 'a', nodes: {
    a: { lines: lines([
      ['sage_ferran', 'Sit. You are standing in my light, and I have not much of it left. I am Ferran.'],
      ['sage_ferran', 'There were three of us who would not serve Malvern. Bede hid in a wood, Quince behind a lake, and I behind nothing at all. It works very well.'],
    ]), branches: [{ when: { type: 'not', of: { type: 'cleared' } }, next: 'later' }] },
    later: { lines: lines([['sage_ferran', 'Finish your war here, and come again. If you carry the badge of those who fell with their king, bring that too. I want to see what sort of person was given it.']]) },
  } },
  talk('stage19_seals', [
    ['sage_ferran', 'When the first heroes shut Baalgrim under the earth, twelve servants of heaven stood by them. Each left a seal behind, and the seals went to twelve holy places.'],
    ['sage_ferran', 'You will not see one by looking. There is a tablet of black stone that calls them, and the goddess at Highwing gives it to whoever brings her our three stones.'],
    ['sage_ferran', 'We three were each given one to keep: I, and Bede, who will not admit it until he sees mine, and Quince, who will want to see both.'],
  ]),
  talk('stage19_gem', [
    ['sage_ferran', 'That badge at your collar. No, do not take it off. They died in a doorway, all but one of them, and somebody thought that you were fit to carry it.'],
    [null, 'He unwraps a cloth. The red stone in it is no larger than a walnut. For a moment the whole room is morning.'],
    ['sage_ferran', 'The Gem of Morning. Show it to Bede in Wailing Wood. He will pretend to be surprised.'],
  ]),
  talk('stage19_pelt', [
    [null, 'The hunters of Sunbreak look you over. They seem to like what they see, which gives you no pleasure.'],
    [null, '"A black lion," they say, and throw the skin across your arms. "It ate forty men. We thought you two would get on."'],
  ]),
  talk('stage19_seal', [
    [null, 'The tablet grows heavy in its bag. In the font, where there was only pond water, something yellow is shining.'],
    [null, 'It is the Beryl Seal, the second of the twelve. It belongs to holiness, the old priest says, and he does not quite dare to touch it.'],
  ]),
];
