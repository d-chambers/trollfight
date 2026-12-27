// The Saltmarch: the robber who keeps the coast for the Empire, the Pole Star, and what the towns do for you afterwards.
import { ask, talk } from './scenes.js';

export const scenes = [
  talk('stage02_arrival', [
    ['osmer', 'The Saltmarch. Averne\'s old border. The Empress gave it to a hill robber named Rusk Tolland, because it was cheaper than fighting him.'],
    ['aldous_fenn', 'He sits at Wrackhold in the north and sends his bands down the road. They will go for the towns, {leader}, and for this camp. If the camp falls, it is over.',
      'He sits at Wrackhold in the north and sends his bands down the road. They will go for the towns, {leader}, and for this camp. If the camp falls, it is over.'],
    ['osmer', 'So leave somebody at home. And look into the corners. This coast hid a great deal, the year the Empire came.'],
  ], { music: 'camp' }),
  talk('stage02_pole_star', [
    [null, '"I heard oars," says the sister. "The Empire comes with trumpets, so I knew it was not them."'],
    [null, 'From under the altar she takes a badge of dull silver, eight points round a white stone. In your hand it is suddenly bright.'],
    [null, '"The Pole Star. The first heroes wore it, so that people in the dark could find them. It does not shine for everybody. I have tried it on eleven gulls and a bishop."'],
    [null, '"Keep it with you. A day will come when somebody asks who you are, and will not take your word for it."'],
  ]),
  ask('stage02_tolland_meets', [
    ['rusk_tolland', 'So this is the great rising. I have seen bigger crowds at a pig fair.'],
    ['rusk_tolland', 'Come, between the two of us. You want what I have: a hall, a full table, and people who get out of the way. Is that not what all this is about?'],
  ], [
    { id: 'yes', text: 'Yes.', effects: [{ type: 'reputation', amount: -5 }], lines: [['rusk_tolland', 'Ha! An honest one. Then you will understand that I am not going to share.']] },
    { id: 'no', text: 'No.', lines: [['rusk_tolland', 'No? Then you are mad, and I have never liked fighting the mad. They do not know when to run.']] },
  ], { music: 'boss' }),
  talk('stage02_tolland_and_fenn', [
    ['rusk_tolland', 'Fenn? The king\'s own Fenn? They told me you had died in a ditch.'],
    ['aldous_fenn', 'I lived in one. You served Averne once, Tolland. I put the spear in your hand myself.'],
    ['rusk_tolland', 'And Averne lost it. I looked after my own skin, and see, I have a castle. What did loyalty get you?'],
    ['aldous_fenn', 'Company. Shall we?'],
  ], { music: 'boss' }),
  talk('stage02_won', [
    ['rusk_tolland', 'All that, for a few fishermen. You could have been... rich...'],
    [null, 'In the yard, the garrison counts what is in the pay chest, and then what is in Tolland\'s cellar. Most of them take off the Empire\'s badge without being asked.'],
    ['osmer', 'One coast. The road inland divides at Twinroads. The man there is a better sort than this one, and that will make it worse.'],
  ], { music: 'victory' }),

  talk('stage02_guild_gift', [
    [null, 'The master of the rope guild has a purse ready. "For the war," he says. "Thirty thousand. We heard that you were down to selling spoons."'],
    [null, 'On the way out you pass a woman counting copper for bread. She looks at the purse, and then at you.'],
  ]),
  talk('stage02_thieves_gift', [
    [null, 'The guild is not at home. Three men with their hats pulled down are. They push a heavy sack over the table: seventy thousand, and none of it theirs.'],
    [null, '"We hear that you are not particular," says one. "We like that in an army. Say nothing about it, and neither will we."'],
  ]),
  talk('stage02_batt_waits', [
    ['hedge_mage', 'No, no, it needs another hour. Ah. Good day. I was speaking to the kettle. Batt Underhill, mage. Great mage, on the sign, but I took it in when it rained.'],
    ['hedge_mage', 'I am looking for a book: the Law of the Undying. Old kings had it written down when they did not care to die. Bring me that, and I have a ring you may prefer to me.'],
  ]),
  ask('stage02_batt_trades', [
    ['hedge_mage', 'Is that... it is. The Law of the Undying. Put it down. Gently. On the dry end.'],
    ['hedge_mage', 'I would only read it, you understand. For it I give you this: a ring from a grave. It makes something of a sorcerer that I would not care to meet. What do you say?'],
  ], [
    { id: 'yes', text: 'Give him the book for the ring.', effects: [{ type: 'takeItem', itemId: 'undying_law' }, { type: 'item', itemId: 'grave_ring', count: 1 }],
      lines: [['hedge_mage', 'Done. Do not put it on. Really. The last man did, and he is still writing to me.']] },
    { id: 'no', text: 'Keep the book.', lines: [['hedge_mage', 'Wise. Dull, but wise. You know where I am. Here, until the kettle boils.']] },
  ]),
  talk('stage02_gnome_gold', [
    [null, 'The well at Fallowend has been dry for a hundred years. At the bottom, behind a loose stone, somebody very small has been saving up.'],
    [null, 'The gold lies in tidy stacks, each with a pebble on top. The village agrees that you should have it. The village also agrees not to be here tonight, when he comes back.'],
  ]),
];
