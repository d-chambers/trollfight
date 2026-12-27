// Moonmere: a polite soldier who tells lies, and what he is when the sun has gone.
import { ask, talk } from './scenes.js';

const hisLie = [['lorcan_vale', 'It is the people of this very town. They sell them, over the water. The guard only ever wanted to stop it. You do believe me, I hope?']];
const doYouBelieve = [
  { id: 'yes', text: 'I believe you.', effects: [{ type: 'reputation', amount: -5 }], lines: [
    ['lorcan_vale', 'I knew you would see reason. You have an honest face. So few people do, close to.'],
    [null, 'He bows and goes. The people of Merehithe have heard every word. One after another, the shutters close.']] },
  { id: 'no', text: 'No.', effects: [{ type: 'reputation', amount: 1 }], lines: [
    ['lorcan_vale', 'No? What a pity. Well, it is getting late, and I have never cared for the evenings here. Good day.'],
    [null, '"We never sold anybody," an old fisherman says when he has gone. "But I have seen that man come out of the castle. He did not use the door."']] },
];

export const scenes = [
  talk('stage05_arrival', [
    ['osmer', 'Moonmere. The lake is famous for its moonlight. Lately people prefer to look at it through a keyhole.'],
    ['aldous_fenn', 'Girls have been taken from every town here. The lord says that he is looking for them. My father used to look for the ham like that.',
      'Girls have been taken from every town here. The lord says that he is looking for them. Foxes look for hens in much the same way.'],
    ['osmer', 'It is a small country, and the enemy flies. Free the towns quickly, and do not leave them alone.'],
  ], { music: 'camp' }),
  talk('stage05_lorcan_fernlea', [
    ['lorcan_vale', 'Ah, the liberators! I am only a soldier of the guard. Lorcan. I have left his lordship\'s service. I could not bear it any longer, with all those poor girls.'],
    ['lorcan_vale', 'You are going round the whole lake? By yourself? How brave. Do take care after dark. I should hate to hear that something had happened to you.'],
    [null, 'He has very good teeth.'],
  ]),
  // He tells his lie at Merehithe, whether or not anybody has met him at Fernlea.
  ask('stage05_lorcan_merehithe', [
    ['lorcan_vale', 'We meet again! I have been asking about for you. I know who takes the girls.'],
    ...hisLie], doYouBelieve),
  ask('stage05_lorcan_stranger', [
    ['lorcan_vale', 'Ah, the liberators! Lorcan. I was a soldier of the guard, until I could not bear it any longer. I know who takes the girls.'],
    ...hisLie], doYouBelieve),
  talk('stage05_lorcan_again', [
    ['lorcan_vale', 'We meet again! I have asked at every door in this town. No news of the poor girls, I am sorry to say.'],
    ['lorcan_vale', 'You are going round the whole lake? By yourself? How brave. Do take care after dark. I should hate to hear that something had happened to you.'],
    [null, 'He has very good teeth.'],
  ]),
  ask('stage05_stolen_girls', [
    [null, 'The master smith puts down her hammer. "Eleven," she says. "Eleven girls from this street. The guard told us they ran away. My Agnes left her boots."'],
    [null, '"I will not ask for your oath. I only ask whether you will look for them."'],
  ], [
    { id: 'yes', text: 'Yes. We will find them.', effects: [{ type: 'reputation', amount: 1 }], lines: [[null, 'She nods, and gives you a pair of boots. "She will want these," she says.']] },
    { id: 'no', text: 'We have a war to fight.', effects: [{ type: 'reputation', amount: -10 }], lines: [[null, '"I thought this was the war," she says. She takes up the hammer again. Nobody in the street looks at you as you leave.']] },
  ], { music: 'sorrow' }),
  talk('stage05_rune_axe', [
    [null, 'On the altar lies an axe, as if somebody had put it down for a moment. The letters on the blade are older than the chapel. They glow a little.'],
    [null, 'The last priest wrote on the wall, in chalk: "It cannot come in while this lies here. But I am old, and somebody must take it out to him."'],
    [null, 'The Rune Axe is holy work. Neither the dead nor the beast can bear it.'],
  ]),
  ask('stage05_lorcan_day', [
    ['lorcan_vale', 'Oh, dear. Visitors, and the sun so high. You find me at my worst. Lorcan Vale. Yes, yes, I am the lord here, whatever I may have told people.'],
    ['lorcan_vale', 'But I am so tired, and you have come such a long way. The girls are quite well. Come back this evening, and I will show you everything. Would that not be nicer?'],
  ], [
    { id: 'yes', text: 'Very well. This evening.', effects: [{ type: 'reputation', amount: -1 }], lines: [['lorcan_vale', 'Splendid. So trusting! Guards, they are looking the other way.']] },
    { id: 'no', text: 'No. Now.', lines: [['lorcan_vale', 'You are no fun at all. Ladies! Do please keep them off me until it gets dark.']] },
  ], { music: 'boss' }),
  talk('stage05_lorcan_night', [
    ['lorcan_vale', 'Good evening! You came by moonlight. How very thoughtful of you.'],
    [null, 'He takes off his gloves, finger by finger. Then he goes on taking things off: his smile, his shoulders, his skin.'],
    ['lorcan_vale', 'Do not worry about the wounds. You will hardly feel them, the second time.'],
  ], { music: 'boss' }),
  talk('stage05_won', [
    [null, 'What lies on the floor is only a man, and not a large one.'],
    [null, 'They bring the girls up from the cellar into the light, thirty-four of them, holding on to each other. Agnes from Smithyfold asks whether anybody has seen her boots.'],
    ['osmer', 'That was Malvern\'s gift to a man who only wanted to stay young. He gives everybody what they want. Look at what it costs, each time.'],
    ['osmer', 'South of here lies a garden with a witch in it. And north, beyond the hills, is Averne. The old city. Home.'],
  ], { music: 'victory' }),
  talk('stage05_seal', [
    [null, 'The Tablet of the Twelve grows warm in your pack. Behind the altar, one stone of the wall is shining through the moss.'],
    [null, 'It comes away in your hand: a violet seal, the tenth of the twelve. "Kindness," says the oldest sister, reading the back of it. "So that is what kept him out."'],
  ]),
];
