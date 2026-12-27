// Wailing Wood: the dead of one village, the mage who wakes them, and three errands that lead far away from here.
import { ask, talk } from './scenes.js';

export const scenes = [
  talk('stage04_arrival', [
    ['osmer', 'The Wailing Wood. When Averne fell, some of its people fled here with their children. The Empire\'s soldiers found them. It took one night.'],
    ['osmer', 'Mordane was one of Malvern\'s pupils, and never a good one. He came here because the dead cannot tell him so.'],
    ['aldous_fenn', 'Swords go through them, {leader}. Send clerics with the squads, and let them do what they would do for us. For the dead, healing is the end of it.',
      'Swords go through them, {leader}. Send clerics with the squads, and let them do what they would do for us. For the dead, healing is the end of it.'],
  ], { music: 'camp' }),
  ask('stage04_censer', [
    [null, 'The elders of Oxlip wait until your soldiers have gone. Then they bring out something wrapped in three blankets.'],
    [null, 'It is a censer of dark gold, very beautiful. It is hard to look at anything else. "Mordane\'s people pray with it," says one. "It was left here. The candles lean towards it."'],
    [null, '"We dare not keep it, and we dare not throw it away. You do not seem to be too... careful of your good name. Would you take it off our hands?"'],
  ], [
    { id: 'yes', text: 'Take the censer.', effects: [{ type: 'item', itemId: 'wicked_censer', count: 1 }],
      lines: [[null, 'They thank you, all at once, and shut the door. "There is a pedlar somewhere in this wood," says a voice behind it. "He buys such things. We do not ask him why."']] },
    { id: 'no', text: 'Leave it here.', lines: [[null, '"No," says the eldest. "No, of course. I would not either." By evening it is gone, and nobody will say where.']] },
  ]),
  talk('stage04_vigil_staff', [
    [null, 'Twenty families live in the trees here, on ladders and rope. In the lowest hut lies a priest who came to bless the wood, and got as far as this.'],
    [null, '"He sat up with every one of us who was dying," a girl says. "He said it was only a matter of company. He wanted somebody to have his staff who was going further in."'],
    [null, 'The Vigil Staff is plain, and warm at the grip. The dead will feel it as the living do.'],
  ]),
  ask('stage04_tobit', [
    ['tobit', 'Tobit, pedlar. Buying, selling, not asking. Now, what is that you have in the blanket? No, do not tell me. I can smell it. Roses and burnt hair.'],
    ['tobit', 'The Wicked Censer. I know a gentleman in Marrowick who would weep to see it. Give it to me, and you get this: a genuine horse idol. Keeps off evil spirits. Mostly. What do you say?'],
  ], [
    { id: 'yes', text: 'Give him the censer.', effects: [{ type: 'takeItem', itemId: 'wicked_censer' }, { type: 'item', itemId: 'horse_idol', count: 1 }, { type: 'flag', flag: 'censer_given', value: true }],
      lines: [['tobit', 'A pleasure! If you are ever in Marrowick, look for me. I never forget a customer. I do not always mention it to the others.']] },
    { id: 'no', text: 'Not today.', lines: [['tobit', 'Take your time. I am here till I am somewhere else.']] },
  ]),
  talk('stage04_mordane_meets', [
    ['mordane', 'Quietly, please. You will wake them. Oh, but I have done that already.'],
    ['mordane', 'My master laughed at me. He said I would never make anything that lasts. Look out of the window! They have lasted eleven years. They do not eat, they do not answer back, and they never, ever leave.'],
    ['mordane', 'You seem lively. That can be put right.'],
  ], { music: 'boss' }),
  talk('stage04_mordane_and_osmer', [
    ['mordane', 'Osmer the fortune teller. Did your cards tell you that you would die in a wood?'],
    ['osmer', 'They told me I should find a small man in a high tower, talking to people who cannot leave. I had hoped they were wrong. I taught you to read, Mordane.'],
    ['mordane', 'And Malvern taught me what is worth reading. I shall put you at the end of the row. You can tell the others their future.'],
  ], { music: 'boss' }),
  talk('stage04_won', [
    ['mordane', 'No... Stay with me. All of you, stay... Who will...'],
    [null, 'All through the wood, the walkers stop. They stand a while like people who have forgotten what they came for. Then they lie down where they are.'],
    [null, 'Your clerics are out until morning. In the end there are more than four hundred graves. Somebody has counted the small ones, and will not say the number.'],
    ['osmer', 'Malvern did that. Not with his own hand. He showed a fool how, and then went to look at something more interesting. Remember it when you meet him.'],
  ], { music: 'victory' }),
  ask('stage04_sage_bede', [
    ['sage_bede', 'There you are. Bede. I used to be called wise. It passes, if you live alone. They told me about you in every village, and I walked here to see if it was true.'],
    ['sage_bede', 'Tell me. When you have beaten her, will you remember that the people who died for it did not do so to put you on a chair?'],
  ], [
    { id: 'yes', text: 'I will remember.', effects: [{ type: 'item', itemId: 'fallen_badge', count: 1 }, { type: 'reputation', amount: 1 }, { type: 'flag', flag: 'stage04_badge', value: true }], lines: [
      ['sage_bede', 'Then wear this for them. It is the Badge of the Fallen, for those who died in a just cause. There is no name on it. There was not room.'],
      ['sage_bede', 'There is a friend of mine in the desert who knows what else it is good for. Give him my regards. Tell him he still owes me a goat.']] },
    { id: 'no', text: 'They chose it themselves.', effects: [{ type: 'reputation', amount: -5 }], lines: [
      ['sage_bede', 'So did you. I shall go on sitting here a while. You might walk about outside, and count the graves, and come back.']] },
  ]),
  talk('stage04_old_orb', [
    ['sage_bede', 'You have the Gem of Morning. So Ferran found you worth the trouble, and I dare say he did not mention the goat.'],
    ['sage_bede', 'Three stones were kept by three old fools, each of us in a hiding place of our own. This is mine: the Old Orb. If you look long enough, the pictures on it move. I do not advise it before breakfast.'],
    ['sage_bede', 'The last is with a woman by the inland sea. She will be rude to you. When you have all three, look for a city that is not on the ground.'],
  ]),
  {
    id: 'stage04_the_road_you_walk', start: 'look', nodes: {
      look: { lines: [], branches: [
        { when: { type: 'reputation', min: 80 }, next: 'king' }, { when: { type: 'reputation', min: 60 }, next: 'good' },
        { when: { type: 'reputation', min: 40 }, next: 'middling' }, { when: { type: 'reputation', min: 20 }, next: 'poor' }], next: 'dark' },
      king: { lines: [{ speaker: null, text: '"People leave their doors open where you have been," says the old man on the steps. "That is the road a true king walks. I did not expect to see anybody on it again."' }] },
      good: { lines: [{ speaker: null, text: '"They speak well of you," says the old man on the steps. "Go on as you are, and go on earning it. It has to be done again every morning."' }] },
      middling: { lines: [{ speaker: null, text: '"Some like you, and some do not," says the old man on the steps. "You have won a few battles. Do not let it go to your head. Heads are easily lost in this wood."' }] },
      poor: { lines: [{ speaker: null, text: '"People were hoping for more," says the old man on the steps. "It is early to hope for anything from you, I think. Prove me wrong. I should enjoy it."' }] },
      dark: { lines: [{ speaker: null, text: '"So you rule by fear," says the old man on the steps. "It is a straight road, and a quick one. She took it too. You will find that it is lonely at the end."' }] },
    },
  },
];
