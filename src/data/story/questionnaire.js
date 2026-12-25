// Pell's reading. `points` (per leader type) belongs to the Systems Designer; question and answer ids are stable.
export const questionnaire = [
  {
    id: 'step', card: 'hermit',
    text: "The bridge has a loose step. Everyone knows about it. Nobody has fixed it. It's your bridge now.",
    answers: [
      { id: 'fix', text: 'Fix it tonight, and tell nobody.', points: { stone: 2, ember: 1 } },
      { id: 'rota', text: 'Draw up a rota.', points: { dusk: 2, stone: 1 } },
      { id: 'story', text: 'Leave it. It teaches people to look down.', points: { sky: 2, dusk: 1 } },
      { id: 'dare', text: 'Jump on it until it breaks properly.', points: { ember: 2, sky: 1 } },
    ],
  },
  {
    id: 'stranger', card: 'moon',
    text: "Sleet, middle of the night. There's a stranger at the door with no pennies, and a knife he thinks you haven't seen.",
    answers: [
      { id: 'feed', text: 'Give him soup. Then ask about the knife.', points: { stone: 2, sky: 1 } },
      { id: 'disarm', text: 'Take the knife. Then give him soup.', points: { ember: 2, stone: 1 } },
      { id: 'watch', text: 'Let him in, and stay awake.', points: { dusk: 2, ember: 1 } },
      { id: 'refuse', text: 'Tell him where the next bridge is.', points: { sky: 2, dusk: 1 } },
    ],
  },
  {
    id: 'ditch', card: 'justice',
    text: 'Two villages have fought over one ditch since before you were born. They want you to say whose it is.',
    answers: [
      { id: 'measure', text: 'Measure it, and write it down.', points: { stone: 2, dusk: 1 } },
      { id: 'listen', text: 'Hear them out until they tire of it.', points: { dusk: 2, sky: 1 } },
      { id: 'dig', text: 'Hand out spades. Dig a second ditch.', points: { sky: 2, ember: 1 } },
      { id: 'wrestle', text: 'Best of three falls. In the ditch.', points: { ember: 2, stone: 1 } },
    ],
  },
  {
    id: 'rope', card: 'hanged_man',
    text: "A barge goes over in the flood. You can reach one rope. There's four strangers on it. Your friend has hold of the other.",
    answers: [
      { id: 'near', text: 'Pull the rope you can reach.', points: { stone: 2, dusk: 1 } },
      { id: 'friend', text: 'Go in after the other one.', points: { sky: 2, ember: 1 } },
      { id: 'shout', text: 'Shout until the whole village comes.', points: { ember: 2, sky: 1 } },
      { id: 'tie', text: 'Tie yours off, then run for the other.', points: { dusk: 2, stone: 1 } },
    ],
  },
  {
    id: 'far_bank', card: 'star',
    text: "It's your watch. Somebody pale is standing on the far bank. They aren't doing any harm.",
    answers: [
      { id: 'cross', text: 'Go over and see who it is.', points: { sky: 2, ember: 1 } },
      { id: 'wake', text: 'Wake everybody up.', points: { ember: 2, sky: 1 } },
      { id: 'challenge', text: 'Stand on the bridge where they can see me.', points: { stone: 2, dusk: 1 } },
      { id: 'wait', text: 'Keep them company from this side.', points: { dusk: 2, stone: 1 } },
    ],
  },
  {
    id: 'finished', card: 'death',
    text: "Last one. It doesn't mean that. Everyone pulls that face. Something you loved is finished. What do you do with what's left of it?",
    answers: [
      { id: 'bury', text: 'Bury it, and say so out loud.', points: { stone: 2, sky: 1 } },
      { id: 'keep', text: 'Keep it where I can see it.', points: { dusk: 2, stone: 1 } },
      { id: 'use', text: 'Make something useful out of it.', points: { sky: 2, dusk: 1 } },
      { id: 'burn', text: 'Burn it, and sing.', points: { ember: 2, dusk: 1 } },
    ],
  },
];
