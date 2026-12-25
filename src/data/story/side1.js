// Everything told on side1, The Drowned Toll, an optional journey after map1, before map2.
const told = (text) => ({ speaker: null, text });
const lull = (text) => ({ speaker: 'lull', text });
/** A line by a companion, who may be laid out: `or` is what is said in their place, or null for nothing. */
const by = (speaker, text, or = null) => ({ speaker, text, or: typeof or === 'string' ? told(or) : or });

/** A town freed: what you see, then what somebody says to a good name, to no name, or to a bad one. */
const lib = (id, sight, welcome, plain, wary) => ({
  id,
  start: 'open',
  nodes: {
    open: {
      lines: [told(sight)],
      branches: [
        { when: { type: 'reputation', min: 60 }, next: 'welcome' },
        { when: { type: 'reputation', max: 39 }, next: 'wary' },
      ],
      next: 'plain',
    },
    welcome: { lines: [{ speaker: 'townsfolk', text: welcome }] },
    plain: { lines: [{ speaker: 'townsfolk', text: plain }] },
    wary: { lines: [{ speaker: 'townsfolk', text: wary }] },
  },
});

const beaten = (squadId) => ({ type: 'squadDefeated', squadId });
/** A chain crew that is no longer at its post: beaten, or marched on the landing with the rest on the fifth evening. */
const gone = (squadId) => ({ type: 'any', of: [beaten(squadId), { type: 'time', day: 5, hour: 19 }] });

/** The rope of knots, seen in the chain house: when it is taken, or at the end by whoever went round it. */
const rope = [
  told('A rope goes round and round the walls. It has a knot in it every few inches. A card is pinned to the end, in Dunnock\'s writing: "One each."'),
  by('sib', "Finch. Fenn. The two Marlows. It's them. It's in my order.", 'Beside the oldest knots there are names, in ink. The drowned, somebody says. All the way back.'),
  told('They are mooring knots, small and hard, hundreds of them. Then comes a stretch that somebody else tied. The first dozen are terrible.'),
  told('They get better. There are two hundred.'),
  told('Then hers again. Near the end are seven close together, tied smaller than the rest.'),
];

export const scenes = {
  side1_intro: {
    id: 'side1_intro',
    start: 'open',
    background: 'marsh_road',
    music: 'side1',
    nodes: {
      open: {
        lines: [
          told('Below the last bridge the marsh stops pretending to be land. There is a causeway, then half a causeway, then a post with a hat on it.'),
          by('hodd', 'The Drowned Toll. Two chains across the river. Income, none. Upkeep, always paid.', 'This is the Drowned Toll, two chains across the river. It takes no money, and somebody has always paid its upkeep.'),
          by('nettle', "Paid by who? Nobody comes down here. It's where the river leaves what it's finished with."),
          by('hodd', 'By Reeve Dunnock. Each winter, from her own purse. She entered it as "sundries".', 'Reeve Dunnock paid it, each winter, from her own purse. She entered it as "sundries".'),
          by('grumma', "She was soft about drains. She'd have wanted it seen to."),
          told('The school has fallen, and out here nobody has told the warden. His lamp is lit, and there are white strips on all the posts.'),
        ],
        choices: [
          { id: 'how', text: 'How do we win?', next: 'win' },
          { id: 'go', text: "Let's see what she was paying for.", next: 'go' },
        ],
      },
      win: {
        lines: [
          by('nettle', 'Beat Warden Lull, at the far east end. Roads go round the lake, north and south. He has a chain across both.', 'Beat Warden Lull, at the far east end. Roads go round the lake, north and south, with a chain across both.'),
          by('nettle', 'The chain house is in the middle. Take that and we can let one down. And we can set out from there, after.', 'The chain house in the middle works them. Take it and you can let one down, and send squads out from there.'),
        ],
        next: 'go',
      },
      go: { lines: [by('grumma', 'Off you go, then. Mind the step.', 'You go down to the water. Somebody tells you to mind the step.')] },
    },
  },
  side1_ferrier: {
    id: 'side1_ferrier',
    start: 'open',
    background: 'marsh_road',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          told('A troll is walking home across the river, on top of it, towing a ferry by a string. She is talking to herself, one name to a step.'),
          { speaker: 'sib', text: "Can't stop, I'll lose my place. There. That was Alder Finch. I'm Sib Wader. I'm not on it." },
          { speaker: 'sib', text: "It's the drowned. The ones nobody came for. Reeve Dunnock had me learn them. Every autumn she'd come down and I'd say her the new ones." },
        ],
        choices: [
          { id: 'why', text: 'What did she want them for?', next: 'why' },
          { id: 'one', text: 'Tell me one of them.', next: 'one' },
        ],
      },
      why: {
        lines: [{ speaker: 'sib', text: 'I asked. She said, so that somebody has them. She wrote them all down. Lovely hand. Then she would go very quiet.' }],
        next: 'join',
      },
      one: { lines: [{ speaker: 'sib', text: 'Corrie Fenn. Went in after his hat. We got the hat.' }], next: 'join' },
      join: {
        effects: [{ type: 'recruit', characterId: 'sib' }, { type: 'flag', flag: 'side1_sib', value: true }],
        lines: [
          { speaker: 'sib', text: "I'd have said the words for them myself. Only it was always the reeve's to see to." },
          { speaker: 'sib', text: "I'll come with you. I've nobody to row for. They've all gone in or gone off, and the river holds me up either way." },
        ],
      },
    },
  },
  side1_night: {
    id: 'side1_night',
    start: 'open',
    nodes: {
      open: {
        lines: [told('The sun is going.')],
        branches: [{ when: { type: 'all', of: [beaten('night_walk'), beaten('night_ferry')] }, next: 'dark' }],
        next: 'lamps',
      },
      dark: { lines: [told('Out on the lake nobody lights a lamp.')] },
      lamps: {
        lines: [
          told('Out on the lake somebody is lighting lamps, in a line, from underneath.'),
          by('sib', "That's them. They only come up nights. They're home by six. They were always good about that.", 'They only come up at night, somebody says. They are always home by six.'),
          by('nettle', 'Then we get behind a wall till six. Or keep close, and let them come to us.', 'You can get behind a wall until six, or keep close, and let them come to you.'),
        ],
      },
    },
  },
  side1_chain: {
    id: 'side1_chain',
    start: 'open',
    background: 'toll_ledgers',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [told('The chain house. Two winches, a desk, and one chair with a cushion.')],
        next: 'rope',
      },
      rope: { background: 'toll_rope', effects: [{ type: 'flag', flag: 'side1_rope', value: true }], lines: rope, next: 'winch' },
      winch: {
        background: 'toll_ledgers',
        lines: [told('The winches are stiff. There is slack enough to let one chain down.')],
        choices: [
          { id: 'north', text: 'The north one, by Stilt Row.', effects: [{ type: 'flag', flag: 'side1_chain', value: 'north' }], next: 'north' },
          { id: 'south', text: 'The south one, by Lantern Quay.', effects: [{ type: 'flag', flag: 'side1_chain', value: 'south' }], next: 'south' },
        ],
      },
      north: {
        lines: [told('It goes down by Stilt Row with a noise like cutlery.')],
        branches: [{ when: gone('north_crew'), next: 'nobody' }],
        next: 'crew',
      },
      south: {
        lines: [told('It goes down by Lantern Quay with a noise like cutlery.')],
        branches: [{ when: gone('south_crew'), next: 'nobody' }],
        next: 'crew',
      },
      crew: { lines: [told('The crew there look at the water, and at one another, and go home.')] },
      nobody: { lines: [told('There is nobody left at that end to hear it. The road is open.')] },
    },
  },
  side1_mooring: {
    id: 'side1_mooring',
    start: 'open',
    background: 'marsh_road',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          told("There is a ring in a post, a yard under, and a boat tied to it. It is Reeve Dunnock's. She told everybody that it sank."),
          told('In the locker are a tin of ink and a sheet of blotting paper. You hold it up to the light, back to front.'),
          told('"...and that is all of them, this winter. I am sorry there are so many. The knee is no better."'),
        ],
      },
    },
  },
  side1_base_taken: {
    id: 'side1_base_taken',
    start: 'open',
    background: 'drowned_toll',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          told('The toll house is empty, and the kettle is warm. There are two cups on the shelf. One of them has a D on it.'),
          by('nettle', "He's only outside. He's not even taken his hat. Go on, before he gets his breath back.", 'The warden is only outside. He has not even taken his hat. You will have to go out to him.'),
        ],
      },
    },
  },
  side1_boss: {
    id: 'side1_boss',
    start: 'open',
    background: 'drowned_toll',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          told('An old troll with a lamp, and a white strip at his wrist. He sees the two pennies on your cord, and takes his hat off.'),
          lull("You'll be from the reeve. You're early. She's never early. Have you got this winter's?"),
        ],
        choices: [
          { id: 'what', text: "This winter's what?", next: 'what' },
          { id: 'dead', text: 'Reeve Dunnock is dead.', next: 'dead' },
        ],
      },
      what: {
        lines: [
          lull("She's not told you. Then I don't think I ought to. She'll have had her reasons. How is she?"),
          told('You tell him. You tell him who said the words.'),
        ],
        next: 'paid',
      },
      dead: {
        lines: [lull("Well, that's all right. She'll be up and about by now."), told('You tell him that you said the words.')],
        next: 'paid',
      },
      paid: { lines: [lull('You paid her up? Dunnock? She was one of ours.'), told('He puts his hat back on. It takes him two tries.')] },
    },
  },
  side1_outro: {
    id: 'side1_outro',
    start: 'open',
    background: 'toll_ledgers',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [told('Lull walks you to the chain house, to hand over the keys. There is one chair. He leaves it for you.')],
        branches: [{ when: { type: 'flag', flag: 'side1_rope' }, next: 'frost' }],
        next: 'rope',
      },
      rope: { background: 'toll_rope', effects: [{ type: 'flag', flag: 'side1_rope', value: true }], lines: rope, next: 'frost' },
      frost: {
        background: 'toll_ledgers',
        lines: [
          lull("First frost, thirty years, she'd bring the letter down. The drowned, the ones left over. Name, whose child, where they went in."),
          lull("I'd walk it north, and he'd write back. And never a drum on Mudwick Span, while she was reeve. I never saw a kinder arrangement."),
          lull("When the drums did come south, they stopped at the school. Two winters they waited there, for her. He'd given his word."),
          lull('He fretted about her. So many, every winter, and her alone with it.'),
        ],
        choices: [
          { id: 'letters', text: 'Where are his letters?', next: 'letters' },
          { id: 'ours', text: "She wasn't one of you.", next: 'ours' },
        ],
      },
      ours: { lines: [lull('She had her own cup.')], next: 'letters' },
      letters: {
        lines: [
          lull("I put them in her hand, every one. She wouldn't have them in the house. She'd a dry place for them, she said. Under her foot."),
          told('The river goes by beneath the floor.'),
          lull("There's the ones on the lake, still. Write them down and I'll walk them up to him. There's coal money, three hundred. She never would take it."),
        ],
      },
    },
  },
  sidecamp1: {
    id: 'sidecamp1',
    start: 'open',
    background: 'camp_drowned',
    music: 'camp',
    nodes: {
      open: {
        lines: [told('Nobody lights a fire. It is four miles home to Mudwick, in the dark, and one by one people are putting their boots back on.')],
        next: 'door',
      },
      door: {
        background: 'bridge_night',
        lines: [
          told("Mudwick Span, and one lamp lit. You go up to Dunnock's door the way you always have."),
          by('grumma', 'Mind the...', 'You mind the step. Everybody always has.'),
        ],
        next: 'step',
      },
      step: {
        background: 'step_letters',
        music: 'revelation',
        lines: [
          told('It comes up in one hand. It was never nailed.'),
          told('Thirty letters, in oilcloth, quite dry. There is a mark at the foot of each. Four strokes, and a fifth across.'),
          told('"Nineteen received, and thank you for the spellings. How is the knee?"'),
          told('One, from two winters ago, has been unfolded more than the others.'),
          told('"Seven, and all from one school. You should not be alone with this."'),
          told('"I am sending south. They will wait outside your bridge until you have finished with it."'),
          told('The lamp needs oil.'),
          by('pell', "I counted the knots. I count things. To say the words, for all of them, one after another... it's an afternoon.", 'Somebody has counted the knots. To say the words for all of them, one after another, is an afternoon.'),
        ],
        choices: [
          {
            id: 'tell',
            text: 'Read them out here, in the morning.',
            effects: [
              { type: 'flag', flag: 'side1_told', value: true },
              { type: 'reputation', amount: -2 },
              { type: 'unit', scope: 'leader', change: { alignment: 2 } },
            ],
            next: 'tell',
          },
          {
            id: 'burn',
            text: 'Burn them.',
            effects: [
              { type: 'flag', flag: 'side1_burned', value: true },
              { type: 'unit', scope: 'leader', change: { alignment: -2 } },
            ],
            next: 'burn',
          },
          {
            id: 'write',
            text: 'Write one more. Just until spring.',
            effects: [{ type: 'flag', flag: 'side1_letter', value: true }, { type: 'gold', amount: 300 }],
            next: 'write',
          },
        ],
      },
      tell: {
        background: 'bridge_dawn',
        lines: [
          told('You read them from the doorway, all thirty. Somebody takes the black ribbon down off the door, and then stands there holding it.'),
          told('Mrs. Pilcher asks to hear the ninth one again. It has her sister in it. She had her down as gone to the hills, and not writing.'),
          told('The letters go from hand to hand along the bridge. You do not get them back. You put the step down on nothing, and it rocks.'),
        ],
        next: 'lake',
      },
      burn: {
        background: 'bridge_night',
        lines: [
          told('They burn very well. She had kept them so dry.'),
          by('grumma', "Cold night for it. I've not asked.", 'Somebody has been standing at the end of the bridge. They say it is a cold night, and go in.'),
          told('You put the step down on nothing. It rocks.'),
        ],
        next: 'lake',
      },
      lake: {
        background: 'drowned_toll',
        lines: [
          told('Next evening you go back down to the lake, with the names of the ones who are still in it. You say the words twelve times.'),
          told('It is not even dark when you finish.'),
        ],
      },
      write: {
        background: 'bridge_night',
        lines: [
          told('Twelve, off the lake. You put them in your best hand. Name, whose child, where they went in.'),
          told('You do not know how to sign it. In the end you tie it up with string. It is a good knot.'),
          told('Lull sends up three hundred, a little damp. That night there are no lamps on the water. You put the step back, on the letters. It rocks.'),
        ],
      },
    },
  },
};

export const places = {
  low_landing: { id: 'low_landing', name: 'Low Landing', type: 'base', map: 'side1', text: 'A jetty, a shed, and a sign that says how deep it is. The sign is under water.' },
  drowned_toll: { id: 'drowned_toll', name: 'The Drowned Toll', type: 'base', map: 'side1', text: 'The toll is paid on the way out. Nobody has ever asked for change.' },
  chain_house: { id: 'chain_house', name: 'The Chain House', type: 'base', map: 'side1', text: 'It works the chains on both crossings. The door faces north, for the post.' },
  reedwick: { id: 'reedwick', name: 'Reedwick', type: 'town', map: 'side1', text: 'Thatched with reeds, floored with reeds, and very careful with candles.' },
  mudlark_hythe: { id: 'mudlark_hythe', name: 'Mudlark Hythe', type: 'town', map: 'side1', text: 'They sell what the river brings. They will hold a boot for a month, in case of the other one.' },
  stilt_row: { id: 'stilt_row', name: 'Stilt Row', type: 'town', map: 'side1', text: 'Eleven houses, all legs. At high water the neighbours borrow sugar by boat.' },
  lantern_quay: { id: 'lantern_quay', name: 'Lantern Quay', type: 'town', map: 'side1', text: 'A lantern for every boat that is out. Some have been out for years.' },
  dry_foot: { id: 'dry_foot', name: 'Chapel of the Dry Foot', type: 'temple', map: 'side1', text: 'The order is sworn to keep one foot dry. It does not matter which, but they argue.' },
  dunnocks_mooring: { id: 'dunnocks_mooring', name: "Dunnock's Mooring", type: 'hidden', map: 'side1', text: 'A ring in a post, a yard under. She said that she had given up boats.' },
};

export const liberations = {
  lib_reedwick: lib(
    'lib_reedwick',
    'Reedwick has dyed its nets black for Reeve Dunnock. The fish can see them now, and dinner has been turnips.',
    "You're hers, aren't you? You look where you're putting your feet. Come in. It's turnips.",
    "The drums went by us, and by Stilt Row. Never once over her bridge. We put it down to the step.",
    "She'd have come by herself, with a cake. She wouldn't have needed all these people.",
  ),
  lib_stilt_row: lib(
    'lib_stilt_row',
    'Every house in Stilt Row has a towel laid out on the step, folded, and a wet patch beside it.',
    "They come and stand in the kitchen, nights. I hear you say it kindly. My uncle's the third towel along.",
    "He only stands there. He never drips on the good rug. I don't know what I'd say if you asked me.",
    'They were less trouble than you are. They wipe their feet.',
  ),
  lib_lantern_quay: lib(
    'lib_lantern_quay',
    'Lantern Quay is lit from end to end in broad daylight. They have run out of hooks, and started on the trees.',
    'Would you light one for Reeve Dunnock? She brought us the oil, every first frost, on her way down with the post.',
    "They aren't for the boats. The boats know where we are. Mind your head.",
    "Touch what you like. But you don't blow one out. Not one.",
  ),
  lib_dry_foot: lib(
    'lib_dry_foot',
    'The priest comes out to meet you with one boot on, hopping. It is a matter of doctrine, and a very wet yard.',
    'Come in, come in. We saved you the dry end. It has never been a large end.',
    'We mend all sorts. Boots by the door. Boot. Sorry. Habit.',
    "We'll mend you. We'd mend anyone. I'd only ask you to wipe both feet.",
  ),
};

export const people = {
  lull: { id: 'lull', name: 'Warden Amos Lull', title: 'Keeper of the chain house. Has never lost a letter.', pronouns: 'he', class: 'parade_marshal' },
  sib: { id: 'sib', name: 'Sib Wader', title: 'Ferry troll of Mudlark Hythe. Knows them all by heart.', pronouns: 'she', class: 'hedgewitch' },
};

export const text = {
  victory_side1: 'The chains are down. The river goes where it was going.',
  defeat_side1: 'Low Landing is taken. The water closes over the jetty, and somebody hangs up another lantern.',
  siege_side1: 'They are at Low Landing. It is the only way home that is above water. Somebody go back, please, at once.',
  siege_side1_speaker: 'hodd',
};
