// The Bridge That Walked, an optional journey after map3, before the finale. A breath, and no twist.
const said = (text) => ({ lines: [{ speaker: 'townsfolk', text }] });

/** What a freed place says: what you see, then what they think of you. */
const freed = (id, sight, { welcome, plain, wary }) => ({
  id: `lib_${id}`,
  start: 'open',
  nodes: {
    open: {
      lines: [{ speaker: null, text: sight }],
      branches: [
        { when: { type: 'reputation', min: 60 }, next: 'welcome' },
        { when: { type: 'reputation', max: 39 }, next: 'wary' },
      ],
      next: 'plain',
    },
    welcome: said(welcome),
    plain: said(plain),
    wary: said(wary),
  },
});

// Said where she is found in the hills, or in the outro if nobody found her.
const minute = [
  { speaker: 'patience', text: 'Is it a minute yet?' },
  {
    speaker: 'patience',
    text: 'The water was up, and she had all those children. She said, "Lie across there, would you? Just for a minute." So I did.',
  },
  { speaker: 'patience', text: 'They were very light. Then there were some others. I did listen, but nobody said.' },
  { speaker: null, text: "There weren't any houses there then. There wasn't a village." },
];
const breath = [
  {
    speaker: null,
    text: 'She lets out a breath. It goes on for some time. All along the parapet, four hundred years of moss settles by an inch.',
  },
  { speaker: 'patience', text: "Oh, that's better. I'm Patience. It's carved underneath, but I don't think that anybody's looked." },
];

export const scenes = {
  side4_intro: {
    id: 'side4_intro',
    start: 'open',
    background: 'camp_hills',
    music: 'side1',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: "Two trolls have come up from Eitherside to complain. They're from opposite banks, and they aren't speaking." },
          { speaker: 'townsfolk', text: "It's our bridge. It got up on Tuesday. It had a stretch, and it went off with Mrs. Dunkley's washing on it. And her goat." },
          {
            speaker: 'hodd',
            text: 'A bridge may not leave its post. There is a regulation. I am looking for it. I do not think that anybody expected to need it.',
            or: { speaker: null, text: "You look for a rule against it. There isn't one. Nobody seems to have expected to need it." },
          },
          {
            speaker: 'pell',
            text: "So it's a wyrm. It'll always have been a wyrm. I'm only asking, did nobody ever look underneath?",
            or: { speaker: null, text: "It's a wyrm, then. It must always have been a wyrm. You ask if nobody ever looked underneath." },
          },
          { speaker: 'townsfolk', text: 'We thought that the other side had.' },
          {
            speaker: 'nettle',
            text: "The Parade's after it too. You could march anywhere on that. Somebody mind Near End, and the rest of us go and catch a bridge.",
            or: { speaker: null, text: 'The Parade wants it too. You could march anywhere on that. Somebody should mind Near End while the rest go and catch a bridge.' },
          },
        ],
      },
    },
  },

  side4_print: {
    id: 'side4_print',
    start: 'open',
    background: 'hill_farm',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: "It's nine feet long, and has a cabbage in it. The cabbage has been stepped round, and then, you'd say, apologised to." },
          {
            speaker: 'nettle',
            text: "Toes point south-east. That's the hills. How do you lose a bridge in the hills?",
            or: { speaker: null, text: 'The toes point south-east, to the hills.' },
          },
        ],
      },
    },
  },

  side4_wyrm: {
    id: 'side4_wyrm',
    start: 'open',
    background: 'bridge_walked',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: "There's a bridge here, on a dry hillside, with a lamp and a goat. It isn't over anything. It is holding its breath." },
          { speaker: 'grumma', text: 'We can see you, love.', or: { speaker: null, text: 'You tell it, kindly, that you can see it.' } },
          { speaker: 'patience', text: "I'm a bridge." },
          { speaker: null, text: 'Nobody argues. After a while it opens one eye.' },
          ...minute,
        ],
        choices: [{ id: 'thanks', text: '"That\'ll do. Thank you."', next: 'thanks' }],
      },
      thanks: {
        lines: [
          ...breath,
          { speaker: 'patience', text: "Only there are some people down there with a harness. Are they yours?" },
          { speaker: 'patience', text: "No? Then I'll just go and lie across their road. I'm quite good at it." },
        ],
      },
    },
  },

  side4_boss: {
    id: 'side4_boss',
    start: 'open',
    background: 'hill_farm',
    music: 'boss',
    nodes: {
      open: {
        lines: [
          { speaker: null, text: 'A stout troll with a pencil behind his ear walks all the way round your squad, and sucks his teeth.' },
          { speaker: 'plumb', text: "Ooh, dear. Who put this lot together? No, don't tell me. You couldn't get the parts now." },
          { speaker: 'plumb', text: "I've laid the King two hundred bridges. Three sank. This one gets up again. Do you know what that means, in my line?" },
          { speaker: 'plumb', text: "I'll be honest with you, I can't let it go. I'll have to fight you. I could start straight away." },
        ],
      },
    },
  },

  side4_outro: {
    id: 'side4_outro',
    start: 'open',
    background: 'bridge_walked',
    music: 'dialogue',
    nodes: {
      open: {
        lines: [{ speaker: 'plumb', text: "Well, that's me done. I'll send somebody back for the ladders. It'll be March." }],
        branches: [{ when: { type: 'flag', flag: 'side4_met' }, next: 'met' }],
        next: 'unmet',
      },
      met: {
        lines: [
          { speaker: null, text: 'Patience gets up off the camp road, one foot at a time. The ones underneath thank her. It seems to be catching.' },
          { speaker: 'patience', text: 'Was there anything else?' },
        ],
        next: 'choose',
      },
      unmet: {
        lines: [
          { speaker: null, text: "There's a bridge behind you, with a goat on it. It wasn't there before. It lowers its head, and looks at each of you." },
          ...minute,
        ],
        choices: [{ id: 'thanks', text: '"That\'ll do. Thank you."', next: 'thanks' }],
      },
      thanks: {
        lines: [...breath, { speaker: 'patience', text: 'Where is everybody going?' }],
        next: 'choose',
      },
      choose: {
        lines: [{ speaker: null, text: 'The two from Eitherside have caught up, by separate paths. They look at her, and then at their boots.' }],
        choices: [
          {
            id: 'join',
            text: "We're going up to Halt. Come with us.",
            effects: [
              { type: 'flag', flag: 'side4_joined', value: true },
              { type: 'recruit', characterId: 'patience' },
            ],
            next: 'join',
          },
          {
            id: 'home',
            text: 'You could go home.',
            effects: [
              { type: 'flag', flag: 'side4_home', value: true },
              { type: 'reputation', amount: 2 },
            ],
            next: 'home',
          },
        ],
      },
      join: {
        lines: [
          { speaker: 'patience', text: "Has it got a river? No? Well, I'll come and look at it. I can always lie down." },
          { speaker: 'townsfolk', text: 'And what are we meant to cross on?' },
          {
            speaker: 'hodd',
            text: 'You might each build half.',
            or: { speaker: null, text: 'Somebody suggests that they each build half.' },
          },
          { speaker: null, text: "They both start shouting at once. It's the first time they have spoken in nine years." },
        ],
      },
      home: {
        lines: [
          { speaker: 'patience', text: "I'd like that. I might lie the other way round, if nobody minds. I've seen that view." },
          { speaker: 'townsfolk', text: "But then their end'll be on our side!" },
          { speaker: null, text: 'They argue all the way down the hill, one at each parapet. She walks slowly, so that they can finish.' },
        ],
      },
    },
  },

  sidecamp4: {
    id: 'sidecamp4',
    start: 'open',
    background: 'camp_hills',
    music: 'camp',
    nodes: {
      open: {
        lines: [{ speaker: null, text: "Mrs. Dunkley's goat is still here. It has been sent home twice. It has eaten the note." }],
        branches: [{ when: { type: 'flag', flag: 'side4_joined' }, next: 'joined' }],
        next: 'home',
      },
      joined: {
        lines: [
          { speaker: null, text: "Patience lies down across the end of the camp. By midnight four people have crossed her who didn't need to." },
          {
            speaker: 'grumma',
            text: 'Somebody put a blanket on her. No, all of them.',
            or: { speaker: null, text: 'Somebody has put a blanket on her. It covers most of one foot.' },
          },
        ],
      },
      home: {
        lines: [
          {
            speaker: 'nettle',
            text: "It was the right thing to do. I know it was. I'd have ridden on her, that's all. Every day. I'd have waved.",
            or: { speaker: null, text: "Everybody agrees that it was the right thing to do. They also agree that they'd have liked a ride." },
          },
        ],
      },
    },
  },
};

export const liberations = {
  lib_far_end: freed('far_end', "Everybody in Far End is on the bank, looking at where the bridge was. It's a wide river, now that you can see it.", {
    welcome: "You came all the way round, for us? You'd better have some cake. Don't tell Near End that there was cake.",
    plain: "Tell Near End that we're not sorry. Then come back and tell us what they said.",
    wary: "If you've come for the bridge, you're late. If it's anything else, we've only the cake.",
  }),
  lib_goosewick: freed('goosewick', 'The Parade took Goosewick on Wednesday. Nobody has told the geese, and nobody wants to be the one who does.', {
    welcome: "They like you. That's them liking you. Keep your fingers in, and walk as though you'd meant to go that way.",
    plain: "It went by here on Tuesday. It said, \"Excuse me,\" to the geese. They let it. They've never let anybody.",
    wary: "The geese aren't sure about you. I'd listen to them. They were right about my husband.",
  }),
  lib_pigeon_mill: freed('pigeon_mill', "Pigeon Mill has a bridge of its own, a small one. Since Tuesday there's been somebody sitting up with it.", {
    welcome: "We've told it that it's appreciated. We felt silly. But you would feel silly, wouldn't you, on the Wednesday?",
    plain: "It hasn't moved. We've put out a saucer, in case.",
    wary: "Don't stamp. It's been a very good little bridge, and we don't want it getting ideas about who it carries.",
  }),
};

const place = (id, name, type, text) => [id, { id, name, type, map: 'side4', text }];
export const places = Object.fromEntries([
  place('near_end', 'Near End', 'base', 'Half of Eitherside. The better half, by its own count.'),
  place('far_end', 'Far End', 'town', 'The other half of Eitherside. They call it Near End.'),
  place('goosewick', 'Goosewick', 'town', 'The geese were here first, and it is still their meeting.'),
  place('pigeon_mill', 'Pigeon Mill', 'town', 'It grinds corn. The pigeons consider that it is ground for them.'),
  place('measuring_camp', 'The Measuring Camp', 'base', 'Ladders, planks, and a kettle. Work begins tomorrow.'),
  place('big_print', 'A Big Footprint', 'hidden', 'Nine feet from heel to toe. Somebody has already fallen in it.'),
  place('wyrm_bed', 'A Bridge over Nothing', 'hidden', 'It is not on the map. It is trying not to be on the hill.'),
]);

export const people = {
  plumb: {
    id: 'plumb',
    name: 'Bartle Plumb',
    title: 'Surveyor of Bridges to the King. It will be March.',
    pronouns: 'he',
    class: 'parade_marshal',
  },
  patience: {
    id: 'patience',
    name: 'Patience',
    title: 'Was a bridge. Was asked nicely.',
    pronouns: 'she',
    class: 'bridgewyrm',
  },
};

export const text = {
  victory_side4: 'One bridge, found. It would like to be called Patience.',
  defeat_side4: 'Near End is taken. Somebody has already put up scaffolding.',
  siege_side4: 'They are in Near End, and they are measuring it. Would whoever is nearest go back, please. Quickly.',
  siege_side4_speaker: 'hodd',
};
