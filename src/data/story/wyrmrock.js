// Wyrmrock: one stage that is a whole game.
import { talk } from './say.js';

export const scenes = [
  talk('wyrmrock_intro', [
    [null, 'In the south there is a rock where the old dragons go to die. For a week now they have been coming back from it.'],
    [null, 'Silvane of the clay is up there, the best maker of puppets in the Empire. She has grown tired of clay.'],
    [null, 'You are {leader}, and your people have wintered together. They are the best you will ever lead. You have three days, and the tide.'],
  ], { music: 'camp' }),
  talk('wyrmrock_boss', [
    ['silvane', 'Hush. They are asleep, and I have only just worked out how they breathe.'],
    ['silvane', 'A golem lasts a hundred years. I thought that was long, until I met something that remembered the sea being made.'],
    ['silvane', 'I do not want to rule anybody. I only want to keep one. You would not understand. Nobody who brings an army up a mountain ever does.'],
  ], { music: 'boss' }),
  talk('wyrmrock_won', [
    ['silvane', 'You have broken all of it. Well. It was only clay. Leave the eggs alone. The third one is nearly ready.'],
    [null, 'She goes down to the beach by herself, and nobody stops her. Above the rock the great wings open, one pair after another, like sails.'],
  ], { music: 'victory' }),
  talk('wyrmrock_sword', [
    [null, 'The shrine keepers lead you between the eggs on tiptoe. A broad bright sword stands at the back. It has been used to prop a shutter.'],
    [null, '"The Hill Splitter," they whisper. "It made the valley. Take it out quietly, please."'],
  ]),
];
