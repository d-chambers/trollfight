// The wake at Mudwick Span. `opening` runs before the questionnaire, `departure` after it.
export const opening = {
  opening: {
    id: 'opening',
    start: 'open',
    background: 'bridge_night',
    music: 'dialogue',
    nodes: {
      open: { lines: [{ speaker: null, text: 'Mudwick Span. Rain, and one lamp lit.' }], next: 'table' },
      table: {
        background: 'kitchen_night',
        lines: [
          {
            speaker: null,
            text: 'Reeve Dunnock died on Tuesday. She had run the bridge for forty years, and been meaning to fix the step for thirty.',
          },
          { speaker: 'grumma', text: 'Forty years. Sit. Eat. She asked for you, at the end. She pointed, anyway.' },
          { speaker: 'dob', text: "It's onion. I've got it down as onion." },
          {
            speaker: 'pell',
            text: "New reeve, new cards. It's custom. Cards first, then the toll, so she gets to see who she's left it to.",
          },
          {
            speaker: 'pell',
            text: "Six questions. There aren't any wrong answers. There are some that I'd worry about.",
          },
        ],
      },
    },
  },
  departure: {
    id: 'departure',
    start: 'open',
    background: 'kitchen_night',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: "Drums. They're past Soakham. An hour, maybe less if they've mended the causeway.",
            mood: 'alarmed',
          },
          { speaker: 'hodd', text: 'The causeway is closed for repairs. I put up a notice.' },
          { speaker: 'nettle', text: "Then maybe they'll read it, Hodd." },
          { speaker: 'grumma', text: 'Enough. {leader}. Come here and stand where she can see you.' },
          {
            speaker: null,
            text: "Two pennies on the table, by Dunnock's hand. They are her own. She counted them out in spring, to save anyone the bother.",
          },
          {
            speaker: 'grumma',
            text: "Somebody has to say it. The one who says it is reeve. That's all the ceremony there is.",
          },
          {
            speaker: 'grumma',
            text: "And it has to be before those drums get here. You know what happens to folk nobody's paid up for.",
          },
          {
            speaker: 'pell',
            text: "They get up. In case that was one of those silences where someone's supposed to say it.",
          },
          {
            speaker: null,
            text: 'Dunnock taught you to tie a mooring knot. She made you do it two hundred times. She was right about the knot.',
          },
        ],
        choices: [
          {
            id: 'say',
            text: '"You\'re paid up. Cross over."',
            effects: [{ type: 'flag', flag: 'story_dunnock_paid', value: true }, { type: 'reputation', amount: 2 }],
            next: 'paid',
          },
          {
            id: 'wait',
            text: 'Say nothing. Not yet.',
            effects: [{ type: 'flag', flag: 'story_hesitated', value: true }],
            next: 'wait',
          },
        ],
      },
      wait: {
        lines: [
          {
            speaker: null,
            text: 'You stand there. The rain gets on with it. The drums are close enough now to have a rhythm.',
          },
          { speaker: null, text: "On the table, one of Dunnock's fingers moves. Then, after a while, another." },
          { speaker: 'pell', text: "Her hand moved. I'd like it noted that her hand moved.", mood: 'alarmed' },
          { speaker: 'grumma', text: "Look at me, not at her. I know. It's a rotten job. Say it anyway." },
        ],
        choices: [{ id: 'say', text: '"You\'re paid up. Cross over."', next: 'paid_late' }],
      },
      paid_late: {
        lines: [
          { speaker: null, text: 'The hand goes still.' },
          { speaker: 'grumma', text: "There. Everybody's late with their first one." },
        ],
        next: 'after',
      },
      paid: {
        lines: [
          { speaker: null, text: 'Nothing happens, which is how you know it worked.' },
          { speaker: 'grumma', text: "There. That's done, and done right." },
        ],
        next: 'after',
      },
      after: {
        effects: [{ type: 'dialogue', sceneId: 'departure_bridge' }],
        lines: [
          {
            speaker: null,
            text: 'She puts the pennies on a cord and the cord round your neck. Then she hands you the ladle, because that is the other half of the job.',
          },
          { speaker: 'grumma', text: 'Reeve {leader}. Have you eaten?' },
          { speaker: 'nettle', text: "They're on the bridge!" },
        ],
      },
    },
  },
  departure_bridge: {
    id: 'departure_bridge',
    start: 'open',
    background: 'bridge_parade',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: 'Out of the rain, in step, come people you have sold eels to.' },
          { speaker: 'hodd', text: 'Halt. The toll is two pennies each. There appear to be four hundred of you.' },
          {
            speaker: null,
            text: 'None of them halt. Behind the front rows somebody living, with a white strip at the wrist, calls out quite kindly.',
          },
          { speaker: 'parader', text: "Walk easy, friends! There's room. Nobody's left behind." },
          { speaker: 'nettle', text: "{leader}. We can't hold it. Not five of us and a pot." },
        ],
        choices: [
          { id: 'go', text: 'Off the bridge. Take the pot, leave the rest.', next: 'off' },
          {
            id: 'hold',
            text: 'Hold until the villagers are clear.',
            effects: [{ type: 'reputation', amount: 3 }],
            next: 'hold',
          },
        ],
      },
      hold: {
        lines: [
          {
            speaker: null,
            text: 'You hold for as long as it takes nineteen villagers, one goat and a wardrobe to reach the reeds.',
          },
          { speaker: 'hodd', text: 'I have the wardrobe down as a cart. We may want to discuss it later.' },
        ],
        next: 'go',
      },
      go: {
        effects: [{ type: 'dialogue', sceneId: 'departure_dawn' }],
        lines: [
          {
            speaker: null,
            text: 'You go down the bank and into the reeds. Behind you the drums cross the bridge without hurrying.',
          },
        ],
      },
      off: {
        lines: [
          { speaker: 'hodd', text: 'There are nineteen people still in those houses. I am only mentioning it.' },
          { speaker: null, text: 'Nobody answers him. Dob goes back for the pot.' },
        ],
        next: 'go',
      },
    },
  },
  departure_dawn: {
    id: 'departure_dawn',
    start: 'open',
    background: 'bridge_dawn',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'By morning the Parade has gone through and down the road. It left every door open. Half the beds in Mudwick are empty, and made.',
          },
          { speaker: 'dob', text: "I've got the pot! I went back for the pot. It's still warm!" },
          {
            speaker: 'grumma',
            text: "Dob Fennel is writing down every soup there is. Don't ask him how many. He'll tell you.",
          },
          { speaker: 'dob', text: 'Twenty-six.' },
          {
            speaker: 'nettle',
            text: 'They took six towns down the marsh in one week. We could take them back. Somebody should at least be rude to them about it.',
          },
          { speaker: 'hodd', text: 'The reeve decides. I will note that the bridge is currently not collecting.' },
          { speaker: null, text: 'Everybody is looking at you, except Grumma, who is looking at the footprints.' },
        ],
      },
    },
  },
};
