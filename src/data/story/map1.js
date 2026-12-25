// Map 1, the Low Bridges: briefing, tutorial, events, Marshal Marrable, first camp.
export const map1 = {
  map1_intro: {
    id: 'map1_intro',
    start: 'open',
    background: 'camp_marsh_day',
    music: 'map1',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'The Low Bridges. Six towns, two temples, and a base at each end. This end is ours.',
          },
          {
            speaker: 'nettle',
            text: "That end's the Widewater School. Due east, as far as you can go. There's a marshal in it now. I learned to read in that building.",
          },
          {
            speaker: 'hodd',
            text: 'Every town we free pays its toll to us each day. Every squad we send out costs us bread each day. I recommend the first exceed the second.',
          },
          {
            speaker: 'grumma',
            text: "And don't march off and leave the bridge empty behind you. They took it once while we stood on it.",
          },
          {
            speaker: 'nettle',
            text: 'So. Send some of us out, take the towns, take the school. If the marshal goes down, the rest of them lose the beat.',
          },
        ],
        choices: [
          { id: 'how', text: 'How do we win?', next: 'win' },
          { id: 'marshal', text: 'Who is the marshal?', next: 'marshal' },
          { id: 'go', text: "Let's get on with it.", next: 'go' },
        ],
      },
      win: {
        lines: [
          {
            speaker: 'nettle',
            text: "Beat the marshal at the Widewater School, out at the east end. That's it. That's the whole war, down here.",
          },
          {
            speaker: 'hodd',
            text: 'Holding towns is not required. I would still hold four. They pay for our bread, and hurt squads can rest in them.',
          },
          {
            speaker: 'hodd',
            text: 'We lose if they take our bridge. If you are laid out, {leader}, we go on, but people will talk. I advise against both.',
          },
        ],
        choices: [
          { id: 'marshal', text: 'Who is the marshal?', next: 'marshal' },
          { id: 'go', text: "Let's get on with it.", next: 'go' },
        ],
      },
      marshal: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Somebody who writes things down. They posted a timetable for the drowning of Nether Tilt. Not drowning. Walking. You know what I mean.',
          },
          { speaker: 'grumma', text: 'Find out when you get there. Eat first.' },
        ],
        choices: [{ id: 'go', text: "Let's get on with it.", next: 'go' }],
      },
      go: {
        lines: [
          {
            speaker: null,
            text: 'Nettle points, straight along the road from the bridge: over one river, over the next, and there, on stilts, a roof with a bell on it.',
          },
          {
            speaker: 'nettle',
            text: "That's the school. Keep the sun behind you after dinner and you can't miss it.",
          },
          { speaker: 'grumma', text: 'Off you go, then. Mind the step.' },
        ],
      },
    },
  },
  tut_deploy: {
    id: 'tut_deploy',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Squads sit at the base until you send them out. Pick our bridge, pick a squad, and out they go.',
          },
          {
            speaker: 'hodd',
            text: 'Marching out costs coin, and so does staying out. A large squad is not a cheap squad.',
          },
          { speaker: 'hodd', text: 'If they take this base, we lose. Always leave a squad standing on it.' },
        ],
      },
    },
  },
  tut_move: {
    id: 'tut_move',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: "Now pick the squad and show it where to go. Soakham's nearest. It's the one that's mostly roof.",
          },
          {
            speaker: 'nettle',
            text: "Roads are quick. Reeds are slow. The river's very slow, unless you can fly. Grumma's asked me not to try it again.",
          },
          {
            speaker: 'nettle',
            text: 'Stop the clock whenever you want to think. I never do, but people say it helps.',
          },
        ],
      },
    },
  },
  tut_liberate: {
    id: 'tut_liberate',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Soakham is ours, in the sense that it is theirs again. It will pay its toll daily while we hold it.',
            or: {
              speaker: null,
              text: 'Soakham is free again. A town pays you its toll every day, for as long as you hold it.',
            },
          },
          {
            speaker: 'grumma',
            text: "They watch who comes through the gate, mind. Send someone gentle and they'll speak well of us. Hodd calls that reputation.",
            or: {
              speaker: null,
              text: "They watch who comes through the gate. Send someone gentle and they'll speak well of you. That is reputation.",
            },
          },
        ],
      },
    },
  },
  tut_card: {
    id: 'tut_card',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'pell',
            text: "You get a card for a good turn. It does something when you draw it. Then you keep it, to play once, in a fight. Once. They're not washable.",
            or: {
              speaker: null,
              text: 'People give you a card for a good turn. It does something when you draw it. Then you keep it, and can play it once, in a fight.',
            },
          },
        ],
      },
    },
  },
  tut_battle: {
    id: 'tut_battle',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: "When squads meet they fight it out by themselves. You don't get to shout at everyone. You do get to say who we go for.",
          },
          {
            speaker: 'nettle',
            text: 'Strongest, weakest, whoever we hurt best, or their leader. Knock out a leader and the rest are just a crowd in a field.',
          },
          {
            speaker: 'pell',
            text: "And you've got the cards. And you can leave. I'd like us all to remember that you can leave.",
          },
        ],
      },
    },
  },
  tut_result: {
    id: 'tut_result',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'The squad that did more harm won, and the other was pushed back. I realise that is a bleak sort of sum.',
            or: { speaker: null, text: 'The squad that did more harm won, and the other was pushed back.' },
          },
          {
            speaker: 'grumma',
            text: 'Their pale ones get up again after. Fell every one of a squad, or finish them with fire, and they stay down.',
            or: {
              speaker: null,
              text: 'Their pale ones get up again afterward. Fell every one of a squad, or finish them with fire, and they stay down.',
            },
          },
        ],
      },
    },
  },
  tut_formation: {
    id: 'tut_formation',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'The front row strikes most and is struck most. While anyone stands in it, no club gets past to the back. Put iron there. Me, for example.',
            or: { speaker: null, text: 'The front row strikes most and is struck most. While anyone stands in it, no club gets past to the back. Put iron there.' },
          },
          {
            speaker: 'pell',
            text: 'And I go at the back. Where I am not hit. I can do my work perfectly well from behind Hodd.',
            or: null,
          },
          {
            speaker: 'nettle',
            text: "Everybody does something different depending on the row. If someone's useless, try moving them before you shout at them.",
            or: {
              speaker: null,
              text: 'Everybody does something different depending on the row. If someone seems useless, try moving them.',
            },
          },
        ],
      },
    },
  },
  tut_night: {
    id: 'tut_night',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: "Sun's going. The dead ones hit harder in the dark, and most of us don't. Get people into a town, or keep them close.",
            mood: 'alarmed',
            or: {
              speaker: null,
              text: "The sun is going. The dead ones hit harder in the dark, and most trolls don't. Get people into a town, or keep them close.",
            },
          },
          {
            speaker: 'pell',
            text: "Some of us are all right at night. I'm just saying, if there are people who like that sort of thing, now would be the time for them.",
            or: null,
          },
        ],
      },
    },
  },
  tut_income: {
    id: 'tut_income',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Midday. Tolls in, wages out. If the second number is larger, call somebody home.',
            or: {
              speaker: null,
              text: 'Midday. Tolls come in, and wages go out. If the second number is larger, call somebody home.',
            },
          },
        ],
      },
    },
  },
  tut_temple: {
    id: 'tut_temple',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'grumma',
            text: "A temple'll mend a squad faster than a town will, and it can bring back someone who's been laid out, if you've the coin.",
            or: {
              speaker: null,
              text: "A temple mends a squad faster than a town does, and it can bring back someone who's been laid out, if you've the coin.",
            },
          },
          {
            speaker: 'grumma',
            text: "Only if nobody's said the toll for them. So we don't say it till we're sure.",
            or: null,
          },
        ],
      },
    },
  },
  tut_shop: {
    id: 'tut_shop',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'This town will sell to us, and there are trolls here looking for work. Buy before the hard fight, not after it.',
            or: {
              speaker: null,
              text: 'This town will sell to you, and there are trolls here looking for work. Buy before the hard fight, not after it.',
            },
          },
        ],
      },
    },
  },
  tut_base_empty: {
    id: 'tut_base_empty',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'hodd',
            text: 'I must object. We have no squad on our bridge. If they take it, we have lost, and I will have to write that down.',
            or: { speaker: null, text: 'You have no squad on your own bridge. If they take it, you have lost.' },
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_night_watch' }, next: 'eleven' }],
        next: 'send',
      },
      eleven: {
        lines: [
          {
            speaker: 'hodd',
            text: 'The eleven are there. They will not stop anybody. I asked them to, and they said "Here".',
            or: { speaker: null, text: 'The eleven are standing on it, very straight. They will not stop anybody.' },
          },
        ],
        next: 'send',
      },
      send: {
        lines: [
          {
            speaker: 'nettle',
            text: "A squad sat inside having its tea doesn't count. Send one out to stand on the bridge, or call somebody back.",
            or: {
              speaker: null,
              text: "A squad sitting inside doesn't count. Send one out to stand on the bridge, or call somebody back.",
            },
          },
        ],
      },
    },
  },
  tut_enemy_near: {
    id: 'tut_enemy_near',
    start: 'open',
    nodes: {
      open: {
        lines: [
          {
            speaker: 'nettle',
            text: "Something's making for our bridge. You can meet it on the road or let it come and hit us here. I'd meet it on the road.",
            or: {
              speaker: null,
              text: 'Something is making for your bridge. You can meet it on the road, or let it come.',
            },
          },
        ],
      },
    },
  },
  map1_tansy: {
    id: 'map1_tansy',
    start: 'open',
    background: 'eelmarket',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Eelmarket. The stalls are open, and people are keeping well back from one of them. A mossback the size of a hay barn is eating it.',
          },
          {
            speaker: 'tansy',
            text: "Don't run. She doesn't mind you, she minds running. Put your hand out flat. Lower. There.",
          },
          {
            speaker: 'tansy',
            text: "The rest hid in the eel sheds all week. The pale ones walked straight past her. Didn't look once. She took it hard.",
          },
          {
            speaker: 'nettle',
            text: 'And you stayed out here? By yourself?',
            or: {
              speaker: 'hodd',
              text: 'And you remained out here? By yourself?',
              or: { speaker: null, text: 'You ask if she has been out here all week by herself.' },
            },
          },
          { speaker: 'tansy', text: "I wasn't by myself." },
        ],
        choices: [
          {
            id: 'join',
            text: 'We could use you both.',
            effects: [
              { type: 'flag', flag: 'story_tansy_joined', value: true },
              { type: 'recruit', characterId: 'tansy' },
              { type: 'recruitClass', class: 'mossback', level: 3 },
              { type: 'reputation', amount: 1 },
            ],
            next: 'join',
          },
          {
            id: 'stay',
            text: 'Eelmarket needs you more.',
            effects: [{ type: 'reputation', amount: 2 }],
            next: 'stay',
          },
        ],
      },
      join: {
        lines: [
          {
            speaker: 'tansy',
            text: "I'll need to be near the big animals. They go better if somebody's told them what it's about.",
          },
          {
            speaker: null,
            text: "She tells the mossback what it's about. The mossback appears to have questions. Then she falls in behind you, and the road moves slightly.",
          },
        ],
      },
      stay: {
        lines: [
          {
            speaker: 'tansy',
            text: "Does it? I sell reeds. They've got through a hundred years on eels, they'll manage. I'm coming.",
          },
        ],
        next: 'joined',
      },
      joined: {
        effects: [
          { type: 'recruit', characterId: 'tansy' },
          { type: 'recruitClass', class: 'mossback', level: 3 },
          { type: 'flag', flag: 'story_tansy_joined', value: true },
        ],
        lines: [{ speaker: 'tansy', text: "Besides, she's eaten the only stall that owed me money." }],
      },
    },
  },
  map1_toll_house: {
    id: 'map1_toll_house',
    start: 'open',
    background: 'toll_house_under',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "Under the old toll house a stair goes down to the waterline. There are rings in the piers, at the height of a troll's wrists.",
          },
          {
            speaker: 'hodd',
            text: 'Pier chains. My grandfather was attached to one of these. He spoke well of the view.',
            or: {
              speaker: null,
              text: 'Pier chains. Everybody in the marsh had a grandparent who was attached to one of these.',
            },
          },
          {
            speaker: null,
            text: 'Every cuff is broken the same way, clean through the pin. On the last one somebody has scratched a mark. Four strokes and a fifth across.',
          },
          {
            speaker: 'nettle',
            text: "That's on their banners. That's the White King's mark. What's it doing down here?",
            or: {
              speaker: 'pell',
              text: "That's on their banners. That's the White King's mark. What's it doing down here?",
              or: { speaker: null, text: "You have seen that mark before. It's on the Parade's banners." },
            },
          },
          { speaker: 'grumma', text: 'Five strokes. Somebody counting. Put it back.', mood: 'grim', or: null },
        ],
        choices: [
          {
            id: 'keep',
            text: 'Take the cuff.',
            effects: [{ type: 'flag', flag: 'story_tally_cuff', value: true }],
            next: 'keep',
          },
          { id: 'back', text: 'Put it back.', effects: [{ type: 'reputation', amount: 1 }], next: 'back' },
        ],
      },
      keep: {
        lines: [
          { speaker: 'grumma', text: "Suit yourself. It's heavy, is all.", or: null },
          { speaker: 'pell', text: "It's worth about fourpence. I'm only saying what it's worth.", or: null },
        ],
        next: 'end',
      },
      back: {
        lines: [{ speaker: null, text: 'You hang it on its ring. Somebody straightens it, the way you would a picture.' }],
        next: 'end',
      },
      end: {
        lines: [
          {
            speaker: null,
            text: 'Behind the last pier is a strongbox the Barons forgot, or were too hurried to remember.',
          },
          {
            speaker: 'hodd',
            text: 'Three hundred. I will enter it as arrears.',
            or: { speaker: null, text: 'It comes to three hundred.' },
          },
        ],
      },
    },
  },
  map1_grudge_island: {
    id: 'map1_grudge_island',
    start: 'open',
    background: 'grudge_island',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Grudge Island is one hut and one very old troll, who has not spoken to Crook Ferry for fifty-one years and is not about to start with you.',
          },
          {
            speaker: 'townsfolk',
            text: "The dead lot came by. Told me I'd be with everyone I ever knew. I said, that's why I moved.",
          },
          {
            speaker: 'townsfolk',
            text: "Take this. I was saving it to throw at my brother, but I hear he's walking now. Doesn't seem fair on him.",
          },
          { speaker: null, text: 'You are given a card, slightly dented.' },
        ],
      },
    },
  },
  map1_rout: {
    id: 'map1_rout',
    start: 'open',
    background: 'roadside_fallen',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Among the fallen is a living one, a boy with a white strip at his wrist and a hole in his side. He is trying to be polite about it.',
          },
          {
            speaker: 'bridgehand',
            text: "I've the pay satchel. Two hundred and fifty. It's no use to me. You can have it, if you'd put me where the drums'll find me.",
          },
          { speaker: 'bridgehand', text: "Only my mum's walking. She'll look round for me." },
        ],
        choices: [
          {
            id: 'grumma',
            text: '"Grumma! Over here."',
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'unit', scope: 'leader', change: { alignment: 1 } },
              { type: 'flag', flag: 'story_helped_courier', value: true },
            ],
            next: 'grumma',
            when: { type: 'hasCharacter', characterId: 'grumma', alive: true },
          },
          {
            id: 'see',
            text: 'Get that hole seen to.',
            when: { type: 'not', of: { type: 'hasCharacter', characterId: 'grumma', alive: true } },
            effects: [
              { type: 'reputation', amount: 1 },
              { type: 'unit', scope: 'leader', change: { alignment: 1 } },
              { type: 'flag', flag: 'story_helped_courier', value: true },
            ],
            next: 'see',
          },
          {
            id: 'leave',
            text: 'Put him where he asks, and take the satchel.',
            effects: [
              { type: 'gold', amount: 250 },
              { type: 'flag', flag: 'story_courier_left', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'leave',
          },
        ],
      },
      grumma: {
        background: 'roadside_grumma',
        lines: [
          { speaker: 'grumma', text: "Hold still. It's a small hole. I've seen worse on a sieve." },
          {
            speaker: 'grumma',
            text: "Keep your satchel. You'll want the fare. You can go and find your mum when you can walk.",
          },
        ],
      },
      leave: {
        lines: [
          { speaker: null, text: 'You move him to the side of the road and put his hat straight. He thanks you.' },
          { speaker: 'nettle', text: "He said thank you. I wish that he hadn't.", or: null },
          { speaker: null, text: 'You are a good way off before you realise you have been walking in step.' },
        ],
      },
      see: {
        lines: [
          {
            speaker: 'nettle',
            text: "Hold still. It's a small hole. I've had worse off a fence.",
            or: { speaker: null, text: 'You hold the wound shut until it stops. It is a small hole.' },
          },
          {
            speaker: null,
            text: "You tell him to keep his satchel, as he'll want the fare. He can go and find his mother when he can walk.",
          },
        ],
      },
    },
  },
  map1_night_watch: {
    id: 'map1_night_watch',
    start: 'open',
    background: 'bridge_reeds',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Word from Mudwick Span. Eleven of the steady are standing in the reeds, past the lamp. Their drummer fell, and nobody has told them what to do.',
          },
          {
            speaker: 'hodd',
            text: 'I know them. Mr. Pilcher is third along. His wife has been down with his scarf.',
            or: {
              speaker: 'nettle',
              text: "That's Mr. Pilcher, third along. His wife's been down with his scarf.",
              or: { speaker: null, text: 'Mr. Pilcher is third along. His wife has been down with his scarf.' },
            },
          },
          {
            speaker: 'nettle',
            text: "If somebody stood them on the bridge, the school's second squad wouldn't come. They won't march on their own. And we'd all get some sleep.",
            or: {
              speaker: null,
              text: "If they stood on the bridge, the school's second squad wouldn't come. The dead won't march on their own. Everybody would get some sleep.",
            },
          },
          { speaker: 'grumma', text: "There's rain coming in.", or: null },
        ],
        choices: [
          {
            id: 'post',
            text: 'Put them on the bridge, until the school falls.',
            effects: [
              { type: 'flag', flag: 'story_night_watch', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'post',
          },
          {
            id: 'names',
            text: 'Read me their names.',
            effects: [{ type: 'flag', flag: 'story_watch_paid', value: true }, { type: 'reputation', amount: 1 }],
            next: 'names',
          },
        ],
      },
      post: {
        background: 'bridge_watch',
        lines: [
          {
            speaker: null,
            text: "They go up when they're asked, and stand very straight. In Mudwick they sleep with the shutters open, for the first time in a week.",
          },
          {
            speaker: 'hodd',
            text: 'No wages. No relief. I have looked for the drawback, and it is not in the accounts.',
            or: null,
          },
        ],
      },
      names: {
        lines: [
          {
            speaker: null,
            text: 'The names are read out, and you say the words into the reeds eleven times. Mrs. Pilcher does her own.',
          },
          {
            speaker: 'nettle',
            text: "That second squad'll come, then. Tomorrow, about ten. I'd have somebody on the bridge.",
            or: {
              speaker: 'hodd',
              text: 'Then the second squad will come. Tomorrow, about ten. I would have somebody on the bridge.',
              or: {
                speaker: null,
                text: 'That means the second squad will come, tomorrow, at about ten. Somebody ought to be on the bridge.',
              },
            },
          },
        ],
      },
    },
  },
  map1_boss: {
    id: 'map1_boss',
    start: 'open',
    background: 'marsh_road',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Somebody is speaking, clearly and not very loudly, and going back over the parts that matter.',
          },
        ],
        branches: [{ when: { type: 'not', of: { type: 'squadNear', siteId: 'widewater_school', radius: 3 } }, next: 'road' }],
        next: 'school',
      },
      honest: {
        lines: [
          { speaker: 'marrable', text: 'Thank you. Most people start by telling me about the seasons.' },
          { speaker: 'marrable', text: "Then you'll see I can't let you past." },
        ],
        next: 'fight',
      },
      ask: {
        lines: [
          { speaker: null, text: 'It is quiet for a while. The smallest one is holding a pencil.' },
          {
            speaker: 'marrable',
            text: "They used to ask why the marsh doesn't run out of water. Every spring. I had a very good answer.",
          },
          { speaker: 'marrable', text: "No. They don't. Please don't say anything else like that." },
        ],
        next: 'fight',
      },
      stand: { lines: [{ speaker: 'marrable', text: "You're speaking to a teacher. We say please." }], next: 'fight' },
      fight: {
        lines: [
          {
            speaker: 'marrable',
            text: "He cut my chain with his own hands, when I was six. There's a mark on the cuff. Whatever you've been told he is, he's ours.",
          },
          { speaker: 'marrable', text: 'Children, slates down. Stay behind me.' },
        ],
      },
      school: {
        background: 'schoolhouse',
        lines: [
          {
            speaker: null,
            text: 'The Widewater School. Somebody has been keeping the stove in. A troll in a chalky cloak finishes the sentence she is writing before she turns.',
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'nettle', alive: true }, next: 'greet' }],
        next: 'boots',
      },
      greet: {
        lines: [
          { speaker: 'marrable', text: "Nettle Crake. You've stopped slouching. Good." },
          { speaker: 'nettle', text: 'Miss Marrable?', mood: 'alarmed' },
        ],
        next: 'boots',
      },
      boots: {
        lines: [
          { speaker: 'marrable', text: 'Do come in, all of you. Boots by the door. We were just doing the rivers.' },
          {
            speaker: null,
            text: 'Seven children stand along the wall in order of height. They are not doing the rivers. They are not doing anything.',
          },
        ],
        next: 'class',
      },
      road: {
        background: 'marsh_road_class',
        lines: [
          {
            speaker: null,
            text: "It's a troll in a chalky cloak, walking down the middle of the road with a line behind her. She finishes the sentence before she stops.",
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'nettle', alive: true }, next: 'greet_road' }],
        next: 'walk',
      },
      greet_road: {
        lines: [
          { speaker: 'marrable', text: "Nettle Crake. You've stopped slouching. Good." },
          { speaker: 'nettle', text: 'Miss Marrable?', mood: 'alarmed' },
        ],
        next: 'walk',
      },
      walk: {
        lines: [
          {
            speaker: 'marrable',
            text: "We've come out to see the marsh, as it wouldn't come in and see us. We were just doing the rivers.",
          },
          {
            speaker: null,
            text: 'The line is seven children, in order of height. They are not doing the rivers. They are not doing anything.',
          },
        ],
        next: 'class',
      },
      class: {
        lines: [
          {
            speaker: 'nettle',
            text: "That's Tilly Marsh's class. They went through the ice. I went to the... we all went.",
            or: {
              speaker: 'grumma',
              text: "That's Tilly Marsh's class. They went through the ice. We all went to it. I did the soup.",
              or: {
                speaker: null,
                text: "It's Tilly Marsh's class. They went through the ice. Everybody in the marsh went to that funeral.",
              },
            },
          },
          {
            speaker: 'marrable',
            text: "Two winters ago. I'd told them it would hold. I had measured it, you see. In one place.",
          },
          {
            speaker: 'marrable',
            text: 'And then his drums came down the road, and called them, and they came out of the ground and stood in a line. Without being asked twice.',
          },
          {
            speaker: 'marrable',
            text: "I can't lose one of them again. Could you? I'd be grateful for an honest answer.",
          },
        ],
        choices: [
          {
            id: 'honest',
            text: "No. I don't suppose I could.",
            effects: [
              { type: 'unit', scope: 'leader', change: { alignment: 1 } },
              { type: 'flag', flag: 'story_told_marrable_no', value: true },
            ],
            next: 'honest',
          },
          {
            id: 'ask',
            text: 'Do they ever ask you anything?',
            effects: [{ type: 'flag', flag: 'story_asked_marrable', value: true }],
            next: 'ask',
          },
          { id: 'stand', text: 'Stand aside, Miss Marrable.', next: 'stand' },
        ],
      },
    },
  },
  map1_outro: {
    id: 'map1_outro',
    start: 'open',
    background: 'schoolhouse',
    music: 'dialogue',
    nodes: {
      open: {
        background: 'schoolhouse_after',
        lines: [
          {
            speaker: null,
            text: 'Her slate is in two pieces. She is sitting on a chair made for someone aged seven, counting heads.',
          },
          { speaker: 'marrable', text: 'Five, six, seven. All here. Good.' },
          {
            speaker: 'marrable',
            text: "The drums have stopped. They'll stand a while without them. Then they'll want to lie down. I've seen it.",
          },
          {
            speaker: 'marrable',
            text: "I know what you do. I know the words. If you mean to do it, please don't make me choose the order.",
          },
          {
            speaker: 'marrable',
            text: "Or you might leave them with me. The King sends us coal money, four hundred, and we don't feel the cold. I'd like you to have it.",
          },
        ],
        choices: [
          {
            id: 'pay',
            text: 'Say it for them, one by one.',
            effects: [
              { type: 'flag', flag: 'story_class_paid', value: true },
              { type: 'reputation', amount: 3 },
              { type: 'unit', scope: 'leader', change: { alignment: 3 } },
            ],
            next: 'pay',
          },
          {
            id: 'together',
            text: 'Ask her to say it with you.',
            when: {
              type: 'any',
              of: [{ type: 'flag', flag: 'story_asked_marrable' }, { type: 'flag', flag: 'story_told_marrable_no' }],
            },
            effects: [
              { type: 'flag', flag: 'story_class_paid', value: true },
              { type: 'reputation', amount: 4 },
              { type: 'unit', scope: 'leader', change: { alignment: 4 } },
            ],
            next: 'together',
          },
          {
            id: 'leave',
            text: 'Leave them with her. Just for now.',
            effects: [
              { type: 'flag', flag: 'story_class_walks', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'gold', amount: 400 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'leave',
          },
        ],
      },
      pay: {
        lines: [
          { speaker: null, text: 'You ask her for the names. She gives them to you spelled out.' },
          {
            speaker: null,
            text: "Tilly Marsh. Corben Reed. June Weir. Mop Dyer. Harl Dyer. Ansel Pyke. You're paid up. Cross over.",
          },
          { speaker: null, text: 'The smallest is called Bo. Bo is holding a pencil. It takes you two goes.' },
        ],
        next: 'released',
      },
      together: {
        lines: [
          { speaker: 'marrable', text: "I'm not sure I... Yes. Yes, it ought to be me. It should be done properly." },
          {
            speaker: null,
            text: 'She does it as a register. Each name, and a pause where the answer used to go. Then the words.',
          },
          {
            speaker: null,
            text: 'At the last one she stops and says that Bo was doing very well with his letters. You say you can see that. She says the words.',
          },
        ],
        next: 'released',
      },
      leave: {
        background: 'schoolhouse_back_room',
        lines: [
          {
            speaker: 'marrable',
            text: "Thank you. Oh, thank you. We'll keep to the back room. You won't hear us.",
            side: 'left', // the portrait would cover the children in the doorway
          },
          { speaker: null, text: 'That is true. You stand in the yard for a time and do not hear them.' },
          {
            speaker: 'nettle',
            text: "Bo was my cousin's. I'm not going to say anything. I'm just telling you whose he was.",
            or: {
              speaker: null,
              text: "The smallest is called Bo. He belonged to a cousin of Nettle's. Nobody mentions it.",
            },
          },
        ],
        next: 'after',
      },
      released: {
        background: 'schoolhouse_empty',
        lines: [{ speaker: null, text: 'The pencil is on the desk.' }],
        next: 'after',
      },
      after: {
        lines: [
          {
            speaker: 'hodd',
            text: 'There remains the marshal. She took six towns. There is a form for it.',
            or: {
              speaker: null,
              text: 'There remains the marshal. She took six towns. Somebody says that there must be a form for it.',
            },
          },
          {
            speaker: 'marrable',
            text: "I expect there is. I'd only point out that I've nowhere to be. What does a teacher do on a Tuesday, then?",
          },
        ],
        choices: [
          {
            id: 'spare',
            text: 'Open the school. People will come back.',
            effects: [{ type: 'flag', flag: 'story_marrable_spared', value: true }, { type: 'reputation', amount: 3 }],
            next: 'spare',
          },
          {
            id: 'banish',
            text: "Leave the marsh, and don't come back.",
            effects: [
              { type: 'flag', flag: 'story_marrable_banished', value: true },
              { type: 'unit', scope: 'leader', change: { alignment: -1 } },
            ],
            next: 'banish',
          },
        ],
      },
      spare: {
        lines: [
          { speaker: 'marrable', text: "They'll be behind. Everyone will be so behind." },
          { speaker: null, text: 'She looks at the board for a while, then wipes it, and writes up the date.' },
        ],
        next: 'close',
      },
      banish: {
        lines: [{ speaker: 'marrable', text: "Yes. That's fair. I'd have given the same." }],
        next: 'banish_alone',
        branches: [{ when: { type: 'flag', flag: 'story_class_walks' }, next: 'banish_seven' }],
      },
      close: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Rush was in that class. My brother. Not then, before. He was good at the rivers.',
            or: {
              speaker: null,
              text: "There's an old class drawing on the wall. The boy on the end is Rush Crake, Nettle's brother. He was good at the rivers.",
            },
          },
          {
            speaker: 'nettle',
            text: "He went with the Parade in autumn. I've been waiting for a good time to mention it, and there hasn't been one.",
            or: {
              speaker: null,
              text: 'He went with the Parade in autumn. Somebody has drawn a drum on him since, in chalk.',
            },
          },
        ],
      },
      banish_alone: {
        lines: [
          {
            speaker: null,
            text: 'She takes her chalk, puts it back, and takes the road north. After a mile she can be seen to be walking in step.',
          },
        ],
        next: 'close',
      },
      banish_seven: {
        lines: [
          {
            speaker: null,
            text: 'She takes her chalk, and goes to the back room, and says that they can bring their slates. They take the north road, in order of height.',
          },
        ],
        next: 'close',
      },
    },
  },
  camp1: {
    id: 'camp1',
    start: 'open',
    background: 'camp_marsh',
    music: 'camp',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: 'That night the marsh is loud with frogs. Nobody had noticed they were gone.' },
          {
            speaker: 'grumma',
            text: 'Onion. Before anybody asks.',
            or: { speaker: null, text: "There is soup. It's onion." },
          },
          { speaker: 'dob', text: "Twenty-six and a half. It's got leeks in, so it's nearly new." },
        ],
        branches: [
          { when: { type: 'not', of: { type: 'flag', flag: 'story_class_walks' } }, next: 'talk' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_class_walks' }, { type: 'flag', flag: 'story_marrable_banished' }],
            },
            next: 'walks_north',
          },
        ],
        next: 'walks',
      },
      walks: {
        background: 'camp_marsh_school',
        lines: [
          {
            speaker: null,
            text: 'Across the water the school has one window lit. Seven small shapes go past it, and back, and past it.',
          },
        ],
        next: 'talk',
      },
      talk: {
        lines: [
          {
            speaker: 'pell',
            text: "She said he was one of ours. The King. I'd assumed he was a sort of weather.",
            or: {
              speaker: 'hodd',
              text: 'She said that he was one of ours. The King. I had assumed that he was a sort of weather.',
              or: {
                speaker: null,
                text: 'Marrable said that the King was one of ours. People had been thinking of him as a sort of weather.',
              },
            },
          },
        ],
        branches: [
          {
            when: { type: 'not', of: { type: 'hasCharacter', characterId: 'grumma', alive: true } },
            next: 'tally_out',
          },
          { when: { type: 'flag', flag: 'story_tally_cuff' }, next: 'cuff' },
        ],
        next: 'mark',
      },
      cuff: {
        lines: [
          {
            speaker: 'nettle',
            text: "And there's this. Same mark as the banners, and it's older than any of us. Grumma, you know what it is. You've been peeling that onion for an hour.",
            or: {
              speaker: 'hodd',
              text: 'There is also this. It has the mark on the banners, and is older than any of us. Grumma? You have been peeling that onion for an hour.',
              or: {
                speaker: null,
                text: "The cuff goes round the fire, with the banners' mark on it. Grumma has been peeling the same onion for an hour.",
              },
            },
          },
        ],
        next: 'grumma',
      },
      mark: {
        lines: [
          {
            speaker: 'nettle',
            text: "And his mark was in the toll-house piers all along, everyone in the marsh has seen it. Grumma? You've been peeling that onion for an hour.",
            or: {
              speaker: 'hodd',
              text: 'His mark was in the toll-house piers all along. Everyone in the marsh has seen it. Grumma? You have been peeling that onion for an hour.',
              or: {
                speaker: null,
                text: 'Somebody says his mark was in the toll-house piers all along. Grumma has been peeling the same onion for an hour.',
              },
            },
          },
        ],
        next: 'grumma',
      },
      grumma: {
        lines: [
          { speaker: 'grumma', text: "It's a tally. Each night, when it got dark. He used to count us." },
          { speaker: 'nettle', text: 'Us?', or: { speaker: 'pell', text: 'Us?', or: null } },
          { speaker: 'grumma', text: 'Pass me that pan.' },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' }],
        next: 'hub',
      },
      hub: {
        lines: [{ speaker: null, text: 'The fire burns down. There is time to sit with someone before you sleep.' }],
        choices: [
          {
            id: 'hodd',
            text: 'Sit with Hodd.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'hodd', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp1_hodd' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp1_hodd', value: true }],
            next: 'hodd',
          },
          {
            id: 'nettle',
            text: 'Sit with Nettle.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp1_nettle' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp1_nettle', value: true }],
            next: 'nettle',
          },
          {
            id: 'pell',
            text: 'Sit with Pell.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'pell', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp1_pell' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp1_pell', value: true }],
            next: 'pell',
          },
          {
            id: 'tansy',
            text: 'Sit with Tansy.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'tansy', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp1_tansy' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp1_tansy', value: true }],
            next: 'tansy',
          },
          {
            id: 'relieve',
            text: 'Relieve the night watch at the bridge. (200)',
            when: { type: 'all', of: [{ type: 'flag', flag: 'story_night_watch' }, { type: 'gold', min: 200 }] },
            effects: [
              { type: 'gold', amount: -200 },
              { type: 'flag', flag: 'story_night_watch', value: false },
              { type: 'flag', flag: 'story_watch_paid', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: -1 },
              { type: 'reputation', amount: 5 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
            ],
            next: 'relieved',
          },
          { id: 'sleep', text: 'Get some sleep.', next: 'sleep' },
        ],
      },
      hodd: {
        lines: [
          {
            speaker: null,
            text: 'Hodd is writing receipts by firelight. There is one for each of the Parade that crossed at Mudwick, with the amount left blank.',
          },
          {
            speaker: 'hodd',
            text: 'The second copy is for the Bridge Office. It has always gone to the Bridge Office.',
          },
          {
            speaker: 'hodd',
            text: 'They crossed. They did not pay. I am not angry with them. It is only that it is still open.',
          },
        ],
        choices: [
          {
            id: 'names',
            text: 'Do you know their names?',
            effects: [{ type: 'reputation', amount: 1 }],
            next: 'hodd_names',
          },
          { id: 'burn', text: 'You could let it go.', next: 'hodd_go' },
        ],
      },
      hodd_names: {
        lines: [{ speaker: 'hodd', text: 'Most of them. I took their tolls for eleven years. You get to know a hand.' }],
        next: 'hub',
      },
      hodd_go: { lines: [{ speaker: 'hodd', text: 'I could. Then it would be as though nobody had crossed.' }], next: 'hub' },
      nettle: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Dad had the lung. Rush sat up with him every night. I went out scouting every night. We both knew which one of us was being useful.',
          },
          {
            speaker: 'nettle',
            text: 'Then the Parade came by and Dad got up and walked out with them. Coughing stopped and everything. And Rush went after.',
          },
        ],
        choices: [
          { id: 'right', text: 'Would you have gone?', next: 'nettle_right' },
          {
            id: 'back',
            text: "We'll find him.",
            effects: [{ type: 'flag', flag: 'story_promised_nettle', value: true }],
            next: 'nettle_back',
          },
        ],
      },
      nettle_right: {
        lines: [
          {
            speaker: 'nettle',
            text: "I was on the roof when they left. I had a clear shot at the drummer. I've thought about that more than I'd like.",
          },
        ],
        next: 'hub',
      },
      nettle_back: {
        lines: [{ speaker: 'nettle', text: "Don't say it unless you mean it. No, all right. You've said it now." }],
        next: 'hub',
      },
      pell: {
        lines: [
          {
            speaker: 'pell',
            text: 'This is Temperance. I lost the real one down a well. So I drew a new one, on a turnip label. You can still see where it says Best Mashed.',
          },
          {
            speaker: 'pell',
            text: "It works the same. I find that worrying. Either the cards don't matter or the turnip does.",
          },
        ],
        next: 'hub',
      },
      tansy: {
        lines: [
          {
            speaker: 'tansy',
            text: "She's off her food, the big one. It's the smell. Snow, coming off those pale folk. In a marsh, in warm weather.",
          },
          {
            speaker: 'tansy',
            text: "Animals don't hold with it. A cow'll stand by a dead calf for a day. Then she'll walk away and eat. I used to think that was hard of her.",
          },
        ],
        next: 'hub',
      },
      sleep: {
        lines: [{ speaker: null, text: 'The frogs keep on. You had forgotten that you used to find them annoying.' }],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'sleep_grumma' }],
      },
      watch: {
        effects: [{ type: 'reputation', amount: -5 }],
        lines: [
          {
            speaker: 'hodd',
            text: 'The night watch at the bridge has given no trouble. People have begun going round by the ford.',
            or: {
              speaker: null,
              text: 'The night watch at the bridge has given no trouble. People have begun going round by the ford.',
            },
          },
          {
            speaker: 'hodd',
            text: 'I asked them why. They said it was only that nobody up there had coughed.',
            or: { speaker: null, text: 'Asked why, they said it was only that nobody up there had coughed.' },
          },
        ],
        next: 'hub',
      },
      relieved: {
        lines: [
          {
            speaker: null,
            text: 'Three living trolls are hired for the bridge. By morning there are eleven receipts in the box, and a pair of wet boots by the fire.',
          },
          {
            speaker: 'hodd',
            text: 'Mrs. Pilcher asked if the scarf could go with him. There is no rule against it.',
            or: { speaker: null, text: "Mrs. Pilcher asked if the scarf could go with him. There's no rule against it." },
          },
        ],
        next: 'hub',
      },
      tally_out: {
        lines: [
          {
            speaker: null,
            text: "And there's his mark, on the banners, and on the old pier chains too. Four strokes and a fifth across. Somebody was counting people.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_night_watch' }, next: 'watch' }],
        next: 'hub',
      },
      sleep_grumma: {
        lines: [
          {
            speaker: null,
            text: 'Grumma is still up when you lie down. She is saying something under her breath, slowly, like someone reading a list.',
          },
        ],
      },
      walks_north: {
        lines: [
          {
            speaker: null,
            text: "Far up the north road is one lantern, with seven small shapes behind it. It doesn't stop for the night.",
          },
        ],
        next: 'talk',
      },
    },
  },
  map1_base_taken: {
    id: 'map1_base_taken',
    start: 'open',
    background: 'schoolhouse_left',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: "The Widewater School is empty. The stove is lit, and the date on the board is today's. Seven slates are stacked in order of size.",
          },
          {
            speaker: 'nettle',
            text: "She's taken them out on the marsh road. She always did, if it was dry. We'll have to go and meet her.",
            or: {
              speaker: null,
              text: 'She has taken her class out on the marsh road. You will have to go and meet her.',
            },
          },
        ],
      },
    },
  },
};
