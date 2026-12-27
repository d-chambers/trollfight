// Shackle Heights: the prison and its priestess, a hungry child with a horse of silver, and the collector who would like to have it.
import { ask, talk } from './scenes.js';

const flag = (name) => ({ type: 'flag', flag: name, value: true });
const reputation = (amount) => ({ type: 'reputation', amount });
const give = (itemId, count = 1) => ({ type: 'item', itemId, count });
const take = (itemId) => ({ type: 'takeItem', itemId });
const vesnasGuard = { type: 'squadJoins', squad: { id: 'vesnas_guard', name: 'Vesna\'s Penitents', tactic: 'best', members: [{ class: 'titan', level: 11, row: 0, col: 0 }, { class: 'titan', level: 11, row: 0, col: 1 }, { character: 'vesna', level: 12, row: 1, col: 1, leader: true }] } };

export const scenes = [
  talk('stage10_arrival', [
    ['osmer', 'Shackle Heights. Whoever speaks against the Empress in the west ends up here, and most of them never spoke very loudly.'],
    ['aldous_fenn', 'The road is long, and her squads do not always use it, {leader}. They cross the hills. I would keep good people at Lowmarket and at Saint Wenna\'s.'],
    ['osmer', 'The one who holds it is a priestess. I have asked the cards about her three times, and three times they have shown me the Lovers. I do not think that they are making fun of me.'],
  ], { music: 'camp' }),
  ask('stage10_pim', [
    [null, 'A child sits on the edge of the well, crying quietly, as somebody does who has been at it since the morning.'],
    ['pim', 'Mother is sick, and Father is in the hill with the doors. The bees\' honey would make her well. But the chapel is far, and there are soldiers all the way.'],
    [null, 'She looks at your sword, and then at you. "Would you get it for me?"'],
  ], [
    { id: 'yes', text: 'Yes. Where is the chapel?', effects: [flag('stage10_pim_met'), flag('stage10_pim_promised'), reputation(3)], lines: [
      ['pim', 'In the south-west. The road goes towards it and then forgets. My name is Pim. I will wait right here. I am good at that.']] },
    { id: 'no', text: 'We have a war to fight.', effects: [flag('stage10_pim_met'), reputation(-10)], lines: [
      [null, 'She nods, as if she had expected nothing else. The whole market has heard you.']] },
  ]),
  talk('stage10_bees', [
    [null, 'The keeper is very old, and has bees in his beard. He listens to the story of the child at the well, and does not let you finish it.'],
    [null, 'He cuts a whole comb from the oldest hive. It is heavy, and shines like a window at evening. "Straight to her," he says. "Not by way of a shop. I know what it is worth."'],
  ]),
  talk('stage10_pim_fed', [
    [null, 'Pim takes the comb in both arms and runs. You wait. It is a good while before she comes back.'],
    ['pim', 'She sat up! She asked who you were. I said that I did not know, but that you had bees on you.'],
    ['pim', 'This is from Grandfather. It is a horse with a man on the front. He said, give it to somebody who does what they say they will.'],
  ]),
  ask('stage10_sugar_house', [
    ['pim', 'You came back! What is that? Is it a house? It smells of... is it really made of sugar? With windows?'],
    [null, 'She does not ask for it. She puts her hands behind her back, to be on the safe side.'],
  ], [
    { id: 'yes', text: 'It is yours, Pim.', effects: [take('sugar_house'), give('seal_onyx')], lines: [
      ['pim', 'I shall eat the chimney first, and then nothing until Sunday. Here. This stone was in the wall of the prison, behind Father\'s bed. He says that it kept him from giving up.'],
      ['osmer', 'Black onyx, with an old sign on it. {leader}, that is no pebble. That is one of the twelve.']] },
    { id: 'no', text: 'It is not for you.', effects: [reputation(-2)], lines: [['pim', 'Oh. No. Of course.']] },
  ]),
  talk('stage10_vesna_meets', [
    ['vesna', 'I know what they call this place, and what they call me. Do you think there was peace here before the Empire? I buried the ones who could tell you.'],
    ['vesna', 'If a lock keeps ten thousand people from killing each other, then I will turn the key, and I will answer for it. Not to you.'],
  ], { music: 'boss' }),
  talk('stage10_vesna_and_leader', [
    ['vesna', 'So you are the one. You took Old Averne. There was a general there, Casimir Dray. Did you see him fall?'],
    ['leader', 'He was beaten. We did not see him dead.'],
    ['vesna', 'They tell me that the Empress has forgiven him. They tell it in a very careful voice.'],
    ['vesna', 'It makes no difference. I gave her my word, and so did he. Lift your sword.'],
  ], { music: 'boss' }),
  ask('stage10_vesna_beaten', [
    ['vesna', 'It is finished. I have heard them below, every night, calling out. I told myself that it was the price. I never asked who was paying.'],
    ['vesna', 'I do not want to be forgiven. Please. Do it quickly.'],
  ], [
    { id: 'kill', text: 'As you wish.', effects: [reputation(-10)], lines: [
      [null, 'It is quick. Nobody cheers. One of the prisoners takes off his coat and lays it over her.']] },
    { id: 'spare', text: 'No. Live, and put it right.', next: 'offer' },
  ], { music: 'sorrow', more: { offer: {
    lines: [['vesna', 'Put it right? There is not time enough in the world. But... I could begin. If you could bear to have me near you.']],
    answers: [
      { id: 'join', text: 'Come with us.', effects: [reputation(3), vesnasGuard], lines: [
        ['vesna', 'Then I will carry water, and dress wounds, and open every door I have shut. And if you ever hear of Casimir Dray, tell me. Whatever it is.']] },
      { id: 'refuse', text: 'Not with us.', effects: [reputation(-10)], lines: [
        [null, 'She bows, and goes out through the gate, alone, among the people she locked up. She does not get far.']] },
    ] } } }),
  talk('stage10_won', [
    [null, 'The doors of the Shackle are opened from the bottom up. It takes the whole night. In the morning the hillside is full of people who do not know what to do with a hillside.'],
    ['osmer', 'North of here the land runs out into the ice. The Long Spit. Another of the four generals sits at the end of it, with the sea on both sides and the wind for company.'],
    ['aldous_fenn', 'Warm cloaks, then. I shall see to it.'],
  ], { music: 'victory' }),
  ask('stage10_penhallow', [
    ['collector', 'Forgive me. Penhallow. I collect. May I ask what that is, under your arm? No, do not tell me. A horse with a man\'s chest, silver, before the first kings.'],
    ['collector', 'I have been looking for it since I was nineteen. I have three things that you might care for. Choose one, and let me have the horse.'],
  ], [
    { id: 'gold', text: '10000 in gold.', effects: [take('horse_idol'), { type: 'gold', amount: 10000 }], lines: [['collector', 'Gold? Well. You are practical. I shall not say another word about it, ever.']] },
    { id: 'staff', text: 'The grave staff.', effects: [take('horse_idol'), give('grave_staff')], lines: [['collector', 'With pleasure. It whispers. I have not slept well.']] },
    { id: 'stone', text: 'The drake stone.', effects: [take('horse_idol'), give('drake_stone')], lines: [['collector', 'Keep it warm, and do not be surprised if something answers.']] },
    { id: 'no', text: 'It is not for sale.', effects: [reputation(-5)], lines: [['collector', 'I see. I shall tell everybody how I was received here. I know a great many people.']] },
  ]),
  talk('stage10_lapis', [
    [null, 'The keepers of Hollin Gard read the tablet with one finger, and count under their breath. At the third name they stop.'],
    [null, '"That one was ours." They lift a flagstone in the hall. Below it, in a nest of straw, lies a blue stone flecked with gold: lapis, one of the twelve seals.'],
  ]),
];
