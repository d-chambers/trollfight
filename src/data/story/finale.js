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
          {
            speaker: 'hodd',
            text: 'For how long?',
            or: {
              speaker: 'nettle',
              text: 'For how long?',
              or: {
                speaker: 'pell',
                text: 'For how long?',
                or: { speaker: null, text: 'You ask how long that has been.' },
              },
            },
          },
          { speaker: 'prim', text: 'Eleven years, for me. There was somebody before.' },
          { speaker: null, text: 'Third row, a little way along, there is a gap. Everybody has left room for it.' },
          {
            speaker: 'prim',
            text: "Perrin Slate. He coughed. Only once, in the middle of the name. He doesn't cough now.",
          },
        ],
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'hasCharacter', characterId: 'sib', alive: true },
                { type: 'hasCharacter', characterId: 'mags', alive: true },
              ],
            },
            next: 'crew',
          },
        ],
        next: 'rows',
      },
      class: {
        background: 'standing_court_class',
        lines: [
          {
            speaker: 'nettle',
            text: "{leader}. By the door. That's Tilly's lot. They've walked all the way here. They're still in order of height.",
            or: {
              speaker: 'hodd',
              text: "{leader}. By the door. That is Tilly Marsh's class. They have walked all the way here. They are still in order of height.",
              or: {
                speaker: null,
                text: "By the door is Tilly Marsh's class. They've walked all the way here. They are still in order of height.",
              },
            },
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
              ],
            },
            next: 'rush_here',
          },
        ],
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
      crew: {
        lines: [
          { speaker: null, text: 'Behind you, the company has begun to whisper.' },
          {
            speaker: 'tansy',
            text: "There's not a mouse in here. Did you notice? There's always a mouse.",
            or: null,
          },
          {
            speaker: 'isk',
            text: 'Eleven hundred, and nowhere for any of them to put their feet up. I call that poor work.',
            or: null,
          },
          { speaker: 'mump', text: "I'd like it known that I never sold him any of these.", or: null },
          { speaker: 'olm', text: 'Low ceiling. Bad house.', or: null },
          {
            speaker: 'rush',
            text: "That's Pim, on the end drum. He only knows the one tune. I never asked him if he liked it.",
            or: null,
          },
          { speaker: 'sib', text: "I keep listening for one of mine. I don't know if I want to hear it.", or: null },
          {
            speaker: 'mags',
            text: "I looked in some of their pockets. There's nothing there. There's nothing to give back.",
            or: null,
          },
        ],
        next: 'rows',
      },
      rows: {
        lines: [{ speaker: null, text: 'Nobody in the rows turns round.' }],
        branches: [
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'not', of: { type: 'flag', flag: 'story_rush_joined' } },
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
              ],
            },
            next: 'rush_here',
          },
        ],
        next: 'stand',
      },
    },
  },
  finale_prim: {
    id: 'finale_prim',
    start: 'open',
    background: 'standing_court',
    music: 'dialogue',
    nodes: {
      open: {
        background: 'court_prim',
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
        ],
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'finale_struck' }, { type: 'time', day: 10, hour: 12 }] },
            next: 'reading',
          },
        ],
        next: 'quiet',
      },
      kind: {
        lines: [
          {
            speaker: 'prim',
            text: "You asked when I last slept. I've been trying to remember. I think that it was a Thursday.",
          },
        ],
      },
      quiet: {
        lines: [{ speaker: null, text: "You realise that you can't hear anyone reading." }],
        branches: [{ when: { type: 'flag', flag: 'story_kind_to_prim' }, next: 'kind' }],
      },
      reading: {
        lines: [{ speaker: null, text: "From up the hall you can hear him, reading. He hasn't noticed the time." }],
        branches: [{ when: { type: 'flag', flag: 'story_kind_to_prim' }, next: 'kind' }],
      },
    },
  },
  finale_king: {
    id: 'finale_king',
    start: 'open',
    music: 'boss',
    nodes: {
      open: {
        lines: [{ speaker: null, text: 'And there he is.' }],
        branches: [{ when: { type: 'flag', flag: 'finale_king_out' }, next: 'on_foot' }],
        next: 'at_place',
      },
      hes: {
        lines: [
          {
            speaker: 'white_king',
            text: "You waited, with her. I heard. It's no shame. It's the most natural thing there is, to wait.",
          },
        ],
        next: 'grumma_out',
        branches: [
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_burned' }],
            },
            next: 'copies_burned',
          },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_sent' }],
            },
            next: 'copies_sent',
          },
          { when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' },
        ],
      },
      paid: {
        lines: [{ speaker: 'white_king', text: "You said it straight off. I heard. I've often wondered how that's done." }],
        next: 'grumma_out',
        branches: [
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side1_rope' }, next: 'letters' },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_burned' }],
            },
            next: 'copies_burned',
          },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_sent' }],
            },
            next: 'copies_sent',
          },
          { when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' },
        ],
      },
      grumma: {
        lines: [
          { speaker: 'grumma', text: 'You look dreadful, Osk.' },
          { speaker: 'white_king', text: "Grumma Sedge. How's the knee?" },
          { speaker: 'grumma', text: "It's the other one now. Where's my boy?" },
          { speaker: 'white_king', text: "Fourth row, on the end. He's very good. He's never missed." },
        ],
        branches: [
          { when: { type: 'hasCharacter', characterId: 'ottoline', alive: true }, next: 'ottoline' },
          { when: { type: 'flag', flag: 'story_pennies_carried' }, next: 'pennies' },
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'no_pennies' },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      linnet: {
        lines: [
          { speaker: 'linnet', text: 'Osk. I mind.' },
          { speaker: 'white_king', text: 'You... Linnet, you should have said.' },
          { speaker: 'linnet', text: 'Yes. I have been trying to get hold of the word.' },
        ],
        branches: [{ when: { type: 'flag', flag: 'finale_king_out' }, next: 'linnet_out' }],
        next: 'linnet_here',
      },
      dob: {
        lines: [
          {
            speaker: 'white_king',
            text: 'And that\'s Dob Fennel you have with you. "Here," he said. Wasn\'t it? Isn\'t it the loveliest word?',
          },
          { speaker: 'white_king', text: "Then I needn't explain any of this to you." },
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
            next: 'alike',
          },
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
        branches: [
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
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
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_sent' }] },
            next: 'breath_linnet',
          },
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_paid' }] },
            next: 'breath_paid',
          },
          { when: { type: 'flag', flag: 'side3_carry' }, next: 'breath' },
        ],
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
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_sent' }] },
            next: 'breath_linnet',
          },
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_paid' }] },
            next: 'breath_paid',
          },
          { when: { type: 'flag', flag: 'side3_carry' }, next: 'breath' },
        ],
      },
      enough: {
        lines: [{ speaker: 'white_king', text: "That's what I'd say, if it was somebody else. I'd be very sure of it." }],
        next: 'fight',
        branches: [
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_sent' }] },
            next: 'breath_linnet',
          },
          {
            when: { type: 'all', of: [{ type: 'flag', flag: 'side3_carry' }, { type: 'flag', flag: 'story_linnet_paid' }] },
            next: 'breath_paid',
          },
          { when: { type: 'flag', flag: 'side3_carry' }, next: 'breath' },
        ],
      },
      fight: {
        lines: [
          {
            speaker: 'white_king',
            text: "It's four minutes to the next. I can't stop for you, {leader}. I can't stop for anyone. Arlo Adder. Bette Adder. Tam Ashby...",
          },
        ],
      },
      pennies: {
        lines: [
          {
            speaker: null,
            text: 'The sack of pennies goes down beside him. He opens it, and reads a few of the backs.',
          },
          {
            speaker: 'white_king',
            text: "I'd meant to. I had them made, and I'd got as far as my coat. Then it was the hour.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'no_pennies' },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      no_pennies: {
        lines: [
          {
            speaker: 'white_king',
            text: 'I ordered some pennies once, from Frostpenny. I expect that they were needed for something.',
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      boy: {
        lines: [
          {
            speaker: 'white_king',
            text: "You put a boy's hat straight, on the marsh road, and left him for his mother. She was so pleased. She'd have been pleased, I mean.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      watch: {
        lines: [
          {
            speaker: 'white_king',
            text: "You've eleven on the bridge at Mudwick. Just until the school fell. It's been down some weeks now, hasn't it?",
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      class: {
        lines: [
          {
            speaker: 'white_king',
            text: "And that's Ebba's seven, by the door. You couldn't, either. I don't think anyone could, who'd seen them.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      company: {
        lines: [
          {
            speaker: 'white_king',
            text: "You read to your own, in the snow, on my road. I could hear it from here. You've a good voice for it.",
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      alike: {
        lines: [
          {
            speaker: 'white_king',
            text: "I'm not trying to talk you into anything, {leader}. I only wondered if you'd noticed.",
          },
        ],
        next: 'count',
      },
      hello: {
        lines: [{ speaker: 'white_king', text: "{leader}, of Mudwick Span. I'm sorry about Dunnock. Was it quick?" }],
        branches: [{ when: { type: 'flag', flag: 'story_hesitated' }, next: 'hes' }],
        next: 'paid',
      },
      down: {
        lines: [
          {
            speaker: null,
            text: 'You are down, by the door, with a coat under your head. You can hear everything, from a long way off.',
          },
          {
            speaker: 'white_king',
            text: "Please don't get up. {leader}, isn't it, of Mudwick Span? I'm sorry about Dunnock. Was it quick?",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_hesitated' }, next: 'hes' }],
        next: 'paid',
      },
      grumma_out: {
        lines: [
          { speaker: 'white_king', text: "Grumma Sedge isn't with you. I'd hoped she might be. How's her knee?" },
          {
            speaker: null,
            text: "You tell him that she's laid out, by the door. He closes his eyes for a moment, and marks his place.",
          },
          {
            speaker: 'white_king',
            text: "Her boy's in the fourth row, on the end. He's very good. He's never missed. You might tell her.",
          },
        ],
        branches: [
          { when: { type: 'hasCharacter', characterId: 'ottoline', alive: true }, next: 'ottoline' },
          { when: { type: 'flag', flag: 'story_pennies_carried' }, next: 'pennies' },
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'no_pennies' },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      ottoline: {
        lines: [{ speaker: 'ottoline', text: 'Osk.' }],
        branches: [{ when: { type: 'flag', flag: 'finale_king_out' }, next: 'ottoline_out' }],
        next: 'ottoline_here',
      },
      class_out: {
        lines: [
          {
            speaker: 'white_king',
            text: "And you left Ebba her seven. You couldn't, either. I don't think anyone could, who'd seen them.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      company_out: {
        lines: [
          {
            speaker: 'white_king',
            text: "You read to your own, in the snow, on my road. I could hear it from the hall. You've a good voice for it.",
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      linnet_here: {
        lines: [
          {
            speaker: null,
            text: "He looks at her for some time. You think that he might sit down. Then, in the front row, somebody's head begins to nod.",
          },
          { speaker: 'white_king', text: "Not now. Please. I'm late. I'm so sorry, Linnet Rook, not now." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      linnet_out: {
        lines: [
          {
            speaker: null,
            text: "He looks at her for some time. You think that he might sit down. Then, just behind him, somebody's head begins to nod.",
          },
          { speaker: 'white_king', text: "Not now. Please. I'm late. I'm so sorry, Linnet Rook, not now." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      ottoline_here: {
        lines: [
          { speaker: 'white_king', text: 'Otty. Oh, you came. Are we short?' },
          { speaker: 'ottoline', text: 'Forty sacks. I told you in November.' },
          { speaker: 'white_king', text: "You did. I said we'd manage." },
          { speaker: 'ottoline', text: "This isn't managing." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_pennies_carried' }, next: 'pennies' },
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'no_pennies' },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      ottoline_out: {
        lines: [
          { speaker: 'white_king', text: 'Otty. Oh, how good to see you. Are we short?' },
          { speaker: 'ottoline', text: 'Forty sacks. I told you in November.' },
          { speaker: 'white_king', text: "You did. I said we'd manage." },
          { speaker: 'ottoline', text: "This isn't managing." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_pennies_carried' }, next: 'pennies' },
          { when: { type: 'flag', flag: 'story_pennies_spent' }, next: 'no_pennies' },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' },
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'class_out',
          },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'class' },
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'flag', flag: 'finale_king_out' }],
            },
            next: 'company_out',
          },
          { when: { type: 'flag', flag: 'story_company_called' }, next: 'company' },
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'alike',
          },
        ],
        next: 'count',
      },
      at_place: {
        background: 'court_king',
        lines: [
          {
            speaker: null,
            text: 'He is very tall and very white, and he is leaning on the wall. A strip of paper as long as a road is wound round one arm.',
          },
          { speaker: null, text: 'He marks his place with a thumb.' },
        ],
        branches: [{ when: { type: 'leaderDead' }, next: 'down' }],
        next: 'hello',
      },
      on_foot: {
        background: 'court_king_out',
        lines: [
          {
            speaker: null,
            text: 'He is very tall and very white, and he has stopped to get his breath. A strip of paper as long as a road is wound round one arm.',
          },
          { speaker: null, text: 'He marks his place with a thumb.' },
        ],
        branches: [{ when: { type: 'leaderDead' }, next: 'down' }],
        next: 'hello',
      },
      letters: {
        lines: [
          {
            speaker: 'white_king',
            text: 'She wrote to me, you know. Every winter, for thirty years. I promised that nobody of mine would cross at Mudwick while she was up.',
          },
          {
            speaker: 'white_king',
            text: "Then there was the winter with seven on it, all out of the one school. I couldn't leave that. Could you?",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'side1_burned' }, next: 'letters_burned' },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_burned' }],
            },
            next: 'copies_burned',
          },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_sent' }],
            },
            next: 'copies_sent',
          },
          { when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' },
        ],
        next: 'grumma_out',
      },
      letter: {
        lines: [
          {
            speaker: 'white_king',
            text: 'She wrote to me every winter, you know. And then there was one from you. I was so pleased that somebody was keeping it up.',
          },
          {
            speaker: 'white_king',
            text: "I've called them all. They were very quick to answer. I expect that they'd been waiting.",
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_burned' }],
            },
            next: 'copies_burned',
          },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_sent' }],
            },
            next: 'copies_sent',
          },
          { when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' },
        ],
        next: 'grumma_out',
      },
      copies_burned: {
        lines: [
          {
            speaker: 'white_king',
            text: 'And you must be Hodd Causey. I know your sevens. The last box never came. I hope that nobody was ill.',
          },
          { speaker: 'hodd', text: 'No. It was burned. There was an instruction.' },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' }],
        next: 'grumma_out',
      },
      copies_sent: {
        lines: [
          {
            speaker: 'white_king',
            text: 'And you must be Hodd Causey. I know your sevens. Never a name spelled wrong, not in eleven years.',
          },
          { speaker: 'hodd', text: 'I wrote them down so that they would be looked after.' },
          { speaker: 'white_king', text: 'Well, and here they are.' },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' }],
        next: 'grumma_out',
      },
      breath: {
        lines: [
          {
            speaker: null,
            text: 'The rubbing from the quarry is put into his hand. He holds it a long way off, and then close to.',
          },
          { speaker: 'white_king', text: 'Five days. Yes. Orla always cut a good clear figure.' },
          {
            speaker: 'white_king',
            text: 'I saw her breath, you know. It was so cold that night. You could see it from the far end of the line.',
          },
          { speaker: 'white_king', text: 'Everybody was so happy. I was going to say something in the morning.' },
          { speaker: null, text: 'His thumb has not moved from its place.' },
        ],
        next: 'fight',
      },
      letters_burned: {
        lines: [{ speaker: null, text: 'Nobody behind you asks. You had burned them so that nobody would have to.' }],
        branches: [
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_burned' }],
            },
            next: 'copies_burned',
          },
          {
            when: {
              type: 'all',
              of: [{ type: 'hasCharacter', characterId: 'hodd', alive: true }, { type: 'flag', flag: 'side2_sent' }],
            },
            next: 'copies_sent',
          },
          { when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' },
        ],
        next: 'grumma_out',
      },
      breath_linnet: {
        lines: [
          {
            speaker: null,
            text: 'The rubbing from the quarry is put into his hand. He holds it a long way off, and then close to.',
          },
          { speaker: 'white_king', text: 'Five days. Yes. Orla always cut a good clear figure.' },
          {
            speaker: 'white_king',
            text: 'I saw your breath, Linnet Rook. It was so cold that night. You could see it from the far end of the line.',
          },
          { speaker: 'white_king', text: 'Everybody was so happy. I was going to say something in the morning.' },
          { speaker: 'linnet', text: 'Yes. So was I.' },
          { speaker: null, text: 'His thumb has not moved from its place.' },
        ],
        next: 'fight',
      },
      breath_paid: {
        lines: [
          {
            speaker: null,
            text: 'The rubbing from the quarry is put into his hand. He holds it a long way off, and then close to.',
          },
          { speaker: 'white_king', text: 'Five days. Yes. Orla always cut a good clear figure.' },
          {
            speaker: 'white_king',
            text: 'I saw her breath, you know. It was so cold that night. You could see it from the far end of the line.',
          },
          { speaker: 'white_king', text: 'Everybody was so happy. I was going to say something in the morning.' },
          {
            speaker: 'white_king',
            text: "She doesn't answer. I've read her twice, every hour, since the gate went. Where is she, please?",
          },
          { speaker: null, text: 'You tell him. It was snowing, and she was lying on her back, looking up at it.' },
          { speaker: 'white_king', text: 'Was she warm enough?' },
          { speaker: null, text: 'His thumb has not moved from its place.' },
        ],
        next: 'fight',
      },
    },
  },
  finale_outro: {
    id: 'finale_outro',
    start: 'open',
    background: 'court_roll',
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
        branches: [
          { when: { type: 'leaderDead' }, next: 'up' },
          { when: { type: 'reputation', max: 29 }, next: 'alone' },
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
            next: 'habit',
          },
        ],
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
            next: 'habit',
          },
        ],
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
                {
                  type: 'not',
                  of: {
                    type: 'any',
                    of: [
                      { type: 'flag', flag: 'story_kept', is: 3 },
                      { type: 'flag', flag: 'story_kept', is: 4 },
                      { type: 'flag', flag: 'story_kept', is: 5 },
                      { type: 'flag', flag: 'story_kept', is: 6 },
                    ],
                  },
                },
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
                {
                  type: 'any',
                  of: [
                    { type: 'flag', flag: 'story_kept', is: 3 },
                    { type: 'flag', flag: 'story_kept', is: 4 },
                    { type: 'flag', flag: 'story_kept', is: 5 },
                    { type: 'flag', flag: 'story_kept', is: 6 },
                  ],
                },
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
        branches: [
          { when: { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } }, next: 'try_dob' },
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
            next: 'try_kept',
          },
        ],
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
            text: 'Eleven hundred names, and forty thousand after that. You have one voice, and four minutes. The heads are going down.',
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
      hearth: {
        lines: [
          {
            speaker: 'grumma',
            text: "I'll do that one. That one's mine.",
            or: {
              speaker: null,
              text: "Somebody takes the paper out of your hand. It's Grumma, who was laid out by the door. She has heard whose name is next, and she has got up.",
            },
          },
        ],
      },
      crown: {
        lines: [
          {
            speaker: null,
            text: 'You pick it up. It\'s lighter than you expected. "Wick Sedge," you say, and a small voice in the fourth row says, "Here."',
          },
        ],
      },
      ashes: { lines: [{ speaker: null, text: 'It is only paper. It has been folded so often that it tears like cloth.' }] },
      habit: {
        lines: [
          {
            speaker: null,
            text: 'You have picked up smaller things than this, all the way up the road. You are still carrying them.',
          },
        ],
        next: 'choose',
      },
      try_kept: {
        lines: [
          {
            speaker: null,
            text: "You think of your own, standing here and there down the road where you asked them to. You'd have to begin with those, and there are four minutes.",
          },
        ],
        next: 'choose2',
      },
      up: {
        lines: [
          {
            speaker: null,
            text: "You're on your feet, with somebody's coat round you. You don't remember getting up.",
          },
        ],
        branches: [
          { when: { type: 'reputation', max: 29 }, next: 'alone' },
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
            next: 'habit',
          },
        ],
        next: 'choose',
      },
    },
  },
  finale_glass: {
    id: 'finale_glass',
    start: 'open',
    background: 'standing_court',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'You have been in this hall long enough to hear the hour go round. The sand runs out, Prim touches his sleeve, and he begins again.',
          },
          {
            speaker: 'nettle',
            text: "It's Prim. I've been watching. Nobody in there moves till Prim's looked at the glass. Not the rows. Not even him.",
            or: {
              speaker: 'hodd',
              text: 'I have been timing it. Nobody in there moves until Prim has looked at the glass. Not the rows. Not even the King.',
              or: {
                speaker: null,
                text: 'Nobody in there moves until Prim has looked at the glass. Not the rows. Not even the King.',
              },
            },
          },
          {
            speaker: 'hodd',
            text: 'Then if there were nobody to look at the glass, I believe they would all stay where they are.',
            or: {
              speaker: 'pell',
              text: "So if there's nobody to look at the glass, they all just stay put. I'm only saying who I'd go and see first.",
              or: {
                speaker: null,
                text: 'If there were nobody to look at the glass, they might all stay where they are.',
              },
            },
          },
        ],
      },
    },
  },
  finale_warning: {
    id: 'finale_warning',
    start: 'open',
    background: 'court_prim_hall',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Prim has come halfway down the hall, with the glass held in both hands. They keep their voice low.',
          },
          {
            speaker: 'prim',
            text: "I've asked him to finish this. Tomorrow at dusk I'll give the word, and the whole hall will come to your door. He'll read, and follow a day later.",
          },
          {
            speaker: 'prim',
            text: "I'd go home, if I were you. They'll only move for me, you see. So I shall have to be very punctual.",
          },
          {
            speaker: 'nettle',
            text: "Only for Prim. So it's Prim, before tomorrow night. Or him, once, so he loses his place.",
            or: {
              speaker: 'hodd',
              text: 'Only for Prim. Then it is Prim, before dusk tomorrow. Or the King, once, so that he loses his place.',
              or: {
                speaker: null,
                text: "They'll only move for Prim. So it must be Prim, before tomorrow at dusk. Or the King, just once, so that he loses his place.",
              },
            },
          },
        ],
      },
    },
  },
  finale_alone: {
    id: 'finale_alone',
    start: 'open',
    background: 'court_king',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "It's dusk, and nobody has touched his sleeve. The rows stay where they are. After a while the King looks up from the paper, and sees you.",
          },
          {
            speaker: 'white_king',
            text: "Nobody's told me the time. I do beg your pardon. I'll get to the end of this, and come to your door myself. Tomorrow, at dusk.",
          },
        ],
      },
    },
  },
  finale_walks: {
    id: 'finale_walks',
    start: 'open',
    background: 'court_king_out',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The voice is getting nearer. The King is walking down the hall to your door, reading as he comes.',
          },
          {
            speaker: 'white_king',
            text: "Arlo Adder. Bette Adder. I'm on my way. Tam Ashby. I'm so sorry to have kept you waiting.",
          },
          {
            speaker: 'hodd',
            text: 'He is coming to our door in person. I would like there to be somebody standing on it.',
            or: {
              speaker: 'nettle',
              text: "He's coming to our door himself. Whoever's nearest, get back there!",
              or: { speaker: null, text: "He'll be at the Court Door soon. Somebody ought to be standing on it." },
            },
          },
        ],
      },
    },
  },
  finale_rises: {
    id: 'finale_rises',
    start: 'open',
    background: 'court_king',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'He goes down on one knee. Three of the front row step in front of him, and he gets up again.',
          },
          { speaker: 'white_king', text: "I can't stop here. I'm so sorry. I'll have to come past you." },
          { speaker: null, text: 'He has set off down the hall, toward the Court Door.' },
        ],
      },
    },
  },
  finale_rises_far: {
    id: 'finale_rises_far',
    start: 'open',
    background: 'court_king',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'He goes down on one knee. Three of the front row pick him up, very gently, and carry him back up the hall, to the step where he started.',
          },
          {
            speaker: 'white_king',
            text: "Tam Ashby. No, I'd done Tam. I'm so sorry, everyone. I've lost my place. I'll have to begin again.",
          },
          {
            speaker: null,
            text: 'He finds the top of the page with his thumb. Then he gets up, and sets off for the Court Door.',
          },
        ],
      },
    },
  },
};
