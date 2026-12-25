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
          {
            speaker: 'hodd',
            text: 'There is no toll on this road. There is nobody to pay it to.',
            or: { speaker: null, text: "There's no toll on this road. There is nobody to pay it to." },
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_kept' }, next: 'cart' },
          { when: { type: 'flag', flag: 'story_harvest_released' }, next: 'loaves' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_dob_called' },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'dob_road',
          },
        ],
        next: 'stop',
      },
      cart: {
        effects: [{ type: 'reputation', amount: -10 }, { type: 'unit', scope: 'leader', change: { alignment: -4 } }],
        lines: [
          {
            speaker: 'hodd',
            text: "Harrow's carts are on time. They have come all night, every night. We have more bread than we can eat.",
            or: {
              speaker: null,
              text: "Harrow's carts are on time. They have come all night, every night. There is more bread than the company can eat.",
            },
          },
          {
            speaker: 'nettle',
            text: 'I tried to give some away at the last town. They said it was very good of us, and shut the door.',
            or: {
              speaker: null,
              text: 'Somebody tried to give some away at the last town. They said it was very good of you, and shut the door.',
            },
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_harvest_released' }, next: 'loaves' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_dob_called' },
                { type: 'not', of: { type: 'flag', flag: 'story_dob_paid' } },
              ],
            },
            next: 'dob_road',
          },
        ],
        next: 'stop',
      },
      loaves: {
        effects: [{ type: 'reputation', amount: 4 }],
        lines: [
          {
            speaker: null,
            text: 'A cart has caught up with you from the hills, two days late and short of a wheel. The loaves are all different sizes.',
          },
          {
            speaker: 'hodd',
            text: 'There is a note. "Picked by hand. Sorry about the shape."',
            or: { speaker: null, text: 'There is a note. "Picked by hand. Sorry about the shape."' },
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
            next: 'dob_road',
          },
        ],
        next: 'stop',
      },
      dob_road: {
        effects: [{ type: 'reputation', amount: -8 }, { type: 'unit', scope: 'leader', change: { alignment: -6 } }],
        lines: [
          {
            speaker: null,
            text: "Dob walks at the back with the pot. He hasn't asked how far it is. The ones who were walking behind him have moved up. They say it's warmer.",
          },
        ],
        next: 'stop',
      },
      tells: {
        lines: [
          { speaker: 'grumma', text: "Stop here a minute. Before you all get cold and won't listen." },
          {
            speaker: 'grumma',
            text: 'I marched with Osk. Two years, and I cooked for the lot. We won. Then it was winter, and nobody had planted anything.',
          },
          {
            speaker: 'grumma',
            text: 'We lost eleven hundred and four, in one camp, up this road. The ground was like iron. So we stood them up in a line, to wait for the thaw.',
          },
          {
            speaker: 'grumma',
            text: 'He read their names out every night, so nobody would be forgotten. And one night, one of them said "Here."',
          },
          { speaker: 'nettle', text: 'And he never stopped.', or: { speaker: null, text: 'He has never stopped.' } },
          { speaker: 'grumma', text: "He's never dared. My Wick's in that line. He was nine." },
        ],
        choices: [
          {
            id: 'ask',
            text: 'What was he like?',
            when: { type: 'not', of: { type: 'flag', flag: 'story_osk_like' } },
            effects: [{ type: 'flag', flag: 'story_osk_like', value: true }],
            next: 'ask',
          },
          {
            id: 'wick',
            text: "Why didn't you stop him?",
            when: { type: 'not', of: { type: 'flag', flag: 'story_osk_wick' } },
            effects: [{ type: 'flag', flag: 'story_osk_wick', value: true }],
            next: 'wick',
          },
          { id: 'go', text: "We'd better get on.", next: 'go' },
        ],
      },
      ask: {
        lines: [
          {
            speaker: 'grumma',
            text: "He knew everybody's name. That's all it was. You'd be up to your neck in a river, with the Barons shooting, and he'd ask how your knee was.",
          },
        ],
        choices: [
          {
            id: 'wick',
            text: "Why didn't you stop him?",
            when: { type: 'not', of: { type: 'flag', flag: 'story_osk_wick' } },
            effects: [{ type: 'flag', flag: 'story_osk_wick', value: true }],
            next: 'wick',
          },
          { id: 'go', text: "We'd better get on.", next: 'go' },
        ],
      },
      wick: {
        lines: [
          {
            speaker: 'grumma',
            text: 'You try it. Osk called his name, and Wick said "Here." I\'d have burned down the world to hear it.',
          },
          { speaker: 'grumma', text: 'And I did hear it, every night for a week. He never said anything else.' },
          {
            speaker: 'grumma',
            text: "So I put my coat on and walked south. I left him standing there. I've made a great deal of soup since.",
          },
        ],
        choices: [
          {
            id: 'ask',
            text: 'What was he like?',
            when: { type: 'not', of: { type: 'flag', flag: 'story_osk_like' } },
            effects: [{ type: 'flag', flag: 'story_osk_like', value: true }],
            next: 'ask',
          },
          { id: 'go', text: "We'd better get on.", next: 'go' },
        ],
      },
      go: {
        lines: [
          {
            speaker: 'nettle',
            text: "Halt's at the far end. The gate's held by a marshal called Rook. Beat Rook, and we're at his door.",
            or: {
              speaker: 'hodd',
              text: 'Halt is at the far end. The gate is held by a marshal called Rook. Beat Rook, and we are at his door.',
              or: {
                speaker: null,
                text: "Halt is at the far end, and the gate's held by a marshal called Rook. Beat Rook, and you're at his door.",
              },
            },
          },
          {
            speaker: 'hodd',
            text: 'Snow is slow and the nights are long. Hold the towns along the causeway, and do not let the column stretch.',
            or: {
              speaker: null,
              text: "Snow is slow, and the nights are long. Hold the towns along the causeway, and don't let the column stretch.",
            },
          },
          { speaker: 'grumma', text: "Eat something hot whenever there's a roof. That's not advice.", or: null },
        ],
      },
      stop: {
        lines: [{ speaker: null, text: 'At the second milestone the company stops, to tie the baggage down.' }],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'tells' }],
        next: 'page',
      },
      page: {
        lines: [
          {
            speaker: null,
            text: 'Grumma isn\'t here, but she has left a page for you, folded into the soup list. It\'s headed "In case".',
          },
          {
            speaker: null,
            text: '"I marched with Osk. We won, and then it was winter. We lost 1,104 in one camp. The ground was iron, so we stood them up until the thaw."',
          },
          {
            speaker: null,
            text: '"He read out the names each night, so they\'d not be forgotten. One night one of them said Here. He\'s never dared to stop."',
          },
          {
            speaker: null,
            text: '"My Wick is in that line. He was nine. If I\'m not up there with you, somebody say it for him. Keep warm. G."',
          },
        ],
        next: 'go',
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
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'otty' }],
        next: 'quarter',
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
        lines: [{ speaker: 'ottoline', text: "Glad. Glad doesn't get boots. Show me the accounts." }],
        branches: [{ when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'accounts' }],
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
      seen: {
        effects: [
          { type: 'flag', flag: 'story_ottoline_declined', value: true },
          { type: 'flag', flag: 'story_ottoline_waiting', value: true },
        ],
        lines: [
          {
            speaker: 'ottoline',
            text: 'You know, all right. I know this army, too. Very tidy. Nobody grumbling. I supplied one just like it.',
          },
          { speaker: 'ottoline', text: "Go on up. He'll be so pleased with you. I'm stopping here." },
        ],
      },
      otty: {
        lines: [{ speaker: 'grumma', text: 'Hello, Otty.' }, { speaker: 'ottoline', text: 'Sedge. You owe me a kettle.' }],
        next: 'quarter',
      },
      quarter: {
        lines: [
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
                { type: 'flag', flag: 'story_kept', is: 3 },
                { type: 'flag', flag: 'story_kept', is: 4 },
                { type: 'flag', flag: 'story_kept', is: 5 },
                { type: 'flag', flag: 'story_kept', is: 6 },
              ],
            },
            next: 'seen',
          },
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
      accounts: {
        lines: [
          { speaker: 'hodd', text: 'They are up to date.' },
          { speaker: 'ottoline', text: "Are they, now. What's your name, son?" },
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
            text: "This is it. This is where we stood them. Close together, look, for the wind. I'd forgotten how close.",
            or: {
              speaker: null,
              text: 'It is the line. Eleven hundred and four, stood close together, out of the wind.',
            },
          },
          {
            speaker: 'grumma',
            text: "He walked along it every night and read them out. It was a good thing to do. I'd still say so.",
            or: null,
          },
          {
            speaker: 'grumma',
            text: "I'd come along behind him with the soup. I knew they couldn't. You still go round with it.",
            or: null,
          },
          {
            speaker: 'grumma',
            text: 'Linnet Rook was here. One night he said "Linnet Rook", and she said "Here", and he sat down in the snow and laughed until he was sick.',
            or: {
              speaker: null,
              text: "There's a board at one end, with the names cut in order. The first with a tick beside it is Linnet Rook.",
            },
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'smaller' }],
        next: 'board',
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
      smaller: {
        lines: [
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
      board: {
        lines: [
          {
            speaker: null,
            text: 'The hollows go on. One is smaller than the others. By the board, that would be Wick Sedge, between Rook and Slate.',
          },
        ],
        choices: [
          {
            id: 'stay',
            text: 'Stand there a while.',
            effects: [{ type: 'reputation', amount: 1 }, { type: 'unit', scope: 'leader', change: { alignment: 2 } }],
            next: 'stay',
          },
        ],
      },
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
          {
            speaker: 'pell',
            text: "Everybody be very polite. I'd put it at nine tons.",
            mood: 'alarmed',
            or: {
              speaker: 'nettle',
              text: 'Everybody be very polite.',
              mood: 'alarmed',
              or: { speaker: null, text: 'It must weigh nine tons. Everybody has become very polite.' },
            },
          },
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
  map3_call: {
    id: 'map3_call',
    start: 'open',
    background: 'causeway_row',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "Snow, so thick you can't see both sides of the causeway. The ones who've been laid out are in the lee of a cart, under every blanket.",
          },
          {
            speaker: 'pell',
            text: "I've got the list of them. I'm not suggesting anything. It's a list. All anybody would have to do is read it out.",
            or: {
              speaker: 'hodd',
              text: 'I have the list of them. I suggest nothing. It is a list. All that anybody would have to do is read it out.',
              or: { speaker: null, text: "There's a list of them. All that anybody would have to do is read it out." },
            },
          },
          {
            speaker: 'grumma',
            text: "They'd get up. I'll say that for it. You'd have your army back by breakfast.",
            mood: 'grim',
            or: { speaker: null, text: "They'd get up. You'd have your army back by breakfast." },
          },
          {
            speaker: 'nettle',
            text: "And if we lose up here, he walks down to Mudwick. So I don't know. Don't look at me. I don't know.",
            or: { speaker: null, text: 'And if you lose up here, he walks down to Mudwick.' },
          },
        ],
        choices: [
          {
            id: 'read',
            text: "Read the list. Just until we're over the road.",
            when: { type: 'hasCharacter', characterId: 'hodd', alive: true },
            effects: [
              { type: 'flag', flag: 'story_company_called', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'unit', scope: 'army', change: { revive: true, heal: 50 } },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'read',
          },
          {
            id: 'read_hodd',
            text: "Read the list. Just until we're over the road.",
            effects: [
              { type: 'flag', flag: 'story_company_called', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'unit', scope: 'army', change: { revive: true, heal: 50 } },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'read_hodd',
            when: { type: 'not', of: { type: 'hasCharacter', characterId: 'hodd', alive: true } },
          },
          {
            id: 'carry',
            text: "Carry them to a temple. We'll go short.",
            effects: [{ type: 'reputation', amount: 2 }, { type: 'item', itemId: 'second_helping', count: 1 }],
            next: 'carry',
          },
        ],
      },
      read: {
        background: 'causeway_called',
        lines: [
          {
            speaker: null,
            text: 'You read. One after another, all down the row, they say "Here." It is a very good sound. You find that you\'re smiling.',
          },
          {
            speaker: 'hodd',
            text: 'All present. I have never once been able to write that.',
            or: { speaker: null, text: "All present. It isn't often that anyone can write that." },
          },
        ],
      },
      carry: {
        lines: [
          {
            speaker: null,
            text: "It's six to a blanket and slow going, and there are fewer of you on the road in the morning.",
          },
          {
            speaker: 'grumma',
            text: "I'd one of these put by. That's one of them up, the ordinary way. It's a start.",
            or: {
              speaker: null,
              text: "There was a second helping put by for this. That's one of them up, the ordinary way. It's a start.",
            },
          },
        ],
      },
      read_hodd: {
        background: 'causeway_called',
        lines: [
          {
            speaker: null,
            text: 'You read. One after another, all down the row, they say "Here." It is a very good sound. You find that you\'re smiling.',
          },
          {
            speaker: 'hodd',
            text: 'All present. That includes me. I do not remember arriving, so I have left that part blank.',
            or: { speaker: null, text: 'Nobody is missing. Nobody says anything about it.' },
          },
        ],
      },
    },
  },
  map3_boss: {
    id: 'map3_boss',
    start: 'open',
    background: 'white_road',
    music: 'boss',
    nodes: {
      open: {
        lines: [{ speaker: null, text: 'The drums stop. Somebody up ahead has held up a hand.' }],
        branches: [{ when: { type: 'not', of: { type: 'squadNear', siteId: 'halt_gate', radius: 3 } }, next: 'road' }],
        next: 'gate',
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
      gate: {
        background: 'halt_gate',
        lines: [
          {
            speaker: null,
            text: 'The gate at Halt stands open. A slight figure in a coat that used to be red is standing in the middle of it. She salutes, half a beat late.',
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'cook' }],
        next: 'soup',
      },
      road: {
        background: 'rook_road',
        lines: [
          {
            speaker: null,
            text: 'A slight figure in a coat that used to be red is standing in the middle of the road, with snow on both shoulders. She salutes, half a beat late.',
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'cook' }],
        next: 'soup',
      },
      cook: {
        lines: [
          { speaker: 'grumma', text: "Hello, Linnet. It's Grumma. I used to do the cooking." },
          {
            speaker: 'linnet',
            text: 'Sedge. Two sugars. You had a boy. He was small. He had a thing for his hands. For the cold.',
          },
          { speaker: 'grumma', text: 'Mittens.' },
          { speaker: 'linnet', text: 'Mittens. Thank you. I had that one last week.' },
        ],
        next: 'asks',
      },
      soup: {
        lines: [
          {
            speaker: 'linnet',
            text: "You have Sedge's soup. I can smell it. Two sugars. She had a boy. He was small. He had a thing for his hands. For the cold.",
          },
          { speaker: null, text: 'You say, "Mittens."' },
          { speaker: 'linnet', text: 'Mittens. Thank you. I had that one last week.' },
        ],
        next: 'asks',
      },
      asks: {
        lines: [{ speaker: 'linnet', text: 'Osk asks you to go back. He asks nicely. He always does.' }],
        choices: [
          { id: 'tired', text: 'How long have you been doing this?', next: 'tired' },
          { id: 'orders', text: "You don't have to follow him.", next: 'orders' },
          { id: 'fight', text: 'Stand down, Marshal.', next: 'fight' },
        ],
      },
    },
  },
  map3_outro: {
    id: 'map3_outro',
    start: 'open',
    background: 'rook_kneeling',
    music: 'dialogue',
    nodes: {
      open: { lines: [{ speaker: null, text: 'She is on her knees in the snow. Then she is sitting.' }], next: 'lying' },
      pay: { lines: [{ speaker: 'linnet', text: "That's it. That was the word." }], next: 'coat' },
      coat: {
        background: 'rook_coat',
        lines: [
          { speaker: null, text: 'The snow settles on her coat, and for the first time in a long while it stays.' },
          {
            speaker: 'grumma',
            text: 'She was the first one who ever answered him. Thirty-one years. Somebody see to her boots.',
            or: {
              speaker: null,
              text: 'She was the first who ever answered him. She had been standing up for thirty-one years.',
            },
          },
        ],
        next: 'close',
      },
      send: {
        lines: [
          { speaker: 'linnet', text: 'Tell him what?' },
          {
            speaker: 'grumma',
            text: 'That you mind.',
            or: { speaker: 'hodd', text: 'That you mind.', or: { speaker: null, text: 'You say, "That you mind."' } },
          },
        ],
        next: 'stand',
      },
      close: {
        background: 'halt_town',
        lines: [
          {
            speaker: null,
            text: 'Past the gate at Halt is a town with no smoke. All the doors are open. Somewhere ahead a voice, tired and quite pleasant, is reading out a list.',
          },
        ],
      },
      lying: {
        background: 'rook_snow',
        lines: [
          { speaker: null, text: 'Then she is lying on her back, watching the snow come down.' },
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
              { type: 'reputation', amount: 2 },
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
      stand: {
        background: 'rook_up',
        lines: [
          {
            speaker: null,
            text: 'It takes her a long time to stand up. Nobody helps, because she puts out a hand to say not to.',
          },
          { speaker: 'linnet', text: 'Yes. All right. That is a thing he has not been told.' },
          {
            speaker: 'linnet',
            text: 'The left side of the hall was mine. I will ask them to let you by. They will do it, if I am standing.',
          },
        ],
        next: 'close',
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
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' },
        ],
        next: 'plans',
      },
      dob: {
        background: 'camp_snow_dob',
        lines: [
          {
            speaker: null,
            text: 'Dob is standing where the firelight stops. He has filled four more flasks. Nobody asked him to.',
          },
          {
            speaker: 'grumma',
            text: "I tried him on the beetroot. He said it was very nice. He says it's all very nice.",
            or: {
              speaker: null,
              text: "Somebody tried him on the beetroot. He said it was very nice. He says it's all very nice.",
            },
          },
          { speaker: null, text: 'His list is in your pocket. The last entry says "28, w. DUMPLING," underlined.' },
        ],
        choices: [
          {
            id: 'pay',
            text: '"Dob Fennel. You\'re paid up. Cross over."',
            effects: [
              { type: 'flag', flag: 'story_dob_paid', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 7 },
              { type: 'unit', scope: 'leader', change: { alignment: 6 } },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'dob_pay',
          },
          {
            id: 'keep',
            text: "Just until tomorrow. We'll need the flasks.",
            effects: [{ type: 'flag', flag: 'story_dob_kept', value: true }, { type: 'item', itemId: 'soup_flask', count: 4 }],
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
          {
            speaker: 'nettle',
            text: "Good. No, I'm not all right. But good.",
            or: {
              speaker: 'hodd',
              text: 'Good. I am not all right. But good.',
              or: { speaker: null, text: "Nobody round the fire is all right. But it's good." },
            },
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_isk_left' }, next: 'isk_back' },
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' },
        ],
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
        branches: [
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' },
        ],
      },
      dob_keep: {
        lines: [
          {
            speaker: 'nettle',
            text: 'That\'s what Harrow said. "Until it\'s in."',
            or: {
              speaker: 'hodd',
              text: 'Harrow said that. "Until it\'s in."',
              or: { speaker: null, text: 'That is what Harrow said. "Until it\'s in."' },
            },
          },
          {
            speaker: null,
            text: 'Dob waits a moment longer, in case there is anything else, and goes back to the edge of the light.',
          },
        ],
        next: 'plans',
        branches: [
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' },
        ],
      },
      plans: {
        lines: [
          {
            speaker: 'pell',
            text: "I did us a card for tomorrow. It was The Turnip. I did another, and that was only a label. So it's open, is what I'd say.",
            or: {
              speaker: null,
              text: "Somebody does a card for tomorrow. It's The Turnip. They do another, and that's only a label.",
            },
          },
          {
            speaker: 'mags',
            text: "They've a whole wall of coats in there, with names in the collars. I'm only saying that I could be quick.",
            or: null,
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
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'grumma', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_grumma' } },
              ],
            },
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
          {
            id: 'accounts',
            text: "Go over Hodd's open receipts.",
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_night_watch' },
                { type: 'flag', flag: 'story_class_walks' },
                { type: 'flag', flag: 'story_harvest_kept' },
                { type: 'flag', flag: 'story_company_called' },
              ],
            },
            next: 'accounts',
          },
          { id: 'sleep', text: 'Put the fire out.', next: 'sleep' },
        ],
      },
      grumma: {
        lines: [
          { speaker: 'grumma', text: "He'll ask how many you've lost. Tell him the truth. He'll know it anyway." },
          { speaker: 'grumma', text: "And if I go quiet at the S's, just give me a minute." },
        ],
        next: 'hub2',
      },
      hodd: {
        lines: [
          {
            speaker: 'hodd',
            text: 'I have brought all the open ones. The four hundred from the bridge, and the hills, and the road. I have filled in the names where I could.',
          },
          {
            speaker: 'hodd',
            text: 'The amount is still blank. I have come to think it is not two pennies. I do not know what it is. I would like to be told.',
          },
        ],
        next: 'hub2',
        branches: [
          { when: { type: 'flag', flag: 'side2_burned' }, next: 'hodd_burned' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'hodd_sent' },
        ],
      },
      nettle: {
        lines: [
          {
            speaker: 'nettle',
            text: "After this I'm going to fix that back door. I've had it with that door. That's my whole plan. Don't laugh.",
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
              ],
            },
            next: 'nettle_rush',
          },
        ],
        next: 'hub2',
      },
      nettle_rush: {
        lines: [
          { speaker: 'rush', text: "I'll hold it straight." },
          { speaker: 'nettle', text: "You'll hold it crooked, and I'll shout at you." },
        ],
        next: 'hub2',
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
          { id: 'quiet', text: 'Say nothing.', next: 'hub2' },
        ],
      },
      otty_sacks: {
        lines: [{ speaker: null, text: "She doesn't answer for so long that you think she hasn't heard." }],
        branches: [{ when: { type: 'flag', flag: 'story_corn_sold' }, next: 'sacks_sold' }],
        next: 'sacks_sent',
      },
      olm: {
        lines: [{ speaker: 'olm', text: 'After. I sleep. Someone tell me who won.' }, { speaker: 'olm', text: 'Not soon.' }],
        next: 'hub2',
      },
      sleep: {
        lines: [
          {
            speaker: null,
            text: 'You lie in the dark and listen to him get to the end, and take a breath, and start again.',
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_ottoline_waiting' },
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
            next: 'otty_late',
          },
        ],
      },
      company: {
        effects: [{ type: 'reputation', amount: -9 }],
        lines: [
          {
            speaker: null,
            text: "The ones you called back on the road are sitting together. They pass the bowls along when they're asked to.",
          },
          {
            speaker: 'grumma',
            text: "Not one of them's come up for seconds.",
            or: { speaker: null, text: 'Not one of them has come up for seconds.' },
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
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'letter' },
          { when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' },
        ],
        next: 'plans',
      },
      accounts: {
        lines: [
          {
            speaker: 'hodd',
            text: 'These are still open. Each of them can be closed. It takes money, and somebody has to walk there and say it.',
            or: {
              speaker: null,
              text: 'These receipts are still open. Each of them can be closed. It takes money, and somebody has to walk there and say it.',
            },
          },
        ],
        choices: [
          {
            id: 'watch',
            text: 'The night watch at Mudwick. (200)',
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_night_watch' }, { type: 'gold', min: 200 }] },
            effects: [
              { type: 'gold', amount: -200 },
              { type: 'flag', flag: 'story_night_watch', value: false },
              { type: 'flag', flag: 'story_watch_paid', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 5 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'closed_watch',
          },
          {
            id: 'class',
            text: "Marrable's seven. (400)",
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_class_walks' },
                { type: 'gold', min: 400 },
                { type: 'not', of: { type: 'flag', flag: 'story_marrable_banished' } },
              ],
            },
            effects: [
              { type: 'gold', amount: -400 },
              { type: 'flag', flag: 'story_class_walks', value: false },
              { type: 'flag', flag: 'story_class_paid', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 6 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'closed_class',
          },
          {
            id: 'class_north',
            text: "Marrable's seven. (400)",
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_class_walks' },
                { type: 'gold', min: 400 },
                { type: 'flag', flag: 'story_marrable_banished' },
              ],
            },
            effects: [
              { type: 'gold', amount: -400 },
              { type: 'flag', flag: 'story_class_walks', value: false },
              { type: 'flag', flag: 'story_class_paid', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 6 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'closed_class_north',
          },
          {
            id: 'harvest',
            text: "Harrow's pickers. Hire hands instead. (900)",
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_harvest_kept' }, { type: 'gold', min: 900 }] },
            effects: [
              { type: 'gold', amount: -900 },
              { type: 'flag', flag: 'story_harvest_kept', value: false },
              { type: 'flag', flag: 'story_harvest_released', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 8 },
              { type: 'unit', scope: 'leader', change: { alignment: 2 } },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'closed_harvest',
          },
          {
            id: 'company',
            text: 'The ones you called back on the road. (1200)',
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_company_called' }, { type: 'gold', min: 1200 }] },
            effects: [
              { type: 'gold', amount: -1200 },
              { type: 'flag', flag: 'story_company_called', value: false },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 7 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'closed_company',
          },
          { id: 'back', text: 'Leave them for tonight.', next: 'hub2' },
        ],
      },
      closed_watch: {
        lines: [
          {
            speaker: null,
            text: 'Three living trolls go to the bridge, with wages, and a list. Eleven receipts come back with the next carter.',
          },
          {
            speaker: 'hodd',
            text: 'Mrs. Pilcher asked if the scarf could go with him. There is no rule against it.',
            or: { speaker: null, text: "Mrs. Pilcher asked if the scarf could go with him. There's no rule against it." },
          },
        ],
        next: 'hub2',
      },
      closed_class: {
        lines: [
          {
            speaker: 'nettle',
            text: "I'll go. I ran home from that school every day for six years. I can run back.",
            or: {
              speaker: null,
              text: 'Somebody offers to go before you have to ask. They were in that school themselves.',
            },
          },
          {
            speaker: null,
            text: "It's two nights, there and back, and the money goes on horses. Bo took two goes. Nobody says anything else about it until supper.",
          },
        ],
        next: 'hub2',
      },
      closed_harvest: {
        lines: [
          {
            speaker: null,
            text: 'The answer comes up by the bread cart. They got two thirds of it in. Harrow held the lantern while the names were read, and then he took his hat off.',
          },
        ],
        next: 'hub2',
      },
      closed_company: {
        lines: [
          {
            speaker: null,
            text: 'Two healers come over from the Folded Hands. You sit with each of the called ones, and ask them something, and wait. It takes all night.',
          },
          {
            speaker: 'grumma',
            text: "That one's come back for seconds. Look at that. He says it wants salt.",
            or: { speaker: null, text: 'One of them has come back for seconds. He says that it wants salt.' },
          },
        ],
        next: 'hub2',
      },
      sacks_sent: {
        lines: [
          { speaker: null, text: 'You tell her that they went to Hollowell, for spring.' },
          { speaker: 'ottoline', text: 'Forty. Well, then. I could always count.' },
        ],
        next: 'hub2',
      },
      sacks_sold: {
        effects: [{ type: 'reputation', amount: -2 }],
        lines: [
          { speaker: 'ottoline', text: 'Forty. And what did you get for them?' },
          {
            speaker: null,
            text: "You tell her. She says it's a fair price. She doesn't say anything else that evening.",
          },
        ],
        next: 'hub2',
      },
      otty_late: {
        effects: [
          { type: 'recruit', characterId: 'ottoline' },
          { type: 'flag', flag: 'story_ottoline_joined', value: true },
          { type: 'flag', flag: 'story_ottoline_waiting', value: false },
        ],
        lines: [
          {
            speaker: null,
            text: 'Some time after that, somebody lights a candle by the baggage and starts counting the spoons.',
          },
          {
            speaker: 'ottoline',
            text: "I heard you'd been paying up. It's all down the road. So I've walked. Don't thank me, show me the accounts.",
          },
        ],
      },
      hub2: {
        lines: [{ speaker: null, text: "There's still some fire left." }],
        choices: [
          {
            id: 'grumma',
            text: 'Sit with Grumma.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'grumma', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp3_grumma' } },
              ],
            },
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
          {
            id: 'accounts',
            text: "Go over Hodd's open receipts.",
            when: {
              type: 'any',
              of: [
                { type: 'flag', flag: 'story_night_watch' },
                { type: 'flag', flag: 'story_class_walks' },
                { type: 'flag', flag: 'story_harvest_kept' },
                { type: 'flag', flag: 'story_company_called' },
              ],
            },
            next: 'accounts',
          },
          { id: 'sleep', text: 'Put the fire out.', next: 'sleep' },
        ],
      },
      letter: {
        effects: [{ type: 'reputation', amount: -4 }],
        lines: [
          {
            speaker: null,
            text: "Some new ones come up the road to the gate, wet to the knees. You know the names. You'd taken care over the spelling.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'side2_sent' }, next: 'carter' }],
        next: 'plans',
      },
      carter: {
        effects: [{ type: 'reputation', amount: -4 }],
        lines: [
          {
            speaker: null,
            text: 'A carter finds you in the dark, with an empty box, and waits for the next one to be filled.',
          },
          {
            speaker: null,
            text: "He says that they're very pleased, up at the Hall. They've found nearly everybody.",
          },
        ],
        next: 'plans',
      },
      hodd_burned: {
        lines: [{ speaker: 'hodd', text: 'I make only the one copy now. I keep reaching for the second sheet.' }],
        next: 'hub2',
      },
      hodd_sent: {
        lines: [
          {
            speaker: 'hodd',
            text: 'I know now who reads the second copy. I have tried to write it badly. I find that I cannot.',
          },
        ],
        next: 'hub2',
      },
      closed_class_north: {
        lines: [
          {
            speaker: 'nettle',
            text: "I'll go. I know which road she took. I can catch them up. They don't hurry.",
            or: {
              speaker: null,
              text: "Somebody goes up the north road after them. They aren't hard to catch up. They don't hurry.",
            },
          },
          {
            speaker: null,
            text: "It's two nights, there and back, and the money goes on horses. Bo took two goes. Nobody says anything else about it until supper.",
          },
        ],
        next: 'hub2',
      },
    },
  },
  map3_letter: {
    id: 'map3_letter',
    start: 'open',
    background: 'camp_road',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'A carter has come up from the marsh with the post. It\'s one letter, and it is addressed to "The Reeve, Up There".',
          },
          {
            speaker: null,
            text: '"Somebody has gone over on the step again. We would have it mended, only it\'s always been yours to see to."',
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' }],
        next: 'lamp',
      },
      watch: {
        lines: [
          {
            speaker: null,
            text: '"It\'s very quiet on the bridge. You said just until the school fell. We don\'t like to ask, but did you say until when?"',
          },
        ],
        next: 'end',
      },
      lamp: {
        lines: [
          {
            speaker: null,
            text: '"We\'ve kept your lamp lit. There isn\'t a rota. People just seem to be passing with a match."',
          },
        ],
        next: 'end',
      },
      end: {
        lines: [
          {
            speaker: 'nettle',
            text: "That step was loose when I was six. I'd only worry if they fixed it.",
            or: {
              speaker: 'hodd',
              text: 'I have been over on that step. I did not think it worth recording.',
              or: { speaker: null, text: 'You read it twice, and put it inside your coat.' },
            },
          },
        ],
      },
    },
  },
  map3_drummer: {
    id: 'map3_drummer',
    start: 'open',
    background: 'milestone_drummer',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "There is a drummer sitting on a milestone, with no drum. He's living. He has his hands under his arms.",
          },
          {
            speaker: 'slinger',
            text: "I've stopped. I just stopped. The marshal saw me go. She looked the other way. She had to think which way that was.",
          },
          { speaker: 'slinger', text: "Only I can't feel my hands. Does this road go to Crook Ferry?" },
        ],
        choices: [
          {
            id: 'gloves',
            text: 'Give him gloves, and the fare home. (60)',
            when: { type: 'gold', min: 60 },
            effects: [{ type: 'gold', amount: -60 }, { type: 'reputation', amount: 1 }],
            next: 'gloves',
          },
          { id: 'point', text: 'Tell him which town has a fire lit.', next: 'point' },
        ],
      },
      gloves: {
        lines: [
          { speaker: 'slinger', text: "That's very... I'll pay it back. Where do I send it?" },
          {
            speaker: 'hodd',
            text: 'Mudwick Span. It is two pennies to cross. The rest you may owe us.',
            or: { speaker: null, text: "You tell him Mudwick Span, and that it's two pennies to cross." },
          },
        ],
      },
      point: {
        background: 'white_road',
        lines: [
          {
            speaker: null,
            text: 'He thanks you, and goes off that way, tapping his leg as he walks. After a bit he notices, and makes himself stop.',
          },
        ],
      },
    },
  },
  map3_reading: {
    id: 'map3_reading',
    start: 'open',
    background: 'camp_road',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The wind has gone round to the north. If you stand away from the fire, you can hear him.',
          },
          {
            speaker: null,
            text: '"...Perrin Slate. Hester Slate. Odd Smallwood..." After each there\'s a pause, about as long as one word.',
          },
          {
            speaker: 'pell',
            text: "He sounds nice. I wasn't ready for that.",
            or: {
              speaker: 'nettle',
              text: "He sounds nice. Nobody told me he'd sound nice.",
              or: { speaker: null, text: 'He sounds nice. Nobody had warned you of that.' },
            },
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' }],
        next: 'end',
      },
      grumma: {
        lines: [
          {
            speaker: 'grumma',
            text: "That's the first line. That's the ones we stood up in the snow. He starts every hour with them.",
          },
          {
            speaker: null,
            text: "She has stopped stirring. After a while the voice gets to the end of the S's, and she starts again.",
          },
        ],
      },
      end: {
        lines: [
          {
            speaker: null,
            text: "That will be the first line, the ones who were stood up in the snow. One of the names is Wick Sedge. You listen until you've heard it.",
          },
        ],
      },
    },
  },
  map3_mittens: {
    id: 'map3_mittens',
    start: 'open',
    background: 'mittens_post',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "There's a marker post at the side of the road, and on top of it a pair of child's mittens. They're quite dry, with new snow all round.",
          },
          {
            speaker: 'hodd',
            text: 'There has been something at every mile. A spoon. A hat. I have been entering them as lost property.',
            or: null,
          },
          {
            speaker: null,
            text: 'One set of boot prints comes down from Halt as far as the post, and stops, and goes back. Somebody has been doing it for some time.',
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'grumma' }],
        next: 'end',
      },
      grumma: {
        lines: [
          {
            speaker: 'grumma',
            text: "That's my knitting. I made those for Wick. She'll be trying to remember what they're called, poor Linnet. Leave them where they are.",
          },
        ],
      },
      end: {
        lines: [
          {
            speaker: null,
            text: 'Inside one of them is a name tape, "W. Sedge", in Grumma\'s stitching. You leave them where they are.',
          },
        ],
      },
    },
  },
  map3_base_taken: {
    id: 'map3_base_taken',
    start: 'open',
    background: 'halt_town',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Nobody stops you at Halt. In the gateway there are two marks worn in the stone, side by side, where somebody has stood for thirty-one years.',
          },
          {
            speaker: 'hodd',
            text: 'She has gone down the causeway to look for us. We appear to have passed.',
            or: {
              speaker: null,
              text: "The marshal has gone down the causeway to look for you. You'll have to go back and meet her.",
            },
          },
        ],
      },
    },
  },
};
