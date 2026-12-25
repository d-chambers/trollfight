// Pell's reading. `points` (per leader type) belongs to the Systems Designer; question and answer ids are stable.
export const questionnaire = [
  {
    id: 'step', card: 'hermit',
    text: "The bridge has a loose step. Everyone knows about it. Nobody has fixed it. It's your bridge now.",
    answers: [
      { id: 'fix', text: 'Fix it tonight, and tell nobody.', points: {} },
      { id: 'rota', text: 'Draw up a rota.', points: {} },
      { id: 'story', text: 'Leave it. It teaches people to look down.', points: {} },
      { id: 'dare', text: 'Jump on it until it breaks properly.', points: {} },
    ],
  },
  {
    id: 'stranger', card: 'moon',
    text: "Sleet, middle of the night. There's a stranger at the door with no pennies, and a knife he thinks you haven't seen.",
    answers: [
      { id: 'feed', text: 'Give him soup. Then ask about the knife.', points: {} },
      { id: 'disarm', text: 'Take the knife. Then give him soup.', points: {} },
      { id: 'watch', text: 'Let him in, and stay awake.', points: {} },
      { id: 'refuse', text: 'Tell him where the next bridge is.', points: {} },
    ],
  },
  {
    id: 'ditch', card: 'justice',
    text: 'Two villages have fought over one ditch since before you were born. They want you to say whose it is.',
    answers: [
      { id: 'measure', text: 'Measure it, and write it down.', points: {} },
      { id: 'listen', text: 'Hear them out until they tire of it.', points: {} },
      { id: 'dig', text: 'Hand out spades. Dig a second ditch.', points: {} },
      { id: 'wrestle', text: 'Best of three falls. In the ditch.', points: {} },
    ],
  },
  {
    id: 'rope', card: 'hanged_man',
    text: "A barge goes over in the flood. You can reach one rope. There's four strangers on it. Your friend has hold of the other.",
    answers: [
      { id: 'near', text: 'Pull the rope you can reach.', points: {} },
      { id: 'friend', text: 'Go in after the other one.', points: {} },
      { id: 'shout', text: 'Shout until the whole village comes.', points: {} },
      { id: 'tie', text: 'Tie yours off, then run for the other.', points: {} },
    ],
  },
  {
    id: 'far_bank', card: 'star',
    text: "It's your watch. Somebody pale is standing on the far bank. They aren't doing any harm.",
    answers: [
      { id: 'cross', text: 'Go over and see who it is.', points: {} },
      { id: 'wake', text: 'Wake everybody up.', points: {} },
      { id: 'challenge', text: 'Stand on the bridge where they can see me.', points: {} },
      { id: 'wait', text: 'Keep them company from this side.', points: {} },
    ],
  },
  {
    id: 'finished', card: 'death',
    text: "Last one. It doesn't mean that. Everyone pulls that face. Something you loved is finished. What do you do with what's left of it?",
    answers: [
      { id: 'bury', text: 'Bury it, and say so out loud.', points: {} },
      { id: 'keep', text: 'Keep it where I can see it.', points: {} },
      { id: 'use', text: 'Make something useful out of it.', points: {} },
      { id: 'burn', text: 'Burn it, and sing.', points: {} },
    ],
  },
];
