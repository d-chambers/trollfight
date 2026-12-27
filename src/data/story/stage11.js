// The Long Spit: General Hale, who is right about everything but the side he is on, and what the ice and its people give away.
import { ask, talk } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const sellRose = (price) => [{ type: 'takeItem', itemId: 'moon_rose' }, { type: 'gold', amount: price }];

export const scenes = [
  talk('stage11_arrival', [
    ['aldous_fenn', 'The Long Spit. I was here once, as a young man. I did not get warm again until I was thirty.'],
    ['osmer', 'Osric Hale commands. The Empress has four generals, and he is the one whose soldiers write home about him. Do not expect the towns to hate him.'],
    ['aldous_fenn', 'One road up, and a fork at Threeways. But he has squads that can cross those peaks, {leader}. Watch the chapel on the Spine, and the towns beyond it.'],
  ], { music: 'camp' }),
  talk('stage11_gift_light', [
    [null, 'The moot of the town stands up as you come in. An old woman hangs a green pendant round your neck, a leaf that has never dried.'],
    [null, '"From the first forest," she says. "It goes to whoever leaves a place better than it was. It has been in a drawer for a long time."'],
  ]),
  talk('stage11_gift', [
    [null, 'The moot has argued about you all night. In the end they bring out a small harp with five strings.'],
    [null, '"Rats follow it," says the eldest. "People too, some of them. We have heard good of you, and less good. Be careful who follows you, that is all."'],
  ]),
  talk('stage11_gift_dark', [
    [null, 'Nobody meets your eye. On the table stands a little squat idol, wrapped in three cloths. They push it over to you with a stick.'],
    [null, '"It brings sickness to the house where it stands," somebody says. "We thought that you would be the right owner."'],
  ]),
  talk('stage11_hale_meets', [
    ['osric_hale', 'You have marched a long way in bad weather, and your people are still in good order. My compliments to your commander.'],
    ['osric_hale', 'I shall fight you with everything I have. I tell you now, so that nobody is offended afterwards.'],
  ], { music: 'boss' }),
  talk('stage11_hale_and_leader', [
    ['osric_hale', 'So you are the one. I have read the reports, and I believed about half. The better half, I see now.'],
    ['osric_hale', 'You think that I serve a tyrant. She was a girl when I swore to her, {leader}, and she was afraid. Somebody ought to stay who remembers that.'],
    ['leader', 'She could still be stopped by one who loved her.'],
    ['osric_hale', 'I have tried that. This is what is left. Come.'],
  ], { music: 'boss' }),
  talk('stage11_hale_and_dray', [
    ['osric_hale', 'Casimir! They told me that you were dead. Then they told me not to ask.'],
    ['casimir_dray', 'I was in a cell, Osric. She put me there because I asked about Malvern. Come away from this. You know what she has become.'],
    ['osric_hale', 'I know it better than you do. If I go, my men will stand alone when the punishment comes. One of us had to be free. I am glad that it is you.'],
    ['casimir_dray', 'You always did take the cold watch.'],
    ['osric_hale', 'And you always came to relieve me too late. Guard yourself, old friend.'],
  ], { music: 'boss' }),
  talk('stage11_won', [
    ['osric_hale', 'Well fought. No, leave the bandage... Look to my men. They only did what I asked.'],
    ['osric_hale', 'Malvern stands behind her chair and whispers. Whatever you do in the capital... do not turn your back on the old man.'],
    [null, 'Four hundred soldiers of the Empire stand in the snow with their helmets off. Nobody has given the order.'],
    ['osmer', 'The White Reach lies to the east, and south of it the fen that nobody talks about. We may choose, {leader}. I wish I could say that one of them is pleasant.'],
  ], { music: 'victory' }),
  talk('stage11_long_regret', [
    [null, 'Casimir Dray stays behind at the grave. When he comes back, he is carrying a second sword.'],
    ['casimir_dray', 'His squire gave it to me. It has a sad name and a very good edge. He would want it to go on working. Take it, {leader}. I could not lift it without talking to it.'],
  ], { music: 'victory' }),
  ask('stage11_moon_rose', [
    [null, 'A man in a fine grey coat comes over the ice, slipping only a little. He does not look at your face. He looks at your pack.'],
    [null, '"The Moon Rose. You do have it. The bud that fell and turned to stone. Fifty thousand, here, in good coin. I should hate to have to tell people that you were unreasonable."'],
  ], [
    { id: 'sell', text: 'Fifty thousand. Done.', effects: [...sellRose(50000), reputation(-3)], lines: [
      [null, 'He counts it out on a barrel. The people of Rimewell watch the money, and then they watch you.']] },
    { id: 'less', text: 'Half, and half for the town.', effects: sellRose(25000), lines: [
      [null, 'He is surprised, and pays both halves. That winter Rimewell buys glass for all its windows.']] },
    { id: 'no', text: 'It is not for sale.', effects: [reputation(-6)], lines: [
      [null, '"As you like," he says. By evening he has told the whole coast what sort of person you are.']] },
  ]),
  talk('stage11_goblet', [
    [null, 'Hale\'s steward has kept the keys. "The general had no use for this," he says, and unwraps a heavy goblet of gold, all grapes and lions.'],
    [null, '"A gift from the Empress. He drank water from tin. People do not quite know what to make of you, commander, and nor do I. Perhaps you are the one to use it."'],
  ]),
];
