// The Standing Court. `story_end` is set in finale_outro and picks the ending.
export const finale = {
  finale_intro: {
    id: 'finale_intro',
    start: 'open',
    background: 'standing_court',
    music: 'finale',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The Standing Court is one great hall with no chairs in it. Eleven hundred trolls stand there in rows, with old frost in their hair.',
          },
          { speaker: 'prim', text: "Please keep your voices down. He's in the K's." },
          {
            speaker: null,
            text: 'A narrow troll in white is beside you, with an hourglass on a chain. They look as if they have never once been warm.',
          },
          {
            speaker: 'prim',
            text: "Prim. I keep the hour. When the sand's down I touch his sleeve, and he begins again. He hasn't slept, you see. I see to it that he hasn't slept.",
          },
          { speaker: 'hodd', text: 'For how long?' },
          { speaker: 'prim', text: 'Eleven years, for me. There was somebody before.' },
          { speaker: null, text: 'Third row, a little way along, there is a gap. Everybody has left room for it.' },
          {
            speaker: 'prim',
            text: "Perrin Slate. He coughed. Only once, in the middle of the name. He doesn't cough now.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_rush_refused' }, next: 'rush_here' },
        ],
        next: 'stand',
      },
      class: {
        lines: [
          {
            speaker: 'nettle',
            text: "{leader}. By the door. That's Tilly's lot. They've walked all the way here. They're still in order of height.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_rush_refused' }, next: 'rush_here' }],
        next: 'stand',
      },
      rush_here: {
        lines: [
          {
            speaker: null,
            text: "One of the drummers along the wall is looking straight ahead, very hard. Nettle has seen him. She doesn't wave.",
          },
        ],
        next: 'stand',
      },
      stand: {
        lines: [
          {
            speaker: 'prim',
            text: "I'm not a soldier. But if you go in there, he'll stop reading to say hello to you. He's so polite. And they'll all lie down.",
          },
        ],
        choices: [
          {
            id: 'sleep',
            text: 'When did you last sleep, Prim?',
            effects: [{ type: 'flag', flag: 'story_kind_to_prim', value: true }],
            next: 'sleep',
          },
          { id: 'stand', text: 'Let us past.', next: 'stand2' },
        ],
      },
      sleep: {
        lines: [{ speaker: 'prim', text: "That's not... I have the glass to watch. That's a very odd thing to ask." }],
        next: 'stand2',
      },
      stand2: { lines: [{ speaker: 'prim', text: "So I can't have you go in. You do see. It's ten to the hour." }] },
    },
  },
  finale_prim: {
    id: 'finale_prim',
    start: 'open',
    background: 'standing_court',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The hourglass has gone over. Prim is kneeling in the sand, trying to put it back by the handful.',
          },
          {
            speaker: 'prim',
            text: "What time is it? No. I know what time it is. He's six minutes late. He's never been late.",
            mood: 'alarmed',
          },
          { speaker: null, text: "You realise that you can't hear anyone reading." },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_kind_to_prim' }, next: 'kind' }],
      },
      kind: {
        lines: [
          {
            speaker: 'prim',
            text: "You asked when I last slept. I've been trying to remember. I think that it was a Thursday.",
          },
        ],
      },
    },
  },
  finale_king: {
    id: 'finale_king',
    start: 'open',
    background: 'standing_court',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'He is very tall and very white, and he is leaning on the wall. A strip of paper as long as a road is wound round one arm.',
          },
          { speaker: null, text: 'He marks his place with a thumb.' },
          { speaker: 'white_king', text: "{leader}, of Mudwick Span. I'm sorry about Dunnock. Was it quick?" },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_hesitated' }, next: 'hes' }],
        next: 'paid',
      },
      hes: {
        lines: [
          {
            speaker: 'white_king',
            text: "You waited, with her. I heard. It's no shame. It's the most natural thing there is, to wait.",
          },
        ],
        next: 'grumma',
      },
      paid: {
        lines: [{ speaker: 'white_king', text: "You said it straight off. I heard. I've often wondered how that's done." }],
        next: 'grumma',
      },
      grumma: {
        lines: [
          { speaker: 'grumma', text: 'You look dreadful, Osk.' },
          { speaker: 'white_king', text: "Grumma Sedge. How's the knee?" },
          { speaker: 'grumma', text: "It's the other one now. Where's my boy?" },
          { speaker: 'white_king', text: "Fourth row, on the end. He's very good. He's never missed." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_dob_called' },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'dob',
          },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
        ],
        next: 'count',
      },
      linnet: {
        lines: [
          { speaker: 'linnet', text: 'Osk. I mind.' },
          { speaker: 'white_king', text: 'You... Linnet, you should have said.' },
          { speaker: 'linnet', text: 'Yes. I have been trying to get hold of the word.' },
          {
            speaker: null,
            text: "He looks at her for some time. You think that he might sit down. Then, in the front row, somebody's head begins to nod.",
          },
          { speaker: 'white_king', text: "Not now. Please. I'm late. I'm so sorry, Linnet Rook, not now." },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_dob_called' },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'dob',
          },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
        ],
        next: 'count',
      },
      dob: {
        lines: [
          {
            speaker: 'white_king',
            text: 'And that\'s Dob Fennel you have with you. "Here," he said. Wasn\'t it? Isn\'t it the loveliest word?',
          },
          { speaker: 'white_king', text: "Then I needn't explain any of this to you." },
        ],
        next: 'count',
      },
      harvest: {
        lines: [
          {
            speaker: 'white_king',
            text: "You left Jonas his pickers. Just until the crop's in. That was kind. That's all it is, you know. It's just until.",
          },
        ],
        next: 'count',
      },
      count: {
        lines: [
          {
            speaker: 'white_king',
            text: 'How many have you lost, since the bridge? You know the number. Everyone who does this knows the number.',
          },
        ],
        choices: [
          {
            id: 'tell',
            text: 'Tell him. All of them, by name.',
            effects: [{ type: 'unit', scope: 'leader', change: { alignment: 2 } }],
            next: 'tell',
          },
          { id: 'yours', text: 'How many have you kept?', next: 'yours' },
          { id: 'enough', text: "It's enough, Osk. Put it down.", next: 'enough' },
        ],
      },
      tell: {
        lines: [
          {
            speaker: null,
            text: 'You say them. It takes less time than you would like. He listens to each one the way other people listen to music.',
          },
          { speaker: 'white_king', text: "You needn't have. Any of them. I could teach you in an afternoon." },
        ],
        next: 'fight',
      },
      yours: {
        lines: [
          {
            speaker: 'white_king',
            text: 'Forty-one thousand and nine. I can do the first eleven hundred without the paper.',
          },
          {
            speaker: 'white_king',
            text: "You think I don't see they've gone quiet. I see it. I think, if I only read it better.",
          },
        ],
        next: 'fight',
      },
      enough: {
        lines: [{ speaker: 'white_king', text: "That's what I'd say, if it was somebody else. I'd be very sure of it." }],
        next: 'fight',
      },
      fight: {
        lines: [
          {
            speaker: 'white_king',
            text: "It's four minutes to the next. I can't stop for you, {leader}. I can't stop for anyone. Arlo Adder. Bette Adder. Tam Ashby...",
          },
        ],
      },
    },
  },
  finale_outro: {
    id: 'finale_outro',
    start: 'open',
    background: 'standing_court',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "He's on one knee. The paper has gone right across the floor, and he is following it with one finger, and still reading.",
          },
          { speaker: 'white_king', text: 'Maud Saddler. Ivo Salt. Hester... Hester...' },
          { speaker: null, text: 'He has run out of breath. All down the hall, heads begin to droop.' },
          {
            speaker: 'white_king',
            text: "Somebody has to take the hour. I can't seem to. It's only an hour. Would you mind?",
          },
          { speaker: null, text: 'The paper is by your foot. The next name is Wick Sedge.' },
        ],
        branches: [{ when: { type: 'reputation', max: 29 }, next: 'alone' }],
        next: 'choose',
      },
      alone: {
        lines: [
          {
            speaker: null,
            text: "You look round for the others. They're by the door. They have stood a little further off from you each day. You had put it down to the cold.",
          },
        ],
        next: 'choose',
      },
      choose: {
        lines: [{ speaker: null, text: 'The hour is due.' }],
        choices: [
          {
            id: 'hearth',
            text: 'Ask everyone to help you read them out.',
            when: {
              type: 'all',
              of: [
                { type: 'reputation', min: 60 },
                { type: 'leaderAlignment', min: 35 },
                { type: 'flag', flag: 'story_dob_paid' },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_end', value: 'hearth' }],
            next: 'hearth',
          },
          {
            id: 'try',
            text: 'Ask everyone to help you read them out.',
            when: {
              type: 'any',
              of: [
                { type: 'reputation', max: 59 },
                { type: 'leaderAlignment', max: 34 },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'try',
          },
          {
            id: 'crown',
            text: 'Read the next name. Just this hour.',
            effects: [{ type: 'flag', flag: 'story_end', value: 'crown' }],
            next: 'crown',
          },
          {
            id: 'ashes',
            text: 'Tear the paper.',
            effects: [{ type: 'flag', flag: 'story_end', value: 'ashes' }],
            next: 'ashes',
          },
        ],
      },
      try: {
        lines: [{ speaker: null, text: 'You turn round to ask them.' }],
        branches: [{ when: { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } }, next: 'try_dob' }],
        next: 'try_nobody',
      },
      try_dob: {
        lines: [
          {
            speaker: null,
            text: "Dob is standing at your shoulder with the pot. You can't very well ask them for theirs.",
          },
        ],
        next: 'choose2',
      },
      try_nobody: {
        lines: [
          {
            speaker: null,
            text: 'It goes round the hall and comes back. You left towns behind you all the way up from the marsh. Nobody has followed you from any of them.',
          },
        ],
        next: 'choose2',
      },
      choose2: {
        lines: [
          {
            speaker: null,
            text: "Eleven hundred names, and forty thousand after that. One troll can't pay up for all of them. The heads are going down.",
          },
        ],
        choices: [
          {
            id: 'crown',
            text: 'Read the next name. Just this hour.',
            effects: [{ type: 'flag', flag: 'story_end', value: 'crown' }],
            next: 'crown',
          },
          {
            id: 'ashes',
            text: 'Tear the paper.',
            effects: [{ type: 'flag', flag: 'story_end', value: 'ashes' }],
            next: 'ashes',
          },
        ],
      },
      hearth: { lines: [{ speaker: 'grumma', text: "I'll do that one. That one's mine." }] },
      crown: {
        lines: [
          {
            speaker: null,
            text: 'You pick it up. It\'s lighter than you expected. "Wick Sedge," you say, and a small voice in the fourth row says, "Here."',
          },
        ],
      },
      ashes: { lines: [{ speaker: null, text: 'It is only paper. It has been folded so often that it tears like cloth.' }] },
    },
  },
};
