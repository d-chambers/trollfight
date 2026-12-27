// The text interface: docs/PART1.md, "Playing by AI".
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import { offers, ROOT, table } from './helpers.js';
import { rules } from '../../src/data/rules.js';

/** Does what the answers suggest: reads on, sends idle squads where it is told, fights on. Returns every text it saw. */
function followAdvice(game, text, { calls = 150, isOver }) {
  const seen = [text];
  for (let i = 0; i < calls && !isOver(text); i++) {
    const options = offers(text);
    const next = options.find((words) => /^do (next|choose|answer|start|move|pursue|leave)/.test(words))
      ?? options.find((words) => words === 'wait battle') ?? (text.includes('orders, or') ? 'wait event' : options.find((words) => /^(wait|retry)/.test(words)));
    assert.ok(next, `no way on from:\n${text}`);
    text = game.play(next);
    seen.push(text);
  }
  return seen;
}

test('stage01 is won by the text interface alone, from the first question to camp', (t) => {
  const game = table(t);
  const seen = followAdvice(game, game.play('new --seed 11'), { isOver: (text) => text.includes('won before') });
  const all = seen.join('\n');
  assert.match(all, /Question 6 of 6/);
  assert.match(all, /VICTORY at Greywatch Keep/);
  const report = game.play('report');
  assert.match(report, /1 stage won/);
  assert.match(report, /reproduces the same end state/);
  assert.doesNotMatch(report, /MARKED/);
});

test('any stage can be begun with a fitting army', (t) => {
  const game = table(t);
  assert.match(game.play('new --map stage18 --seed 2'), /before .*army that is usual there/);
  assert.match(game.play('do start stage18'), /Done/);
  assert.match(game.tryOut('new --map nowhere --force').text, /no stage "nowhere"/);
  assert.match(game.play('report'), /reproduces the same end state/);
});

test('a hidden town is never named before it is found, in words or in data', (t) => {
  const game = table(t);
  game.play('new --seed 3 --answers abcabc');
  followAdvice(game, game.play('do start stage01'), { isOver: (text) => text.includes('is idle') });
  const hidden = /nethercote/i;
  const peek = () => {
    for (const words of ['look', 'can', 'can move', 'map', 'why', 'log 200']) {
      for (const more of ['', ' --json', ' --more']) assert.doesNotMatch(game.tryOut(words + more).text, hidden, words + more);
    }
  };
  peek();
  // Asking for it by name is answered like asking for nonsense.
  const answerTo = (words) => game.tryOut(words).text.replaceAll('nethercote', 'X').replaceAll('nowhere_at_all', 'X');
  for (const words of ['look *', 'do move s6 *', 'do revive u1 *', 'do buy iron_sword 1 *']) {
    assert.equal(game.tryOut(words.replace('*', 'nethercote')).ok, false);
    assert.equal(answerTo(words.replace('*', 'nethercote')), answerTo(words.replace('*', 'nowhere_at_all')), words);
  }
  game.play('do move s6 8,8');
  let found = false;
  for (let i = 0; i < 10 && !found; i++) {
    const before = game.json('look').view.map.sites.some(({ id }) => id === 'nethercote');
    assert.equal(before, false);
    peek();
    found = hidden.test(game.play('wait event'));
  }
  assert.ok(found, 'walking there finds it');
  assert.match(game.play('look'), hidden);
  assert.match(game.play('map'), hidden);
});

test('unseen enemies, buried things and a battle\'s dice stay hidden; --all shows them and marks the report', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 4');
  game.play('do start trial');
  game.play('do next');
  assert.equal(game.json('look').view.map.others.length, 0);
  assert.doesNotMatch(game.play('look') + game.play('map') + game.play('report'), /marshal_1|waste_pit|fennel_end|stonebow|MARKED/);
  const deploy = (squadId) => game.tryOut(['do', JSON.stringify({ type: 'deploy', squadId })]).text.replace(squadId, 'X');
  assert.equal(deploy('marshal_1'), deploy('nobody_1'), 'a raw order does not tell an unseen squad from none');
  const all = game.play('look --all');
  for (const word of [/unseen marshal_1/, /waste_pit/, /hidden place stonebow/]) assert.match(all, word);
  assert.match(game.play('report'), /MARKED/);
  assert.equal(JSON.parse(readFileSync(path.join(game.folder, 'game.replay.json'), 'utf8')).peeked, true);
  // Taking calls back does not take back what was seen.
  game.play('undo 2');
  assert.match(game.play('report'), /MARKED/);
  game.play('do start trial');
  game.play('do next');
  game.play('do move s6 millbank');
  let answer;
  do answer = game.json('wait event'); while (answer.activity === 'march');
  assert.equal(answer.activity, 'battle');
  const began = answer.events.find(({ type }) => type === 'battleStarted');
  assert.deepEqual(Object.keys(began).sort(), ['enemyId', 'squadId', 'type', 'wild']);
});

test('undo goes back over more than twenty calls, exactly', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 21');
  const states = [];
  const calls = ['do start trial', 'do next', 'do deploy s12', 'do move s6 reedham', 'do move s12 millbank', 'do tactic s6 weak', 'do name-squad s12 Wet_Boots', 'do stop s6', 'do move s6 reedham',
    ...Array.from({ length: 16 }, (_, index) => (index % 2 ? 'do tactic s6 best' : 'wait 0.5')).map((words, index) => (index % 4 === 3 ? 'do tactic s6 weak' : words))];
  assert.ok(calls.length >= 25);
  for (const words of calls) {
    states.push(game.book());
    game.play(words);
  }
  const end = game.book();
  for (const before of states.slice(-22).reverse()) {
    game.play('undo');
    const now = game.book();
    assert.deepEqual(now.state, before.state);
    assert.deepEqual(now.commands, before.commands);
    assert.deepEqual(now.log, before.log);
  }
  // The same choices again lead to the same place.
  for (const words of calls.slice(-22)) game.play(words);
  assert.deepEqual(game.book().state, end.state);
  game.play('undo 25');
  assert.deepEqual(game.book().state, states[0].state);
  assert.match(game.tryOut('undo').text, /nothing to take back/);
  assert.match(game.play('report'), /taken back/);
});

test('a report\'s replay ends in the same state, also after undo, retry and battles, and a false one is caught', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 8');
  game.play('do start trial');
  const start = game.book().state;
  game.play('do next');
  game.play('do move s6 millbank');
  let text = '';
  for (let i = 0; i < 30 && !text.includes('Battle over'); i++) text = game.play(text.includes('wait battle') ? 'wait battle' : 'wait event');
  assert.match(text, /Battle over/);
  const played = game.book();
  assert.match(game.play('verify'), /same end state/);
  game.play('retry');
  assert.deepEqual(game.book().state, start);
  assert.match(game.play('verify'), /same end state/);
  game.play('undo');
  assert.deepEqual(game.book().state, played.state);
  assert.deepEqual(game.book().commands, played.commands);

  game.play(['report', '--note', 'the ferry is late']);
  const file = path.join(game.folder, 'game.replay.json');
  assert.match(game.play(`verify ${file}`), /same end state/);
  const replay = JSON.parse(readFileSync(file, 'utf8'));
  assert.equal(replay.note, 'the ferry is late');
  assert.match(table(t).play(`verify ${file}`), /same end state/, 'without a game of one\'s own');
  replay.replay.commands.pop();
  writeFileSync(file, JSON.stringify(replay));
  const refused = game.tryOut(`verify ${file}`);
  assert.equal(refused.ok, false);
  assert.match(refused.text, /ENDS DIFFERENTLY/);
  assert.doesNotMatch(refused.text, /recorded .* replayed/, 'the difference is in hidden things too');
  assert.match(game.tryOut(`verify ${file} --all`).text, /recorded .* replayed/);
  assert.equal(game.book().peeked, true);
});

test('a copy, and a replay like the real screen\'s, can be played on', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 9');
  game.play('do start trial');
  game.play('do next');
  game.play('save early');
  const early = game.book().state;
  game.play('wait 5');
  const late = game.book();
  assert.match(game.tryOut('save early').text, /exists/);
  assert.match(game.tryOut('save before_load').text, /Take another name/);
  game.play('load early');
  assert.deepEqual(game.book().state, early);
  const file = path.join(game.folder, 'screen.json');
  writeFileSync(file, JSON.stringify({ initial: late.initial, commands: late.commands, steps: late.state.steps }));
  game.play(`load ${file}`);
  assert.deepEqual(game.book().state, late.state);
  game.play(`load ${file} --at 100`);
  assert.equal(game.book().state.steps, 100);
  game.play('wait 1');
  game.play('load before_load');
  assert.deepEqual(game.book().state, late.state);
});

test('every example `can` gives is accepted as it is written', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 12');
  const tryAll = () => {
    const list = offers(game.play('can')).filter((words) => words.startsWith('do '));
    assert.ok(list.length > 5);
    for (const words of list) {
      game.play(words.split(' ').map((word) => word.replace(/^'|'$/g, '')));
      game.play('undo');
    }
  };
  tryAll();
  game.play('do start trial');
  game.play('do next');
  game.play('do move s6 millbank');
  tryAll();
  let text = '';
  while (!text.includes('BATTLE')) text = game.play('wait event');
  for (const words of offers(game.play('can')).filter((one) => one.startsWith('do '))) { game.play(words); game.play('undo'); }
});

test('the army, its things and its shape can be managed', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 21 --leader ice');
  assert.match(game.play('look army'), /Reserve\n +u40 /);
  game.play('do remove u22');
  assert.match(game.play('do place u40 s23 back right'), /Done: place u40 s23 back right/);
  assert.match(game.play('look s23'), /back .*u40/);
  assert.match(game.play('look u40'), /Classes:\n.*level 5 \(has 2\)/);
  game.play('do new-squad u5 front left');
  assert.match(game.play('do leader s18 u15'), /u15\*/);
  assert.match(game.tryOut('do promote u5 amazon').text, /leads a squad, and the class Amazon cannot/);
  assert.match(game.play('do promote u16 fighter'), /u16 [A-Z][a-z]+, Fighter/);
  game.play('do start trial');
  game.play('do next');
  for (const words of ['do deploy s12', 'do move s12 millbank']) game.play(words);
  let text = '';
  while (!text.includes('arrives at Millbank')) text = game.play('wait event');
  assert.match(game.play('look shop'), /herb_poultice 400/);
  assert.match(game.play('do buy herb_poultice 2'), /Gold -800/);
  assert.match(game.play('do sell herb_poultice'), /Gold \+200/);
  assert.match(game.tryOut('do use herb_poultice u7').text, /Refused: It would change nothing/);
  assert.match(game.play('why'), /gold -800, now \d+: bought Herb Poultice/);
});

test('a refusal says why and what would work', (t) => {
  const game = table(t);
  assert.match(game.tryOut('look').text, /There is no game[^]*new --map trial/);
  game.play('new --map trial --seed 2');
  assert.match(game.tryOut('new').text, /already something/);
  assert.match(game.tryOut('do deploy s12').text, /cannot be done now[^]*you are in camp[^]*do start trial/);
  assert.match(game.tryOut('do fly s6').text, /no order\. Orders: /);
  assert.match(game.tryOut('do tactic s6 clever').text, /best, strong, weak, leader/);
  assert.match(game.tryOut('do tactic s6').text, /missing: do tactic <squad> <tactic>[^]*This would work/);
  assert.match(game.tryOut('wait 2').text, /Time does not run now/);
  assert.match(game.tryOut('do leader s6 u2').text, /Refused: /);
  assert.match(game.tryOut('look --everything').text, /There is no --everything/);
  assert.equal(game.json('do deploy s12').reason, 'wrong_activity');
  for (const command of ['{"type":"move"}', '{"type":"promote","unitId":"u99","classId":"knight"}', '{"type":"equip"}', '{"type":"useItem"}', '{"type":"setTactic","squadId":"s6"}']) assert.equal(game.tryOut(['do', command]).ok, false, command);
  assert.match(game.tryOut(['do', '{"type":"fly"}']).text, /no command type/);
});

test('answers stay short, with a way to ask for more', (t) => {
  const game = table(t);
  const texts = [game.play('new --map trial --seed 21'), game.play('do start trial'), game.play('do next')];
  for (const id of ['s12', 's17', 's22', 's28', 's33', 's39']) texts.push(game.tryOut(`do deploy ${id}`).text);
  for (const words of ['look', 'can', 'can move', 'can place', 'why', 'look s6', 'look u1', 'look millbank', 'wait event', 'wait 12', 'look army']) texts.push(game.tryOut(words).text);
  for (const text of texts) assert.ok(text.split('\n').length <= 60, `${text.split('\n').length} lines:\n${text.slice(0, 200)}`);
  assert.match(texts.at(-1), /lines left out: .* --more|Reserve/);
  assert.ok(game.play('look army --more').split('\n').length > 45);
});

test('calls at the same time wait for each other and leave nothing behind', async (t) => {
  const game = table(t);
  game.play('new --map trial --seed 5');
  game.play('do start trial');
  game.play('do next');
  const { steps } = game.book().state;
  // A lock whose owner is dead holds nobody up.
  writeFileSync(`${game.file}.lock`, String(spawnSync('true').pid));
  const results = await Promise.all([...Array(6)].flatMap(() => [game.start('wait 0.1'), game.start('look')]));
  for (const { ok, text, stderr } of results) assert.ok(ok, text + stderr);
  assert.equal(game.book().state.steps, steps + 6 * Math.round(rules.ticksPerHour / 10));
  assert.deepEqual(readdirSync(game.folder), ['game.json']);
  const saves = await Promise.all([1, 2, 3].map(() => game.start('save same')));
  assert.equal(saves.filter(({ ok }) => ok).length, 1, 'only one copy gets the name');
});

test('a good copy replaces a damaged game', (t) => {
  const game = table(t);
  game.play('new --map trial --seed 5');
  game.play('save good');
  writeFileSync(game.file, '{ broken');
  assert.match(game.play('load good'), /^Loaded/);
  assert.equal(game.book().peeked ?? false, false);
});

test('nothing of this is on the published site', () => {
  const workflows = path.join(ROOT, '.github/workflows');
  const text = readdirSync(workflows).map((name) => readFileSync(path.join(workflows, name), 'utf8')).join('\n');
  const [, copied] = /mkdir site && cp -r (.*) site\//.exec(text);
  assert.deepEqual(copied.split(' ').sort(), ['index.html', 'src']);
  const sources = readdirSync(path.join(ROOT, 'src'), { recursive: true }).filter((name) => name.endsWith('.js'));
  for (const name of sources) assert.doesNotMatch(readFileSync(path.join(ROOT, 'src', name), 'utf8'), /tools\/(play|screen)/, name);
  assert.doesNotMatch(readFileSync(path.join(ROOT, 'index.html'), 'utf8'), /tools\//);
});

test('the example in docs/PLAYING.md wins as it is written', (t) => {
  const game = table(t);
  const [, block] = /```\n(P new[^]*?)```/.exec(readFileSync(path.join(ROOT, 'docs/PLAYING.md'), 'utf8'));
  const calls = block.trim().split('\n').map((line) => /^P (.*?) +# /.exec(line)[1]);
  assert.equal(calls.length, 20);
  const texts = calls.map((words) => game.play(words));
  assert.match(texts.at(-1), /VICTORY at Greywatch Keep/);
});
