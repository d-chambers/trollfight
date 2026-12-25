// The Quiet Quarry, an optional journey after map3, before the finale.
// Said only by implication: Linnet Rook was alive when she first answered. Her stone and an empty bowl tell it, nobody else does.
const well = { type: 'reputation', min: 60 };
const badly = { type: 'reputation', max: 39 };
const said = (text) => ({ lines: [{ speaker: 'townsfolk', text }] });

/** What a freed place says: what you see, then what they think of you. `known` replaces a hint at a stone already read. */
const freed = (id, sight, { welcome, plain, wary }, known) => ({
  id: `lib_${id}`,
  start: 'open',
  nodes: {
    open: {
      lines: [{ speaker: null, text: sight }],
      branches: [
        ...(known ? [{ when: { type: 'flag', flag: known.flag }, next: 'known' }] : []),
        { when: well, next: 'welcome' },
        { when: badly, next: 'wary' },
      ],
      next: 'plain',
    },
    welcome: said(welcome),
    plain: said(plain),
    wary: said(wary),
    ...(known && { known: said(known.text) }),
  },
});

export const scenes = {
  side3_intro: {
    id: 'side3_intro',
    start: 'open',
    background: 'quarry',
    music: 'side3',
    nodes: {
      open: {
        lines: [
          {
            speaker: null,
            text: 'Behind Halt a cart road climbs a ridge, and goes down the other side into a quarry. On top of the ridge everybody stops.',
          },
          { speaker: 'nettle', text: 'Listen.', or: { speaker: null, text: 'It takes you a moment to notice why.' } },
          { speaker: null, text: "You can't hear him. There's only snow, coming down on snow." },
          {
            speaker: 'grumma',
            text: "This is Orla Grist's. She cut a stone for everyone in the first line. I never heard that anybody came for them.",
            or: { speaker: null, text: 'There is a board: "O. GRIST. STONES. 1,104 READY." The paint is about thirty years old.' },
          },
          {
            speaker: 'hodd',
            text: 'There is a foreman down there, with a gang. I would not knock at Halt with a gang behind me.',
            or: { speaker: null, text: "There's a foreman down there, with a gang. You don't want to knock at Halt with a gang behind you." },
          },
          {
            speaker: 'nettle',
            text: "It's one road, round and round to the bottom. Only I could climb that cliff, so they can. Somebody stops at Lip House.",
            or: { speaker: null, text: "It's one road, round and round to the bottom. But a cliff can be climbed. Somebody had better stop at Lip House." },
          },
          {
            speaker: 'pell',
            text: "Two of her stones aren't down there with the rest. They're off the road, hidden. I'd want to read those first. I'd want to, and I don't.",
            or: { speaker: null, text: 'Two of her stones are not down there with the rest. They are off the road, where nobody would read them by accident.' },
          },
        ],
      },
    },
  },

  side3_stone_drift: {
    id: 'side3_stone_drift',
    start: 'open',
    background: 'quarry',
    music: 'dialogue',
    nodes: {
      open: {
        effects: [{ type: 'flag', flag: 'side3_drift', value: true }],
        lines: [
          { speaker: null, text: 'Under the drift is a stone with a list on it. "LAMP CREW," it says. "Told to stop for dinner, and did not."' },
          {
            speaker: 'hodd',
            text: 'Hob Tarn. Una Tarn. Perry Flint. Little Marl, six foot nine. I will read. You had better say the rest.',
            or: { speaker: null, text: 'Hob Tarn. Una Tarn. Perry Flint. Little Marl, six foot nine.' },
          },
          { speaker: null, text: 'You say it to each of them. It goes on snowing. Somebody brushes the names clear again.' },
          { speaker: null, text: 'There is a day under every name. One has been filled in and cut again, a day later. She must have gone back to check.' },
        ],
      },
    },
  },

  side3_stone_ledge: {
    id: 'side3_stone_ledge',
    start: 'open',
    background: 'quarry',
    music: 'dialogue',
    nodes: {
      open: {
        effects: [{ type: 'flag', flag: 'side3_ledge', value: true }],
        lines: [
          { speaker: null, text: 'It is a long way to come to sweep a stone. Somebody has swept it this morning.' },
          {
            speaker: 'pell',
            text: 'It\'s her apprentices. Wat Sorrel. Ned Pike. Joan Pike. Tib. Then it says, "Good hands. Slow."',
            or: { speaker: null, text: 'APPRENTICES. Wat Sorrel. Ned Pike. Joan Pike. Tib. "Good hands," it says. "Slow."' },
          },
          { speaker: null, text: "You say it to each of them. Below you, a chisel stops. You hadn't noticed that there was one." },
          { speaker: null, text: 'At the foot is a line in smaller letters. "I could not do it. If you can, come down and tell me. O.G."' },
        ],
      },
    },
  },

  side3_boss: {
    id: 'side3_boss',
    start: 'open',
    background: 'quarry',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: 'The floor of the quarry has been swept. A very old troll gets up off a block, in stages, and picks up a maul.' },
        ],
        branches: [{ when: { type: 'hasCharacter', characterId: 'grumma', alive: true }, next: 'sedge' }],
        next: 'word',
      },
      sedge: {
        lines: [
          { speaker: 'grumma', text: "Orla. It's Grumma Sedge." },
          { speaker: 'orla', text: 'I can see who it is. You got old.' },
        ],
        next: 'word',
      },
      word: {
        lines: [
          { speaker: 'orla', text: "That's far enough. It's only stones down here, and there's one that isn't for reading." },
          { speaker: 'orla', text: "I gave somebody my word. I was fifty. I thought that it'd be for about a week." },
          { speaker: 'orla', text: "So I'll have to hit you. I'm sorry. I've only ever hit things that were meant to break." },
        ],
      },
    },
  },

  side3_yield: {
    id: 'side3_yield',
    start: 'open',
    background: 'quarry',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: "A very old troll is sitting on a block, with a maul across her knees. She doesn't get up." },
          { speaker: 'orla', text: "You found the two up top. I'd wondered who would. What did you say to them?" },
          { speaker: null, text: 'You tell her. It was only the usual words.' },
          { speaker: 'orla', text: "Thirty-one years I've said good morning to those children. I had the words. I kept thinking, after dinner." },
          { speaker: 'orla', text: "Well. I was going to hit you. I don't think I will. Come in out of the wind. There's one more." },
        ],
      },
    },
  },

  // Reached by winning the battle, or without one (side3_yielded).
  side3_outro: {
    id: 'side3_outro',
    start: 'open',
    background: 'quarry_shed',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: "There's a long shed at the back, and a lamp. The stones are stacked on edge, like plates. Every one has been dusted." },
        ],
        branches: [{ when: { type: 'flag', flag: 'side3_yielded' }, next: 'asked' }],
        next: 'beaten',
      },
      asked: {
        lines: [{ speaker: 'orla', text: "Wipe your feet. I know it's a quarry. Wipe them." }],
        next: 'stones',
      },
      beaten: {
        lines: [{ speaker: 'orla', text: "I'm eighty-one. You could've waited till spring, and walked in. Oh, go on. Wipe your feet." }],
        next: 'stones',
      },
      stones: {
        lines: [
          { speaker: 'orla', text: 'These were for when the ground thawed. Then it thawed, and there was nobody to put under them.' },
          { speaker: 'orla', text: "Name, and the day. I never cut a day till I've been up there and seen for myself. People get it wrong. They're upset." },
          {
            speaker: null,
            text: 'There\'s a gap in the row. The stone after the gap is a small one. "WICK SEDGE. The third of January."',
          },
          { speaker: 'grumma', text: "She's spelled him right. Go on, Orla.", or: null },
          { speaker: null, text: 'One stone stands apart from the others, with its face to the wall.' },
          { speaker: 'orla', text: 'It was the ninth of January. He\'d read out "Linnet Rook", and she\'d said "Here". You could hear him laughing from the ridge.' },
        ],
        next: 'turned',
      },
      turned: {
        effects: [{ type: 'flag', flag: 'side3_stone', value: true }],
        lines: [
          { speaker: null, text: "There's a hand's breadth behind it. Orla gives you the lamp. You hold it in the gap, and read from the side." },
          { speaker: null, text: '"LINNET ROOK. The fourteenth of January."' },
        ],
        next: 'bowl',
      },
      bowl: {
        music: 'revelation',
        lines: [
          {
            speaker: 'grumma',
            text: 'I took her soup, that week. I thought it was only manners. The bowl came back empty.',
            or: {
              speaker: 'orla',
              text: "Sedge took her soup up, that week. Only manners, I expect. That's the bowl, on the shelf. It came back empty.",
            },
          },
          { speaker: null, text: 'The lamp needs trimming. Nobody trims it.' },
        ],
        next: 'choose',
      },
      choose: {
        lines: [
          { speaker: 'orla', text: "They'd put her down as lost. She came in by night, and got into the line, to be out of the wind. Nobody looks along there twice." },
          { speaker: 'orla', text: '"Look how happy he is," she said. "Don\'t you dare." So I never did.' },
          { speaker: 'orla', text: "I never said I'd stop anybody with a bit of paper and some charcoal." },
        ],
        choices: [
          {
            id: 'carry',
            text: "Take a rubbing. We'll carry it up to him.",
            effects: [
              { type: 'flag', flag: 'side3_carry', value: true },
              { type: 'reputation', amount: -2 },
            ],
            next: 'carry',
          },
          {
            id: 'leave',
            text: 'Leave it facing the wall.',
            effects: [
              { type: 'flag', flag: 'side3_leave', value: true },
              { type: 'unit', scope: 'leader', change: { alignment: -2 } },
            ],
            next: 'leave',
          },
        ],
      },
      carry: {
        lines: [
          { speaker: null, text: 'You do it by feel, with one arm behind the stone. The date comes out darker than the name.' },
          { speaker: 'orla', text: "That's her asked for one thing in her life, then, and not got it. No. Go on. Take it." },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' }],
        next: 'maul',
      },
      leave: {
        lines: [
          { speaker: null, text: "You take the lamp away, and it's the back of a stone again. You notice that you've wiped your hands." },
          { speaker: 'orla', text: "That's how it was for me. You only do it the once. After that you're just not mentioning it." },
        ],
        branches: [{ when: { type: 'flag', flag: 'story_linnet_sent' }, next: 'linnet' }],
        next: 'maul',
      },
      linnet: {
        lines: [
          { speaker: null, text: 'Linnet Rook has been standing in the doorway. There is no telling for how long.' },
          { speaker: 'linnet', text: 'That one is mine. It has the right day on it. I asked them not to... I did ask.' },
        ],
        next: 'maul',
      },
      maul: {
        lines: [{ speaker: 'orla', text: "Have the maul. There's only my own left to do, and I'd never get the day right." }],
      },
    },
  },

  sidecamp3: {
    id: 'sidecamp3',
    start: 'open',
    background: 'camp_quarry',
    music: 'camp',
    nodes: {
      open: {
        lines: [{ speaker: null, text: "You camp on the quarry side of the ridge. It's colder there. Nobody has suggested moving." }],
        branches: [{ when: { type: 'flag', flag: 'side3_carry' }, next: 'paper' }],
        next: 'wall',
      },
      paper: {
        lines: [
          {
            speaker: 'pell',
            text: "I've got your paper under my cards, to keep it flat. I haven't looked at it again. I have, twice. It still says that.",
            or: { speaker: null, text: 'The paper is under a pan lid, to keep it flat. Now and then somebody lifts the lid. It still says that.' },
          },
        ],
        next: 'bowls',
      },
      wall: {
        lines: [
          {
            speaker: 'pell',
            text: "I'm not going to bring it up. I'd only like it noted that I'm not bringing it up, and that it's quite hard.",
            or: { speaker: null, text: 'Everybody talks about the stew. It gets a good deal more praise than it has earned.' },
          },
        ],
        next: 'bowls',
      },
      bowls: {
        lines: [
          {
            speaker: 'grumma',
            text: "Who's left half of theirs? No. Come here and finish it. Where I can see.",
            or: { speaker: null, text: 'When the bowls come back, somebody looks into each of them before it is washed.' },
          },
          { speaker: null, text: "In the morning you go back over the ridge. He's in the R's." },
        ],
      },
    },
  },
};

export const liberations = {
  lib_wedge_row: freed('wedge_row', 'The gang has gone from Wedge Row. People come out, and stand about, and speak in whispers from habit.', {
    welcome: "It's you. We'd heard. We'd cheer, only it brings the snow down. Would you mind if we just nodded?",
    plain: "Keep your voice low, please. It isn't manners. It's the overhang.",
    wary: "You're the ones who won at the gate. We heard it from here. Could you do the next one somewhere else?",
  }),
  lib_cold_chisel: freed('cold_chisel', 'The inn at Cold Chisel has a fire, eleven chairs, and a rule against talking shop.', {
    welcome: "Sit, sit. That one's Perry's chair. He'd have liked you to have it. He'd have told you all about the legs.",
    plain: "Any chair but Perry's. He only went down to see to a lamp.",
    wary: "I expect you'll want to sit down. There's only the eleven, and they're all somebody's.",
  }),
  lib_lantern_shed: freed('lantern_shed', "There's a hook here for every lamp that went down on a shift. Four have been lit for thirty-one years.", {
    welcome: "They're the lamp crew's. Their stone's under the snow, west rim, below Lip House. If you could see your way. We never could.",
    plain: "The lamp crew's. We can't put them out till somebody's said it. Their stone's on the west rim, in the drift below Lip House.",
    wary: "They belong to the lamp crew. Their stone's in the drift below Lip House. I suppose you'll want them to work for you.",
  }, {
    flag: 'side3_drift',
    text: "They're the lamp crew's. You read their stone? Out loud? Then would you hold the ladder? I'd like to do the wicks myself.",
  }),
  lib_sledge_yard: freed('sledge_yard', 'Every sledge in the yard is loaded, and roped, and addressed to the First Camp. The ropes have rotted through.', {
    welcome: "Orla won't fight you if you've read her two stones and done right by them. She's only waiting for somebody to.",
    plain: "She hid two stones, old Orla. They say if you'd read both, and done right by them, she'd put that maul down.",
    wary: "There's two stones she hid. Do right by both, and she'll let you by. Or just hit her. She's only eighty-one.",
  }),
  lib_dust_loft: freed('dust_loft', 'Everyone in Dust Loft is white from head to foot. You have your hands on your weapons before one of them sneezes.', {
    welcome: "Bless you for not hitting me. She sweeps a stone on the ledge, south-east corner. The steps go down from the south rim.",
    plain: "It's only dust. There's a stone on the south-east ledge, down the steps from the south rim. She sweeps it every day.",
    wary: "It's dust! It's dust. There's a stone on the south-east ledge, down the steps from the south rim. Go and look at that. Please. Take everyone.",
  }, {
    flag: 'side3_ledge',
    text: "It's only dust. That's stone dust on you, too, from the ledge. She'll have to sweep it again. She'll be glad to.",
  }),
};

const place = (id, name, type, text) => [id, { id, name, type, map: 'side3', text }];
export const places = Object.fromEntries([
  place('lip_house', 'Lip House', 'base', 'The last house before the edge. There were two others.'),
  place('quarry_floor', 'The Quiet Floor', 'base', 'Eleven hundred and four orders, all finished, none collected.'),
  place('wedge_row', 'Wedge Row', 'town', 'Nine houses, holding one another up. They are not all on speaking terms.'),
  place('cold_chisel', 'Cold Chisel', 'town', 'It began as an inn. The rest is people who meant to leave in the morning.'),
  place('lantern_shed', 'Lantern Shed', 'temple', 'You hang your lamp up when you come off shift. That is the whole religion.'),
  place('sledge_yard', 'Sledge Yard', 'town', 'They will deliver anywhere downhill.'),
  place('dust_loft', 'Dust Loft', 'town', 'The washing is done indoors, in the dark, and with no great hopes.'),
  place('stone_drift', 'The Drifted Stone', 'hidden', 'Four names, and the snow has been let lie on them.'),
  place('stone_ledge', 'The Ledge Stone', 'hidden', 'At the end of a path that goes nowhere else. The path is well worn.'),
]);

export const people = {
  orla: {
    id: 'orla',
    name: 'Orla Grist',
    title: 'Stonecutter. Has never got a date wrong.',
    pronouns: 'she',
    class: 'tollwarden',
    level: 18,
    alignment: 58,
    charisma: 60,
    luck: 50,
    stats: { vit: 2, hp: 10 },
  },
};

export const text = {
  victory_side3: 'The quarry has stopped work. It was only ever waiting to be told.',
  defeat_side3: 'Lip House is taken. They come up past you in step, hauling, and do not look round.',
  siege_side3: "They're at Lip House, and that's the only way out of this hole. Somebody get back up there.",
  siege_side3_speaker: 'nettle',
};
