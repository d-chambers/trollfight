// Everything told on side2, the Night Fair: an optional journey after map2, before map3.
// The twist lands in side2_outro. side2_receipts is a clue to it that a player may never find.

/** One line. `or` is said instead when the speaker is laid out or gone; null leaves the line out. */
const say = (speaker, text, or) => (or === undefined ? { speaker, text } : { speaker, text, or });
const tell = (text) => say(null, text);
const here = (characterId) => ({ type: 'hasCharacter', characterId, alive: true });
const flag = (name) => ({ type: 'flag', flag: name, value: true });
const has = (name) => ({ type: 'flag', flag: name });

export const scenes = {
  side2_intro: {
    id: 'side2_intro',
    start: 'open',
    background: 'night_fair',
    music: 'side2',
    nodes: {
      open: {
        lines: [
          tell(
            'The Night Fair opens when it is too dark to see what you are buying. This is held to be fair on both sides.',
          ),
          tell(
            'Half the stalls fly a white strip. Half fly a patched coat. The pie man flies both, and charges both of them double.',
          ),
          say(
            'hodd',
            'There is a truce until the lamps go out, at four. It is written on a board. It is a good board.',
            tell(
              "There's a truce until the lamps go out, at four. It's written on a board. Somebody has drawn a pie on it.",
            ),
          ),
          say(
            'nettle',
            "A Parader just sold me a hat. Lovely man. He says he'll know me by it, at four.",
            tell(
              "A Parader is selling hats to your company. He's a lovely man. He says he'll know them by the hats, at four.",
            ),
          ),
          say(
            'pell',
            "I've been offered sixpence for the door handle. I'm not saying I'm insulted. I'm saying I had to sit down.",
            null,
          ),
          tell(
            'The longest queue is on the far side of the brook. There is a wagon there, with a scale. It buys old paper, by the pound.',
          ),
          say(
            'grumma',
            "That's the King's wagon. I'd not sell him so much as a bun bag.",
            tell("It's the King's wagon. Nobody in the queue knows what he wants with old paper."),
          ),
        ],
        choices: [
          { id: 'plan', text: "What's the plan?", next: 'plan' },
          { id: 'go', text: 'Mind your pockets. Go.', next: 'go' },
        ],
      },
      plan: {
        lines: [
          say(
            'nettle',
            'Make friends with the stalls while the lamps are lit. After four, Mistress Quill sends for them, and drives home. We follow her, and beat her.',
            tell(
              'Make friends with the stalls while the lamps are lit. After four, Mistress Quill sends for them, and drives home. Follow her, and beat her.',
            ),
          ),
          say(
            'hodd',
            'If we strike before four, we have broken the truce, and people will remember. I will be one of them.',
            tell('Strike before four, and it was you who broke the truce. People will remember that.'),
          ),
        ],
        choices: [{ id: 'go', text: 'Mind your pockets. Go.', next: 'go' }],
      },
      go: {
        lines: [
          say(
            'grumma',
            'And eat something. Not the pies.',
            tell('"And eat something," somebody says. "Not the pies."'),
          ),
        ],
      },
    },
  },

  // 04:00 on day 2, or earlier if the player struck first, so nobody names the hour.
  side2_truce: {
    id: 'side2_truce',
    start: 'open',
    background: 'night_fair',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          tell('The lamps go out along the row, one after another. For a moment nobody does anything.'),
          tell('The pie man finishes serving a Parader. He counts out the change. They wish each other a good night.'),
          say('townsfolk', 'Mind how you go, love.'),
        ],
        branches: [{ when: has('side2_struck_first'), next: 'early' }],
        next: 'dark',
      },
      early: {
        lines: [
          tell(
            'It was meant to last until four. He looks at the board, and then at you, and he turns the board round.',
          ),
        ],
        next: 'dark',
      },
      dark: {
        background: 'night_fair_broken',
        lines: [
          tell('Then he gets under the counter, and the Parader picks up a pike.'),
          say(
            'nettle',
            "That's my hat man. He's waving. {leader}, he's waving at me.",
            tell('It is the man who sold the hats. He has seen one he knows, and he is waving.'),
          ),
          say('parader', "It suits you! Stand still, it won't take long! Nobody's left behind!"),
          tell('He means every word of it. Behind him they come on in step, over the stalls.'),
        ],
      },
    },
  },

  // The hidden site. Hodd is only pleased.
  side2_receipts: {
    id: 'side2_receipts',
    start: 'open',
    background: 'hill_lane_dusk',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          tell(
            'An iron box on a post, painted green, a long way from any bridge. The lettering says BRIDGE OFFICE. The paint is fresh.',
          ),
          say(
            'hodd',
            'I post to these in every town. I did not know they had one up here. That is very good coverage.',
            tell('There is one just like it in every town. Hodd posts his copies there, and wipes the flap.'),
          ),
          tell('It has no back. Behind it hangs a flour sack, half full of paper, with a ticket on it for the fair.'),
          say('hodd', 'It will be awaiting repair.', null),
        ],
      },
    },
  },

  side2_base_taken: {
    id: 'side2_base_taken',
    start: 'open',
    background: 'paper_stall',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          tell(
            'Mistress Quill is out. There is a card on the scale. "Back soon. Please weigh your own, and be honest. V. Quill."',
          ),
          say(
            'pell',
            "People have. There's a dish of change. Nobody's touched it. I counted it twice, not touching it.",
            tell('People have. There is a dish of change beside it, and nobody has touched it.'),
          ),
        ],
      },
    },
  },

  side2_boss: {
    id: 'side2_boss',
    start: 'open',
    background: 'paper_stall',
    music: 'boss',
    nodes: {
      open: {
        lines: [tell('A narrow woman is writing at a folding desk. She holds up a finger, and finishes the line.')],
        branches: [{ when: { type: 'squadNear', siteId: 'roll_wagon', radius: 3 }, next: 'wagon' }],
        next: 'road',
      },
      wagon: {
        lines: [tell('Behind her the wagon is packed to the roof with paper, tied in bundles, and dry.')],
        next: 'meet',
      },
      road: {
        lines: [
          tell('She has had it carried here, and set down in the open. Somebody is holding the inkwell for her.'),
        ],
        next: 'meet',
      },
      meet: {
        lines: [
          say(
            'verity',
            "There. {leader}, of Mudwick Span. I've such a nice clear note of you, for the King's roll. Are you warm enough?",
          ),
          say(
            'verity',
            "There's a clerk down in the marsh who writes everyone in. Whose child, which bridge. I've never met him. I'd know his sevens anywhere.",
          ),
          say('hodd', 'A clear seven prevents disputes.', null),
        ],
        choices: [
          { id: 'why', text: 'What does the King want with names?', next: 'why' },
          { id: 'pen', text: 'Put the pen down.', next: 'pen' },
        ],
      },
      why: {
        lines: [
          say(
            'verity',
            'He has to know who to ask for. You can\'t stand in a field and shout "you there". It\'s rude, and nobody gets up.',
          ),
        ],
        next: 'fight',
      },
      pen: {
        lines: [
          say('verity', "When I've done the M's. There are a great many M's, this month. You'd know about that."),
        ],
        next: 'fight',
      },
      fight: {
        lines: [
          say('verity', "My mother went in the Pier Years, and nobody had written her down. I've looked. Nobody is going to be left out by me."),
          say('verity', 'Mind the ink, everyone.'),
        ],
      },
    },
  },

  side2_outro: {
    id: 'side2_outro',
    start: 'open',
    background: 'paper_stall',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          tell("Mistress Quill sits down among her bundles, and asks if anybody has trodden on the M's."),
          say(
            'verity',
            "It's my marsh clerk I'd mind losing. Eleven years I've had his pages. He never leaves anything out. Look, this month's.",
          ),
        ],
        next: 'page',
      },
      page: {
        effects: [flag('side2_copies')],
        lines: [
          tell(
            '"Dob Fennel, son of Ivy. Mudwick Span, northbound. Two pennies. One pot, not charged, as there was soup in it."',
          ),
        ],
        branches: [{ when: here('hodd'), next: 'hand' }],
        next: 'book',
      },
      hand: {
        music: 'revelation',
        lines: [
          tell('Hodd holds out his hand for it. He reads it through twice, looking for a mistake.'),
          say('hodd', 'It is correct.'),
          say('verity', "Oh, it's you. I always hoped I'd meet you. I do my sevens like yours."),
          say('hodd', 'The second copy is for the Bridge Office.'),
          say('verity', "There's been no Bridge Office since the Pier Years."),
          say('hodd', 'Reeve Dunnock gave me the address. On my first day.'),
          say('verity', 'We wrote to every reeve, that year, on Bridge Office paper. Nobody ever asks who signs a form.'),
        ],
        next: 'hand_ask',
      },
      hand_ask: {
        lines: [
          say(
            'verity',
            "I pay by weight. Four hundred, for these. And they'd be kept dry. Half of these people aren't written down anywhere else.",
          ),
          say('hodd', 'I would like an instruction, please. I will follow either one.'),
        ],
        choices: [
          { id: 'burn', text: 'Burn the copies.', effects: [flag('side2_burned')], next: 'hand_burn' },
          {
            id: 'send',
            text: 'Let the box go on being emptied. (+400)',
            effects: [flag('side2_sent'), { type: 'gold', amount: 400 }],
            next: 'hand_send',
          },
        ],
      },
      hand_burn: {
        lines: [
          tell('Hodd holds the lamp. It takes hours. It is good paper, and he always pressed hard.'),
          say('verity', "That's Nan Tolley gone. I don't believe anybody else had her."),
          say('hodd', 'Daughter of Bess. Two pennies, and a ladder.'),
          tell("Dob's page goes in last. Hodd holds the lamp quite steady."),
        ],
      },
      hand_send: {
        lines: [
          tell('She counts out four hundred, and then counts it again, and asks if she might have a receipt.'),
          tell('Hodd writes her one. He tears it off along the ruler, and hands it to her.'),
          tell('Then he writes the second copy.'),
        ],
      },
      book: {
        music: 'revelation',
        lines: [
          tell(
            'Hodd is laid out in the cart. You hold the page against the book that is chained to his chest. The sevens match.',
          ),
          tell(
            'Under every receipt in the book there was a second one. They have all been torn out, neatly, along a ruler.',
          ),
          say('verity', "Is that him? Oh. I always hoped I'd meet him. I do my sevens like his."),
          say('verity', 'He puts "Bridge Office" on the bundles, bless him. There\'s been none since the Pier Years.'),
          tell("The address is inside the cover, in Reeve Dunnock's writing. Pinned beside it is the printed notice that she copied it from."),
        ],
        next: 'book_ask',
      },
      book_ask: {
        lines: [
          say(
            'verity',
            "I pay by weight. Four hundred, for these. And they'd be kept dry. Half of these people aren't written down anywhere else.",
          ),
          say(
            'nettle',
            "He'd ask you for an instruction. He'd do it, too, whichever it was. So don't look at me.",
            tell('Hodd would have asked for an instruction, and followed it. Everybody looks at the reeve.'),
          ),
        ],
        choices: [
          { id: 'burn', text: 'Burn the copies.', effects: [flag('side2_burned')], next: 'book_burn' },
          {
            id: 'send',
            text: 'Let the box go on being emptied. (+400)',
            effects: [flag('side2_sent'), { type: 'gold', amount: 400 }],
            next: 'book_send',
          },
        ],
      },
      book_burn: {
        lines: [
          tell('It takes hours. It is good paper, and he always pressed hard.'),
          say('verity', "That's Nan Tolley gone. I don't believe anybody else had her."),
          tell("Dob's page goes in last. Somebody will have to tell Hodd, and he will want to know how many there were."),
        ],
      },
      book_send: {
        lines: [
          tell('She counts out four hundred, and then counts it again, and asks if she might have a receipt.'),
          tell('Nobody else in the company knows how to write one.'),
        ],
      },
    },
  },

  sidecamp2: {
    id: 'sidecamp2',
    start: 'open',
    background: 'camp_fair',
    music: 'camp',
    nodes: {
      open: {
        lines: [
          tell(
            'The company camps above the fair. Down there they are folding the stalls, and arguing about whose rope it is.',
          ),
        ],
        branches: [
          { when: { type: 'all', of: [here('hodd'), has('side2_burned')] }, next: 'burned' },
          { when: here('hodd'), next: 'sent' },
        ],
        next: 'cart',
      },
      burned: {
        lines: [
          tell('Hodd has a new book, and is filling it from memory. He has got to page nine.'),
          say('hodd', 'I have begun with the goats. There were fewer of them, and they were easier to tell apart.'),
        ],
        branches: [{ when: here('mags'), next: 'mags' }],
      },
      sent: {
        lines: [
          tell('Hodd is writing up the day. He does the first copy, and then the second. The second takes him longer.'),
          say('hodd', 'It is the same pen. I do not know why it should be slower.'),
        ],
        branches: [{ when: here('mags'), next: 'mags' }],
      },
      cart: {
        lines: [
          tell("Somebody has sharpened Hodd's pencil, and put it in the cart next to him, where he will find it."),
        ],
        branches: [{ when: here('mags'), next: 'mags' }],
      },
      mags: {
        lines: [
          say(
            'mags',
            "I had this off the wagon. It's only a button. But somebody'd wrapped it up in three letters, so I expect they'll want it.",
          ),
        ],
      },
    },
  },
};

/** What a place says when it comes over to you: by reputation, as in towns.js. */
const freed = (siteId, open, welcome, plain, wary) => ({
  id: `lib_${siteId}`,
  start: 'open',
  nodes: {
    open: {
      lines: open.map(tell),
      branches: [
        { when: { type: 'reputation', min: 60 }, next: 'welcome' },
        { when: { type: 'reputation', max: 39 }, next: 'wary' },
      ],
      next: 'plain',
    },
    welcome: { lines: [say('townsfolk', welcome)] },
    plain: { lines: [say('townsfolk', plain)] },
    wary: { lines: [say('townsfolk', wary)] },
  },
});

export const liberations = {
  lib_soup_lane: freed(
    'soup_lane',
    [
      'Soup Lane has eleven soups, and a queue for each. Somebody in the company starts writing them down, and then stops.',
    ],
    "Reeve! This one's on the house. The house is also a pot, so don't lean on it.",
    'We feed both sides here. You are each as bad as the other at bringing back the bowls.',
    "You can eat, and you can pay, and I'll be counting the spoons while you do it.",
  ),
  lib_sharp_row: freed(
    'sharp_row',
    ['On Sharp Row the knives are laid out in order of size. So are the family who sell them.'],
    "For you, the good ones. They're under the good ones.",
    'That sword had one careful owner. He was careful right up to the end.',
    "Put it down, please. Now step back. I'll show it to you from here.",
  ),
  lib_coat_market: freed(
    'coat_market',
    ['A man is trying to sell coats. At the next table the Parade is giving them away.'],
    "Two years I've been losing money to kindness. You'll take six, won't you? Full price. As a favour.",
    "They're good coats, theirs. That's what gets me. Feel that. Feel the lining.",
    "Theirs are free, and they ask you if you're cold. What was it that you do, again?",
  ),
  lib_quiet_lamp: freed(
    'quiet_lamp',
    ['The Quiet Lamp is lit for whoever is out late. The Parade has kept it filled, and polished the glass.'],
    "I'll keep it in for you. Don't tell me when you'll be back. People do, and then I sit up.",
    'They were no trouble. They only asked who it was lit for, and wrote it down.',
    "It's lit for anybody. I've looked into it, and I'm afraid that includes you.",
  ),
  lib_penny_farm: freed(
    'penny_farm',
    ['Penny Farm is thirty beds, and one old man. Everybody else is up at the fair.'],
    "They're selling the letters out of the attic. By the pound! I kept one back. It isn't to me. It's just a nice one.",
    "They've gone to sell paper. I said, what paper? We haven't written to each other in years.",
    "There's only me, and I'm not much. Will I do, or did you want to frighten the goat?",
  ),
  lib_odd_corner: {
    id: 'lib_odd_corner',
    start: 'open',
    background: 'night_fair',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          tell(
            'The Odd Corner sells what is left when a house is emptied. Two stallholders are holding a small troll up by her coat.',
          ),
          say(
            'townsfolk',
            "She's been robbing the paper wagon! Every night! And then she goes and gives it all back to people!",
          ),
          say(
            'mags',
            "They sell their mum's letters on the Monday. By the Tuesday they're in bits. I just do the Tuesdays.",
          ),
          tell('A great many envelopes fall out of the coat. Everybody looks at you.'),
        ],
        choices: [
          {
            id: 'ours',
            text: "She's with us.",
            effects: [flag('side2_mags'), { type: 'recruit', characterId: 'mags' }, { type: 'reputation', amount: -1 }],
            next: 'ours',
          },
          { id: 'theirs', text: "She isn't with us.", effects: [{ type: 'reputation', amount: 1 }], next: 'theirs' },
        ],
      },
      ours: {
        lines: [
          say('townsfolk', "Then you can pay for the coat. No? No. I thought as much. I'll be telling people."),
          say('mags', "Mags Tuppenny. Here's your purse back. I hadn't got round to being sorry yet."),
        ],
      },
      theirs: {
        lines: [
          tell(
            'They take the envelopes back to the wagon, and are paid for them again. She watches where each one goes.',
          ),
          say('mags', "That blue one's from a Mrs. Hask. If you're ever out that way, tell her I nearly had it."),
        ],
      },
    },
  },
};

export const places = {
  lantern_steps: {
    id: 'lantern_steps',
    name: 'Lantern Steps',
    type: 'base',
    map: 'side2',
    text: 'Ninety steps up from the road. The lamps are to show you how many are left.',
  },
  roll_wagon: {
    id: 'roll_wagon',
    name: 'The Paper Barn',
    type: 'base',
    map: 'side2',
    text: 'Where the paper wagon goes home. It is the driest barn in the hills, and nobody may bring a candle.',
  },
  soup_lane: {
    id: 'soup_lane',
    name: 'Soup Lane',
    type: 'town',
    map: 'side2',
    text: 'Eleven soups. Ten of them have names.',
  },
  sharp_row: {
    id: 'sharp_row',
    name: 'Sharp Row',
    type: 'town',
    map: 'side2',
    text: 'Knives, axes and scissors. Nobody haggles for long.',
  },
  coat_market: {
    id: 'coat_market',
    name: 'The Coat Market',
    type: 'town',
    map: 'side2',
    text: 'All sizes. Some have been handed down so often that they have come back up.',
  },
  odd_corner: {
    id: 'odd_corner',
    name: 'The Odd Corner',
    type: 'town',
    map: 'side2',
    text: "Single gloves, clock hands, a jar of keys. Everything here has been somebody's.",
  },
  quiet_lamp: {
    id: 'quiet_lamp',
    name: 'The Quiet Lamp',
    type: 'temple',
    map: 'side2',
    text: 'It was lit for a man who was late home. He got in years ago. They like the light.',
  },
  penny_farm: {
    id: 'penny_farm',
    name: 'Penny Farm',
    type: 'town',
    map: 'side2',
    text: 'Sold once for a penny, by mistake. The family has never let it be corrected.',
  },
  receipt_box: {
    id: 'receipt_box',
    name: 'The Green Box',
    type: 'hidden',
    map: 'side2',
    text: 'A posting box, on a hill, with no road to it.',
  },
};

export const people = {
  verity: {
    id: 'verity',
    name: 'Mistress Verity Quill',
    title: "The King's copyist. Buys old paper by the pound.",
    pronouns: 'she',
    class: 'candlebearer',
  },
  mags: {
    id: 'mags',
    name: 'Mags Tuppenny',
    title: 'Steals things back. Does the Tuesdays.',
    pronouns: 'she',
    class: 'duskblade',
  },
};

export const text = {
  victory_side2: 'The fair has packed up. There is flat grass, and one boot, and a very strong smell of pie.',
  defeat_side2: 'Lantern Steps is taken. They have lit the lamps again, so that nobody trips.',
  siege_side2: "They're on the Steps. Our Steps. The ones we sleep at the top of. I'm sorry to bring it up.",
  siege_side2_speaker: 'pell',
};
