// Map 2, the Turnip Hills: briefing, recruits, Dob, Marshal Harrow, second camp.
export const map2 = {
  map2_intro: {
    id: 'map2_intro',
    start: 'open',
    background: 'hill_farm',
    music: 'map2',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The Turnip Hills, at noon. The fields run all the way to the woods and there is not one weed in them.',
          },
          {
            speaker: null,
            text: 'Pale figures are hoeing, row after row, in step. They were at it when you made camp last night. They were at it when you woke.',
          },
          {
            speaker: 'hodd',
            text: 'The harvest is in excellent order. I do not like it.',
            or: { speaker: 'nettle', text: "The harvest's in perfect order. I don't like it.", or: null },
          },
          {
            speaker: 'nettle',
            text: 'Marshal Harrow runs it. Farmer. He took the hills without a fight, he just fed people until they stopped arguing.',
            or: {
              speaker: 'hodd',
              text: 'Marshal Harrow runs it. He is a farmer. He took the hills without a fight. He fed people until they stopped arguing.',
              or: {
                speaker: null,
                text: "Marshal Harrow runs it. He's a farmer. He took the hills without a fight. He just fed people until they stopped arguing.",
              },
            },
          },
          {
            speaker: 'hodd',
            text: 'The towns here are divided. Some will be glad to see us. Some have full cellars for the first time, and will want to know what we are for.',
            or: {
              speaker: null,
              text: "The towns here are divided. Some will be glad to see you. Some have full cellars for the first time, and will want to know what you're for.",
            },
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_courier_left' }, next: 'boy' },
          { when: { type: 'flag', flag: 'story_class_walks' }, next: 'letter' },
        ],
        next: 'dob',
      },
      boy: {
        effects: [{ type: 'reputation', amount: -6 }],
        lines: [
          {
            speaker: null,
            text: 'In the third row is a boy with his hat on straight. He is hoeing beside a woman, and the two of them are in perfect step.',
          },
          {
            speaker: 'nettle',
            text: "That's him from the road. He found her, then.",
            or: { speaker: null, text: "It's the boy from the marsh road. He found her, then." },
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_class_walks' }, next: 'letter' }],
        next: 'dob',
      },
      letter: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Before we go on. There is news of the school.',
            or: { speaker: null, text: 'Before you go on, there is news of the school.' },
          },
        ],
        next: 'letter_road',
        branches: [{ when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'letter_open' }],
      },
      letter_open: {
        effects: [{ type: 'reputation', amount: -6 }],
        lines: [
          {
            speaker: 'hodd',
            text: 'Miss Marrable writes that attendance is full. The other parents are keeping theirs at home, until they get used to it.',
            or: {
              speaker: null,
              text: 'Miss Marrable writes that attendance is full. The other parents are keeping theirs at home, until they get used to it.',
            },
          },
        ],
        next: 'dob',
      },
      letter_road: {
        effects: [{ type: 'reputation', amount: -6 }],
        lines: [
          {
            speaker: 'nettle',
            text: 'Somebody saw a teacher going north, with seven. People came out to wave. Then they went in again.',
            or: {
              speaker: null,
              text: 'A teacher was seen going north, with seven. People came out to wave. Then they went in again.',
            },
          },
        ],
        next: 'dob',
      },
      ask: {
        lines: [
          {
            speaker: 'nettle',
            text: "Rush is with this lot. He drums. If it comes to a fight with the drummers, I'd like to be there. I'd like not to be late.",
            or: { speaker: null, text: "Nettle's brother Rush is with this lot. He drums." },
          },
        ],
        choices: [{ id: 'plan', text: "What's the plan?", next: 'plan' }, { id: 'go', text: 'March.', next: 'go' }],
      },
      plan: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Harrow Grange, far side of the beech woods. Beat him there. Hollowell and Rootmarket are on the way, and worth stopping for.',
            or: {
              speaker: 'hodd',
              text: 'Harrow Grange is on the far side of the beech woods. We must beat him there. Hollowell and Rootmarket are on the way, and worth a stop.',
              or: {
                speaker: null,
                text: 'Harrow Grange is on the far side of the beech woods. He has to be beaten there. Hollowell and Rootmarket are on the way.',
              },
            },
          },
          {
            speaker: 'hodd',
            text: 'There is also said to be a burial ground nobody will give me directions to. I consider that a direction.',
            or: {
              speaker: null,
              text: 'There is also said to be a burial ground, which nobody will give directions to.',
            },
          },
        ],
        choices: [{ id: 'go', text: 'March.', next: 'go' }],
      },
      dob: {
        lines: [
          {
            speaker: null,
            text: 'Dob Fennel, who carries the soup, is standing by the gate with the big pot on his back and his hat on.',
          },
          {
            speaker: 'dob',
            text: "Up to the high farms! They've got folk hiding there who haven't had anything hot in a week. I'll be back by dark tomorrow.",
          },
          { speaker: 'dob', text: "They do one with beetroot up there. That'd be twenty-seven." },
          {
            speaker: 'grumma',
            text: 'Keep the lid on. And keep off the road.',
            or: {
              speaker: 'hodd',
              text: 'Keep the lid on. And keep off the road.',
              or: { speaker: null, text: '"Keep the lid on," somebody tells him. "And keep off the road."' },
            },
          },
        ],
        next: 'ask',
      },
      go: {
        lines: [
          {
            speaker: 'grumma',
            text: "Off you go. Watch the hedges, there's more behind them than turnips.",
            or: { speaker: null, text: '"Watch the hedges," somebody says. "There\'s more behind them than turnips."' },
          },
        ],
      },
    },
  },
  map2_rush: {
    id: 'map2_rush',
    start: 'open',
    background: 'hollowell',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Hollowell. One of the Parade has stayed behind. He is sitting on the horse trough, with his drumsticks laid down beside him.',
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'nettle', alive: true }, next: 'hello' }],
        next: 'alone',
      },
      marrable: {
        lines: [
          {
            speaker: 'rush',
            text: "Miss Marrable wrote to me. She says the school's open. She corrected my last letter and sent it back.",
          },
        ],
        next: 'dad',
        branches: [{ when: { type: 'flag', flag: 'story_promised_nettle' }, next: 'promised' }],
      },
      willing: {
        lines: [
          {
            speaker: 'rush',
            text: "People here talk about you. They say you ask the names first. I didn't think anyone was still doing that.",
          },
        ],
        next: 'dad',
        branches: [{ when: { type: 'flag', flag: 'story_promised_nettle' }, next: 'promised' }],
      },
      promised: {
        lines: [
          {
            speaker: 'nettle',
            text: "{leader} said that we'd find you. I didn't think it'd be on a trough.",
            or: null,
          },
        ],
        next: 'dad',
      },
      dad: {
        lines: [
          { speaker: 'nettle', text: "Where's Dad?", or: { speaker: null, text: 'You ask him about their father.' } },
          {
            speaker: 'rush',
            text: "Third row. He's in good step. I drum, and he walks, and at night I sit by him and tell him about the day. He used to nod.",
          },
          {
            speaker: 'rush',
            text: "It was about a month ago he stopped nodding. I've been trying to work out what I did.",
          },
        ],
        choices: [
          {
            id: 'pay',
            text: 'We can go to him together.',
            effects: [
              { type: 'flag', flag: 'story_rush_joined', value: true },
              { type: 'flag', flag: 'story_father_paid', value: true },
              { type: 'recruit', characterId: 'rush' },
              { type: 'reputation', amount: 4 },
            ],
            next: 'pay',
          },
          {
            id: 'join',
            text: 'Then stop drumming, and come with us.',
            effects: [
              { type: 'flag', flag: 'story_rush_joined', value: true },
              { type: 'recruit', characterId: 'rush' },
              { type: 'reputation', amount: 2 },
            ],
            next: 'join',
          },
          {
            id: 'refuse',
            text: "You've done enough. Go home.",
            effects: [{ type: 'flag', flag: 'story_rush_refused', value: true }],
            next: 'refuse',
          },
        ],
      },
      pay: {
        background: 'hollowell_lane',
        lines: [
          {
            speaker: null,
            text: 'He is in the lane behind the mill, facing the wall, walking very slightly on the spot.',
          },
          { speaker: 'nettle', text: "Hello, Dad. I'm not on the roof this time.", or: null },
          { speaker: 'rush', text: "Aldous Crake. You're paid up. We're both saying it. Cross over." },
          {
            speaker: null,
            text: 'Afterward Rush breaks the drumsticks over his knee. It takes him three attempts, and nobody says anything about it.',
          },
        ],
      },
      join: {
        lines: [
          { speaker: 'rush', text: 'If I stop, that row stops. Do you understand? They just stop where they are.' },
          {
            speaker: 'nettle',
            text: "They've stopped, Rush. They've been stopped the whole time.",
            or: { speaker: null, text: "You tell him that they've stopped. They have been stopped the whole time." },
          },
          {
            speaker: null,
            text: 'He looks at the drumsticks for a while. Then he puts them in the trough and holds them under, as if they might come up again.',
          },
        ],
      },
      refuse: {
        lines: [
          { speaker: 'rush', text: "Home. Yes. That's where I'd say, too, if I were you." },
          { speaker: null, text: 'He picks up the drumsticks and goes. He takes the north road.' },
          {
            speaker: 'nettle',
            text: "You could have asked me first. That's all. You could have just looked at me.",
            or: null,
          },
        ],
      },
      unwilling: {
        effects: [{ type: 'flag', flag: 'story_rush_refused', value: true }],
        lines: [
          {
            speaker: 'rush',
            text: "They talk about you here. They hide the good plates when they hear you're coming. That's not what I left home to go back to.",
          },
          {
            speaker: 'nettle',
            text: "Rush, that's not... It isn't like that.",
            or: { speaker: null, text: "You tell him that it isn't like that." },
          },
          { speaker: 'rush', text: "Isn't it? Nobody's ever hidden a plate from Dad." },
          { speaker: null, text: 'He goes north, carefully, like someone carrying a full bucket.' },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'nettle', alive: true }, next: 'bend' }],
      },
      hello: {
        lines: [
          { speaker: 'rush', text: 'Hello, Nettle.' },
          { speaker: 'nettle', text: "Don't you hello me. You left the back door open. It rained in for a month." },
          { speaker: 'rush', text: "I know what you're going to say. I practised it too. I do both parts." },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'reputation', min: 45 },
                {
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
              ],
            },
            next: 'willing_kept',
          },
          { when: { type: 'reputation', min: 45 }, next: 'willing' },
        ],
        next: 'unwilling',
      },
      alone: {
        lines: [
          { speaker: 'rush', text: "You're the reeve. Is Nettle with you?" },
          {
            speaker: null,
            text: "You tell him that she's been laid out, and that she isn't paid up. He asks you to say the second part again.",
          },
        ],
        branches: [
          { when: { type: 'flag', flag: 'story_marrable_spared' }, next: 'marrable' },
          {
            when: {
              type: 'all',
              of: [
                { type: 'reputation', min: 45 },
                {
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
              ],
            },
            next: 'willing_kept',
          },
          { when: { type: 'reputation', min: 45 }, next: 'willing' },
        ],
        next: 'unwilling',
      },
      willing_kept: {
        lines: [
          {
            speaker: 'rush',
            text: "People like you here. They say you're no trouble, and the ones you keep are no trouble either. I used to say that about us.",
          },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_promised_nettle' }, next: 'promised' }],
        next: 'dad',
      },
      bend: { lines: [{ speaker: null, text: 'Nettle lets him get as far as the bend before she sits down.' }] },
    },
  },
  map2_mump: {
    id: 'map2_mump',
    start: 'open',
    background: 'rootmarket',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Rootmarket. A round troll with a very good moustache is standing outside a workshop with no front wall, and holding out a piece of paper.',
          },
          {
            speaker: 'mump',
            text: "One wall. You'll find it itemised. Mump Tarrow, dolls and doll repair, and I'm sorry to say I've had to charge for the dust.",
          },
          {
            speaker: 'hodd',
            text: 'This is a well-made bill.',
            or: {
              speaker: 'pell',
              text: "That's a very tidy bill.",
              or: { speaker: null, text: 'It is a very tidy bill.' },
            },
          },
          {
            speaker: 'mump',
            text: "Thank you. It's nice when people notice. I should mention I also sell to the other side. They pay late, so I'm open to a change.",
          },
          {
            speaker: null,
            text: 'Behind him something made of clay, twice your height, is trying to put the wall back and has got it upside down.',
          },
        ],
        choices: [
          {
            id: 'pay',
            text: 'Pay the bill, and hire him. (300)',
            when: { type: 'gold', min: 300 },
            effects: [
              { type: 'gold', amount: -300 },
              { type: 'flag', flag: 'story_mump_joined', value: true },
              { type: 'recruit', characterId: 'mump' },
            ],
            next: 'pay',
          },
          {
            id: 'haggle',
            text: 'Half, and you can tell people we hired you.',
            when: { type: 'all', of: [{ type: 'reputation', min: 60 }, { type: 'gold', min: 150 }] },
            effects: [
              { type: 'gold', amount: -150 },
              { type: 'flag', flag: 'story_mump_joined', value: true },
              { type: 'recruit', characterId: 'mump' },
            ],
            next: 'haggle',
          },
          {
            id: 'later',
            text: "We can't afford a wall.",
            effects: [{ type: 'flag', flag: 'story_mump_waiting', value: true }],
            next: 'later',
          },
        ],
      },
      pay: {
        lines: [
          { speaker: 'mump', text: 'Paid at once, and in coins. I hardly know where to look.' },
          {
            speaker: 'mump',
            text: "The clay ones'll follow me. They don't tire, and when they fall over I turn them back into mud. I find that's where people go wrong.",
          },
        ],
      },
      haggle: {
        lines: [
          {
            speaker: 'mump',
            text: "Reputation. You want to pay me in reputation. It's the oldest trick there is, and the maddening thing is, yours is good.",
          },
          { speaker: 'mump', text: "Half. But I'm telling everyone it was full price." },
        ],
      },
      later: {
        lines: [
          {
            speaker: 'mump',
            text: "No, well. Nobody can. I'll be at your camp when the fighting's done, in case somebody's dropped a purse.",
          },
        ],
      },
    },
  },
  map2_isk: {
    id: 'map2_isk',
    start: 'open',
    background: 'sexton_rest',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'A walled field behind a yew hedge. Forty rows of graves, beautifully cut, and every one of them open.',
          },
          { speaker: null, text: 'A tall troll in a black coat is sweeping the edges.' },
          {
            speaker: 'isk',
            text: "Mind the third row. It's soft. I am Isk Sexton. I'd offer you a plot, but as you see, there's been some difficulty with people keeping to them.",
          },
          {
            speaker: 'isk',
            text: 'Forty-one years of work. They walked out of it in a quarter of an hour. Several of them left the flowers.',
          },
        ],
        branches: [
          {
            when: {
              type: 'any',
              of: [
                { type: 'reputation', max: 39 },
                {
                  type: 'any',
                  of: [
                    { type: 'flag', flag: 'story_kept', is: 2 },
                    { type: 'flag', flag: 'story_kept', is: 3 },
                    { type: 'flag', flag: 'story_kept', is: 4 },
                    { type: 'flag', flag: 'story_kept', is: 5 },
                    { type: 'flag', flag: 'story_kept', is: 6 },
                  ],
                },
              ],
            },
            next: 'refuse',
          },
        ],
        next: 'willing',
      },
      refuse: {
        effects: [{ type: 'flag', flag: 'story_isk_refused', value: true }],
        lines: [
          {
            speaker: 'isk',
            text: 'I know who you are. They told me at Cider End. You take a town and leave the fallen in the lane for the drums to find.',
          },
          {
            speaker: 'isk',
            text: "I've buried better trolls than you, and I've buried worse. I have not yet worked for either. Good day.",
          },
          {
            speaker: 'isk',
            text: "If you should ever take to finishing what you start, I'll hear of it. People do tell me things.",
          },
        ],
        next: 'ledger',
      },
      willing: {
        lines: [
          {
            speaker: 'isk',
            text: 'They say you use the words. In full? Not "paid up" over your shoulder while you go through the pockets?',
          },
        ],
        choices: [
          {
            id: 'full',
            text: 'In full. By name, if we can get it.',
            effects: [
              { type: 'flag', flag: 'story_isk_joined', value: true },
              { type: 'recruit', characterId: 'isk' },
              { type: 'reputation', amount: 2 },
            ],
            next: 'full',
          },
          {
            id: 'try',
            text: "When there's time.",
            effects: [{ type: 'flag', flag: 'story_isk_joined', value: true }, { type: 'recruit', characterId: 'isk' }],
            next: 'try',
          },
          {
            id: 'no',
            text: "We've no need of a gravedigger.",
            effects: [{ type: 'flag', flag: 'story_isk_declined', value: true }],
            next: 'no',
          },
        ],
      },
      full: {
        lines: [
          { speaker: 'isk', text: "Then I have been waiting for you, and I'm sorry about the state of the place." },
          { speaker: null, text: 'The spade, when Isk picks it up, turns out to have been sharpened down one side.' },
        ],
        next: 'ledger',
      },
      try: {
        lines: [
          {
            speaker: 'isk',
            text: "That's honest. There's never time. One does it anyway, and is late for supper. I'll come and see to it that you're late.",
          },
        ],
        next: 'ledger',
      },
      no: {
        lines: [
          {
            speaker: 'isk',
            text: "Everyone says so, until quite near the end. I'll be here. I've a lot of filling in to do.",
          },
        ],
        next: 'ledger',
      },
      ledger: {
        effects: [{ type: 'flag', flag: 'story_ledger', value: true }],
        lines: [
          {
            speaker: null,
            text: 'In the gatehouse is the burial ledger. It goes back forty-one years. One page is headed with the name of somebody you have a song about.',
          },
          {
            speaker: null,
            text: '"Osk Underspan. Plot kept, by request of friends. Thirty-one years. Not used." Beside it, in the margin, four strokes and a fifth across.',
          },
          {
            speaker: 'hodd',
            text: 'Osk Underspan broke the pier chains. He died in the Free Winter. There are nine verses about it.',
            or: {
              speaker: null,
              text: 'Osk Underspan broke the pier chains, and died in the Free Winter. There are nine verses about it.',
            },
          },
          {
            speaker: 'hodd',
            text: 'I will need to make a correction to the ninth.',
            or: { speaker: null, text: 'Somebody will need to make a correction to the ninth.' },
          },
        ],
      },
    },
  },
  map2_dry_cellar: {
    id: 'map2_dry_cellar',
    start: 'open',
    background: 'dry_cellar',
    music: 'dialogue',
    nodes: {
      open: {
        effects: [{ type: 'flag', flag: 'story_dry_cellar', value: true }],
        lines: [
          {
            speaker: null,
            text: 'Under a burned barn is a cellar that has kept perfectly dry for thirty years. There are forty sacks of seed corn in it, and a note.',
          },
          {
            speaker: null,
            text: '"Hid these from the Barons. Will come back in spring." It is dated the first week of the Free Winter.',
          },
          {
            speaker: 'nettle',
            text: 'The next village is half a mile off. They were starving half a mile off.',
            or: {
              speaker: null,
              text: 'The next village is half a mile off. They were starving, that winter, half a mile off.',
            },
          },
          {
            speaker: 'grumma',
            text: "They didn't know. Nobody knew who had what. That was the whole of it, that winter. Nobody knew.",
            mood: 'grim',
            or: {
              speaker: null,
              text: 'Nobody there knew. Nobody here had told them. That seems to have been the whole of it.',
            },
          },
          {
            speaker: null,
            text: 'Under the sacks is what the farmer was really worried about: a purse, and something wrapped in oilcloth.',
          },
        ],
        choices: [
          {
            id: 'send',
            text: 'Send the corn down to Hollowell, for spring.',
            effects: [{ type: 'flag', flag: 'story_corn_sent', value: true }, { type: 'reputation', amount: 1 }],
            next: 'send',
          },
          {
            id: 'sell',
            text: 'Sell it. There are wages to pay. (400)',
            effects: [{ type: 'flag', flag: 'story_corn_sold', value: true }, { type: 'gold', amount: 400 }],
            next: 'sell',
          },
        ],
      },
      send: {
        lines: [
          {
            speaker: 'nettle',
            text: 'Half a mile. It took them thirty-one years to get it half a mile.',
            or: {
              speaker: 'hodd',
              text: 'Half a mile. It has taken thirty-one years to go half a mile.',
              or: { speaker: null, text: 'Half a mile. It has taken it thirty-one years to get there.' },
            },
          },
        ],
      },
      sell: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Four hundred. It is a fair price, and we are eleven days behind with the wages. I have checked both.',
            or: { speaker: null, text: "Four hundred. It's a fair price, and the wages are eleven days behind." },
          },
        ],
      },
    },
  },
  map2_dob: {
    id: 'map2_dob',
    start: 'open',
    background: 'hill_lane_dusk',
    music: 'dialogue',
    nodes: {
      open: {
        effects: [{ type: 'flag', flag: 'story_dob_home', value: true }],
        lines: [
          {
            speaker: null,
            text: "Dob is coming down from the high farms, along the hedge, very slowly. There's a hole through the pot on his back, and it goes on through him.",
          },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'with_grumma' }],
        next: 'with_you',
      },
      with_grumma: {
        lines: [
          { speaker: 'grumma', text: "That's Dob." },
          {
            speaker: 'dob',
            text: 'They were on the road. I kept off it, like you said. They were just on both sides of it.',
          },
          { speaker: 'dob', text: 'I kept the lid on.' },
          { speaker: 'grumma', text: 'So you did. Come here. Sit down. Not there, by me.' },
          { speaker: 'dob', text: 'It was beetroot. There was a sort of a dumpling. Can I put it down as two?' },
          { speaker: 'grumma', text: 'Put it down as two.' },
          {
            speaker: null,
            text: "He dies a little before the lamps are lit, leaning on her, with the lid still on. She doesn't move for a while, so nobody else does either.",
          },
          {
            speaker: 'grumma',
            text: "We'll carry him with us. You'll want to say the words properly, {leader}, in camp. There's a hill to finish first.",
          },
        ],
      },
      with_you: {
        lines: [
          {
            speaker: 'dob',
            text: 'They were on the road. I kept off it, like I was told. They were just on both sides of it.',
          },
          { speaker: 'dob', text: 'I kept the lid on.' },
          { speaker: null, text: 'You sit him down out of the wind, next to you.' },
          { speaker: 'dob', text: 'It was beetroot. There was a sort of a dumpling. Can I put it down as two?' },
          { speaker: null, text: 'You tell him to put it down as two.' },
          {
            speaker: null,
            text: 'He dies a little before the lamps are lit, leaning on your shoulder, with the lid still on.',
          },
          {
            speaker: null,
            text: "You'll carry him with you, and say the words properly, in camp. There's a hill to finish first.",
          },
        ],
      },
    },
  },
  map2_boss: {
    id: 'map2_boss',
    start: 'open',
    background: 'hill_farm',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'There is a smell of new bread. After a week in the hills it is very hard to be stern about.',
          },
        ],
        branches: [{ when: { type: 'not', of: { type: 'squadNear', siteId: 'harrow_grange', radius: 3 } }, next: 'road' }],
        next: 'yard',
      },
      loaf: {
        lines: [
          { speaker: null, text: 'It is good bread. That makes it worse.' },
          {
            speaker: 'harrow',
            text: "There you are, then. You've eaten with the Parade, and it didn't bite. Now, do you still want to break the plough?",
          },
        ],
        next: 'king',
      },
      asked: {
        lines: [
          {
            speaker: 'harrow',
            text: "I asked my brother. He's second from the end, there, in the hat. He didn't say no.",
          },
          {
            speaker: 'hodd',
            text: 'Did he say anything?',
            or: { speaker: null, text: 'You ask if he said anything.' },
          },
          { speaker: 'harrow', text: 'He was never a talker.' },
        ],
        next: 'king',
      },
      none: {
        lines: [
          {
            speaker: 'harrow',
            text: "Good. Then there's four hundred rows to do by hand before the frost, and I make you about forty. Ten rows each. Shall I find you a hoe?",
          },
        ],
        next: 'king',
      },
      king: {
        lines: [
          {
            speaker: 'harrow',
            text: "I was eight, in the Free Winter. We'd won. Everyone kept telling us so. I had two sisters at the start of it.",
          },
          {
            speaker: 'harrow',
            text: "Osk Underspan saw that, and he said never again, and he meant it. You sing about him. I work for him. That's the difference between us.",
          },
          {
            speaker: 'nettle',
            text: 'Osk Underspan? The one with nine verses?',
            or: {
              speaker: 'hodd',
              text: 'Osk Underspan. There are nine verses about his death.',
              or: {
                speaker: 'pell',
                text: "The one in the song? It's quite a long song. He dies in it.",
                or: { speaker: null, text: 'It takes everyone a moment. There are nine verses about how he died.' },
              },
            },
          },
          { speaker: 'harrow', text: 'Eight, and a kindness. Who else ever came back for anybody?' },
          { speaker: 'harrow', text: 'Come along, lads. Mind the loaves.' },
        ],
      },
      yard: {
        background: 'grange_yard',
        lines: [
          {
            speaker: null,
            text: 'Harrow Grange. There is bread stacked in the yard to the height of the gutters. An enormous troll in a straw cape is counting it.',
          },
        ],
        next: 'meet',
      },
      road: {
        background: 'hill_road_carts',
        lines: [
          {
            speaker: null,
            text: "An enormous troll in a straw cape has stopped his carts across the road. They're stacked with loaves to twice his height, and he is counting them.",
          },
        ],
        next: 'meet',
      },
      meet: {
        lines: [
          {
            speaker: 'harrow',
            text: "Eleven thousand, two hundred and six. You'll be hungry. That's not a trick. Take a loaf.",
          },
          {
            speaker: 'harrow',
            text: "Three valleys, I feed. Nine thousand living, and not one's gone to bed empty since midsummer. I've four hundred pickers and they don't eat a crumb.",
          },
          { speaker: 'harrow', text: "So. You've come to stop it. Tell me which valley you'd like hungry." },
        ],
        choices: [
          { id: 'loaf', text: 'Take a loaf. It looks like good bread.', next: 'loaf' },
          {
            id: 'asked',
            text: 'Did you ask the pickers?',
            effects: [{ type: 'unit', scope: 'leader', change: { alignment: 1 } }],
            next: 'asked',
          },
          { id: 'none', text: 'None of them.', next: 'none' },
        ],
      },
    },
  },
  map2_outro: {
    id: 'map2_outro',
    start: 'open',
    background: 'grange_yard',
    music: 'dialogue',
    nodes: {
      open: {
        background: 'grange_fallen',
        lines: [
          {
            speaker: null,
            text: "He has gone down among the bread like a felled chimney. Past the wall the four hundred are still hoeing. They haven't been told.",
          },
          {
            speaker: 'harrow',
            text: "Go on, then. Say your bit, send them home. Then it's eleven weeks to winter, and the late crop's in the ground with nobody to lift it.",
          },
          {
            speaker: 'harrow',
            text: "Or leave them be until it's in. Only that. A few weeks. They don't mind. Ask them.",
          },
          {
            speaker: 'hodd',
            text: 'I have done the sum. He is not lying about it. Without the late crop, the hills are short by a third. That is three thousand suppers.',
            or: {
              speaker: null,
              text: "He isn't lying about it. Without the late crop, the hills are short by a third. That's three thousand suppers.",
            },
          },
          {
            speaker: 'nettle',
            text: "They're people.",
            or: { speaker: null, text: '"They\'re people," somebody says.' },
          },
          { speaker: 'hodd', text: 'Yes. I did not have a column for that, so I am saying it aloud.', or: null },
        ],
        choices: [
          {
            id: 'release',
            text: "Let them go. We'll be short together.",
            effects: [
              { type: 'flag', flag: 'story_harvest_released', value: true },
              { type: 'reputation', amount: 2 },
              { type: 'unit', scope: 'leader', change: { alignment: 4 } },
            ],
            next: 'release',
          },
          {
            id: 'keep',
            text: 'Just until the crop is in. Then we let them go.',
            effects: [
              { type: 'flag', flag: 'story_harvest_kept', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'gold', amount: 600 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'keep',
          },
        ],
      },
      release: {
        background: 'hill_farm',
        lines: [
          {
            speaker: null,
            text: "It takes until dark. People come up from the valleys to give the names, and some of them have to be fetched, and some won't come.",
          },
        ],
        next: 'rows',
      },
      rows: {
        background: 'hill_farm_rest',
        lines: [
          {
            speaker: null,
            text: "Row by row, they lie down in the furrows. Harrow says his brother's himself. Then he asks if somebody would take the hat.",
          },
          { speaker: 'harrow', text: "Well. There's four hundred rows. I'll start at this end." },
        ],
        next: 'close',
      },
      keep: {
        background: 'hill_farm',
        lines: [
          { speaker: 'harrow', text: "That's sense. That's all I ever said. You'll be good at this." },
          {
            speaker: null,
            text: 'Nobody in the company says anything. The hoes go up and come down. After a while you find you have stopped hearing them.',
          },
          {
            speaker: 'hodd',
            text: 'Six hundred, for the surplus. I have written "surplus". I may come back and change it.',
            or: {
              speaker: null,
              text: 'Six hundred, says the receipt, "for the surplus". The word has been crossed out, and then written in again.',
            },
          },
        ],
        next: 'close',
      },
      close: {
        lines: [
          {
            speaker: 'harrow',
            text: "He's at Halt, up the white road. He never leaves it. You'll think you're going to fight a monster.",
          },
          {
            speaker: 'harrow',
            text: 'I thought so too. I took a fork. He asked after my sisters, and he knew both their names.',
          },
        ],
      },
    },
  },
  camp2: {
    id: 'camp2',
    start: 'open',
    background: 'camp_hills',
    music: 'camp',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'The company camps on the hill above the grange. It ought to be loud. You have won, and there is bread.',
          },
        ],
        branches: [{ when: { type: 'not', of: { type: 'flag', flag: 'story_dob_home' } }, next: 'arrive' }],
        next: 'laid',
      },
      arrive: {
        effects: [{ type: 'flag', flag: 'story_dob_home', value: true }],
        lines: [
          {
            speaker: null,
            text: "Two farmers carry Dob down from the high road, on a gate. He's dead. There's a hole through the pot. They say that he went back for the lid.",
          },
        ],
        next: 'laid',
      },
      laid: {
        background: 'camp_dob',
        lines: [
          {
            speaker: null,
            text: 'Dob Fennel is on a blanket by the fire. The pot is next to him. Somebody has put two pennies on the lid.',
          },
          {
            speaker: 'grumma',
            text: "He'd got to twenty-eight. He wrote them down. There's a page at the back for ones he'd heard of.",
            or: {
              speaker: null,
              text: "He'd got to twenty-eight soups. They're all written down, with a page at the back for ones he'd heard of.",
            },
          },
          {
            speaker: 'hodd',
            text: 'He was carrying a pot. It was clearly a pot.',
            or: {
              speaker: 'nettle',
              text: 'He was carrying a pot. Anyone could see it was a pot.',
              or: { speaker: null, text: 'He was carrying a pot. It was clearly a pot.' },
            },
          },
          {
            speaker: 'pell',
            text: "There aren't any drums tonight. So there's time. I'm not saying what for. That's just how it is. There's time.",
            or: { speaker: null, text: "There aren't any drums tonight. So there's time. Nobody says what for." },
          },
          {
            speaker: null,
            text: "It would be a very small thing. You need only call him in the voice you'd use if it was his turn to stir.",
          },
          { speaker: null, text: 'Everybody is waiting for the reeve.' },
        ],
        choices: [
          {
            id: 'pay',
            text: '"Dob Fennel. You\'re paid up. Cross over."',
            effects: [
              { type: 'flag', flag: 'story_dob_paid', value: true },
              { type: 'reputation', amount: 2 },
              { type: 'unit', scope: 'leader', change: { alignment: 3 } },
            ],
            next: 'pay',
          },
          {
            id: 'call',
            text: '"Dob Fennel." And nothing else.',
            effects: [
              { type: 'flag', flag: 'story_dob_called', value: true },
              { type: 'addFlag', flag: 'story_kept', amount: 1 },
              { type: 'flag', flag: 'story_ever_kept', value: true },
              { type: 'reputation', amount: -5 },
            ],
            next: 'call',
          },
        ],
      },
      pay: {
        lines: [{ speaker: null, text: 'The fire shifts. That is the only thing that moves.' }],
        branches: [{ when: { type: 'hasCharacter', characterId: 'hodd', alive: true }, next: 'receipt' }],
        next: 'soup',
      },
      isk_late: {
        lines: [
          { speaker: null, text: 'There is someone at the edge of the light, in a black coat, holding their hat.' },
          {
            speaker: 'isk',
            text: "I was told how it was done. Word by word. I believe I was hasty. If you've still room, I have my own spade.",
          },
        ],
        choices: [
          {
            id: 'yes',
            text: "There's room. Have you eaten?",
            effects: [{ type: 'flag', flag: 'story_isk_joined', value: true }, { type: 'recruit', characterId: 'isk' }],
            next: 'isk_yes',
          },
          { id: 'no', text: 'Not tonight.', next: 'mump' },
        ],
      },
      isk_yes: {
        lines: [
          {
            speaker: 'isk',
            text: "Not lately. Thank you. I'll see to him first, if nobody minds. He should have a good square one, with a view.",
          },
        ],
        next: 'mump',
      },
      call: {
        lines: [
          { speaker: null, text: 'Nothing. The fire shifts. You are about to be ashamed of yourself.' },
          { speaker: 'dob', text: 'Here.', mood: 'pale' },
        ],
        next: 'answered',
      },
      answered: {
        background: 'camp_dob_called',
        lines: [
          {
            speaker: null,
            text: 'He gets up. He looks at you, politely, like someone waiting to be told which way the kitchen is.',
          },
          {
            speaker: 'nettle',
            text: "Dob? He said it. Did you hear? That's him. That's his voice.",
            or: { speaker: null, text: "He said it. Everybody heard him. That's his voice." },
          },
          {
            speaker: 'pell',
            text: "I'd want that looked at by someone who wasn't hoping. That isn't any of us.",
            or: null,
          },
          {
            speaker: 'grumma',
            text: 'That\'s just how he sounded. The first one. "Here." Clear as a bell.',
            mood: 'grim',
            or: null,
          },
          {
            speaker: null,
            text: 'He reaches for the pot. Somebody gets to it first. He lets them have it. He does not ask what was in it.',
          },
        ],
        next: 'flasks',
      },
      isk_go: {
        effects: [{ type: 'leave', characterId: 'isk' }, { type: 'flag', flag: 'story_isk_left', value: true }],
        lines: [
          {
            speaker: 'isk',
            text: "I have been told a great many reasons, over the years. I expect yours is as good as any. I won't stay to hear it.",
          },
          {
            speaker: null,
            text: 'Isk takes the spade, and the lantern, and does not take the hat. It is still there in the morning.',
          },
        ],
        next: 'mump',
      },
      mump: {
        lines: [
          { speaker: null, text: "After a time somebody sees to the fire. It didn't need it." },
          {
            speaker: 'sib',
            text: "I said mine over tonight, the way I do. I got to the F's, and I put him in.",
            or: null,
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_mump_waiting' },
                { type: 'not', of: { type: 'flag', flag: 'story_mump_joined' } },
                { type: 'gold', min: 300 },
              ],
            },
            next: 'mump_offer',
          },
        ],
        next: 'hub',
      },
      mump_offer: {
        lines: [
          {
            speaker: 'mump',
            text: "I wouldn't normally come at a time like this. It's three hundred, the same as it was. I can wait by the cart.",
          },
        ],
        choices: [
          {
            id: 'hire',
            text: 'Hire him. (300)',
            when: { type: 'gold', min: 300 },
            effects: [
              { type: 'gold', amount: -300 },
              { type: 'flag', flag: 'story_mump_joined', value: true },
              { type: 'recruit', characterId: 'mump' },
            ],
            next: 'mump_yes',
          },
          { id: 'no', text: 'No. Goodnight, Mump.', next: 'hub' },
        ],
      },
      mump_yes: {
        lines: [
          {
            speaker: 'mump',
            text: "Done. I mended the pot, by the way. That's not on the bill, and I'd thank you not to bring it up.",
          },
        ],
        next: 'hub',
      },
      hub: {
        lines: [{ speaker: null, text: "It's a clear night. Nobody is asleep, and everybody is lying down." }],
        choices: [
          {
            id: 'grumma',
            text: 'Sit with Grumma.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'grumma', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_grumma' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_grumma', value: true }],
            next: 'grumma',
          },
          {
            id: 'nettle',
            text: 'Sit with Nettle.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'nettle', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_nettle' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_nettle', value: true }],
            next: 'nettle',
          },
          {
            id: 'rush',
            text: 'Sit with Rush.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'rush', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_rush' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_rush', value: true }],
            next: 'rush',
          },
          {
            id: 'isk',
            text: 'Sit with Isk.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'isk', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_isk' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_isk', value: true }],
            next: 'isk',
          },
          {
            id: 'mump',
            text: 'Sit with Mump.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'mump', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_mump' } },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_mump', value: true }],
            next: 'mump_sit',
          },
          {
            id: 'hodd',
            text: 'Sit with Hodd.',
            when: {
              type: 'all',
              of: [
                { type: 'hasCharacter', characterId: 'hodd', alive: true },
                { type: 'not', of: { type: 'flag', flag: 'story_camp2_hodd' } },
                { type: 'flag', flag: 'side1_rope' },
              ],
            },
            effects: [{ type: 'flag', flag: 'story_camp2_hodd', value: true }],
            next: 'hodd',
          },
          {
            id: 'accounts',
            text: "Go over Hodd's open receipts.",
            when: {
              type: 'any',
              of: [{ type: 'flag', flag: 'story_night_watch' }, { type: 'flag', flag: 'story_class_walks' }],
            },
            next: 'accounts',
          },
          { id: 'sleep', text: 'Try to sleep.', next: 'sleep' },
        ],
      },
      grumma: {
        lines: [{ speaker: null, text: "She has Dob's list, and a pencil. She is correcting the spelling." }],
        branches: [{ when: { type: 'flag', flag: 'story_dob_called' }, next: 'grumma_called' }],
        next: 'grumma_paid',
      },
      grumma_paid: {
        lines: [
          {
            speaker: 'grumma',
            text: "I'll tell you something about the King, on the road. Not tonight. Tonight's this one's.",
          },
        ],
        next: 'hub',
      },
      grumma_called: {
        lines: [
          {
            speaker: 'grumma',
            text: "I'm not cross. I've stood just there, and wanted it that much. It's what you do in the morning that I'll be watching.",
          },
        ],
        next: 'hub',
      },
      nettle: {
        lines: [{ speaker: null, text: 'She has her boots on. She has had them on all night.' }],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_rush_joined' },
                { type: 'hasCharacter', characterId: 'rush', alive: true },
              ],
            },
            next: 'nettle_with',
          },
          { when: { type: 'hasCharacter', characterId: 'rush' }, next: 'nettle_cart' },
          { when: { type: 'flag', flag: 'story_rush_joined' }, next: 'hub' },
        ],
        next: 'nettle_without',
      },
      nettle_with: {
        lines: [
          {
            speaker: 'nettle',
            text: "He snores. I'd forgotten. I lay there furious about it for an hour, and then I thought, well, there it is.",
          },
        ],
        next: 'hub',
      },
      nettle_without: {
        lines: [
          {
            speaker: 'nettle',
            text: "There'll be drummers at Halt. I keep doing the sum. How many drummers can there be?",
          },
        ],
        next: 'hub',
      },
      rush: {
        lines: [
          {
            speaker: 'rush',
            text: "They won't tell you this, so I will. Those of us who walk with them, we all know. We can see it. They stop humming. Then they stop looking round.",
          },
          {
            speaker: 'rush',
            text: "And you think, everyone else's must be fine, or somebody would say something. So you don't say something.",
          },
        ],
        next: 'hub',
      },
      isk: {
        lines: [
          {
            speaker: 'isk',
            text: "People suppose the hole is for the dead. The dead aren't particular. It's so the others have somewhere to stand, and a time to go home.",
          },
        ],
        next: 'hub',
      },
      mump_sit: {
        lines: [
          {
            speaker: 'mump',
            text: 'I had a doll that looked like someone, once. Did it very well. The ears and all. I turned it back into mud after a week.',
          },
          { speaker: 'mump', text: "Good clay. I made a trough. Don't ask me things at night, it's bad for trade." },
        ],
        next: 'hub',
      },
      sleep: {
        lines: [{ speaker: null, text: "It gets light in the end. It isn't in any hurry." }],
        branches: [
          { when: { type: 'flag', flag: 'story_dob_called' }, next: 'sleep_called' },
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_isk_joined' }, { type: 'hasCharacter', characterId: 'isk', alive: true }],
            },
            next: 'sleep_grave',
          },
        ],
        next: 'sleep_paid',
      },
      sleep_grave: {
        background: 'hill_grave',
        lines: [
          {
            speaker: null,
            text: 'In the morning there is a square hole on the hill, with a view. Isk has been up since three, getting the corners right.',
          },
        ],
      },
      sleep_paid: {
        background: 'hill_grave_plain',
        lines: [
          {
            speaker: null,
            text: 'In the morning there is a square hole on the hill, with a view, and a line of trolls who are all busy carrying something.',
          },
        ],
      },
      sleep_called: {
        lines: [
          {
            speaker: null,
            text: 'You wake twice. Both times he is standing where you left him, facing north, moving his feet a very little.',
          },
        ],
      },
      flasks: {
        background: 'camp_dob_flasks',
        effects: [{ type: 'item', itemId: 'soup_flask', count: 6 }],
        lines: [
          {
            speaker: null,
            text: 'When you next look round he has filled six flasks and stoppered them, and set them in a row. Nobody had asked him to.',
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [{ type: 'flag', flag: 'story_isk_joined' }, { type: 'hasCharacter', characterId: 'isk', alive: true }],
            },
            next: 'isk_go',
          },
        ],
        next: 'mump',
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
          { id: 'back', text: 'Leave them for tonight.', next: 'hub' },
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
        next: 'hub',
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
        next: 'hub',
      },
      receipt: {
        lines: [
          { speaker: 'hodd', text: 'Received in full.' },
          {
            speaker: null,
            text: 'He tears off the receipt and puts it in the fire. It is the first one you have ever seen him not file.',
          },
        ],
        next: 'soup',
      },
      soup: {
        lines: [
          {
            speaker: 'grumma',
            text: "Right. There's soup. It's beetroot. It isn't right, but it's beetroot.",
            or: { speaker: null, text: "There's soup. It's beetroot. It isn't right, but it's beetroot." },
          },
        ],
        branches: [
          {
            when: {
              type: 'all',
              of: [
                { type: 'flag', flag: 'story_isk_refused' },
                { type: 'reputation', min: 40 },
                { type: 'not', of: { type: 'flag', flag: 'story_isk_joined' } },
              ],
            },
            next: 'isk_late',
          },
        ],
        next: 'mump',
      },
      nettle_cart: {
        lines: [
          {
            speaker: 'nettle',
            text: "He's laid out in the cart. I sat with him and told him about the day. That's his trick. I can see why he did it.",
          },
        ],
        next: 'hub',
      },
      hodd: {
        lines: [{ speaker: null, text: "Hodd has the week's post on his knee. He has put it in order of size." }],
        branches: [
          { when: { type: 'flag', flag: 'side1_told' }, next: 'hodd_told' },
          { when: { type: 'flag', flag: 'side1_burned' }, next: 'hodd_burned' },
          { when: { type: 'flag', flag: 'side1_letter' }, next: 'hodd_letter' },
        ],
        next: 'hub',
      },
      hodd_told: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Somebody at Mudwick has put flowers on the step. Somebody else has taken them off. It has now happened four times.',
          },
        ],
        next: 'hub',
      },
      hodd_burned: {
        lines: [
          {
            speaker: 'hodd',
            text: "I wished to file Reeve Dunnock's letters. There are none. She kept everything, so I expect that you know that.",
          },
        ],
        next: 'hub',
      },
      hodd_letter: {
        lines: [
          {
            speaker: 'hodd',
            text: 'Your letter has gone north. I have entered three hundred. I have not entered what it was for.',
          },
        ],
        next: 'hub',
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
        next: 'hub',
      },
    },
  },
  map2_base_taken: {
    id: 'map2_base_taken',
    start: 'open',
    background: 'grange_empty',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Harrow Grange is empty, and has been swept. There\'s a loaf on the gatepost, and a note. "Gone to see your lot. Help yourselves. J. Harrow."',
          },
          {
            speaker: 'pell',
            text: "It's still warm. I'd like it to be a trick. It would make things much simpler.",
            or: { speaker: null, text: 'The loaf is still warm. The road he has taken is the one to Stygate.' },
          },
        ],
      },
    },
  },
};
