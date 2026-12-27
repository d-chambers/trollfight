// Starting a game: the six questions, the leader they give, and the squads that join. Rules: docs/GDD.md section 8.

import { createRng, randomInt, shuffled } from '../core/rng.js';
import { formSquad } from './squads.js';
import { emit } from './state.js';
import { addStat, enlist } from './units.js';

/** @param {import('../core/types.js').NewGameOptions} options @returns {import('../core/types.js').GameState} */
export function newGame(content, { seed, leaderName, sex = 'm', difficulty = 'normal', answers, mode = 'campaign', leaderType = 'sword' }) {
  const { rules } = content;
  const rng = createRng(seed);
  const drawn = shuffled(rng, Object.keys(content.cards));
  /** @type {import('../core/types.js').GameState} */
  const game = {
    seed, rng, steps: 0, nextId: 1, mode, difficulty, leaderName, sex,
    questions: mode === 'trial' ? [] : drawn.slice(0, rules.questionCount),
    answers: [],
    lastCard: drawn[rules.questionCount],
    leaderType: null, typeOrder: [], leaderId: null,
    gold: rules.startGold, reputation: rules.startReputation, lossCarry: 0,
    units: {}, squads: {}, items: {}, cards: [], flags: {},
    mapsWon: [], mapsOpen: [mode === 'trial' ? rules.trialMap : rules.firstMap],
    map: null, dialogue: null, dialogueQueue: [],
    stats: { battles: 0, won: 0, kills: 0, losses: 0, freed: 0, days: 0 },
    changes: [], events: [],
  };
  if (mode === 'trial') {
    // The next type stands in for the second place, and so on round.
    const types = Object.keys(content.leaders);
    const first = types.indexOf(leaderType);
    becomeLeader(content, game, types.map((_, index) => types[(first + index) % types.length]), {});
    joinStartingSquads(content, game);
  } else if (answers) {
    game.answers = [...answers];
    finishQuestions(content, game);
  } else {
    game.dialogueQueue.push({ sceneId: rules.openingScene, squadId: null });
  }
  return game;
}

/** Points and ranking: compare sword/dark and ice/beast, then winners, losers and the middle two. Ties keep the first argument. */
export function readAnswers(content, questions, answers) {
  const types = Object.keys(content.leaders);
  const scores = Object.fromEntries(types.map((id) => [id, 0]));
  answers.forEach((answerId, index) => {
    const { points } = content.story.questions[questions[index]].answers.find(({ id }) => id === answerId);
    for (const id of types) scores[id] += points[id];
  });
  const pair = (a, b) => (scores[a] >= scores[b] ? [a, b] : [b, a]);
  const [first, second] = pair('sword', 'dark');
  const [third, fourth] = pair('ice', 'beast');
  const [winner, runner] = pair(first, third);
  const [loser, last] = pair(second, fourth);
  return { scores, order: [winner, ...pair(runner, loser), last] };
}

/** The question waiting for an answer, without what its answers are worth. */
export function questionView(content, game) {
  const card = game.questions[game.answers.length];
  if (!card || game.leaderType !== null) return null;
  const { text, answers } = content.story.questions[card];
  return { card, number: game.answers.length + 1, of: game.questions.length, text, answers: answers.map(({ id, text: words }) => ({ id, text: words })) };
}

export function planAnswer(content, game, { answerId }) {
  if (!questionView(content, game).answers.some(({ id }) => id === answerId)) return 'not_found';
  return () => {
    game.answers.push(answerId);
    if (game.answers.length < game.questions.length) return;
    finishQuestions(content, game);
    game.dialogueQueue.push({ sceneId: content.rules.departureScene, squadId: null });
  };
}

function finishQuestions(content, game) {
  const { scores, order } = readAnswers(content, game.questions, game.answers);
  becomeLeader(content, game, order, scores);
}

function becomeLeader(content, game, order, scores) {
  const [typeId] = order;
  Object.assign(game, { leaderType: typeId, typeOrder: order });
  joinSquad(content, game, content.squads[content.leaders[typeId].own]);
  const leader = game.units[game.leaderId];
  for (const [stat, limit] of Object.entries(content.cards[game.lastCard].bonus)) {
    addStat(content, leader, stat, randomInt(game.rng, Math.min(0, limit), Math.max(0, limit)));
  }
  leader.hp = leader.stats.hp;
  game.cards.push(...game.questions, game.lastCard);
  emit(game, { type: 'leaderChosen', leaderType: typeId, scores, lastCard: game.lastCard });
}

/** Makes a squad and its units. The class `leader` is the player's own character. */
export function joinSquad(content, game, template) {
  const members = template.members.map(({ class: classId, character, level, row, col }) => {
    const isMain = character === 'leader';
    const unit = enlist(content, game, { class: isMain ? content.leaders[game.leaderType].class : classId, character, level });
    if (isMain) {
      Object.assign(unit, { name: game.leaderName, sex: game.sex });
      game.leaderId = unit.id;
    }
    return { unitId: unit.id, row, col };
  });
  const leaderId = members[template.members.findIndex(({ leader }) => leader)].unitId;
  const squadId = formSquad(game, template.name, template.tactic, members, leaderId);
  emit(game, { type: 'squadJoined', squadId });
}

/** All three squads of the highest type, two of the second and one of the third, and the reserve. */
export function joinStartingSquads(content, game) {
  game.typeOrder.slice(0, 3).forEach((typeId, place) => {
    for (const id of content.leaders[typeId].squads.slice(0, 3 - place)) joinSquad(content, game, content.squads[id]);
  });
  for (const classId of content.leaders[game.leaderType].reserve) enlist(content, game, { class: classId, level: 2 });
}

