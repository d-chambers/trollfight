// Stepping into a battle: what the tarot window lets through, playing a card, and leaving the field.
import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { gameOnMap, startPlayer } from './player.mjs';

let p;
/** Bring everyone to the start of the first battle, holding cards. */
before(async () => {
  const game = gameOnMap([{ x: 11.5, y: 22.5 }], { ticks: 60 });
  const dealt = ['magician', 'strength'];
  game.deck = game.deck.filter((id) => !dealt.includes(id));
  game.cards = [...game.cards.filter((id) => !dealt.includes(id)), ...dealt];
  p = await startPlayer({ game });
  await p.marchToBattle();
});
after(() => p?.close());

const battle = async () => (await p.state()).map.battle;

test('no key reaches what is hidden behind the tarot window', async () => {
  await p.until(({ view }) => view.round === 2, { frames: 3, what: 'the second round' });
  await p.openCards();
  const before = await battle();
  for (const key of ['KeyX', 'KeyS', 'KeyW', 'KeyR', 'KeyE', 'Space', 'Digit4']) await p.press(key);
  const now = await battle();
  assert.equal(now.result, null);
  assert.deepEqual(now.tactics, before.tactics);
  assert.equal(now.log.length, before.log.length);
  const { view, targets } = await p.look();
  assert.notEqual(view.hand, null, 'the window is still open');
  assert.ok(!targets.some((t) => t.id === 'retreat'), 'nothing behind it can be used');
});

test('a card is played once, and does what it says', async () => {
  const card = (await p.look()).targets.filter((t) => t.id.startsWith('card:')).at(-1).id;
  await p.click(card);
  const { cards } = await p.state();
  await p.click('playCard');
  const state = await p.state();
  assert.equal(state.cards.length, cards.length - 1);
  assert.deepEqual(state.map.battle?.cardsPlayed ?? [card.slice(5)], [card.slice(5)]);
  if (state.map.battle && !state.map.battle.result) {
    const { targets } = await p.look();
    assert.match(targets.find((t) => t.id === 'cards').reason, /already played/);
  }
});

test('leaving the field ends the fight as a loss, with everyone who still stood alive', async () => {
  const { won, battles } = (await p.state()).stats;
  await p.until(({ targets }) => targets.some((t) => t.id === 'retreat' && t.enabled), { frames: 3, what: 'the way out' });
  await p.press('KeyX');
  const { view } = await p.until(({ view: now }) => now.result, { what: 'the result' });
  assert.equal(view.result.reason, 'retreat');
  assert.equal(view.result.winner, 'right');
  const { stats } = await p.state();
  assert.deepEqual([stats.won, stats.battles], [won, battles + 1]);
  await p.until(({ targets }) => targets.some((t) => t.id === 'continue'), { what: 'the way on' });
  await p.shot('retreat');
  await p.click('continue');
  await p.until(({ scene }) => scene !== 'battle', { what: 'the map' });
});

test('a squad that was pushed back says so quietly, and can be sent on again from its panel', async () => {
  let news;
  for (let i = 0; i < 300 && !news; i++) {
    const { scene, view, targets } = await p.look();
    news = view.whispers?.find((text) => /pushed back/.test(text)) && targets.find((t) => t.id.startsWith('whisper:') && !t.id.includes(' '));
    if (news) break;
    if (scene === 'dialogue') await p.story();
    else if (scene === 'battle') await p.fight({ skip: true });
    else if (targets.some((t) => t.id === 'continue')) await p.click('continue');
    else if (view.paused) await p.click('pause');
    await p.frames(10);
  }
  assert.ok(news, 'there is a quiet line');
  assert.ok(!(await p.look()).view.notice, 'and no window');
  await p.click(news.id);
  const { view, targets } = await p.look();
  assert.equal(view.selected, news.id.split(':')[1], 'a click goes to the squad');
  assert.ok(targets.some((t) => t.id === 'resume'), 'the panel offers to go on');
  await p.shot('resume');
  await p.click('resume');
  assert.ok((await p.state()).map.deployed[view.selected].path.length > 0);
});

test('the first battle lesson is told over the battlefield, not over black', async () => {
  const q = await startPlayer({ game: gameOnMap([{ x: 11.5, y: 22.5 }], { ticks: 60 }) });
  try {
    for (let i = 0; i < 400; i++) {
      const { scene, scenes, view, targets } = await q.look();
      if (scene === 'dialogue' && scenes.includes('battle')) break;
      if (scene === 'dialogue') await q.story();
      else if (targets.some((t) => t.id === 'continue')) await q.click('continue');
      else if (view.paused) await q.click('pause');
      await q.frames(10);
    }
    await q.frames(5);
    assert.ok((await q.look()).scenes.includes('battle'));
    const light = await q.page.evaluate(() => {
      const canvas = document.querySelector('canvas');
      const { data } = canvas.getContext('2d').getImageData(0, Math.round(canvas.height * 0.2), Math.round(canvas.width * 0.6), Math.round(canvas.height * 0.4));
      let sum = 0;
      for (let i = 0; i < data.length; i += 4) sum += data[i] + data[i + 1] + data[i + 2];
      return sum / (data.length / 4) / 3;
    });
    assert.ok(light > 30, `the field can be seen (${light})`);
  } finally {
    await q.close();
  }
});

test('nothing went wrong', async () => assert.deepEqual(await p.trouble(), []));
