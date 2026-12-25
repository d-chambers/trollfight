// Map 3, the Long White Road: briefing, recruits, Marshal Rook, last camp.
export const map3 = {
  map3_intro: {
    id: 'map3_intro',
    start: 'open',
    background: 'white_road',
    music: 'map3',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Last Chimney is well named. After it there is only the road, dead straight, and snow on either side as far as anybody has bothered to look.',
          },
          { speaker: 'hodd', text: 'There is no toll on this road. There is nobody to pay it to.' },
          { speaker: 'grumma', text: "Stop here a minute. Before you all get cold and won't listen." },
          {
            speaker: 'grumma',
            text: 'I marched with him. Osk. Two years, pier to pier, and I cooked for the lot. I should have said so in the marsh.',
          },
          { speaker: 'nettle', text: 'You let us think he was a stranger.' },
          { speaker: 'grumma', text: "He is, now. Or I hoped so. It's easier to march against a stranger." },
        ],
        choices: [
          { id: 'ask', text: 'What was he like?', next: 'ask' },
          { id: 'wick', text: "Why didn't you stop him?", next: 'wick' },
          { id: 'go', text: 'Tell us while we walk.', next: 'go' },
        ],
      },
      ask: {
        lines: [
          {
            speaker: 'grumma',
            text: "He knew everybody's name. That's all it was. You'd be up to your neck in a river, with the Barons shooting, and he'd ask how your knee was.",
          },
        ],
        next: 'go',
      },
      wick: {
        lines: [
          {
            speaker: 'grumma',
            text: 'Because my Wick was in that line. Nine years old. And Osk called his name one night, and Wick said "Here."',
          },
          {
            speaker: 'grumma',
            text: "I'd have burned down the world to hear it. And I did hear it, every night for a week. He never said anything else.",
          },
          {
            speaker: 'grumma',
            text: "So I put my coat on and walked south. I left him standing there. I've made a great deal of soup since.",
          },
        ],
        next: 'go',
      },
      go: {
        lines: [
          {
            speaker: 'nettle',
            text: "Halt's at the far end. The gate's held by a marshal called Rook. Beat Rook, and we're at his door.",
          },
          {
            speaker: 'hodd',
            text: 'Snow is slow and the nights are long. Hold the towns along the causeway, and do not let the column stretch.',
          },
          { speaker: 'grumma', text: "Eat something hot whenever there's a roof. That's not advice." },
        ],
      },
    },
  },
  map3_ottoline: {
    id: 'map3_ottoline',
    start: 'open',
    background: 'coldkettle',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "Coldkettle. An iron-haired troll with one arm is waiting at the gate, and she doesn't look at you. She looks at your baggage.",
          },
          { speaker: 'ottoline', text: 'Eleven spoons. For this many trolls. Who runs this?' },
          { speaker: 'grumma', text: 'Hello, Otty.' },
          { speaker: 'ottoline', text: 'Sedge. You owe me a kettle.' },
          {
            speaker: 'ottoline',
            text: 'Quartermaster Kerb. I supplied Osk Underspan for two years with nothing, and he freed a country with it.',
          },
          { speaker: 'ottoline', text: "So. Do you know who you're fighting, or are you just walking uphill?" },
        ],
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_tally_cuff' },
                { type: 'flag', flag: 'story_ledger' },
                { type: 'reputation', min: 55 },
              ],
            },
            next: 'knows',
          },
        ],
        next: 'unknown',
      },
      knows: {
        lines: [
          {
            speaker: 'ottoline',
            text: "You do. It's on your faces. Well, somebody ought to go up there who knew him before, and I'm tired of being the only one who's angry.",
          },
        ],
        choices: [
          {
            id: 'join',
            text: "We'd be glad of you.",
            effects: [
              { type: 'flag', flag: 'story_ottoline_joined', value: true },
              { type: 'recruit', characterId: 'ottoline' },
            ],
            next: 'join',
          },
          {
            id: 'rest',
            text: "You've done your war, Quartermaster.",
            effects: [{ type: 'flag', flag: 'story_ottoline_declined', value: true }, { type: 'reputation', amount: 1 }],
            next: 'rest',
          },
        ],
      },
      join: {
        lines: [
          { speaker: 'ottoline', text: "Glad. Glad doesn't get boots. Show me the accounts." },
          { speaker: 'hodd', text: 'They are up to date.' },
          { speaker: 'ottoline', text: "Are they, now. What's your name, son?" },
        ],
      },
      rest: {
        lines: [
          {
            speaker: 'ottoline',
            text: "So I kept telling it. All right. There's six dozen socks in the back shed. I'd been saving them for somebody's army.",
          },
        ],
      },
      unknown: {
        effects: [{ type: 'flag', flag: 'story_ottoline_declined', value: true }],
        lines: [
          {
            speaker: 'ottoline',
            text: "You don't, do you? You think he's a wicked king in a tower. Go home. You'll only do it badly.",
          },
          {
            speaker: 'ottoline',
            text: "Or go and look at the First Camp, off the road. There's nothing there. Look at it anyway.",
          },
        ],
      },
    },
  },
  map3_first_camp: {
    id: 'map3_first_camp',
    start: 'open',
    background: 'snow_line',
    music: 'dialogue',
    nodes: {
      open: {
        effects: [{ type: 'flag', flag: 'story_first_camp', value: true }],
        lines: [
          {
            speaker: null,
            text: "There is a long dip in the snow, too straight to be a stream. Then you see it is a row of hollows, each as wide as a troll's shoulders.",
          },
          {
            speaker: 'grumma',
            text: 'The ground was like iron. We broke every spade we had. So we stood them up, out of the wind, to wait for the thaw. Eleven hundred and four.',
          },
          {
            speaker: 'grumma',
            text: 'He walked along it every night and read them out. Only so nobody would be forgotten. It was a good thing to do.',
          },
          {
            speaker: 'grumma',
            text: 'Linnet Rook was here. One night he said "Linnet Rook", and she said "Here", and he sat down in the snow and laughed until he was sick.',
          },
          { speaker: null, text: 'The hollows go on. She stops at one that is smaller than the others.' },
          { speaker: 'grumma', text: 'Wick was here. Between Rook and Slate.' },
        ],
        choices: [
          {
            id: 'stay',
            text: 'Stand with her a while.',
            effects: [{ type: 'reputation', amount: 1 }, { type: 'unit', scope: 'leader', change: { alignment: 2 } }],
            next: 'stay',
          },
          { id: 'words', text: 'Nobody ever said the words?', next: 'words' },
        ],
      },
      words: {
        lines: [
          {
            speaker: 'grumma',
            text: 'Eleven hundred and four, and nobody ever did. I could have, for mine. I had a whole week.',
          },
        ],
        next: 'stay',
      },
      stay: { lines: [{ speaker: null, text: "The snow comes down and doesn't fill them." }] },
    },
  },
  map3_olm: {
    id: 'map3_olm',
    start: 'open',
    background: 'barrow',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'What you took for a hill has a tree growing out of it and, on closer inspection, a nightcap. It opens one eye, about the size of a cartwheel.',
          },
          { speaker: 'olm', text: 'Drums.' },
          { speaker: 'pell', text: "Everybody be very polite. I'd put it at nine tons.", mood: 'alarmed' },
          { speaker: 'olm', text: 'Four hundred nights. Drums.' },
        ],
        choices: [
          {
            id: 'quiet',
            text: "We're going up there to stop them.",
            effects: [{ type: 'flag', flag: 'story_olm_joined', value: true }, { type: 'recruit', characterId: 'olm' }],
            next: 'quiet',
          },
          { id: 'order', text: 'Get up. We need you.', next: 'order' },
          { id: 'tiptoe', text: "Sorry to wake you. We'll go quietly.", next: 'tiptoe' },
        ],
      },
      quiet: {
        lines: [
          { speaker: 'olm', text: 'Stop them?' },
          { speaker: 'olm', text: 'Good. I will help. Then bed.' },
          { speaker: null, text: 'A great deal of snow falls off him. Under it he is wearing a waistcoat.' },
        ],
      },
      order: {
        lines: [
          { speaker: 'olm', text: 'No.' },
          { speaker: null, text: 'The eye closes. It is surprising how final that is, on a hill.' },
        ],
      },
      tiptoe: {
        effects: [{ type: 'flag', flag: 'story_olm_joined', value: true }, { type: 'recruit', characterId: 'olm' }],
        lines: [
          { speaker: null, text: 'You are forty steps away when the ground heaves behind you, and then keeps pace.' },
          { speaker: 'olm', text: 'You. Quiet ones. I walk with you.' },
        ],
      },
    },
  },
  map3_boss: {
    id: 'map3_boss',
    start: 'open',
    background: 'halt_gate',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The gate at Halt stands open. A slight figure in a coat that used to be red is standing in the middle of it. She salutes, half a beat late.',
          },
          { speaker: 'linnet', text: 'Osk asks you to go back. He asks nicely. He always does.' },
          { speaker: 'grumma', text: "Hello, Linnet. It's Grumma. I used to do the cooking." },
          {
            speaker: 'linnet',
            text: 'Sedge. Two sugars. You had a boy. He was small. He had a thing for his hands. For the cold.',
          },
          { speaker: 'grumma', text: 'Mittens.' },
          { speaker: 'linnet', text: 'Mittens. Thank you. I had that one last week.' },
        ],
        choices: [
          { id: 'tired', text: 'How long have you held this gate?', next: 'tired' },
          { id: 'orders', text: "You don't have to follow him.", next: 'orders' },
          { id: 'fight', text: 'Stand down, Marshal.', next: 'fight' },
        ],
      },
      tired: {
        lines: [
          {
            speaker: 'linnet',
            text: 'Every morning he asks if I would mind. And I say no. He is so pleased. You did not see him before. When nobody said "Here".',
          },
          {
            speaker: 'linnet',
            text: 'Thirty-one years. I would mind, I think. If I sat down. So I do not sit down.',
          },
        ],
        next: 'fight',
      },
      orders: {
        lines: [
          {
            speaker: 'linnet',
            text: 'He never gave an order. He asks. That is much worse. You will find out, if people like you.',
          },
        ],
        next: 'fight',
      },
      fight: {
        lines: [{ speaker: 'linnet', text: 'Now I have to do this well. I am sorry. I only know how to do it well.' }],
      },
    },
  },
  map3_outro: {
    id: 'map3_outro',
    start: 'open',
    background: 'halt_gate',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'She is on her knees in the snow, and then she is sitting, and then she is lying on her back looking at it come down.',
          },
          { speaker: 'linnet', text: "I'm not supposed to like this. Lying down." },
          { speaker: 'linnet', text: "He'll call me at the hour. I'll have to get up. Unless somebody..." },
          {
            speaker: 'linnet',
            text: "There is a word for it. For what you do. With the two... round. Money. I can't get hold of it.",
          },
        ],
        choices: [
          {
            id: 'pay',
            text: '"Linnet Rook. You\'re paid up. Cross over."',
            effects: [
              { type: 'flag', flag: 'story_linnet_paid', value: true },
              { type: 'reputation', amount: 4 },
              { type: 'unit', scope: 'leader', change: { alignment: 3 } },
            ],
            next: 'pay',
          },
          {
            id: 'send',
            text: 'Come and tell him yourself, first.',
            effects: [{ type: 'flag', flag: 'story_linnet_sent', value: true }, { type: 'reputation', amount: 1 }],
            next: 'send',
          },
        ],
      },
      pay: {
        lines: [
          { speaker: 'linnet', text: "That's it. That was the word." },
        ],
        next: 'coat',
      },
      coat: {
        background: 'halt_gate_open',
        lines: [
          { speaker: null, text: 'The snow settles on her coat, and for the first time in a long while it stays.' },
          { speaker: 'grumma', text: "First one to answer. It's right she's the first to go." },
        ],
        next: 'close',
      },
      send: {
        lines: [
          { speaker: 'linnet', text: 'Tell him what?' },
          { speaker: 'grumma', text: 'That you mind.' },
          {
            speaker: null,
            text: 'It takes her a long time to stand up. Nobody helps, because she puts out a hand to say not to.',
          },
          { speaker: 'linnet', text: 'Yes. All right. That is a thing he has not been told.' },
        ],
        next: 'close',
      },
      close: {
        lines: [
          {
            speaker: null,
            text: 'Beyond the gate is a town with no smoke. All the doors are open. Somewhere ahead a voice, tired and quite pleasant, is reading out a list.',
          },
        ],
      },
    },
  },
  camp3: {
    id: 'camp3',
    start: 'open',
    background: 'camp_snow',
    music: 'camp',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'You camp against the wall of Halt, out of the wind. It is the last night you will need to, one way or the other.',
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
        next: 'plans',
      },
      dob: {
        background: 'camp_snow_dob',
        lines: [
          {
            speaker: null,
            text: 'Dob is standing where the firelight stops. He is holding the pot. Nobody has asked him to.',
          },
          {
            speaker: 'grumma',
            text: "I tried him on the beetroot. He said it was very nice. He says it's all very nice.",
          },
          { speaker: null, text: 'His list is in your pocket. The last entry says "28, w. DUMPLING," underlined.' },
        ],
        choices: [
          {
            id: 'pay',
            text: '"Dob Fennel. You\'re paid up. Cross over."',
            effects: [
              { type: 'flag', flag: 'story_dob_paid', value: true },
              { type: 'reputation', amount: 6 },
              { type: 'unit', scope: 'leader', change: { alignment: 6 } },
            ],
            next: 'dob_pay',
          },
          {
            id: 'keep',
            text: "After Halt. When it's finished.",
            effects: [
              { type: 'flag', flag: 'story_dob_kept', value: true },
              { type: 'reputation', amount: -4 },
              { type: 'unit', scope: 'leader', change: { alignment: -4 } },
            ],
            next: 'dob_keep',
          },
        ],
      },
      dob_pay: {
        lines: [
          {
            speaker: null,
            text: 'He looks round at that, straight at you, as though you had called him in to supper.',
          },
        ],
        next: 'dob_gone',
      },
      dob_gone: {
        background: 'camp_snow',
        lines: [
          { speaker: null, text: "Then there's only the pot, and you catch it." },
          { speaker: 'nettle', text: "Good. No, I'm not all right. But good." },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_isk_left' }, next: 'isk_back' }],
        next: 'plans',
      },
      isk_back: {
        effects: [{ type: 'recruit', characterId: 'isk' }, { type: 'flag', flag: 'story_isk_left', value: false }],
        lines: [
          {
            speaker: 'isk',
            text: "I was only over the hill. I said I wouldn't stay. I said nothing about how far I'd go.",
          },
          { speaker: 'isk', text: 'The ground here is very hard. I have brought the other spade.' },
        ],
        next: 'plans',
      },
      dob_keep: {
        lines: [
          { speaker: 'nettle', text: 'That\'s what Harrow said. "Until it\'s in."' },
          {
            speaker: null,
            text: 'Dob waits a moment longer, in case there is anything else, and goes back to the edge of the light.',
          },
        ],
        next: 'plans',
      },
      plans: {
        lines: [
          {
            speaker: 'pell',
            text: "I did us a card for tomorrow. It was the Fool. I did another and it was a label that just says Turnips. So it's open, is what I'd say.",
          },
        ],
        next: 'hub',
      },
      hub: {
        lines: [{ speaker: null, text: 'The voice behind the wall goes on reading. You can almost make out the names.' }],
        choices: [
          {
            id: 'grumma',
            text: 'Sit with Grumma.',
            when: { type: 'not', of: { type: 'flag', flag: 'story_camp3_grumma' } },
            effects: [{ type: 'flag', flag: 'story_camp3_grumma', value: true }],
            next: 'grumma',
          },
          {
            id: 'hodd',
            text: 'Sit with Hodd.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'hodd', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_hodd' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp3_hodd', value: true }],
            next: 'hodd',
          },
          {
            id: 'nettle',
            text: 'Sit with Nettle.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_nettle' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp3_nettle', value: true }],
            next: 'nettle',
          },
          {
            id: 'ottoline',
            text: 'Sit with Ottoline.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'ottoline', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_otty' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp3_otty', value: true }],
            next: 'ottoline',
          },
          {
            id: 'olm',
            text: 'Sit with Olm.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'olm', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_olm' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp3_olm', value: true }],
            next: 'olm',
          },
          { id: 'sleep', text: 'Put the fire out.', next: 'sleep' },
        ],
      },
      grumma: {
        lines: [
          { speaker: 'grumma', text: "He'll ask how many you've lost. Tell him the truth. He'll know it anyway." },
          { speaker: 'grumma', text: "And if I go quiet at the S's, just give me a minute." },
        ],
        next: 'hub',
      },
      hodd: {
        lines: [
          {
            speaker: 'hodd',
            text: 'I have brought them all. The four hundred from the bridge, and the hills, and the road. I have filled in the names where I could.',
          },
          {
            speaker: 'hodd',
            text: 'The amount is still blank. I have come to think it is not two pennies. I do not know what it is. I would like to be told.',
          },
        ],
        next: 'hub',
      },
      nettle: {
        lines: [
          {
            speaker: 'nettle',
            text: "After this I'm going to fix that back door. I've had it with that door. That's my whole plan. Don't laugh.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_rush_joined' }, next: 'nettle_rush' }],
        next: 'hub',
      },
      nettle_rush: {
        lines: [
          { speaker: 'rush', text: "I'll hold it straight." },
          { speaker: 'nettle', text: "You'll hold it crooked, and I'll shout at you." },
        ],
        next: 'hub',
      },
      ottoline: {
        lines: [
          {
            speaker: 'ottoline',
            text: 'I counted the sacks, that winter. Forty short. I told him in November, and he said, "We\'ll manage, Otty." I should\'ve said it louder.',
          },
        ],
        choices: [
          {
            id: 'found',
            text: 'We found forty sacks, in a cellar.',
            when: { type: 'flag', flag: 'story_dry_cellar' },
            next: 'otty_sacks',
          },
          { id: 'quiet', text: 'Say nothing.', next: 'hub' },
        ],
      },
      otty_sacks: {
        lines: [
          { speaker: null, text: "She doesn't answer for so long that you think she hasn't heard." },
          { speaker: 'ottoline', text: 'Forty. Well, then. I could always count.' },
        ],
        next: 'hub',
      },
      olm: {
        lines: [{ speaker: 'olm', text: 'After. I sleep. Someone tell me who won.' }, { speaker: 'olm', text: 'Not soon.' }],
        next: 'hub',
      },
      sleep: {
        lines: [
          {
            speaker: null,
            text: 'You lie in the dark and listen to him get to the end, and take a breath, and start again.',
          },
        ],
      },
    },
  },
};
