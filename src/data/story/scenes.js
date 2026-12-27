// Every scene (DialogueScene). Short on purpose: a few lines, then back to the map.

const line = (speaker, text) => ({ speaker, text });
/** A scene in which people only talk. */
const talk = (id, lines, rest = {}) => ({ id, start: 'a', ...rest, nodes: { a: { lines: lines.map(([speaker, text]) => line(speaker, text)) } } });

const list = [
  talk('opening', [
    [null, 'Nine winters ago the harvest failed. The Raven Empress lent grain to every town in the land, and every town signed for it.'],
    [null, 'The debts are carried to her by ravens. What falls out of the sky is carried by couriers. You are one of those.'],
    [null, 'A courier never reads the letters. Last week you read one. It said that everything had been paid back seven years ago.'],
    [null, 'Now you are in a boat, at night, with a few friends. The old woman at the oars has a pack of cards.'],
    [null, '"Six questions," she says. "It passes the time, and it tells me what I am rowing."'],
  ], { background: 'bg_opening', music: 'questionnaire' }),
  talk('departure', [
    [null, 'She turns over the last card, looks at it, and rows a little faster.'],
    [null, '"Well, {leader}," she says. "That is Landfall. Mind the step."'],
  ], { music: 'questionnaire' }),

  talk('landfall', [
    [null, 'There is a letter nailed to the jetty. The writing is very neat.'],
    [null, '"To the courier who reads. I keep the toll at Greywatch, and the ledger with it. I have sworn to hold both until somebody takes them by force."'],
    [null, '"I would be obliged if you could manage it this week. Osmer. P.S. The road is good. Try the salt at Saltern."'],
    ['leader', 'Then we had better not keep him waiting. Choose the squad, choose the way, and off we go.'],
  ], { music: 'briefing' }),
  talk('saltern', [
    [null, 'The salt boilers put down their rakes. Somebody finds a flag, and somebody else finds the right way up.'],
    [null, '"A town you free pays you at noon, and you pay your squads at noon. It is best if the first is more."'],
    [null, '"And they remember who came. Send kind people, if you have them. As for the card: that is yours. One comes with every place you free."'],
  ]),
  talk('nethercote', [
    ['aldous_fenn', 'Stop there. You are standing in a village that does not exist. I should know. I drew the map.'],
    ['aldous_fenn', 'The Empress wanted every roof in the land written down. I left out this one, handed in my sword, and moved in.'],
    ['leader', 'We are going to Greywatch, to take the ledger.'],
    ['aldous_fenn', 'Are you? Then I shall want the sword back. Aldous Fenn. There are other places I left out, and things I buried. Walk close, and you will find them.'],
  ]),
  {
    id: 'osmer_meets', start: 'a', music: 'boss', nodes: {
      a: {
        lines: [
          line('osmer', 'You came. And on foot, so you have paid no toll. I shall have to write that down.'),
          line('osmer', 'I must warn you that I am going to do this properly. It was a very thorough oath.'),
        ],
        choices: [
          { id: 'sorry', text: 'We will try to be quick about it.', next: 'kind' },
          { id: 'why', text: 'You could just open the gate.', next: 'oath' },
        ],
      },
      kind: { lines: [line('osmer', 'How considerate. Mind the ink.')] },
      oath: { lines: [line('osmer', 'I could. And tomorrow nobody\'s word would be worth anything, starting with mine. En garde.')] },
    },
  },
  talk('osmer_beaten', [
    ['osmer', 'Ah. Yes. I think that was force. I am almost sure of it.'],
    ['osmer', 'Here is the ledger. Every debt, every payment. She has been collecting on nothing for seven years.'],
    ['osmer', 'I have wanted to say that aloud since the spring before last. May I come along? I can do sums, and thunder.'],
    [null, 'On the road behind you, people are coming. They have heard about the letter. Some of them have brought spears.'],
  ], { music: 'victory' }),
  talk('part_end', [
    [null, 'Greywatch is open, and the ledger is in good hands. The next town is over the hill, and the Empress has begun to count her ravens.'],
    [null, 'This is the end of the first part of The Raven Empress. You can go back to Greywatch, put your army in order, and keep this game for the next part.'],
  ], { background: 'bg_camp', music: 'camp' }),

  talk('trial_start', [
    [null, 'The river Lenn has three fords. Marshal Ysolt Marr has an army, and sends it over all of them.'],
    [null, 'She has only so many squads. Hold your camp, take the towns, look after your wounded, and go and see her when you are ready.'],
  ], { music: 'briefing' }),
  talk('marr_meets', [
    ['ysolt_marr', 'I have read your letter, courier. I believe every word of it.'],
    ['ysolt_marr', 'But I have soldiers to feed, and she is the one who pays. Show me that you can do better.'],
  ], { music: 'boss' }),
  talk('trial_won', [
    ['ysolt_marr', 'Enough. My people go home tonight, with their pay. That was the bargain I made with myself.'],
    [null, 'The fords are open. The trial battle is won.'],
  ], { music: 'victory' }),
];

export const scenes = Object.fromEntries(list.map((scene) => [scene.id, scene]));
