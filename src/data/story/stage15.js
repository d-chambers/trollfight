// The White Reach: an angel who wanted people to be good, and her sister, who still wants her back.
import { ask, talk } from './scenes.js';

export const scenes = [
  talk('stage15_arrival', [
    ['osmer', 'There is an angel on the throne of the White Reach. I should like to say that it is only a title.'],
    ['aldous_fenn', 'Her people are decent. Knights, priests, honest folk. They think that she is going to save them.'],
    ['osmer', 'Killing the good weighs on one, {leader}. If you have some who have little left to lose, let them stand at the road. And the rest of us will hold their coats.'],
  ], { music: 'camp' }),
  talk('stage15_egg', [
    [null, 'They carry it in on a cushion, at arm\'s length. It is as large as a head, blue, and it rocks a little.'],
    [null, '"Break it when you are short of company," says the eldest. "You will get somebody. We cannot tell you who. We got a giant once. He was very polite about the roof."'],
  ]),
  talk('stage15_blade', [
    [null, 'The blade lies in the hearth where other people have a grate. It glows at the edge like a coal that somebody has just blown on.'],
    [null, '"The Empress sent for it three times," they tell you. "Three times we said that we had lost it. We were standing in front of it. It is warm here, people do not ask why."'],
  ]),
  talk('stage15_azhira_meets', [
    ['azhira', 'Kneel, and I will ask you one question. Have you ever done harm?'],
    ['azhira', 'You all say yes. All of you. Do you understand now why it has to end?'],
  ], { music: 'boss' }),
  talk('stage15_azhira_and_leader', [
    ['azhira', 'I came down because I had heard you crying, all of you, for centuries. I thought that you were being hurt by something. It was you.'],
    ['leader', 'We do other things as well.'],
    ['azhira', 'I have seen them. You sing, you bake bread, you are kind to dogs. It makes it so much worse. Malvern will wake the ones below, and there will be a fire, and afterwards it will be clean.'],
    ['azhira', 'I shall weep for you. I promise you that.'],
  ], { music: 'boss' }),
  talk('stage15_azhira_and_liriel', [
    ['liriel', 'Azhira. I have looked for you in so many places. Come home.'],
    ['azhira', 'Little one. You have mud on your wings. Do you like it here?'],
    ['liriel', 'Yes. A woman gave me half of her soup. She had only the one bowl. You would have cried, before.'],
    ['azhira', 'I did cry. I cried until there was nothing left but the sum of it. They cannot be mended, Liriel.'],
    ['liriel', 'Nobody asked you to mend them. We were asked to love them. Please. Do not make me lift this.'],
    ['azhira', 'You will have to. I taught you how.'],
  ], { music: 'boss' }),
  talk('stage15_sisters', [
    [null, 'Liriel has caught her before she reaches the ground. For a while there are only feathers, and snow coming down on them.'],
    ['azhira', 'Is it you? It has got so quiet. I can hear only one of them. Somebody is... humming?'],
    ['liriel', 'That is a cook. He always does it. He is quite bad at it.'],
    ['azhira', 'It is lovely...'],
    ['liriel', 'Thank you for letting me hold her, {leader}. People will tell this wrongly later on. Tell them that she came because she had heard them crying.'],
  ], { music: 'sorrow' }),
  talk('stage15_won', [
    [null, 'The snow has stopped. Her army stands about on the hill, and nobody has asked them any question. They do not know what to do with their hands.'],
    ['aldous_fenn', 'Go home. All of you. Put a log on the fire. That is an order, if you need one.'],
    ['osmer', 'She spoke of the ones below, and of Malvern. {leader}, I have hoped all my life that that was only an old story.'],
  ], { music: 'sorrow' }),
  talk('stage15_cloak', [
    [null, 'The keeper of the throne room has something over her arm: a cloak of white sealskin, as light as breath.'],
    [null, '"It was made for her, and she never wore it. No frost goes through it. Somebody should be warm in it," she says. "Somebody who came such a long way."'],
  ]),
  ask('stage15_medallion', [
    [null, 'The hall is empty, but for a man with a sack. He is not in the least embarrassed. "A colleague!" he says. "I have heard so much about you."'],
    [null, '"There is a medallion here that everybody believes is lost. It could go on being lost, in your pocket. Halves?"'],
  ], [
    { id: 'yes', text: 'Hand it over.', effects: [{ type: 'flag', flag: 'stage15_medallion', value: true }, { type: 'reputation', amount: -3 }, { type: 'item', itemId: 'lost_medallion', count: 1 }], lines: [
      [null, 'He counts his candlesticks and goes, whistling. Outside, people have seen the two of you together.']] },
    { id: 'no', text: 'Put it back.', lines: [[null, '"Back where?" he says. "It is lost." When you look round, he is, too.']] },
  ]),
  talk('stage15_jade', [
    [null, 'The oldest of the priests reads the tablet, and then reads it again without his glasses, to be certain.'],
    [null, 'From a box that is mostly wool he takes a green stone. "Jade. It belonged to the seventh of them. She walked here, it is written, in sandals. We think of that on bad days."'],
  ]),
];
