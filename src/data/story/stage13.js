// Drowned Carrow: the watch that was never relieved, the bell, the man of stone, and his fellow pupil on the island.
import { ask, talk } from './scenes.js';

const reputation = (amount) => ({ type: 'reputation', amount });
const selwynsCompany = { type: 'squadJoins', squad: { id: 'selwyns_company', name: 'Selwyn\'s Company', tactic: 'leader', members: [{ class: 'rock_golem', level: 14, row: 0, col: 0 }, { class: 'rock_golem', level: 14, row: 0, col: 1 }, { character: 'selwyn_marsh', level: 15, row: 1, col: 1, leader: true }] } };

export const scenes = [
  talk('stage13_arrival', [
    ['osmer', 'Carrow. The finest library in the five kingdoms, and it is under nine fathoms of water. I had two books out on loan when it sank. I still have them.'],
    ['aldous_fenn', 'The enemy is on the island, and most of her squads cannot swim any better than ours. They will come to us slowly. We take the south shore and let them.'],
    ['osmer', 'Silvane learned her craft from Malvern. He had three pupils. The third one asked too many questions, and nobody has seen him since.'],
  ], { music: 'camp' }),
  talk('stage13_bell', [
    [null, 'The captain of the watch is eighty at least. She holds up her lantern, and the Pole Star answers it.'],
    [null, '"There it is. We were told to wait for that light, and to give this to whoever wore it, provided that people spoke well of them. They do. We have a man who listens."'],
    [null, 'She gives you a small bell without a shine to it. "It calls things back to life that were not made to be stone. Ring it once, and mean it."'],
  ]),
  talk('stage13_statue', [
    [null, 'He stands by the altar with a hand raised, as if somebody had stopped him in the middle of a word. The stone is so fine that you can count his lashes.'],
    [null, 'Somebody has put a daisy between his fingers. It was put there this morning.'],
  ]),
  ask('stage13_selwyn', [
    [null, 'You ring the bell once. The note goes on for longer than it should. There is a sound like ice in spring, and the statue finishes its sentence.'],
    ['selwyn_marsh', '"...and what is it for, Master?" Oh. You are not Malvern. How long? No, tell me gently. There is a daisy in my hand.'],
    ['selwyn_marsh', 'I am Selwyn Marsh, once his pupil. I had read what he wants: the Temple Below, and what sleeps there. The Empress is only the lamp that he carries. Let me help you to put it out.'],
  ], [
    { id: 'yes', text: 'Come with us, Selwyn.', effects: [reputation(5), selwynsCompany], lines: [
      ['selwyn_marsh', 'Gladly. I have been standing for nineteen years. I believe that I could walk to the capital without once sitting down.']] },
    { id: 'no', text: 'No pupils of his.', effects: [reputation(-5)], lines: [
      ['selwyn_marsh', 'No. I understand. I should say the same, in your place. Thank you for the bell, all the same.'],
      [null, 'He goes out into the sun, slowly, with the daisy. Nobody sees him again.']] },
  ], { music: 'sorrow' }),
  talk('stage13_silvane_meets', [
    ['silvane', 'Do not touch the walls, please. They are older than you, and better made.'],
    ['silvane', 'I am quite close to something, and people keep coming in with swords. You have good bones, all of you. I shall try to keep them in order.'],
  ], { music: 'boss' }),
  talk('stage13_silvane_and_leader', [
    ['silvane', 'You are {leader}. Malvern wrote to me about you. He says that you are the only interesting thing to happen in twenty-five years.'],
    ['leader', 'He sank this city.'],
    ['silvane', 'He needed to see what was under it. So did I. Everybody dies, commander, but clay can be mended. Hold still, and I shall show you.'],
  ], { music: 'boss' }),
  talk('stage13_silvane_and_selwyn', [
    ['silvane', 'Selwyn? You were stone. I visited you. I dusted you.'],
    ['selwyn_marsh', 'I heard you. One does, you know. You used to talk about your work, and at the end you no longer said "people". You said "material".'],
    ['silvane', 'I was going to wake you when I had finished. You would have understood it, when you saw it whole!'],
    ['selwyn_marsh', 'I understood it nineteen years ago. That was the trouble. Put it down, Silvane. Please.'],
    ['silvane', 'You never did know when to be quiet.'],
  ], { music: 'boss' }),
  talk('stage13_won', [
    ['silvane', 'I can be mended. It is quite simple, somebody only has to... no, not that hand...'],
    [null, 'All over the bay the golems stop where they stand. The tide comes in around their knees.'],
    ['osmer', 'I looked for my two books\' place on the shelf. It is still there, with a gap. I cannot decide whether that is sad.'],
    ['aldous_fenn', 'Take them to Marrowick, Osmer. They say that there is a library in the Baron\'s house which he never opened.'],
  ], { music: 'victory' }),
  talk('stage13_medal', [
    [null, 'The master founder waits at the quay with something in a cloth. "The divers found it in the harbour master\'s house. It is not bronze, so it is no business of ours."'],
    [null, 'It is a medal of pale silver, given by the city of Carrow for courage at sea. "It is your sort of thing," he says. "Nobody else has crossed that bay on purpose."'],
  ]),
];
