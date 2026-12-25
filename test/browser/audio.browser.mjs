// Every music and effect id renders to sound that is neither silent nor clipped, and the live
// engine survives real use. Full measurements: tools/limited.sh node tools/audio/check.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { SFX } from '../../src/audio/sfx.js';
import { TRACKS } from '../../src/audio/tracks.js';
import { measure, sfxProblems, trackProblems } from '../../tools/audio/check.mjs';
import { serve } from '../../tools/serve.js';

test('every track and effect renders cleanly', async () => {
  const jobs = [...Object.keys(TRACKS).map((id) => ['measureTrack', id]), ...Object.keys(SFX).map((id) => ['measureSfx', id])];
  const results = await measure(jobs);
  const bad = results.flatMap((r, i) => (jobs[i][0] === 'measureTrack' ? trackProblems(r) : sfxProblems(r)).map((p) => `${r.id}: ${p}`));
  assert.deepEqual(bad, []);
});

test('live playback: gesture, crossfade, looping, effects and pausing', async () => {
  const server = await serve();
  let browser;
  try {
    browser = await chromium.launch({ args: ['--autoplay-policy=user-gesture-required'] });
    const page = await browser.newPage();
    const problems = [];
    page.on('console', (m) => { if (['error', 'warning'].includes(m.type())) problems.push(m.text()); });
    page.on('pageerror', (e) => problems.push(e.stack));
    await page.goto(`${server.url}tools/audio/jukebox.html`);
    await page.evaluate(async () => { window.audio = await import('/src/audio/index.js'); });
    const status = () => page.evaluate(() => window.audio.audioStatus());
    const until = (condition) => page.waitForFunction((source) => new Function('s', `return ${source}`)(window.audio.audioStatus()), condition, { timeout: 8000, polling: 50 });

    // Asked for before any gesture: remembered, not played.
    await page.evaluate(() => window.audio.playMusic('title'));
    assert.equal((await status()).state, 'waiting');
    assert.equal((await status()).music, 'title');
    await page.mouse.click(5, 5);
    // A second request during start-up wins over the first.
    await page.evaluate(async () => {
      const ready = window.audio.initAudio();
      window.audio.playMusic('map1');
      await ready;
    });
    await until("s.state === 'running' && s.music === 'map1' && s.musicVoices > 2");

    // Asking for the same track again must not restart it.
    await until('s.position > 0.5');
    await page.evaluate(() => window.audio.playMusic('map1'));
    assert.ok((await status()).position > 0.5);

    // Across the loop join.
    await page.evaluate(() => window.audio.seekMusic(-1));
    await until('s.position < 20 && s.position > 9.2 && s.musicVoices > 2');

    // Leaving just before the join, when the next pass is already queued, remembers the end.
    const back = await page.evaluate(async () => {
      const a = window.audio;
      const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
      a.seekMusic(-0.6);
      await wait(450);
      a.stopMusic({ fade: 0 });
      a.playMusic('map1');
      return a.audioStatus().position;
    });
    assert.ok(back > 60, `came back at ${back}`);

    // A flood of effects is capped and leaves the music alone.
    const flood = await page.evaluate(async () => {
      const a = window.audio;
      for (let k = 0; k < 4; k++) {
        for (const id of a.SFX_IDS) a.playSfx(id, { pan: 0.4 });
        await new Promise((r) => { setTimeout(r, 70); });
      }
      return a.audioStatus();
    });
    assert.equal(flood.music, 'map1');
    assert.ok(flood.musicVoices > 2);
    assert.ok(flood.sfxVoices <= 40, `${flood.sfxVoices} effect voices`);

    // The one-shot plays, then the map track comes back in the same bar.
    await page.click('[data-music=liberation]');
    await until("s.music === 'liberation'");
    await page.evaluate(() => window.audio.seekMusic(-0.2));
    await until("s.music === 'map1' && s.position > 9");

    // Paused: the clock stops. Resumed: it runs on.
    const frozen = await page.evaluate(async () => {
      const a = window.audio;
      const wait = (ms) => new Promise((r) => { setTimeout(r, ms); });
      a.setPaused(true);
      await wait(200);
      const from = a.audioStatus().time;
      await wait(200);
      const to = a.audioStatus().time;
      a.setPaused(false);
      return to - from;
    });
    assert.equal(frozen, 0);
    await until("s.state === 'running'");

    // A quick pause and resume must not leave the game silent.
    await page.evaluate(() => { window.audio.setPaused(true); window.audio.setPaused(false); });
    await page.waitForTimeout(250);
    await until("s.state === 'running'");

    await page.click('[data-music=battle]');
    await until("s.music === 'battle'");
    await page.click('#stop');
    await until('s.music === null');
    await page.evaluate(() => window.audio.playMusic('map1'));
    await until("s.music === 'map1' && s.position > 8");
    assert.deepEqual(problems, []);
  } finally {
    await browser?.close();
    await server.close();
  }
});
