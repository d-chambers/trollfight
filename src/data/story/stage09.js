// The Gannet Sea: the queen of a hunted people, and the sword that opens the Raven Gates.
import { ask, talk } from './scenes.js';

export const scenes = [
  talk('stage09_arrival', [
    ['osmer', 'The Gannet Sea. I am told that it is beautiful. I shall look at it when it stops moving.'],
    ['aldous_fenn', 'Nothing here but water and rocks, {leader}. On foot we should be at it until spring. Send whatever flies, and whatever swims.',
      'There is nothing here but water and rocks. On foot we should be at it until spring. Send whatever flies, and whatever swims.'],
    ['osmer', 'And look for the lonely rocks. Dawnbringer, the sword of the first heroes, was last seen on this sea. If it is anywhere, it is where nobody would trouble to go.'],
  ], { music: 'camp' }),
  talk('stage09_dawnbringer', [
    [null, 'The old priest does not ask who you are. He pulls the cloth from the wall. The room is full of morning.'],
    [null, '"Dawnbringer," he says. "It was made in the sky, for the war against the dark god. It has opened doors between the worlds, and shut them. I have dusted it for sixty years."'],
    [null, '"In some lands there are rings of old stones. People say that ravens built them. Stand in one, and have the sword with you. In your pack, not on somebody\'s belt. It is a key, and nobody fights with a key."'],
    [null, '"The people out there speak well enough of you. It will do. Take it. My arm is tired."'],
  ]),
  talk('stage09_not_worthy', [
    [null, 'The old priest looks at you for a long time. Then he sits down in front of the cloth.'],
    [null, '"I hear the boats go by," he says. "I hear what they say about you. I have something here that is not mine, and I may not give it to you as you are. Mend it, and come back. I shall wait. I am good at it."'],
  ]),
  talk('stage09_wise_man', [
    [null, 'The old man on the end bench moves over, and pats the wood beside him. "They tell me you are worth talking to," he says. "It would be a nice change."'],
    [null, '"The Empress is not the worst of it. Behind her is a door, and behind the door is something that should stay there. To keep it shut you will want friends in high places. I mean that exactly. Look up."'],
    [null, '"There is a sword called Dawnbringer. It opens the way to them. It hangs in a stone house in the north-west of this sea, west of here. You will need a good name to be given it. Yours should do."'],
  ]),
  talk('stage09_nerissa_meets', [
    ['nerissa', 'More people from the land. Have you brought knives, or only nets?'],
    ['nerissa', 'They hunted us for our flesh, to stay young. My sisters. My little son. The Empress hanged forty of those hunters in one morning. Nobody in your five fine kingdoms had ever hanged one.'],
    ['nerissa', 'You say that you will free everybody. I believe you mean it. So did the last one. Now I shall show you how cold it is, down where I put them.'],
  ], { music: 'boss' }),
  talk('stage09_won', [
    ['nerissa', 'So. It is not even cold. It is only quiet.'],
    ['nerissa', 'Those who are left are the young ones. They have hurt nobody. You said... everybody. I heard you say it...'],
    [null, 'You give the order that evening, on every island: whoever hunts the sea people will hang, whoever he is. In the morning there are heads in the harbour, watching. They do not come closer. But they stay.'],
    ['osmer', 'I have nothing clever to say, {leader}. She was wrong to serve them. I only wish that it had been harder to see why she did.'],
    ['osmer', 'Beyond this sea lie the Vale of Three Rivers, and Drowned Carrow. Both of them on dry land, I am happy to say. More or less.'],
  ], { music: 'sorrow' }),
  ask('stage09_medlar', [
    ['witch_medlar', 'Come in, whoever you are. If my sister Damson sent you, your ears will still be red. What will you have? I know about stones, about ravens, and about the bath.'],
  ], [
    { id: 'stones', text: 'The rings of stones.', next: 'stones' },
    { id: 'ravens', text: 'The ravens.', next: 'ravens' },
    { id: 'bath', text: 'The bath.', next: 'bath' },
    { id: 'none', text: 'I must be going.', lines: [['witch_medlar', 'They all must. Mind the ladder.']] },
  ], { more: {
    stones: { lines: [
      ['witch_medlar', 'Raven Gates. There are five of them that I know of, and they stand where nobody ploughs. Four go up, and one goes down. Do not take the one that goes down after dark. Or before it.'],
      ['witch_medlar', 'Up there live knights who remember the old war. They get few visitors, so they may hit you first. It is only manners. Anything else?']], answers: [
      { id: 'ravens', text: 'And the ravens?', next: 'ravens' }, { id: 'bath', text: 'And the bath?', next: 'bath' }, { id: 'none', text: 'That is all.' }] },
    ravens: { lines: [
      ['witch_medlar', 'The Empress was a girl once. Ysolde. She fed the ravens on the wall at Dorne, because nobody else would. Then one night a very clever man came to the wall, and asked her what she would like.'],
      ['witch_medlar', 'It is always the same story, dear. Watch for the clever man. Anything else?']], answers: [
      { id: 'stones', text: 'And the rings of stones?', next: 'stones' }, { id: 'bath', text: 'And the bath?', next: 'bath' }, { id: 'none', text: 'That is all.' }] },
    bath: { lines: [
      ['witch_medlar', 'Damson tells everybody that it was me on the ladder. It was not. I was holding the ladder. She was on it, and it was raining, and the king had only gone in to wash the dog.'],
      ['witch_medlar', 'It was a lovely dog. Anything else?']], answers: [
      { id: 'stones', text: 'The rings of stones?', next: 'stones' }, { id: 'ravens', text: 'The ravens?', next: 'ravens' }, { id: 'none', text: 'That is all.' }] } } }),
];
