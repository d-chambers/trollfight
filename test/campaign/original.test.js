// Every stage against the original's numbers. original.json was read by a program from a fan site's tables (numbers and our ids only), not from our stages.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';

const original = JSON.parse(readFileSync(new URL('./original.json', import.meta.url), 'utf8'));

/** Differences that stay, each with its reason. A line that no longer differs fails too, so that this list cannot go stale. */
const EXPECTED = {
  stage05: [
    ['place of 19170: {"kind":"home","population":19170,"morale":7,"favour":90}, ours {"kind":"enemyHome","population":19170,"morale":7,"favour":90}',
      "The page calls the enemy's base the home of the army; it lists two homes."],
    ['squad amazon+amazon+amazon+amazon+lorcan_vale: {"front":[["amazon",6],["lorcan_vale",8],["amazon",6]],"back":[["amazon",6],["amazon",6]],"tactic":"weak","times":1,"boss":true}, ours {"front":[["amazon",6],["lorcan_vale",7],["amazon",6]],"back":[["amazon",6],["amazon",6]],"tactic":"weak","times":1,"boss":true}',
      'The page says 8 in the list of squads and 7 in the table of the boss, with his strength at that level.'],
  ],
  stage08: [
    ['goods: [["black_pearl",82000],["bridge_whistle",2000],["herb_poultice",400],["rally_drum",2000],["strong_poultice",700]], ours [["black_pearl",82000],["bridge_whistle",2000],["herb_poultice",400],["rally_drum",3000],["strong_poultice",700]]',
      'The page says 2000 here; every other shop and the list of goods say 3000.'],
  ],
  stage09: [
    ['squad mermaid+mermaid+mermaid+mermaid+nerissa: {"front":[["mermaid",11],["mermaid",11]],"back":[["mermaid",10],["nerissa",12],["mermaid",10]],"tactic":"best","times":1,"boss":true}, ours {"front":[["mermaid",11],["mermaid",11]],"back":[["mermaid",10],["nerissa",13],["mermaid",10]],"tactic":"best","times":1,"boss":true}',
      'The page says 12 in the list of squads and 13 in the table of the boss.'],
  ],
  stage14: [
    ['squad black_knight+cockatrice+cockatrice: {"front":[["cockatrice",null]],"back":[["cockatrice",15],["black_knight",16]],"tactic":"best","times":6}, ours {"front":[["cockatrice",15]],"back":[["cockatrice",15],["black_knight",16]],"tactic":"best","times":6}',
      'The page leaves out one level; the other one of the pair is 15.'],
    ['squad crowman+crowman+griffin+griffin: {"front":[["griffin",14],["griffin",14]],"back":[["crowman",15],["crowman",16]],"tactic":"weak","times":6}, ours undefined',
      'Two griffins and two crowmen take six places, and a squad has five. Its leader and the two griffins stay.'],
    ['squad crowman+griffin+griffin: not in the original',
      'The same squad.'],
  ],
  stage15: [
    ['squad cherub+griffin+griffin: {"front":[],"back":[["cherub",16],["griffin",15],["griffin",15]],"tactic":"strong","times":6}, ours {"front":[],"back":[["griffin",15],["cherub",16],["griffin",15]],"tactic":"strong","times":6}',
      'Nobody can stand beside two large ones in a row, only between them.'],
  ],
  stage19: [
    ['squad griffin+griffin+ninja: {"front":[],"back":[["griffin",19],["ninja",20],["griffin",19]],"tactic":"weak","times":6}, ours undefined',
      'A ninja cannot lead a squad; the next class of the same kind can.'],
    ['squad griffin+griffin+ninja_master: not in the original',
      'The same squad.'],
  ],
  stage20: [
    ['squad battle_maiden+wyvern+wyvern: {"front":[["wyvern",19]],"back":[["wyvern",19],["battle_maiden",52]],"tactic":"strong","times":6}, ours {"front":[["wyvern",19]],"back":[["wyvern",19],["battle_maiden",22]],"tactic":"strong","times":6}',
      'A slip on the page: nobody else in that stage is above 24.'],
  ],
  stage22: [
    ['squad general_thorold+swordsman+swordsman+swordsman+swordsman: {"front":[["swordsman",22],["swordsman",22]],"back":[["swordsman",22],["general_thorold",25],["swordsman",22]],"tactic":"leader","times":1,"boss":true}, ours {"front":[["swordsman",22],["swordsman",22]],"back":[["swordsman",22],["general_thorold",26],["swordsman",22]],"tactic":"leader","times":1,"boss":true}',
      'The page says 25 in the list of squads and 26 in the table of the boss.'],
  ],
  stage25: [
    ['squad corvane+wraith+wraith+wraith+wraith: {"front":[["wraith",24],["wraith",24]],"back":[["wraith",24],["corvane",27],["wraith",24]],"tactic":"weak","times":1,"boss":true}, ours {"front":[["wraith",24],["wraith",24]],"back":[["wraith",24],["corvane",26],["wraith",24]],"tactic":"weak","times":1,"boss":true}',
      'The page says 27 in the list of squads; the table of the boss and the same man in stage 24 say 26.'],
    ['squad black_knight+black_knight+malvern: {"front":[["black_knight",27],["black_knight",27]],"back":[["malvern",null]],"tactic":"weak","times":1,"boss":true}, ours {"front":[["black_knight",27],["black_knight",27]],"back":[["malvern",29]],"tactic":"weak","times":1,"boss":true}',
      'The list leaves the level out; the table of the boss gives it.'],
    ['squad baalgrim+baalgrim_left+baalgrim_right: {"front":[["baalgrim_left",null],["baalgrim_right",null]],"back":[["baalgrim",null]],"tactic":"weak","times":1,"boss":true}, ours {"front":[["baalgrim_left",30],["baalgrim_right",30]],"back":[["baalgrim",30]],"tactic":"weak","times":1,"boss":true}',
      'The list leaves the level out; the table of the boss gives it.'],
  ],
};

const text = (value) => JSON.stringify(value);
const rowOf = (members, row) => members.filter((member) => member.row === row).sort((a, b) => a.col - b.col)
  .map(({ character, class: classId, level }) => [character ?? classId, level ?? content.characters[character]?.level]);
const squadOf = ({ members, tactic }) => ({ front: rowOf(members, 0), back: rowOf(members, 1), tactic });
const nameOf = ({ front, back }) => [...front, ...back].map(([who]) => who).sort().join('+');

/** Every object anywhere inside `value`. */
function* objects(value) {
  if (!value || typeof value !== 'object') return;
  yield value;
  for (const inner of Object.values(value)) yield* objects(inner);
}

const joining = new Map();
for (const { type, squad } of objects([content.maps, content.story.scenes])) {
  if (type === 'squadJoins') for (const { character } of squad.members) if (character) joining.set(character, squad);
}

/** Pairs each wanted thing with one of ours that is called the same, the most alike first. */
function pair(wanted, ours, name) {
  const left = [...ours];
  const pairs = wanted.map((want) => {
    const same = left.filter((one) => name(one) === name(want));
    const best = same.find((one) => text(one) === text(want)) ?? same[0];
    if (best) left.splice(left.indexOf(best), 1);
    return [want, best];
  });
  return [pairs, left];
}

function differences(id) {
  const want = original[id];
  const map = content.maps[id];
  const found = [];
  const compare = (what, wanted, ours) => { if (text(wanted) !== text(ours)) found.push(`${what}: ${text(wanted)}, ours ${text(ours)}`); };

  compare('deadline', want.deadline, map.deadline);
  compare('enemies at once', want.enemyLimit, map.enemyLimit);
  compare('treasures', want.buried, map.buried.length);
  if (want.hiddenTemples !== undefined) compare('hidden temples', want.hiddenTemples, map.sites.filter(({ type, hidden }) => type === 'temple' && hidden).length);

  const places = map.sites.filter(({ type }) => type === 'town' || type === 'base').map(({ type, owner, population, morale, favour, hidden, walled, shop }) => ({
    kind: type === 'base' ? (owner === 'player' ? 'home' : 'enemyHome') : walled ? 'walled' : 'open', population, morale, favour, ...(shop && { shop: true }), ...(hidden && { hidden: true }) }));
  const [placePairs, morePlaces] = pair(want.places, places, ({ population }) => population);
  for (const [wanted, ours] of placePairs) compare(`place of ${wanted.population}`, wanted, ours);
  for (const { population } of morePlaces) found.push(`place of ${population}: not in the original`);

  const shops = map.sites.filter(({ shop }) => shop);
  compare('shops', want.shop?.length ? 1 : 0, shops.length);
  for (const { shop } of shops) compare('goods', [...want.shop].sort(), shop.map((itemId) => [itemId, content.items[itemId].price]).sort());

  compare('wild', want.wild, map.wild.map(({ class: classId, level, terrain }) => [classId, level, terrain]));

  const enemies = [];
  for (let one of map.enemies) for (; one; one = one.next) enemies.push({ ...squadOf(one), times: one.times, ...(one.boss && { boss: true }) });
  const [squadPairs, moreSquads] = pair(want.enemies, enemies, nameOf);
  for (const [wanted, ours] of squadPairs) compare(`squad ${nameOf(wanted)}`, wanted, ours);
  for (const squad of moreSquads) found.push(`squad ${nameOf(squad)}: not in the original`);

  for (const squad of want.recruits ?? []) {
    const who = [...squad.front, ...squad.back].find(([name]) => content.characters[name])[0];
    compare(`recruit ${who}`, squad, joining.get(who) && squadOf(joining.get(who)));
  }
  return found;
}

for (const id of Object.keys(original)) {
  test(`${id} has the original's numbers`, () => assert.deepEqual(differences(id), (EXPECTED[id] ?? []).map(([line]) => line)));
}
