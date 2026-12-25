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
          { speaker: 'grumma', text: "Wick Sedge. It's your mum. You're paid up, love. Cross over. Mind the step." },
          {
            speaker: null,
            text: "There's a gap on the end of the fourth row. She looks at it. Then she holds the paper out at arm's length, and reads you the next.",
          },
        ],
        next: 'queue',
      },
      queue: {
        background: 'court_queue',
        lines: [
          {
            speaker: null,
            text: 'They come up the white road all that day and the next, from Soakham and Hollowell and Coldkettle. They have brought names, and sandwiches.',
          },
          { speaker: 'hodd', text: 'One line, please. Have your names ready. There is no charge.' },
          {
            speaker: 'hodd',
            text: 'I will say that again, as several of you have your purses out. There is no charge.',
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
        ],
        next: 'rush',
      },
      marrable2: {
        lines: [
          {
            speaker: null,
            text: "At the back of the line is a troll with chalk on her cloak, who isn't sure she is allowed. Hodd finds her a page to read.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_class_walks' }, next: 'bo' }],
        next: 'rush',
      },
      marrable: {
        lines: [
          {
            speaker: null,
            text: "Miss Marrable takes the M's to the P's. She reads clearly, and does not hurry, and gives everybody their full name.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_class_walks' }, next: 'bo' }],
        next: 'rush',
      },
      bo: {
        lines: [
          {
            speaker: null,
            text: 'On the second evening she stands in front of seven children by the door, and does them herself, as a register. Bo gives her the pencil.',
          },
        ],
        next: 'rush',
      },
      rush: {
        lines: [{ speaker: null, text: 'By the third day it is mostly the ones who were hardest to come and do.' }],
        branches: [{ when: { type: 'flag', flag: 'story_helped_courier' }, next: 'boy' }],
        next: 'rush2',
      },
      boy: {
        lines: [
          {
            speaker: null,
            text: "There's a boy in the line with a healed hole in his side. He has his mother by the hand. He has asked for Grumma, if she isn't busy.",
          },
        ],
        next: 'rush2',
      },
      rush2: {
        lines: [{ speaker: null, text: 'Nettle has been looking along the third row since the first morning.' }],
        branches: [
          { when: { type: 'flag', flag: 'story_rush_refused' }, next: 'rush_down' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'not', of: { type: 'flag', flag: 'story_father_paid' } },
              ],
            },
            next: 'father',
          },
          { when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' },
        ],
        next: 'last',
      },
      rush_down: {
        lines: [
          {
            speaker: null,
            text: "Along the wall the drummers have stopped. The last has a face like Nettle's. She goes over and holds out her hand, and he gives her the sticks.",
          },
          { speaker: 'nettle', text: "Dad's in the third row. Come on. We'll do it together. You do both parts." },
        ],
        next: 'last',
        branches: [{ when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' }],
      },
      father: {
        lines: [
          {
            speaker: 'nettle',
            text: "Aldous Crake. Dad. We've come to do it properly. Rush, you start. No, you start, I can't.",
          },
        ],
        next: 'last',
        branches: [{ when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet_go' }],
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
      },
      last: {
        background: 'court_empty',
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
          {
            speaker: null,
            text: 'You stay. So does Grumma. He says a few of the names, not in any order. Some time before light he stops.',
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
        ],
        next: 'rush',
      },
      hat: {
        lines: [
          {
            speaker: null,
            text: 'They run short of pennies on the first morning. Hodd goes down the line with his helmet. It comes back full, and he goes round again.',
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
        ],
        next: 'rush',
      },
      yours: {
        lines: [
          {
            speaker: null,
            text: "Some of the names are yours to bring. You stand in the line for them like anybody else, and Hodd doesn't let you go in front.",
          },
        ],
        next: 'rush',
        branches: [
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          { when: { type: 'flag', flag: 'story_marrable_banished' }, next: 'marrable2' },
        ],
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
        branches: [{ when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'home_kept' }],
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
          {
            speaker: null,
            text: 'Over the hearth is a list of soups, with the spelling corrected. Someone has added a line. "29. Turnip. Made by everyone. Too much salt."',
          },
          { speaker: 'grumma', text: "Reeve. It's going cold. Sit. Eat." },
        ],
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
            text: "It's a good voice for it, yours. Everybody stands a little straighter. You did that.",
          },
          { speaker: 'nettle', text: "{leader}? They're all right for a minute. Come away. You've done the hour." },
          {
            speaker: null,
            text: "You have. But there's the next one, and it's Osk who'd have to do it, and look at him.",
          },
          { speaker: 'grumma', text: "There's soup. It's on the table. I'm not going to say anything else." },
          {
            speaker: null,
            text: "Four hours later she says it again, from the door, with her coat on. You lift a hand to show you've heard. You're in the K's.",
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
      },
      winter: {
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
        lines: [
          {
            speaker: null,
            text: 'He looks along the rows, and moves his lips, and gets as far as the third name. Then he lies down too, on the end of the row.',
          },
          { speaker: 'grumma', text: "Which one was he? They've all... I can't see which one's mine.", mood: 'grim' },
          {
            speaker: null,
            text: 'It takes one breath, all over Murrow. They lie down in the lanes and on the stairs. A woman in Pennywade was holding one by the hand.',
          },
          {
            speaker: null,
            text: 'The war is over. You have won it. Someone rings a bell in Oxbell, and then, after a bit, stops.',
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'harvest' }],
        next: 'after',
      },
      harvest: {
        background: 'hill_farm_rest',
        lines: [
          {
            speaker: null,
            text: 'In the hills four hundred of them are face down in the late crop. Harrow walks along the rows turning them over, looking for a hat.',
          },
        ],
        next: 'after',
      },
      after: {
        background: 'white_road',
        lines: [
          {
            speaker: 'hodd',
            text: 'There are forty-one thousand. I have the receipts. I cannot make these out to nobody.',
          },
          {
            speaker: null,
            text: 'You go down the road putting pennies on people, and saying the words to coats. Some of it may have been in time. There is no way to tell.',
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_rush_joined' }, next: 'rush' },
          { when: { type: 'flag', flag: 'story_rush_refused' }, next: 'nettle' },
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
      },
      nettle: {
        lines: [
          {
            speaker: 'nettle',
            text: "There were drummers lying along that wall. I went and looked at every one of them. I'd rather you didn't ask me.",
          },
        ],
        next: 'scatter',
      },
      scatter: {
        effects: [{ type: 'dialogue', sceneId: 'ending_ashes_bridge' }],
        lines: [
          {
            speaker: null,
            text: 'Everyone has somebody they never got to say it to. They want to know who tore the paper.',
          },
          {
            speaker: 'grumma',
            text: "I'll stop here, I think. This town'll do. They've got a stove. You go on, {leader}. Keep the ladle.",
          },
        ],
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
        branches: [{ when: { type: 'flag', flag: 'story_night_watch' }, next: 'eleven' }],
      },
      lamp: {
        background: 'bridge_lamp',
        lines: [
          {
            speaker: null,
            text: 'Mudwick Span. Rain. The step is loose. You light the lamp, because somebody might want to cross.',
          },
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
      },
    },
  },
};
