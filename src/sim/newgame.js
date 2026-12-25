// Starting a campaign: the reading, the leader it gives, and the first army.

import { createRng, shuffled } from '../core/rng.js';
import { changeItem, emit, nextSquadId, nextUnitId } from './state.js';
import { giveName, makeUnit } from './units.js';

/**
 * The leader type a list of answers gives. The highest total wins; a tie goes to whichever of the tied types
 * was most recently an answer's main one.
 */
export function readAnswers(content, answers) {
  const scores = Object.fromEntries(Object.keys(content.leaders).map((id) => [id, 0]));
  const recent = {};
  answers.forEach((answerId, index) => {
    const answer = content.story.questionnaire[index]?.answers.find((entry) => entry.id === answerId);
    if (!answer) return;
    const most = Math.max(...Object.values(answer.points));
    for (const [id, points] of Object.entries(answer.points)) {
      scores[id] += points;
      if (points === most) recent[id] = index;
    }
  });
  const leaderId = Object.keys(scores).reduce((best, id) =>
    (scores[id] > scores[best] || (scores[id] === scores[best] && (recent[id] ?? -1) > (recent[best] ?? -1)) ? id : best));
  return { leaderId, scores };
}

/** @returns {{leaderId: string}} */
export const startingLeader = (content, answers) => ({ leaderId: readAnswers(content, answers).leaderId });

/** @param {import('../core/types.js').NewGameOptions} options @returns {import('../core/types.js').GameState} */
export function newGame(content, { seed, leaderName, answers }) {
  const { rules } = content;
  const rng = createRng(seed);
  /** @type {import('../core/types.js').GameState} */
  const game = {
    seed,
    rng,
    steps: 0,
    nextId: 1,
    leaderName,
    leaderType: null,
    answers: [],
    leaderId: null,
    gold: rules.startGold,
    reputation: rules.startReputation,
    units: {},
    squads: {},
    items: {},
    cards: [],
    deck: shuffled(rng, Object.keys(content.cards)),
    flags: {},
    mapsWon: [],
    mapsOpen: [rules.firstMap],
    map: null,
    dialogue: null,
    dialogueQueue: [],
    ending: null,
    stats: { battles: 0, won: 0, kills: 0, losses: 0, liberated: 0, days: 0, drawn: 0 },
    events: [],
  };
  if (answers) {
    game.answers = [...answers];
    chooseLeader(content, game);
  } else {
    game.dialogueQueue.push({ sceneId: rules.openingScene, squadId: null });
  }
  return game;
}

export function planAnswer(content, game, { answerId }) {
  const { questionnaire } = content.story;
  const question = questionnaire[game.answers.length];
  if (!question?.answers.some((answer) => answer.id === answerId)) return 'not_found';
  return () => {
    game.answers.push(answerId);
    if (game.answers.length < questionnaire.length) return;
    chooseLeader(content, game);
    game.dialogueQueue.push({ sceneId: content.rules.departureScene, squadId: null });
  };
}

/** Sets the leader type and builds the army it starts with. */
function chooseLeader(content, game) {
  const { leaderId: typeId, scores } = readAnswers(content, game.answers);
  const type = content.leaders[typeId];
  game.leaderType = typeId;
  const enlist = (member) => {
    const unit = makeUnit(content, { ...member, id: nextUnitId(game), palette: 'hearth', rng: game.rng });
    if (member.character === 'leader') {
      for (const [stat, extra] of Object.entries(type.stats)) unit.stats[stat] += extra;
      Object.assign(unit, { name: game.leaderName, hp: unit.stats.hp, alignment: type.alignment, charisma: type.charisma });
      game.leaderId = unit.id;
    }
    if (!unit.character) giveName(content, game, unit);
    game.units[unit.id] = unit;
    return unit.id;
  };
  for (const templateId of type.squads) {
    const template = content.squads[templateId];
    const id = nextSquadId(game);
    const members = template.members.map((member) => ({ unitId: enlist(member), row: member.row, col: member.col }));
    const leaderId = members[template.members.findIndex((member) => member.leader)].unitId;
    game.squads[id] = { id, name: template.name, leaderId, tactic: 'best', members };
  }
  for (const classId of type.reserve) enlist({ class: classId, level: 1 });
  for (const [itemId, count] of Object.entries(type.items)) changeItem(game, itemId, count);
  for (const cardId of type.cards) game.cards.push(cardId);
  game.deck = game.deck.filter((id) => !game.cards.includes(id));
  emit(game, { type: 'leaderChosen', leaderType: typeId, scores });
}
