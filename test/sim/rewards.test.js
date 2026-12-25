// What winning and freeing bring: docs/GDD.md sections 5 to 7.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content as real } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { applyEffects } from '../../src/sim/script.js';
import { camp, foe, march } from './fixture.js';

/** The first squad on its way to free the town, its leader suiting the townsfolk by `alignment` alone. */
function freeing(alignment, change = () => {}) {
  const play = march((content) => {
    content.maps.field.sites.find((site) => site.id === 'town').alignment = 50;
    change(content);
  });
  Object.assign(play.game.units[play.game.squads[play.own].leaderId], { alignment, charisma: 50 });
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  return play;
}

test('who frees a town decides its income, the cards drawn and what hiring there costs', () => {
  const seen = [[50, 'great'], [25, 'good'], [5, 'poor']].map(([alignment, fit]) => {
    const play = freeing(alignment, (content) => {
      const town = content.maps.field.sites.find((site) => site.id === 'town');
      Object.assign(town, { income: 101, hire: ['thug'], onLiberate: [] });
    });
    assert.equal(sim.fitFor(play.content, play.game, play.own, 'town'), fit);
    play.drop(play.own, 4.5, 6.5);
    play.hours(0.1);
    assert.deepEqual(play.seen('freed'), [{ type: 'freed', siteId: 'town', squadId: play.own, fit }]);
    assert.equal(play.game.map.sites.town.fit, fit);
    const [hire] = sim.trade(play.content, play.game, 'town').hires;
    const base = play.content.classes.thug.hireCost + 20 * (hire.level - 1);
    return [sim.siteIncome(play.content, play.game, 'town'), play.seen('cardDrawn').length, hire.cost / base];
  });
  assert.deepEqual(seen, [[152, 2, 0.5], [101, 1, 1], [51, 0, 1.5]]);
});

test('from the soft cap on, reputation is gained at half speed; what a lost town cost comes back in full', () => {
  const freed = (reputation) => {
    const play = freeing(50);
    play.game.reputation = reputation;
    play.drop(play.own, 4.5, 6.5);
    play.hours(0.1);
    return play;
  };
  const first = freed(69);
  assert.equal(first.game.reputation, 71);
  assert.deepEqual(first.seen('reputation')[0], { type: 'reputation', amount: 2, value: 71, cause: 'site_freed', siteId: 'town' });
  const play = freed(70);
  assert.equal(play.game.reputation, 71);
  const town = play.game.map.sites.town;
  Object.assign(town, { owner: 'enemy', lost: 2, changedTick: null });
  play.hours(0.1);
  assert.equal(play.game.reputation, 73);
});

test('those left on the bench learn a little from each battle, the green ones most', () => {
  const play = march((content) => {
    content.rules.exp.bench = 0.25;
    content.maps.field.enemies.push(foe('band', 7, 1));
  });
  const fought = play.game.squads[play.own].members.map((member) => member.unitId);
  const [green, old, dead] = Object.values(play.game.units).filter((unit) => !fought.includes(unit.id));
  Object.assign(green, { level: 1, exp: 0 });
  Object.assign(old, { level: 20, exp: 0 });
  Object.assign(dead, { hp: 0, exp: 0 });
  play.do({ type: 'deploy', squadId: play.own, siteId: 'home' });
  play.drop(play.own, 7, 1.5);
  assert.ok(play.until(() => play.seen('battleEnded').length > 0));
  assert.ok(green.exp > old.exp, `${green.exp} and ${old.exp}`);
  assert.ok(old.exp < 10);
  assert.equal(dead.exp, 0);
});

test('recruits come a level below the living army, and the dead leave room for them', () => {
  const play = camp();
  const units = Object.values(play.game.units);
  for (const unit of units) unit.level = 6;
  play.game.units[play.game.leaderId].level = 1;
  play.game.gold = 1e5;
  const average = Math.round(units.reduce((sum, unit) => sum + unit.level, 0) / units.length);
  assert.equal(sim.trade(play.content, play.game).hires[0].level, average - 1);
  play.content.rules.maxUnits = units.length;
  const hire = { type: 'hire', classId: sim.trade(play.content, play.game).hires[0].classId };
  assert.equal(play.why(hire), 'army_full');
  const fallen = units.find((unit) => unit.character === null || unit.character === undefined);
  fallen.hp = 0;
  assert.equal(play.why(hire), 'army_full', 'the fallen keep their places');
  play.do({ type: 'removeUnit', unitId: fallen.id });
  play.do({ type: 'dismiss', unitId: fallen.id });
  assert.equal(play.why(hire), null);
});

test('the fallen can be revived in camp, at a temple\'s price and health', () => {
  const play = camp();
  const { game } = play;
  const unit = play.unit('thug');
  const revive = { type: 'revive', unitId: unit.id };
  const price = sim.reviveCost(play.content, game, unit.id);
  assert.equal(play.why(revive), 'unit_alive');
  assert.equal(play.why({ ...revive, unitId: 'nobody' }), 'not_found');
  unit.hp = 0;
  game.gold = price - 1;
  assert.equal(play.why(revive), 'not_enough_gold');
  game.gold = price;
  assert.equal(play.why({ ...revive, siteId: 'shrine' }), 'not_at_site', 'a temple is on a map');
  assert.equal(play.why({ ...revive, siteId: null }), null);
  play.do(revive);
  assert.equal(game.gold, 0);
  assert.equal(unit.hp, Math.round(sim.unitStats(play.content, game, unit.id).hp * play.content.rules.economy.reviveHealth / 100));
});

test('on a map the fallen are revived at a place, never just anywhere', () => {
  const play = march();
  const unit = play.unit('thug');
  unit.hp = 0;
  play.game.gold = 1e5;
  for (const at of [{}, { siteId: null }]) assert.equal(play.why({ type: 'revive', unitId: unit.id, ...at }), 'not_found');
});

test('a squad on its last legs cannot besiege a base', () => {
  const play = march((content) => void content.maps.field.enemies.push(foe('band', 7, 1, { order: { type: 'hold' } })));
  const unit = play.game.map.units[play.game.map.squads.band.members[0].unitId];
  unit.hp = 1;
  play.squad('band').home = { x: 1.5, y: 3.5 };
  play.content.rules.map.fleeBelow = 0;
  play.content.rules.map.enemyHealPerHour = 0;
  play.drop('band', 1.5, 3.5);
  play.hours(3);
  assert.equal(play.seen('siege').length, 0);
  assert.equal(play.game.map.status, 'running');
  unit.hp = 1e4;
  play.hours(0.1);
  assert.equal(play.seen('siege').length, 1);
  const last = march();
  last.game.map.units[last.game.map.squads.boss.members[0].unitId].hp = 1;
  last.squad('boss').home = { x: 1.5, y: 3.5 };
  last.drop('boss', 1.5, 3.5);
  last.hours(0.1);
  assert.equal(last.seen('siege').length, 1, 'but a commander can, however hurt');
});

test('every card of the deck does something visible when a town is freed', () => {
  /** The army and the coffers after freeing a town, with this card on top of the deck. */
  const after = (content, cardId) => {
    const answers = content.story.questionnaire.map((question) => question.answers[0].id);
    const game = sim.createGame(content, { seed: 5, leaderName: 'Bo', answers });
    const talk = () => {
      while (sim.activity(game) === 'dialogue') {
        const { choices } = sim.dialogueView(content, game);
        sim.issue(content, game, choices.length ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
      }
    };
    talk();
    sim.issue(content, game, { type: 'startMap', mapId: game.mapsOpen[0] });
    talk();
    const { sites } = content.maps[game.map.id];
    const [squadId] = Object.keys(game.squads);
    sim.issue(content, game, { type: 'deploy', squadId, siteId: sites.find(({ type }) => type === 'base').id });
    const town = sites.find(({ type, owner }) => type === 'town' && owner !== 'player');
    for (const unit of Object.values(game.units)) Object.assign(unit, { alignment: 50, charisma: 50, luck: 50, hp: Math.ceil(unit.hp / 2) });
    game.units[game.squads[squadId].leaderId].alignment = town.alignment;
    game.cards = [];
    game.stats.drawn = 99; // past the kind ones
    game.deck = [cardId, ...Object.keys(content.cards).filter((id) => id !== cardId)];
    Object.assign(game.map.deployed[squadId], { x: town.x + 0.5, y: town.y + 0.5, siteId: town.id });
    for (const id of Object.keys(game.map.deployed)) if (id !== squadId) delete game.map.deployed[id];
    for (let i = 0; i < 5; i++) sim.step(content, game);
    assert.ok(game.cards.includes(cardId), `${cardId} was not drawn`);
    return { units: game.units, gold: game.gold, reputation: game.reputation };
  };
  for (const cardId of Object.keys(real.cards)) {
    const blank = { ...real, cards: { ...real.cards, [cardId]: { ...real.cards[cardId], onDraw: [] } } };
    assert.notDeepEqual(after(real, cardId), after(blank, cardId), cardId);
  }
});

test('from the fade day on, sites pay less', () => {
  const play = march((content) => Object.assign(content.rules.economy, { fadeDay: 2, fadePercent: 50 }));
  const income = () => sim.upkeep(play.content, play.game).income;
  const { payHour } = play.content.rules.economy;
  assert.equal(income(), 100, 'the first pay day is still to come');
  play.hours(payHour - sim.clockOf(play.content, play.game).hour);
  assert.equal(play.seen('income')[0].amount, 100);
  play.hours(1);
  assert.equal(income(), 50, 'the forecast is for tomorrow');
  play.hours(24);
  assert.equal(play.seen('income')[1].amount, 50);
});

test('the first cards of a campaign are kind ones, and then the deck decides', () => {
  const play = march((content) => void (content.rules.firstCards.count = 1));
  const { game } = play;
  const cards = Object.keys(play.content.cards);
  const kind = cards.slice(-2);
  play.content.rules.firstCards.from = kind;
  game.deck = [...cards];
  const draw = () => {
    applyEffects(play.content, game, [{ type: 'drawCard' }]);
    return game.cards.at(-1);
  };
  game.cards = [];
  assert.deepEqual([draw(), draw(), draw()], [kind[0], cards[0], kind[1]]);
  assert.equal(new Set([...game.cards, ...game.deck]).size, cards.length);
  Object.assign(game, { cards: [], deck: [cards[0]] });
  game.stats.drawn = 0;
  assert.equal(draw(), cards[0], 'with no kind card left, any will do');
});

test('the fallen come back at a temple, or wherever else a site says so', () => {
  const play = march((content) => void (content.maps.field.sites[0].revives = true));
  const { id } = play.unit('pal');
  play.unit('pal').hp = 0;
  assert.equal(play.why({ type: 'revive', unitId: id, siteId: 'home' }), null);
  play.content.maps.field.sites[0].revives = false;
  assert.equal(play.why({ type: 'revive', unitId: id, siteId: 'home' }), 'not_at_site');
});

test('what an item would change for a unit, down to the element of each row', () => {
  const play = camp((content) => {
    content.classes.mage.abilities = ['channel'];
    Object.assign(content.classes.mage, { slots: ['accessory'], equipKinds: { accessory: ['charm'] } });
    content.classes.thug.equipKinds = { ...content.classes.thug.equipKinds, accessory: ['charm'] };
    content.items.bead = { id: 'bead', name: 'Bead', type: 'equipment', slot: 'accessory', kind: 'charm', stats: {}, element: 'frost', price: 1 };
    content.items.cloak = { id: 'cloak', name: 'Cloak', type: 'equipment', slot: 'accessory', kind: 'charm', stats: { agi: -1 }, resist: { fire: 20 }, price: 1 };
  });
  const effect = (kind, itemId) => sim.equipEffect(play.content, play.game, play.unit(kind).id, itemId);
  const before = JSON.stringify(play.game);
  const all = [0, 1, 2].map((row) => ({ row, from: 'fire', to: 'frost' }));
  assert.deepEqual(effect('mage', 'bead'), { stats: {}, resist: {}, elements: all, useful: true });
  assert.deepEqual(effect('thug', 'bead'), { stats: {}, resist: {}, elements: [], useful: false });
  assert.deepEqual(effect('thug', 'cloak'), { stats: { agi: -1 }, resist: { fire: 20 }, elements: [], useful: true });
  assert.equal(effect('mage', 'blade'), null);
  assert.equal(effect('mage', 'soup'), null);
  assert.equal(JSON.stringify(play.game), before);
  play.unit('mage').equip.accessory = 'bead';
  assert.equal(effect('mage', 'bead').useful, false, 'worn already');
});
