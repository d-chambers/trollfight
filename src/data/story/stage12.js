// The Vale of Three Rivers: Rosalind Hask, who has left her father's side, and Skarn, who was sent to fetch her back.
import { ask, talk } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const rosalindsRide = { type: 'squadJoins', squad: { id: 'rosalinds_ride', name: 'Rosalind\'s Ride', tactic: 'weak', members: [{ class: 'hellhound', level: 12, row: 0, col: 0 }, { character: 'rosalind_hask', level: 14, row: 1, col: 0, leader: true }, { class: 'hellhound', level: 12, row: 1, col: 1 }] } };

export const scenes = [
  talk('stage12_arrival', [
    ['aldous_fenn', 'Three valleys, and he can come down any of them. I should like it better if we had three heads.'],
    ['osmer', 'Skarn is not a soldier. He was sent here to hunt somebody, and the garrison was thrown in as a kindness. His people are at their best in the dark.'],
    ['aldous_fenn', 'Then we get there by daylight. A squad at Furnace Ford first, {leader}, and then up the valleys.'],
  ], { music: 'camp' }),
  ask('stage12_rosalind', [
    [null, 'She stands up when you come in. She has done it so quickly that the hound beside her stands up too.'],
    ['rosalind_hask', 'I am Rosalind Hask. Yes. That Hask. The high general of the Empire is my father, and I have ridden through half of it to get away from what he defends.'],
    ['rosalind_hask', 'He is a good man, and he does nothing, and people die of it. I have asked about you in every town. They say that you are different. Will you have me?'],
  ], [
    { id: 'yes', text: 'Be welcome, Rosalind.', effects: [reputation(5), rosalindsRide], lines: [
      ['rosalind_hask', 'Thank you. I brought my own hounds, and my own spear. The boots are my father\'s. I shall give them back when he deserves them.']] },
    { id: 'no', text: 'A Hask? No.', effects: [reputation(-5)], lines: [
      ['rosalind_hask', 'I see. I would not have trusted me either. I shall be here, if you think of a question you would like to ask me.']] },
  ]),
  talk('stage12_skarn_meets', [
    ['skarn', 'More of you. I was told that there would be a girl. Tall, fair, speaks as if everybody were listening. No?'],
    ['skarn', 'Then you are only in the way. Boys, the lamps.'],
  ], { music: 'boss' }),
  talk('stage12_skarn_and_leader', [
    ['skarn', 'The famous one. There is a price on you as well, you know. Not as high as hers. I hope that this does not hurt.'],
    ['leader', 'You burned an orchard because they would not bless your knives.'],
    ['skarn', 'It was a cold night. Boys, the lamps.'],
  ], { music: 'boss' }),
  talk('stage12_skarn_and_rosalind', [
    ['skarn', 'There she is! Lady Rosalind. Your father wants you home. He did not say in how many pieces, but I think that he meant one.'],
    ['rosalind_hask', 'My father did not send you, Skarn. He would not let you clean his stable. Whose errand is it?'],
    ['skarn', 'The old man\'s. Malvern\'s. He thinks that a daughter is a useful thing to have in a drawer.'],
    ['rosalind_hask', 'Then he will have to do without. Hounds, up!'],
  ], { music: 'boss' }),
  talk('stage12_won', [
    ['skarn', 'It is... still light. That is not fair...'],
    [null, 'The last of the lamps goes out by itself. Down in the three valleys, people begin to unbar their shutters, although it is not yet evening.'],
    ['osmer', 'Beyond the ridge lies Marrowick, the richest duchy of the Empire. The man who rules it has never done a day\'s work, nor missed a meal. I can hardly wait to introduce you.'],
  ], { music: 'victory' }),
];
