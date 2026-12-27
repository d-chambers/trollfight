// The opening questions, one for each card (Question). Each answer gives 1 to 5 points to each kind of leader.
export const questions = {
  fool: {
    card: 'fool', text: 'A ferry leaves in a minute. Nobody can say where it goes.',
    answers: [
      { id: 'a', text: 'Get on. I will find out when it lands.', points: { sword: 1, dark: 1, ice: 2, beast: 5 } },
      { id: 'b', text: 'Ask the ferryman what he is running from.', points: { sword: 2, dark: 5, ice: 2, beast: 1 } },
      { id: 'c', text: 'Wait for one with a name on it.', points: { sword: 4, dark: 2, ice: 4, beast: 2 } },
    ],
  },
  magician: {
    card: 'magician', text: 'You could learn one thing overnight. What is it?',
    answers: [
      { id: 'a', text: 'How to stop a fight with one word.', points: { sword: 1, dark: 5, ice: 2, beast: 2 } },
      { id: 'b', text: 'How to win one.', points: { sword: 3, dark: 2, ice: 1, beast: 5 } },
      { id: 'c', text: 'What everybody says when I have left the room.', points: { sword: 2, dark: 4, ice: 1, beast: 4 } },
    ],
  },
  priestess: {
    card: 'priestess', text: 'A dying clerk tells you a secret that would ruin a good family.',
    answers: [
      { id: 'a', text: 'It is buried with him.', points: { sword: 2, dark: 1, ice: 5, beast: 1 } },
      { id: 'b', text: 'I tell the family that somebody knows.', points: { sword: 3, dark: 2, ice: 1, beast: 4 } },
      { id: 'c', text: 'I write it down. One never knows.', points: { sword: 1, dark: 4, ice: 3, beast: 5 } },
    ],
  },
  empress: {
    card: 'empress', text: 'There is one sack of seed left, and it is a hungry spring.',
    answers: [
      { id: 'a', text: 'Sow it, and go hungry.', points: { sword: 4, dark: 2, ice: 5, beast: 1 } },
      { id: 'b', text: 'Eat it, and look for more.', points: { sword: 5, dark: 4, ice: 2, beast: 4 } },
      { id: 'c', text: 'Share it out, a handful each.', points: { sword: 3, dark: 1, ice: 4, beast: 5 } },
    ],
  },
  emperor: {
    card: 'emperor', text: 'Your captain gives an order that is plainly stupid.',
    answers: [
      { id: 'a', text: 'Obey, and speak to him after.', points: { sword: 4, dark: 1, ice: 4, beast: 3 } },
      { id: 'b', text: 'Say so in front of everybody.', points: { sword: 5, dark: 3, ice: 1, beast: 4 } },
      { id: 'c', text: 'Obey so exactly that he learns something.', points: { sword: 3, dark: 2, ice: 5, beast: 2 } },
    ],
  },
  hierophant: {
    card: 'hierophant', text: 'The bell has not rung in years. The priest says it does.',
    answers: [
      { id: 'a', text: 'Climb up and mend it quietly.', points: { sword: 5, dark: 2, ice: 5, beast: 3 } },
      { id: 'b', text: 'Ask him to ring it now.', points: { sword: 4, dark: 5, ice: 1, beast: 4 } },
      { id: 'c', text: 'Let him have his bell.', points: { sword: 1, dark: 2, ice: 4, beast: 2 } },
    ],
  },
  lovers: {
    card: 'lovers', text: 'Two friends want you to say which of them is right.',
    answers: [
      { id: 'a', text: 'The one who is right.', points: { sword: 5, dark: 4, ice: 2, beast: 5 } },
      { id: 'b', text: 'The one who will take it worse.', points: { sword: 3, dark: 1, ice: 5, beast: 3 } },
      { id: 'c', text: 'Neither. They can wrestle for it.', points: { sword: 2, dark: 5, ice: 1, beast: 4 } },
    ],
  },
  chariot: {
    card: 'chariot', text: 'Your cart is rolling downhill and the brake has gone.',
    answers: [
      { id: 'a', text: 'Steer.', points: { sword: 5, dark: 3, ice: 1, beast: 2 } },
      { id: 'b', text: 'Jump.', points: { sword: 4, dark: 5, ice: 4, beast: 5 } },
      { id: 'c', text: 'Shout, so that the road is clear.', points: { sword: 3, dark: 1, ice: 5, beast: 1 } },
    ],
  },
  strength: {
    card: 'strength', text: 'A dog twice your size stands in the gate and growls.',
    answers: [
      { id: 'a', text: 'Sit down and wait until it is bored.', points: { sword: 4, dark: 1, ice: 3, beast: 3 } },
      { id: 'b', text: 'Walk past as if I lived there.', points: { sword: 3, dark: 5, ice: 1, beast: 4 } },
      { id: 'c', text: 'Send somebody else in first.', points: { sword: 2, dark: 3, ice: 4, beast: 1 } },
    ],
  },
  hermit: {
    card: 'hermit', text: 'You have a hut, a stove and a whole winter alone.',
    answers: [
      { id: 'a', text: 'At last.', points: { sword: 2, dark: 4, ice: 5, beast: 3 } },
      { id: 'b', text: 'I would talk to the crows by the second week.', points: { sword: 1, dark: 5, ice: 2, beast: 4 } },
      { id: 'c', text: 'I would be walking to the village by then.', points: { sword: 5, dark: 1, ice: 2, beast: 1 } },
    ],
  },
  fortune: {
    card: 'fortune', text: 'You find a purse on the road. It is not a small one.',
    answers: [
      { id: 'a', text: 'Ask in the next village whose it is.', points: { sword: 4, dark: 1, ice: 2, beast: 5 } },
      { id: 'b', text: 'Spend it on the next village.', points: { sword: 1, dark: 4, ice: 4, beast: 2 } },
      { id: 'c', text: 'Thank the road.', points: { sword: 2, dark: 3, ice: 1, beast: 4 } },
    ],
  },
  justice: {
    card: 'justice', text: 'A thief stole bread. The baker wants his hand.',
    answers: [
      { id: 'a', text: 'He can work it off in the bakery.', points: { sword: 3, dark: 3, ice: 4, beast: 4 } },
      { id: 'b', text: 'The law says what the law says.', points: { sword: 4, dark: 2, ice: 2, beast: 4 } },
      { id: 'c', text: 'I pay for the bread and hire the thief.', points: { sword: 1, dark: 5, ice: 1, beast: 3 } },
    ],
  },
  hanged_man: {
    card: 'hanged_man', text: 'You have been upside down in a snare for an hour.',
    answers: [
      { id: 'a', text: 'The view is quite interesting.', points: { sword: 1, dark: 2, ice: 5, beast: 2 } },
      { id: 'b', text: 'I have nearly bitten through the rope.', points: { sword: 1, dark: 3, ice: 2, beast: 4 } },
      { id: 'c', text: 'I am counting the steps of whoever set it.', points: { sword: 5, dark: 4, ice: 1, beast: 4 } },
    ],
  },
  death: {
    card: 'death', text: 'What should they do with your things when you are gone?',
    answers: [
      { id: 'a', text: 'Give them to whoever needs them.', points: { sword: 5, dark: 1, ice: 5, beast: 1 } },
      { id: 'b', text: 'Bury the sword with me. I might want it.', points: { sword: 3, dark: 3, ice: 2, beast: 5 } },
      { id: 'c', text: 'What do you mean, gone?', points: { sword: 1, dark: 5, ice: 4, beast: 2 } },
    ],
  },
  temperance: {
    card: 'temperance', text: 'There is one cup too many in you, and one more on the table.',
    answers: [
      { id: 'a', text: 'Leave it.', points: { sword: 1, dark: 2, ice: 5, beast: 1 } },
      { id: 'b', text: 'It would be rude to leave it.', points: { sword: 5, dark: 1, ice: 2, beast: 3 } },
      { id: 'c', text: 'Pass it to the one with the loosest tongue.', points: { sword: 4, dark: 5, ice: 1, beast: 5 } },
    ],
  },
  devil: {
    card: 'devil', text: 'Somebody offers you exactly what you want.',
    answers: [
      { id: 'a', text: 'Then I ask what it costs.', points: { sword: 1, dark: 2, ice: 5, beast: 2 } },
      { id: 'b', text: 'Then I take it and run.', points: { sword: 4, dark: 4, ice: 2, beast: 5 } },
      { id: 'c', text: 'Then I ask what he wants.', points: { sword: 3, dark: 5, ice: 3, beast: 1 } },
    ],
  },
  tower: {
    card: 'tower', text: 'The house is on fire. You can carry one thing.',
    answers: [
      { id: 'a', text: 'The neighbour, who is asleep.', points: { sword: 3, dark: 1, ice: 2, beast: 1 } },
      { id: 'b', text: 'The strongbox. It will build another house.', points: { sword: 2, dark: 3, ice: 1, beast: 3 } },
      { id: 'c', text: 'The cat. The neighbour can walk.', points: { sword: 1, dark: 2, ice: 3, beast: 2 } },
    ],
  },
  star: {
    card: 'star', text: 'You are lost at night and there is one star.',
    answers: [
      { id: 'a', text: 'I walk towards it.', points: { sword: 3, dark: 1, ice: 1, beast: 1 } },
      { id: 'b', text: 'I sleep. The sun is bigger.', points: { sword: 2, dark: 1, ice: 3, beast: 2 } },
      { id: 'c', text: 'I put out my lamp, in case I am not alone.', points: { sword: 1, dark: 3, ice: 2, beast: 3 } },
    ],
  },
  moon: {
    card: 'moon', text: 'You wake, and somebody who looks like you is sitting at the table.',
    answers: [
      { id: 'a', text: 'I ask what went wrong.', points: { sword: 2, dark: 1, ice: 4, beast: 2 } },
      { id: 'b', text: 'I reach for something heavy.', points: { sword: 3, dark: 2, ice: 3, beast: 1 } },
      { id: 'c', text: 'I ask what is for breakfast.', points: { sword: 1, dark: 4, ice: 2, beast: 4 } },
    ],
  },
  sun: {
    card: 'sun', text: 'It is the first warm day of the year and there is work to do.',
    answers: [
      { id: 'a', text: 'Work first. The sun will still be there.', points: { sword: 2, dark: 1, ice: 1, beast: 1 } },
      { id: 'b', text: 'Work outside, badly.', points: { sword: 3, dark: 2, ice: 3, beast: 2 } },
      { id: 'c', text: 'What work?', points: { sword: 1, dark: 3, ice: 2, beast: 3 } },
    ],
  },
  judgement: {
    card: 'judgement', text: 'One day of your life can be done over.',
    answers: [
      { id: 'a', text: 'The day I was unkind.', points: { sword: 2, dark: 1, ice: 3, beast: 3 } },
      { id: 'b', text: 'The day I was beaten.', points: { sword: 4, dark: 3, ice: 2, beast: 2 } },
      { id: 'c', text: 'I would rather nobody knew which.', points: { sword: 3, dark: 4, ice: 4, beast: 1 } },
    ],
  },
  world: {
    card: 'world', text: 'You have seen everything there is to see. What then?',
    answers: [
      { id: 'a', text: 'Home, to see what has changed.', points: { sword: 5, dark: 1, ice: 4, beast: 2 } },
      { id: 'b', text: 'Round again, the other way.', points: { sword: 2, dark: 2, ice: 3, beast: 5 } },
      { id: 'c', text: 'I doubt that I have seen everything.', points: { sword: 2, dark: 5, ice: 3, beast: 2 } },
    ],
  },
};
