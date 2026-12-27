// Twinroads: how Kestrin the crowman is won back, and through him Halvard Brock, who went over to the Empire so that his people might live.
import { ask, talk } from './scenes.js';

const kestrinSquad = { id: 'crow_company', name: 'Kestrin\'s Flight', tactic: 'strong', members: [
  { class: 'hawkman', level: 4, row: 0, col: 0 }, { character: 'kestrin', level: 5, row: 0, col: 1, leader: true }, { class: 'hawkman', level: 4, row: 0, col: 2 }, { class: 'griffin', level: 4, row: 1, col: 0 }] };
const halvardSquad = { id: 'beast_corps', name: 'The Beast Corps', tactic: 'strong', members: [
  { class: 'wyrm', level: 5, row: 0, col: 0 }, { class: 'wyrm', level: 5, row: 0, col: 1 }, { character: 'halvard_brock', level: 6, row: 1, col: 1, leader: true }] };
const met = [{ type: 'flag', flag: 'stage03_kestrin_met', value: true }];

export const scenes = [
  talk('stage03_arrival', [
    ['aldous_fenn', 'Halvard Brock. He led the Beast Corps of Averne. He taught me to ride a griffin, and he laughed for a week.',
      'Halvard Brock. He led the Beast Corps of Averne. Children used to run beside him in the street, and he let them hold the reins of a griffin.'],
    ['osmer', 'He opened these gates to the Empire without a blow. Nobody in Twinroads has forgiven him for it, and nobody in Twinroads was killed.'],
    ['osmer', 'Two roads lead to his hall, and they meet at Midwick. Hold the market. The far shore of the gulf is for those of us with wings.'],
  ], { music: 'camp' }),
  talk('stage03_crowman_rumour', [
    [null, '"You want to beat Brock? Then you want the wind rider," says a woman selling eels. "Kestrin, his name is. He flew for the king. Fastest thing in the sky."'],
    [null, '"He and Brock were like brothers. Then Brock took the Empress\'s coin, and Kestrin has not left Crowstairs since. That is across the gulf, on the rock. He drinks with the wind."'],
  ]),
  ask('stage03_kestrin', [
    ['kestrin', 'Another army. The last one sang better. Go home, whoever you are.'],
    ['kestrin', 'No? Then tell me one thing. Do you really mean to stand up to the Empire, with that?'],
  ], [
    { id: 'yes', text: 'Yes.', next: 'refuses', effects: met },
    { id: 'no', text: 'No.', next: 'again' },
  ], { more: {
    again: { lines: [['kestrin', 'Then what is the flag for? Are you at least sorry for the people who live under her?']], answers: [
      { id: 'yes', text: 'Yes.', next: 'refuses', effects: met },
      { id: 'no', text: 'No.', effects: [{ type: 'reputation', amount: -5 }], lines: [['kestrin', 'Then you are only another robber. Get off my stairs.']] }] },
    refuses: { lines: [
      ['kestrin', 'I meant it too, once. I was in the air on the night the king died. I saw all of it, and I was too far away.'],
      ['kestrin', 'And in the morning my best friend knelt to the woman who did it. So do not ask me to fight. I have nobody left to fight beside.'],
      [null, 'He turns his back. On the way down, a boy says that Kestrin has a sister. The people at Midwick would know more.']] } } }),
  talk('stage03_sister_rumour', [
    [null, '"His sister? Wrenna. She is not dead, whatever he told you," says the eel woman. "She stopped speaking to him, that is all. He called Brock a traitor, and she would not have it."'],
    [null, '"There is a chapel on the cliffs, west of Brockhold. It is not on the maps. She puts flowers there. For the king, she says. But the path goes to Brock\'s back door too."'],
  ]),
  talk('stage03_moon_rose', [
    [null, 'The oldest of the moon watchers puts a white stone in your hand. It has the shape of a rosebud, and it is cold.'],
    [null, '"It fell in the garden. We think it grew up there. We have measured it in every way we know, and it is still only pretty. You may find somebody who wants it."'],
  ]),
  ask('stage03_wrenna', [
    ['wrenna', 'You have been to Crowstairs. I can tell. There is feather on your sleeve.'],
    ['wrenna', 'My brother thinks that Halvard sold us. Halvard had two thousand people behind these walls, and the whole Empire in front. He sold himself. Nobody else was in the bargain.'],
    ['wrenna', 'He has worn it like a stone ever since. Will you try to save them both? Halvard from her, and my brother from himself?'],
  ], [
    { id: 'yes', text: 'Yes.', effects: [{ type: 'item', itemId: 'beast_plume', count: 1 }, { type: 'reputation', amount: 1 }], lines: [
      ['wrenna', 'Then take this. A red plume, from the helmet of the Beast Corps. Every one of them swore on it: courage, and faith with each other.'],
      ['wrenna', 'Halvard gave me his on the day he knelt. He said that he had no right to it now. Show it to Kestrin. He will know what it means.']] },
    { id: 'no', text: 'No.', effects: [{ type: 'flag', flag: 'stage03_kestrin_lost', value: true }, { type: 'reputation', amount: -5 }], lines: [
      ['wrenna', 'I see. Then you are only here for the hall. Leave the flowers as they are, please.']] },
  ]),
  ask('stage03_kestrin_plume', [
    ['kestrin', 'I told you to... Where did you get that?'],
    ['kestrin', 'That is Halvard\'s. He would have died before he let it go. And she had it. All this time she had it, and I would not listen.'],
    ['kestrin', 'I want to look him in the eye, and ask him myself. Will you have an old wind rider who should have come down off this rock years ago?'],
  ], [
    { id: 'yes', text: 'Yes. Come with us.', effects: [{ type: 'flag', flag: 'stage03_kestrin_joined', value: true }, { type: 'squadJoins', squad: kestrinSquad }, { type: 'reputation', amount: 3 }],
      lines: [['kestrin', 'My flight is on its way to your camp. Take me to Halvard, {leader}. Do not start without me.']] },
    { id: 'no', text: 'No.', effects: [{ type: 'flag', flag: 'stage03_kestrin_lost', value: true }, { type: 'reputation', amount: -5 }],
      lines: [['kestrin', 'No. Well. I have it coming. Mind the steps.']] },
  ]),
  talk('stage03_halvard_meets', [
    ['halvard_brock', 'You are younger than I hoped. Listen to me. I have seen what she does to a land that fights. I made my choice so that this one need not see it.'],
    ['halvard_brock', 'Turn round, and I will say that you slipped past me in the dark. No? No. I would not have, either.'],
  ], { music: 'boss' }),
  talk('stage03_halvard_and_kestrin', [
    ['kestrin', 'Halvard.'],
    ['halvard_brock', 'Twenty-five years, and you come through the window. You never did learn to use a door.'],
    ['kestrin', 'Wrenna gave me your plume. Put down the whip, and come with us. It is over.'],
    ['halvard_brock', 'It is not over while I wear her badge. I gave my word to keep this hall. If you want me to break it, you will have to break me first. I should be glad if it were you.'],
  ], { music: 'boss' }),
  ask('stage03_halvard_yields', [
    ['halvard_brock', 'That is enough. The beasts have done nothing wrong. Let them go, and do with me what is usual.'],
    ['kestrin', '{leader}, he was the best of us. He still is. He only knelt so that the rest of us could stand.'],
    [null, 'The people of Brockhold have come out into the yard. Nobody throws anything. They look at Brock, and then at you. Will you let him live, and take him with you?'],
  ], [
    { id: 'yes', text: 'Yes. Stand up, Halvard.', effects: [{ type: 'squadJoins', squad: halvardSquad }, { type: 'reputation', amount: 3 }], lines: [
      ['halvard_brock', 'I have been waiting for somebody to stop me. I did not think I would be asked to breakfast. The Beast Corps is yours, what is left of it: two wyrms, and one fool.']] },
    { id: 'no', text: 'No. He served the Empress.', effects: [{ type: 'reputation', amount: -5 }], lines: [
      ['halvard_brock', 'That is just. Kestrin, look after the hounds. They are fed at six.'],
      [null, 'It is very quiet in the yard afterwards.']] },
  ], { music: 'sorrow' }),
  // Kestrin is with the army, but its name is too bad for Halvard.
  talk('stage03_halvard_refuses', [
    ['kestrin', 'It is done, Halvard. Get up, and come with us.'],
    ['halvard_brock', 'With you, gladly. Not with {leader}. I hear what people say of your commander, on both roads. I have knelt to a hard master once, to spare them. I will not do it again.'],
    [null, 'Kestrin looks round at you. He would like to say that it is not true. The people in the yard look at the ground.'],
    ['halvard_brock', 'If they had spoken well of you, I would have come. Kestrin, look after the hounds. They are fed at six.'],
    [null, 'It is very quiet in the yard afterwards.'],
  ], { music: 'sorrow' }),
  talk('stage03_halvard_falls', [
    ['halvard_brock', 'Good. Good. I was so tired of it.'],
    ['halvard_brock', 'Somebody should tell Kestrin... that I never... No. Leave it. He knows.'],
  ], { music: 'sorrow' }),
  talk('stage03_won', [
    [null, 'Both roads are open. By evening there are carts on them, and people are arguing about who goes first. It sounds like peace.'],
    ['osmer', 'From here there are two ways to the old capital. North lies the Wailing Wood, where the dead do not lie down. South is Moonmere, where they do, but not for long.'],
    ['osmer', 'Take whichever you like. I shall complain about either.'],
  ], { music: 'victory' }),
  ask('stage03_damson', [
    ['witch_damson', 'Sit, sit. Not there, that is the cat. Damson, dear. They call me a witch. I call it reading, and living alone.'],
    ['witch_damson', 'You will have questions. Heroes do. I have three answers ready: the first five heroes, this land of ours, or something not at all suitable. Which?'],
  ], [
    { id: 'heroes', text: 'The five heroes.', next: 'heroes' },
    { id: 'land', text: 'This land.', next: 'land' },
    { id: 'other', text: 'Something not suitable.', next: 'other' },
    { id: 'none', text: 'Another time.', lines: [['witch_damson', 'Suit yourself, dear. It will still be true tomorrow.']] },
  ], { more: {
    heroes: { lines: [
      ['witch_damson', 'Long ago, gods and demons fought over this land, and people were what they fought with. A dark god led one side. Baalgrim. We do not say it after supper.'],
      ['witch_damson', 'Heaven helped five of us, no more. They shut him up under the earth, with a door on top. Then each of the five took a kingdom, so that somebody would always be watching the door.'],
      ['witch_damson', 'And their children\'s children forgot which door it was. That is how it goes with doors. Anything else?']], answers: [
      { id: 'land', text: 'Tell me about this land.', next: 'land' }, { id: 'other', text: 'And the third thing?', next: 'other' }, { id: 'none', text: 'That is all.' }] },
    land: { lines: [
      ['witch_damson', 'Five kingdoms, dear. Averne here in the west, that had the best of them. Dorne up north, where it snows, and where she comes from. Three between, that never agreed about anything.'],
      ['witch_damson', 'There are lands above, too, on the clouds, and one below. The way to them is by the old rings of stones. They are only stones, unless you have the right sword with you. Nobody has.'],
      ['witch_damson', 'So the Empress has it all. But it takes a deal of soldiers to hold five kingdoms that want to be somewhere else. Anything else?']], answers: [
      { id: 'heroes', text: 'Tell me about the heroes.', next: 'heroes' }, { id: 'other', text: 'And the third thing?', next: 'other' }, { id: 'none', text: 'That is all.' }] },
    other: { lines: [
      ['witch_damson', 'I knew it. They always do. Well. King Edric\'s grandfather had a hot bath built, with a window in it. And my sister Medlar, who was then a very fine girl, had a ladder.'],
      ['witch_damson', 'I shall not tell you the rest. You are blushing, and so is the cat. Medlar lives out in the islands now. Ask her. She tells it better. She has the ladder.']], answers: [
      { id: 'heroes', text: 'Tell me about the heroes.', next: 'heroes' }, { id: 'land', text: 'Tell me about this land.', next: 'land' }, { id: 'none', text: 'I should go.' }] } } }),
];
