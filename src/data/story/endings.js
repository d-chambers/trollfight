// The three endings.
export const endings = {
  ending_hearth: {
    id: 'ending_hearth',
    start: 'open',
    background: 'court_roll',
    music: 'ending_hearth',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'grumma',
            text: "Wick Sedge. It's your mum. You're paid up, love. Cross over. Mind the step.",
            or: {
              speaker: null,
              text: '"Wick Sedge. Your mum sent me. You\'re paid up, love. Cross over. Mind the step."',
            },
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'hers' }],
        next: 'gap',
      },
      queue: {
        background: 'court_queue',
        lines: [
          {
            speaker: null,
            text: 'They come up the white road all that day and the next, from Soakham and Hollowell and Coldkettle. They have brought names, and sandwiches.',
          },
          {
            speaker: 'hodd',
            text: 'One line, please. Have your names ready. There is no charge.',
            or: { speaker: null, text: "There's one line. A notice says that there is no charge." },
          },
          {
            speaker: 'hodd',
            text: 'I will say that again, as several of you have your purses out. There is no charge.',
            or: {
              speaker: null,
              text: 'Underneath, somebody has added that this means you. Several of them have their purses out anyway.',
            },
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_pennies_carried' }, next: 'pennies' },
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'hat' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_kept', is: 1 },
                { type: 'flag', flag: 'story_kept', is: 2 },
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'yours',
          },
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          { when: { type: 'flag', flag: 'story_marrable_banished' }, next: 'marrable2' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      marrable2: {
        lines: [
          {
            speaker: null,
            text: "At the back of the line is a troll with chalk on her cloak, who isn't sure she is allowed. Somebody finds her a page to read.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'bo' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      marrable: {
        lines: [
          {
            speaker: null,
            text: "Miss Marrable takes the M's to the P's. She reads clearly, and does not hurry, and gives everybody their full name.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'bo' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      bo: {
        lines: [
          {
            speaker: null,
            text: 'On the second day she stands in front of seven children by the door, and does them herself, as a register. Bo gives her the pencil.',
          },
        ],
        next: 'rush',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
      },
      rush: {
        lines: [{ speaker: null, text: 'By the third day it is mostly the ones who were hardest to come and do.' }],
        branches: [
          { when: { type: 'flag', flag: 'story_helped_courier' }, next: 'boy' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'ground',
          },
        ],
        next: 'row',
      },
      boy: {
        lines: [
          {
            speaker: null,
            text: "There's a boy in the line with a healed hole in his side. He has his mother by the hand. He has asked for Grumma, if she isn't busy.",
          },
        ],
        next: 'row',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'ground',
          },
        ],
      },
      rush_down: {
        lines: [
          { speaker: null, text: 'Nettle has been looking along the third row since the first morning.' },
          {
            speaker: null,
            text: 'The last of the drummers has a face like hers. She holds out her hand, and he gives her the sticks.',
          },
          { speaker: 'nettle', text: "Dad's in the third row. Come on. We'll do it together. You do both parts." },
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      father: {
        lines: [
          { speaker: null, text: 'Nettle has been looking along the third row since the first morning.' },
          {
            speaker: 'nettle',
            text: "Aldous Crake. Dad. We've come to do it properly. Rush, you start. No, you start, I can't.",
          },
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      linnet_go: {
        lines: [
          { speaker: 'linnet', text: 'Osk. Say mine. You started it.' },
          {
            speaker: null,
            text: 'It takes him longer than all the rest. When it is done he folds her coat, sleeves in, the way you do for somebody coming back.',
          },
        ],
        next: 'last',
        branches: [{ when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' }],
      },
      last: {
        background: 'court_last_night',
        lines: [
          {
            speaker: null,
            text: "On the third night there's no one left standing but the living. Osk Underspan is sitting on the floor with the end of the paper in his lap.",
          },
          { speaker: 'white_king', text: 'I never put myself down. It seemed like cheating.' },
          {
            speaker: 'white_king',
            text: "I'm only very late to bed. Do you think that one of you might stay until I've gone off?",
          },
          { speaker: 'ottoline', text: "Shift over, then. I'm still angry with you.", or: null },
          { speaker: 'grumma', text: "I'll stop up. I'm up anyway. It's the knee.", or: null },
          {
            speaker: null,
            text: 'You stay. He says a few of the names, not in any order. Some time before light he stops.',
          },
        ],
        choices: [{ id: 'say', text: '"Osk Underspan. You\'re paid up. Cross over."', next: 'say' }],
      },
      say: {
        background: 'court_empty_dawn',
        effects: [{ type: 'dialogue', sceneId: 'ending_hearth_home' }],
        lines: [
          {
            speaker: null,
            text: "You put Dunnock's two pennies on the step. It seems the right place. Nobody ever did pay him.",
          },
        ],
      },
      pennies: {
        lines: [
          {
            speaker: null,
            text: "There's a penny for each of the first line, with the right name on it. Prim gives them out. It turns out that Prim knows every face.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'hat' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_kept', is: 1 },
                { type: 'flag', flag: 'story_kept', is: 2 },
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'yours',
          },
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          { when: { type: 'flag', flag: 'story_marrable_banished' }, next: 'marrable2' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      hat: {
        lines: [
          {
            speaker: null,
            text: 'They run short of pennies on the first morning. Somebody sends a helmet down the line. It comes back full, and goes round again.',
          },
        ],
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_kept', is: 1 },
                { type: 'flag', flag: 'story_kept', is: 2 },
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'yours',
          },
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          { when: { type: 'flag', flag: 'story_marrable_banished' }, next: 'marrable2' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      yours: {
        lines: [
          {
            speaker: null,
            text: 'Some of the names are yours to bring. You stand in the line for them like anybody else, and nobody lets you go in front.',
          },
        ],
        next: 'rush',
        branches: [
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          { when: { type: 'flag', flag: 'story_marrable_banished' }, next: 'marrable2' },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
      },
      hers: {
        lines: [
          {
            speaker: null,
            text: "There's a gap on the end of the fourth row. She looks at it. Then she holds the paper out at arm's length, and reads you the next.",
          },
        ],
        next: 'queue',
      },
      gap: {
        lines: [
          {
            speaker: null,
            text: "There's a gap on the end of the fourth row. You look at it for a while. Then somebody takes the paper out of your hand, and reads the next.",
          },
        ],
        next: 'queue',
      },
      crew: {
        lines: [
          {
            speaker: 'mump',
            text: "I've made some chairs. There's no bill. Don't look at me like that. It's a hall, and there wasn't one chair in it.",
            or: null,
          },
          {
            speaker: 'tansy',
            text: "I've put the big one across the doorway. She keeps the draught off the queue. She thinks they've all come to see her.",
            or: null,
          },
          {
            speaker: 'sib',
            text: "That's Corrie Fenn's mum, by the pillar. I've brought his hat. I'll just stand near her until she sees it.",
            or: null,
          },
          {
            speaker: 'mags',
            text: "I've put it all back. Every button. There was a queue. Nobody's ever queued up for me before.",
            or: null,
          },
        ],
        next: 'rush',
        branches: [
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'rope' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
      },
      ground: {
        lines: [
          {
            speaker: 'isk',
            text: "The ground isn't iron. It only wants asking. Eleven hundred good square ones, and for once I've had help.",
            or: null,
          },
          { speaker: 'olm', text: 'No drums. Good. I hold door. Then bed.', or: null },
        ],
        next: 'row',
      },
      row: {
        lines: [{ speaker: null, text: 'Along the wall the drummers have laid down their sticks, one after another.' }],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
              ],
            },
            next: 'rush_down',
          },
          { when: { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } }, next: 'rush_alone' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_father_paid' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
              ],
            },
            next: 'father',
          },
          { when: { type: 'not', of: { type: 'flag', flag: 'story_father_paid' } }, next: 'father_you' },
          { when: { type: 'hasCharacter', characterId: 'rush', alive: true }, next: 'drums' },
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      rush_alone: {
        lines: [
          {
            speaker: null,
            text: 'The last of them is Rush Crake. He goes over to the third row, to an old troll there, and says it by himself. He does both parts.',
          },
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      father_you: {
        lines: [
          { speaker: null, text: 'Nettle has been looking along the third row since the first morning.' },
          {
            speaker: 'nettle',
            text: "Aldous Crake. Dad. Rush can't be here, so I'm doing both parts. He's told me how his goes.",
            or: { speaker: null, text: "There's a Crake in that row. You do it for his children, slowly, and in full." },
          },
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      drums: {
        lines: [
          {
            speaker: 'rush',
            text: "I knew what every one of them played, and I never knew their names. So I've been round and asked.",
          },
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_linnet_sent' }, { type: 'flag', flag: 'side3_stone' }] },
            next: 'linnet_first',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' },
        ],
        next: 'last',
      },
      linnet_first: {
        lines: [
          { speaker: 'linnet', text: 'Osk. Say mine. I started it.' },
          {
            speaker: null,
            text: 'It takes him longer than all the rest. When it is done he folds her coat, sleeves in, the way you do for somebody coming back.',
          },
        ],
        next: 'last',
        branches: [{ when: { type: 'flag', flag: 'side3_leave' }, next: 'last_soup' }],
      },
      last_soup: {
        background: 'court_last_night',
        lines: [
          {
            speaker: null,
            text: "On the third night there's no one left standing but the living. Osk Underspan is sitting on the floor with the end of the paper in his lap.",
          },
          { speaker: 'white_king', text: 'I never put myself down. It seemed like cheating.' },
          { speaker: 'white_king', text: 'Linnet was breathing, that first night. I saw it. I never told anybody.' },
          {
            speaker: 'grumma',
            text: 'I know, love. I took her soup.',
            or: { speaker: null, text: 'You know. You stood in front of the stone, and left it facing the wall.' },
          },
          {
            speaker: 'white_king',
            text: "I'm only very late to bed. Do you think that one of you might stay until I've gone off?",
          },
          { speaker: 'ottoline', text: "Shift over, then. I'm still angry with you.", or: null },
          { speaker: 'grumma', text: "I'll stop up. I'm up anyway. It's the knee.", or: null },
          {
            speaker: null,
            text: 'You stay. He says a few of the names, not in any order. Some time before light he stops.',
          },
        ],
        choices: [{ id: 'say', text: '"Osk Underspan. You\'re paid up. Cross over."', next: 'say' }],
      },
      rope: {
        lines: [
          {
            speaker: null,
            text: 'The marsh has brought a rope, with a knot in it for each of theirs. They say a name, and undo one, and hand it along.',
          },
          {
            speaker: null,
            text: "Some of the knots are yours. They come undone at one pull. It's what they were for.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' },
        ],
        next: 'rush',
      },
      copies: {
        lines: [
          {
            speaker: 'hodd',
            text: 'These last are from the fair. They are my own copies. I should like to read them myself, if nobody objects.',
            or: {
              speaker: null,
              text: "The last bundle is from the fair, in Hodd's hand. It is kept by, for him to read when he is up.",
            },
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'side2_burned' }, next: 'unlisted' }],
        next: 'rush',
      },
      unlisted: {
        lines: [
          {
            speaker: null,
            text: 'There are a few that nobody has down on any paper now. People stand and look at them, and go and fetch somebody else to look.',
          },
        ],
        next: 'rush',
      },
    },
  },
  ending_hearth_home: {
    id: 'ending_hearth_home',
    start: 'open',
    background: 'bridge_spring',
    music: 'ending_hearth',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Mudwick Span, in spring. It was a thin winter, and people carried sacks uphill to one another and complained about it the whole way.',
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'home_kept' },
          {
            when: {
              type: 'any',
              of: [
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'tansy' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'tansy', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'isk' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'isk', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'mump' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'mump', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'rush' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'rush', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'ottoline' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'ottoline', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'olm' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'olm', alive: true } },
                  ],
                },
              ],
            },
            next: 'mended',
          },
        ],
        next: 'home2',
      },
      home_kept: {
        lines: [
          {
            speaker: null,
            text: "Harrow's pickers were the last. You went back for that yourself, and he had already taken his hat off.",
          },
        ],
        next: 'home2',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'tansy' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'tansy', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'isk' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'isk', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'mump' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'mump', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'rush' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'rush', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'ottoline' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'ottoline', alive: true } },
                  ],
                },
                {
                  type: 'all',
                  of: [
                    { type: 'hasCharacter', characterId: 'olm' },
                    { type: 'not', of: { type: 'hasCharacter', characterId: 'olm', alive: true } },
                  ],
                },
              ],
            },
            next: 'mended',
          },
        ],
      },
      home2: {
        lines: [
          {
            speaker: 'hodd',
            text: 'The Paraders wish to know if they may cross. They have no pennies. They say that they do not know where they are going.',
          },
          { speaker: 'grumma', text: 'Have they eaten?' },
          { speaker: 'hodd', text: 'I will put them down as guests.' },
          { speaker: 'nettle', text: "Somebody still hasn't fixed this step!" },
          { speaker: 'pell', text: "I did a card for the spring. It's blank. I've decided to be pleased about it." },
          {
            speaker: null,
            text: 'Over the hearth is a list of soups, with the spelling corrected. Someone has added a line. "29. Turnip. Made by everyone. Too much salt."',
          },
          { speaker: 'grumma', text: "Reeve. It's going cold. Sit. Eat." },
        ],
      },
      mended: {
        lines: [
          {
            speaker: null,
            text: 'The last of those who were laid out are on their feet again. The temples have not sent anybody a bill.',
          },
        ],
        next: 'home2',
      },
    },
  },
  ending_crown: {
    id: 'ending_crown',
    start: 'open',
    background: 'standing_court',
    music: 'ending_crown',
    nodes: {
      open: {
        background: 'court_crown',
        lines: [
          {
            speaker: null,
            text: '"Ada Smee," you say. "Here." It isn\'t difficult. You had thought that it would be difficult.',
          },
          { speaker: 'white_king', text: "Just this hour, then. Thank you. That's so kind." },
          {
            speaker: null,
            text: 'He has put his head down on his arm. By the end of the column he is asleep. You read more softly, so as not to wake him.',
          },
          {
            speaker: null,
            text: "It's a good voice for it, yours. All down the hall, they stand a little straighter.",
          },
          {
            speaker: 'nettle',
            text: "{leader}? They're all right for a minute. Come away. You've done the hour.",
            or: {
              speaker: 'hodd',
              text: '{leader}? They will keep for a minute. Come away. You have done the hour.',
              or: {
                speaker: null,
                text: "Somebody says that they'll be all right for a minute, and to come away. You've done the hour.",
              },
            },
          },
          {
            speaker: null,
            text: "You have. But there's the next one, and it's Osk who'd have to do it, and look at him.",
          },
          {
            speaker: 'grumma',
            text: "There's soup. It's on the table. I'm not going to say anything else.",
            or: {
              speaker: 'pell',
              text: "There's soup. It's on the table. I'm only saying where it is.",
              or: { speaker: null, text: "Somebody tells you that there's soup. It's on the table." },
            },
          },
          {
            speaker: null,
            text: "Four hours later it is said again, from the door, by somebody with a coat on. You lift a hand to show you've heard. You're in the K's.",
          },
        ],
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'many',
          },
          {
            when: {
              type: 'all',
              of: [
                {
                  type: 'not',
                  of: {
                    type: 'any',
                    of: [
                      { type: 'flag', flag: 'story_kept', is: 1 },
                      { type: 'flag', flag: 'story_kept', is: 2 },
                      { type: 'flag', flag: 'story_kept', is: 3 },
                      { type: 'flag', flag: 'story_kept', is: 4 },
                      { type: 'flag', flag: 'story_kept', is: 5 },
                      { type: 'flag', flag: 'story_kept', is: 6 },
                    ],
                  },
                },
                {
                  type: 'any',
                  of: [
                    { type: 'flag', flag: 'story_ever_kept' },
                    { type: 'flag', flag: 'story_dob_called' },
                    { type: 'flag', flag: 'side1_letter' },
                  ],
                },
              ],
            },
            next: 'again',
          },
          {
            when: {
              type: 'not',
              of: {
                type: 'any',
                of: [
                  { type: 'flag', flag: 'story_kept', is: 1 },
                  { type: 'flag', flag: 'story_kept', is: 2 },
                  { type: 'flag', flag: 'story_kept', is: 3 },
                  { type: 'flag', flag: 'story_kept', is: 4 },
                  { type: 'flag', flag: 'story_kept', is: 5 },
                  { type: 'flag', flag: 'story_kept', is: 6 },
                ],
              },
            },
            next: 'first',
          },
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
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'leaving',
          },
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
        next: 'winter',
      },
      dob: {
        lines: [
          {
            speaker: null,
            text: 'Dob comes and stands at the end of the first row. There\'s a space there. "Dob Fennel," you say, and he says it, and nothing was ever lost at all.',
          },
        ],
        next: 'winter',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'leaving',
          },
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
      },
      winter: {
        background: 'court_crown_winter',
        effects: [{ type: 'dialogue', sceneId: 'ending_crown_bridge' }],
        lines: [
          {
            speaker: null,
            text: 'Osk Underspan does not wake up. It was in the second winter, or the third. You read his name out, of course. He answered straight away.',
          },
          { speaker: 'prim', text: "It's time, your majesty." },
          { speaker: null, text: 'You used to tell Prim not to call you that.' },
          {
            speaker: null,
            text: 'One evening they bring word of a village down in the marsh, by a bridge. An old cook is very bad, they say. She may not last the week.',
          },
          { speaker: null, text: "Nobody has done anything about it. You find that you're on your feet." },
        ],
      },
      many: {
        lines: [
          {
            speaker: null,
            text: "Before light the others come up the road, the ones you'd left standing here and there. You don't remember sending. They all know your voice.",
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                {
                  type: 'not',
                  of: {
                    type: 'any',
                    of: [
                      { type: 'flag', flag: 'story_kept', is: 1 },
                      { type: 'flag', flag: 'story_kept', is: 2 },
                      { type: 'flag', flag: 'story_kept', is: 3 },
                      { type: 'flag', flag: 'story_kept', is: 4 },
                      { type: 'flag', flag: 'story_kept', is: 5 },
                      { type: 'flag', flag: 'story_kept', is: 6 },
                    ],
                  },
                },
                {
                  type: 'any',
                  of: [
                    { type: 'flag', flag: 'story_ever_kept' },
                    { type: 'flag', flag: 'story_dob_called' },
                    { type: 'flag', flag: 'side1_letter' },
                  ],
                },
              ],
            },
            next: 'again',
          },
          {
            when: {
              type: 'not',
              of: {
                type: 'any',
                of: [
                  { type: 'flag', flag: 'story_kept', is: 1 },
                  { type: 'flag', flag: 'story_kept', is: 2 },
                  { type: 'flag', flag: 'story_kept', is: 3 },
                  { type: 'flag', flag: 'story_kept', is: 4 },
                  { type: 'flag', flag: 'story_kept', is: 5 },
                  { type: 'flag', flag: 'story_kept', is: 6 },
                ],
              },
            },
            next: 'first',
          },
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
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'leaving',
          },
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
        next: 'winter',
      },
      first: {
        lines: [
          {
            speaker: null,
            text: "You'd never once done it before today. It surprises you how ready it was, like a coat somebody had been holding out.",
          },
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
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'leaving',
          },
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
        next: 'winter',
      },
      leaving: {
        lines: [
          {
            speaker: null,
            text: 'They come and tell you, one at a time, before they go. You nod at each of them, so as not to lose your place.',
          },
          { speaker: 'ottoline', text: 'I said it louder, this time. Did you hear me? No.', or: null },
          { speaker: 'rush', text: "You're in good step. I used to say that about Dad.", or: null },
          { speaker: 'tansy', text: "The big one won't come in. I'm not going to ask her twice.", or: null },
          { speaker: 'mump', text: "I'll leave the bill. There's no hurry. You'll be here.", or: null },
          {
            speaker: 'isk',
            text: "I kept his plot for him, thirty-one years. I'll put your name on the next one.",
            or: null,
          },
          { speaker: 'olm', text: 'Drums again. I go.', or: null },
          {
            speaker: 'sib',
            text: "I've said mine every day for years. I never once asked them to answer.",
            or: null,
          },
          {
            speaker: 'mags',
            text: "I took your cup. I thought that you'd come after it. I've put it back.",
            or: null,
          },
        ],
        next: 'winter',
        branches: [
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
      },
      again: {
        lines: [
          {
            speaker: null,
            text: "You'd done it before, or something very near it, and thought that you had stopped. It was as ready as a coat somebody had been holding out.",
          },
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
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'leaving',
          },
          { when: { type: 'flag', flag: 'side3_stone' }, next: 'breath' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
        next: 'winter',
      },
      breath: {
        lines: [
          {
            speaker: null,
            text: "One night, when it's very cold, you see somebody's breath in the front row. You must say something, you think, at the end of the column.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' },
        ],
        next: 'winter',
      },
      letters: {
        lines: [
          {
            speaker: null,
            text: "In the autumn there's a letter from the marsh. It's a list of names. It asks you, very politely, if you'd mind not coming.",
          },
          { speaker: null, text: 'You think how hard it must be for them down there, on their own.' },
        ],
        branches: [{ when: { type: 'flag', flag: 'side2_sent' }, next: 'lists' }],
        next: 'winter',
      },
      lists: {
        lines: [
          {
            speaker: null,
            text: "A box comes every month from the fair. It's Hodd's hand. He never puts in a note.",
          },
        ],
        next: 'winter',
      },
    },
  },
  ending_crown_bridge: {
    id: 'ending_crown_bridge',
    start: 'open',
    background: 'bridge_crown',
    music: 'ending_crown',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "Mudwick Span. Rain, and one lamp lit. You have forty-one thousand people with you, in good step, and you've come as quickly as you could.",
          },
          { speaker: null, text: 'Somebody young is standing on the bridge with a ladle, telling you to halt.' },
          {
            speaker: null,
            text: "You remember that you liked it here. You tell them, quite kindly, that there's room.",
          },
        ],
      },
    },
  },
  ending_ashes: {
    id: 'ending_ashes',
    start: 'open',
    background: 'court_roll',
    music: 'ending_ashes',
    nodes: {
      open: { lines: [{ speaker: 'white_king', text: "Oh. You didn't let me finish." }], next: 'fallen' },
      fallen: {
        background: 'court_fallen',
        lines: [
          {
            speaker: null,
            text: 'Eleven hundred trolls lie down at once. It makes a sound like snow coming off a roof.',
          },
        ],
        next: 'hall',
      },
      hall: {
        lines: [{ speaker: null, text: 'He looks along the rows, and moves his lips, and gets as far as the third name.' }],
        next: 'king_down',
      },
      harvest: {
        background: 'hill_farm_rest',
        lines: [
          {
            speaker: null,
            text: 'In the hills four hundred of them are face down in the late crop. Harrow walks along the rows turning them over, looking for a hat.',
          },
        ],
        next: 'after_out',
        branches: [{ when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'after' }],
      },
      after: {
        background: 'white_road_fallen',
        lines: [
          {
            speaker: 'hodd',
            text: 'There are forty-one thousand. I have the receipts. I cannot make these out to nobody.',
            or: {
              speaker: null,
              text: 'There are forty-one thousand. The receipts are still in the bag, with the amounts left blank.',
            },
          },
          {
            speaker: null,
            text: 'You go down the road putting pennies on people, and saying the words to coats. Some of it may have been in time. There is no way to tell.',
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
              ],
            },
            next: 'rush',
          },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'hasCharacter', characterId: 'rush' },
              ],
            },
            next: 'rush_out',
          },
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
              ],
            },
            next: 'nettle',
          },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'others',
          },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
        next: 'scatter',
      },
      rush: {
        lines: [
          {
            speaker: 'nettle',
            text: "Rush has gone back up to look for faces. He says somebody should. I said I'd go with him. I don't think that we'll be coming down again.",
          },
        ],
        next: 'scatter',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'others',
          },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
      },
      nettle: {
        lines: [
          {
            speaker: 'nettle',
            text: "There were drummers lying along that wall. I went and looked at every one of them. I'd rather you didn't ask me.",
          },
        ],
        next: 'scatter',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'others',
          },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
      },
      scatter: {
        effects: [{ type: 'dialogue', sceneId: 'ending_ashes_bridge' }],
        lines: [
          {
            speaker: null,
            text: 'In every town somebody asks who tore the paper. They ask politely. They have a name ready, and nobody to say it to.',
          },
          {
            speaker: 'grumma',
            text: "I'll stop here, I think. This town'll do. They've got a stove. You go on, {leader}. Keep the ladle.",
            or: {
              speaker: null,
              text: "The company stops a little at every town, and is a little smaller when it goes on. You still have Grumma's ladle.",
            },
          },
        ],
      },
      king_down: {
        background: 'court_fallen_last',
        lines: [
          { speaker: null, text: 'Then he lies down too, on the end of the row.' },
          {
            speaker: 'grumma',
            text: "Which one was he? They've all... I can't see which one's mine.",
            mood: 'grim',
            or: { speaker: null, text: "One of them is Grumma's boy. You look for him, for her." },
          },
          {
            speaker: null,
            text: "Fourth row, on the end. You were told. But they've gone down across one another, and you can't tell a fourth row from a third.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'seven' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_dob_called' },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'pot',
          },
        ],
        next: 'murrow',
      },
      seven: {
        lines: [
          {
            speaker: null,
            text: 'By the door seven of them have gone down in order of height. The smallest still has hold of his pencil.',
          },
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
            next: 'pot',
          },
        ],
        next: 'murrow',
      },
      pot: {
        lines: [
          { speaker: null, text: 'Dob was at your shoulder. "Just until tomorrow," you\'d said.' },
          { speaker: null, text: "Then there's only the pot, and nobody catches it." },
        ],
        next: 'murrow',
      },
      murrow: {
        lines: [
          {
            speaker: null,
            text: 'It takes one breath, all over Murrow. They lie down in the lanes and on the stairs. A woman in Pennywade was holding one by the hand.',
          },
          {
            speaker: null,
            text: 'The war is over. You have won it. Someone rings a bell in Oxbell, and then, after a bit, stops.',
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'twelve' },
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'stone' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          { when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'after' },
        ],
        next: 'after_out',
      },
      twelve: {
        background: 'white_road_fallen_alone',
        lines: [
          {
            speaker: null,
            text: "At the gate are the twelve from the lake, wet to the knees. You know these names. You've known them since the marsh.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'side3_leave' }, next: 'stone' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          { when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'after' },
        ],
        next: 'after_out',
      },
      stone: {
        background: 'quarry_shed',
        lines: [
          {
            speaker: null,
            text: "Over the ridge there's a stone with its face to a wall, and a date on it. There's nobody left to keep it from.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          { when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'after' },
        ],
        next: 'after_out',
      },
      rush_out: {
        lines: [
          {
            speaker: 'nettle',
            text: "Rush is still laid out, in the cart. He doesn't know yet. I'd like to be the one who's there when he asks.",
          },
        ],
        next: 'scatter',
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'others',
          },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
      },
      after_out: {
        background: 'white_road_fallen_alone',
        lines: [
          {
            speaker: 'hodd',
            text: 'There are forty-one thousand. I have the receipts. I cannot make these out to nobody.',
            or: {
              speaker: null,
              text: 'There are forty-one thousand. The receipts are still in the bag, with the amounts left blank.',
            },
          },
          {
            speaker: null,
            text: 'You go down the road putting pennies on people, and saying the words to coats. Some of it may have been in time. There is no way to tell.',
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
              ],
            },
            next: 'rush',
          },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'hasCharacter', characterId: 'rush' },
              ],
            },
            next: 'rush_out',
          },
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
              ],
            },
            next: 'nettle',
          },
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
              ],
            },
            next: 'others',
          },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
        next: 'scatter',
      },
      others: {
        lines: [
          { speaker: 'isk', text: 'Forty-one thousand. One spade. I had better make a start.', or: null },
          {
            speaker: 'ottoline',
            text: "There's an army to get home, and nobody to tell it to go. Give me the accounts.",
            or: null,
          },
          {
            speaker: 'mump',
            text: "A woman asked me for a doll of her husband. I said no. I'd sooner you didn't itemise that.",
            or: null,
          },
          {
            speaker: 'tansy',
            text: "The birds have come back. They came straight back. I can't look at them.",
            or: null,
          },
          { speaker: 'olm', text: 'Quiet now. Not the good kind.', or: null },
        ],
        next: 'scatter',
        branches: [
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'copies' },
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' },
        ],
      },
      copies: {
        lines: [
          {
            speaker: 'hodd',
            text: 'There are copies, here in the hall, in order of surname. I can tell anybody who is here. I cannot tell them which.',
            or: {
              speaker: null,
              text: 'There are copies, here in the hall, in order of surname. They say who is here. They do not say which.',
            },
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'side2_burned' }, next: 'no_copies' }],
        next: 'scatter',
      },
      no_copies: {
        lines: [
          {
            speaker: null,
            text: 'People come to ask Hodd if somebody was on the list. He tells them that there used to be a longer one.',
          },
        ],
        next: 'scatter',
      },
    },
  },
  ending_ashes_bridge: {
    id: 'ending_ashes_bridge',
    start: 'open',
    background: 'empty_bridges',
    music: 'ending_ashes',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'People move off the roads. One family takes a hill, another an island. A bridge needs someone on both sides of it.',
          },
        ],
        next: 'lamp',
        branches: [
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'eleven' },
          {
            when: { type: 'any', of: [{ type: 'flag', flag: 'side1_told' }, { type: 'flag', flag: 'side1_burned' }] },
            next: 'step',
          },
        ],
      },
      lamp: {
        background: 'bridge_lamp',
        lines: [
          {
            speaker: null,
            text: "Mudwick Span. Rain. The step is loose. Dob's pot is on the stove, and it is too big for one.",
          },
          { speaker: null, text: 'You light the lamp, because somebody might want to cross.' },
        ],
      },
      eleven: {
        lines: [
          {
            speaker: null,
            text: "There were eleven of them lying on the bridge at Mudwick, in a very straight row. Mrs. Pilcher won't come to the door.",
          },
        ],
        next: 'lamp',
        background: 'bridge_eleven',
        branches: [
          {
            when: { type: 'any', of: [{ type: 'flag', flag: 'side1_told' }, { type: 'flag', flag: 'side1_burned' }] },
            next: 'step',
          },
        ],
      },
      step: {
        lines: [{ speaker: null, text: "There's nothing under the step now. You look, all the same." }],
        next: 'lamp',
      },
    },
  },
};
