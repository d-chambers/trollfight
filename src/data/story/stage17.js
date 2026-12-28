// Highwing: the Black Prince a second time, the general in his cellar, and the goddess who has kept her door shut.
import { ask, talk } from './scenes.js';

const drayReturns = { type: 'squadJoins', squad: { id: 'drays_company', name: 'Casimir Dray', tactic: 'strong', members: [{ character: 'casimir_dray', level: 18, row: 1, col: 1, leader: true }] } };

export const scenes = [
  talk('stage17_arrival', [
    ['aldous_fenn', 'I do not like it. A field should not have an underside.'],
    ['osmer', 'Highwing was built by the gods, for those who came to visit. It hangs up here because Aelune wishes it to. If the Black Prince breaks her will, it falls, and he has been choosing where.'],
    ['aldous_fenn', 'Send the ones with wings, {leader}. The rest of us will keep to the middle of the road and look at our feet.'],
  ], { music: 'camp' }),
  talk('stage17_wrenna', [
    ['wrenna', 'Kestrin! You are thin. Is he not thin? Who feeds you?'],
    ['kestrin', 'Wrenna. How did you get up here?'],
    ['wrenna', 'I flew. I have wings, you know, just like you. I only never made such a fuss about it.'],
    ['wrenna', 'Here, I have baked. It is Father\'s oat loaf. Whoever eats it never quite falls down again. Share it, and come home when it is done. Not before. I do know you.'],
  ]),
  talk('stage17_corvane_meets', [
    ['corvane', 'They have sent me the small ones. Is your leader afraid of heights?'],
    ['corvane', 'You killed me once, on an island, and here I am. Think about that while you climb.'],
  ], { music: 'villain' }),
  talk('stage17_corvane_and_leader', [
    ['corvane', '{leader}. I have looked forward to this. That was only armour you broke, last time. I have better armour now.'],
    ['leader', 'Is there anybody left inside it?'],
    ['corvane', 'My mother asks me that as well. She cries when she does. Malvern says that it will pass.'],
    ['corvane', 'Look over the edge. Do you see that patch of green? That is your country. It is just about the right size.'],
  ], { music: 'villain' }),
  talk('stage17_corvane_and_rosalind', [
    ['rosalind_hask', 'Corvane! It is Rosalind. We stole pears together. You cut your hand on the wall, and you told your mother that it was the cat.'],
    ['corvane', 'There was a boy like that. He was afraid of the dark. The old man took it away, the being afraid. It did hurt. Afterwards nothing did.'],
    ['rosalind_hask', 'Then he took too much. Take off that helmet and look at me.'],
    ['corvane', 'There is nothing under the helmet, Rosalind. I looked.'],
  ], { music: 'villain' }),
  talk('stage17_corvane_and_tristam', [
    ['corvane', 'The little prince of Averne. We ought to understand each other. We are both what was left over from that night.'],
    ['tristam', 'Your mother had mine killed.'],
    ['corvane', 'Yes. I was six. I had wanted a pony for my birthday, and I got your country. Is it not a pity? We might have shared the pony.'],
    ['tristam', 'I have thought about you often. I believed that I would hate you more.'],
    ['corvane', 'Hate is warm. Do hold on to it. You will need something on the way down.'],
  ], { music: 'villain' }),
  ask('stage17_dray', [
    [null, 'Vesna is not looking at the fallen armour. She has heard something under the floor, and is already running. By the time you catch up she has opened the third door.'],
    ['vesna', 'Casimir.'],
    ['casimir_dray', 'I am dreaming again. Do not wake me. Vesna? You have cut your hair.'],
    ['vesna', 'They told me that you were forgiven. I believed it. I believed every word for a year, while you were down here.'],
    ['casimir_dray', 'I asked the Empress about Malvern, and this was the answer. {leader}, I once fought you for her sake. I should like to see how it goes the other way round. Will you have me?'],
  ], [
    { id: 'yes', text: 'Take his chains off.', effects: [drayReturns], lines: [
      ['casimir_dray', 'Thank you. I shall need a sword, a wash, and about an hour with this lady. In whatever order she decides.']] },
    { id: 'no', text: 'Go home, both of you, when it is over.', effects: [{ type: 'item', itemId: 'whisper_edge', count: 1 }], lines: [
      ['casimir_dray', 'That is fair. Then at least take my sword. It is quicker than I am. It is lying over there with the brooms, he thought that was funny.']] },
  ], { music: 'camp' }),
  talk('stage17_shut_door', [
    [null, 'Somewhere under the floor a chain moves, once. Aldous Fenn goes down with a lamp, and comes back alone.'],
    ['aldous_fenn', 'One of their own generals. He has wedged the door from his side, and takes every word for another of the prince\'s tricks. He asked for Vesna, of the Shackle.'],
    ['osmer', 'He would have come out to her voice, and to no other. But she is not with us. With a better name, and a kinder word, she might have been.'],
    ['aldous_fenn', 'Then we leave the way out open, and bread on the stairs. It is all he will take from us.'],
  ], { music: 'sorrow' }),
  talk('stage17_won', [
    [null, 'The black armour falls down the palace steps, one piece after another. There is nobody in it. The island gives a sort of sigh, and lies still.'],
    ['osmer', 'Not even here, then. It was only a thing that he had sent. The real one sits somewhere safe, and has felt it, I hope.'],
    ['aldous_fenn', 'The road to the capital goes by Allenmoor, and the fortress there has never been taken. I have been saying "never" a good deal less, since I met you.'],
  ], { music: 'victory' }),
  talk('stage17_stones', [
    [null, 'The door at the end of the gallery stands open. Inside it is morning, although it is not.'],
    ['aelune', 'So you are the one whom they speak well of. I am Aelune. I have held this island up for a long time. Forgive me if I do not stand.'],
    ['aelune', 'I have something for you, but I may not give it to anybody on my word alone. Three wise people live below, and each of them has a stone: the Old Orb, the Dawn Gem, and the Sage\'s Stone. If all three trust you with it, then so will I.'],
  ]),
  talk('stage17_tablet', [
    ['aelune', 'Three stones, and nobody was hurt for them? No, I know it. I only wanted to have the pleasure of asking.'],
    [null, 'She lays them side by side on the sill, and they become one light, and then a flat grey tablet with writing on it.'],
    ['aelune', 'These are the names of the Twelve who served the first heroes. Each of them left a seal in some quiet place. Those who keep them will know the tablet. Gather them, {leader}. There is going to come a day when it matters who stands beside you.'],
  ]),
  talk('stage17_sardonyx', [
    [null, 'The priests hold up the tablet to the window. In that still air you can hear them smile.'],
    [null, 'The seal lies on a cushion: sardonyx, striped red and white like a sail. "He carried it in his mouth when he climbed," they say, "in order not to scream."'],
  ]),
];
