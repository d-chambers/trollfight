// The Quiet Quarry can be won without fighting its cutter, and the way down to her is then free.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { content } from '../../src/data/index.js';
import * as sim from '../../src/sim/index.js';
import { wrap } from './fixture.js';

const centre = (id) => {
  const { x, y } = content.maps.side3.sites.find((site) => site.id === id);
  return { x: x + 0.5, y: y + 0.5 };
};
const away = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** On the quarry's map with one squad that nothing can kill, out at Lip House. */
function quarry() {
  const answers = content.story.questionnaire.map((question) => question.answers[0].id);
  const play = wrap(content, sim.createGame(content, { seed: 3, leaderName: 'Bo', answers }));
  play.scenes = [];
  play.talk = () => {
    while (sim.activity(play.game) === 'dialogue') {
      const { sceneId, choices } = sim.dialogueView(content, play.game);
      if (play.scenes.at(-1) !== sceneId) play.scenes.push(sceneId);
      play.do(choices.length > 0 ? { type: 'dialogueChoose', choiceId: choices[0].id } : { type: 'dialogueNext' });
    }
  };
  /** Goes on, through talk and battles, until `done`. */
  play.on = (done, hours = 200) => {
    const end = play.game.map.tick + hours * content.rules.ticksPerHour;
    for (play.talk(); !done(); play.talk()) {
      assert.ok(play.game.map.tick < end, 'it takes too long');
      play.step();
    }
  };
  play.walk = (to) => {
    const { tick } = play.game.map;
    play.do({ type: 'move', squadId: play.own, to });
    play.on(() => away(play.squad(play.own), to) < 0.3 || play.game.map.status !== 'running');
    return (play.game.map.tick - tick) / content.rules.ticksPerHour;
  };
  play.talk();
  play.game.mapsOpen = ['side3'];
  play.do({ type: 'startMap', mapId: 'side3' });
  play.talk();
  for (const { unitId } of play.game.squads[play.own].members) {
    const unit = play.game.units[unitId];
    unit.stats.hp = 100000;
    unit.hp = 100000;
  }
  play.do({ type: 'deploy', squadId: play.own, siteId: 'lip_house' });
  return play;
}

test('both name-stones are a day\'s walk from Lip House, with one guard on the way whom the first stone sends home', () => {
  const play = quarry();
  const drift = play.walk(centre('stone_drift'));
  assert.ok(play.game.map.sites.stone_drift.found && !play.squad('shed_steady'));
  const ledge = play.walk(centre('stone_ledge'));
  assert.ok(play.game.map.sites.stone_ledge.found);
  assert.equal(play.seen('battleStarted').length, 0);
  assert.ok(drift < 10 && ledge < 32, `${drift} and ${ledge} hours`);
});

test('with both stones read, nobody stands between Lip House and the cutter, not even who fell back to her floor', () => {
  const play = quarry();
  const floor = centre('quarry_floor');
  // Beat the pickets once, and let them rest on the quarry floor.
  play.walk({ x: 18.5, y: 3.5 });
  play.on(() => play.seen('battleEnded').length > 0);
  assert.ok(play.squad('rim_pickets'), 'one battle does not finish them');
  Object.assign(play.squad('rim_pickets'), { ...floor, path: [], state: 'idle', siteId: 'quarry_floor' });
  play.drop(play.own, ...Object.values(centre('lip_house')));
  play.walk(centre('stone_drift'));
  play.walk(centre('stone_ledge'));
  play.on(() => play.game.map.defeated.includes('rim_pickets'), 1);
  assert.deepEqual(Object.values(play.game.map.deployed).filter(({ side }) => side === 'enemy').map(({ id }) => id), ['cutters_own']);
  play.drop(play.own, ...Object.values(centre('lip_house')));
  // Long enough for everybody with an hour to set out.
  play.on(() => sim.clockOf(content, play.game).day >= 4);
  const fought = play.seen('battleStarted').length;
  play.walk(floor);
  assert.equal(play.seen('battleStarted').length, fought, 'no battle on the way');
  assert.ok(play.scenes.includes('side3_yield') && !play.scenes.includes('side3_boss'));
  assert.equal(play.game.map.status, 'won');
});
