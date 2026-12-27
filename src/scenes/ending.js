// How it all ended: the story told over a sky, the partings, the names of those who marched, and a last card.
import { drawBirds, getBackground, prepare } from '../art/index.js';
import { playMusic } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { portrait, portraitId } from '../ui/figure.js';
import { dim, faded, rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { createSpeech, SPEECH } from '../ui/speech.js';
import { bigCard, CARD } from '../ui/tarot.js';
import { drawBlock, drawLine, lineHeight, wrap } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural } from '../ui/words.js';

export const SKY = { good: 'sky_blue', middling: 'sky_sunset', bad: 'sky_blood' };
const TUNE = { good: 'ending', middling: 'ending_middle', bad: 'ending_bad' };
const FADE = 1.2; // seconds a paragraph takes to appear
const SCROLL = 22; // logical pixels a second
const WIDE = 420;

export function endingScene(app) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  const end = ask.ending();
  const speech = createSpeech(app);
  const sky = SKY[end.kind];
  let painted = false;
  /** 'story', 'partings', 'credits', 'card', in this order. */
  let step = 'story';
  let at = 0;
  let clock = 0;
  let whole = 0; // the seconds of the whole scene, which the birds go by
  const roll = credits(app, end);

  function turnTo(next) {
    step = next;
    at = 0;
    clock = 0;
    if (step === 'partings') {
      if (!end.partings.length) turnTo('credits');
      else tell();
    } else if (step === 'credits') playMusic('credits');
  }
  function tell() {
    const { characterId, text } = end.partings[at];
    speech.say({ key: characterId, name: content.characters[characterId].name, speaker: characterId, text });
  }
  function goOn() {
    if (step === 'story') {
      if (clock < FADE) clock = FADE;
      else if (at < end.text.length - 1) { at++; clock = 0; } else turnTo('partings');
    } else if (step === 'partings') {
      if (!speech.press()) return;
      if (at < end.partings.length - 1) { at++; tell(); } else turnTo('credits');
    } else if (step === 'credits') turnTo('card');
  }

  return createScene(app, {
    name: 'ending',
    opaque: true,
    music: TUNE[end.kind],
    toasts: false,
    enter() {
      flow.autosave();
      prepare({ backgrounds: [sky] }).then(() => { painted = true; });
      for (const { characterId } of end.partings) app.warmer.portrait(portraitId({ character: characterId, class: content.characters[characterId].class ?? 'fighter' }));
    },
    update(dt) {
      if (!painted) return;
      clock += dt;
      whole += dt;
      speech.update(dt);
      app.warmer.run(4);
      if (step === 'credits' && clock * SCROLL > roll.height + 360) turnTo('card');
    },
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter', 'NumpadEnter'].includes(event.code) && !event.repeat)) goOn();
    },
    back: goOn,
    view: () => ({ step, at, id: end.id }),
    under(ctx) {
      if (painted) {
        blit(ctx, getBackground(sky), 0, 0);
        drawBirds(ctx, whole);
      } else rect(ctx, 0, 0, 640, 360, '#2c2a4e'); // dusk, never black
      if (step !== 'partings') dim(ctx, step === 'story' ? 0.35 : 0.55);
      if (step === 'story') {
        drawLine(ctx, end.title, 320, 54, { font: 'title', align: 'center', color: '#f6e6b4', shadow: '#1a1020' });
        const text = end.text[at];
        faded(ctx, Math.min(1, clock / FADE), () => {
          const h = wrap(text, 'body', WIDE).length * lineHeight('body');
          drawBlock(ctx, text, 320 - WIDE / 2, Math.round(200 - h / 2), WIDE, { color: '#ffffff', align: 'center', shadow: '#0a0810' });
        });
      } else if (step === 'partings') {
        const { characterId } = end.partings[at];
        portrait(ctx, portraitId({ character: characterId, class: content.characters[characterId].class ?? 'fighter' }), 240, 44, { size: 160, side: ask.sideOf(characterId) });
      } else if (step === 'credits') roll.draw(ctx, 360 - clock * SCROLL);
    },
    build(ui) {
      if (step === 'partings') speech.build(ui);
      if (step === 'card') {
        ui.paint((ctx) => bigCard(ctx, content.cards[end.card], 120, 70, { turn: Math.min(1, clock) }));
        const box = ui.window(120 + CARD.w + 24, 86, 270, 162, { title: end.title });
        const rows = [
          ['Led by', game.leaderName], ['Reputation', `${Math.round(end.reputation)} of 100`], ['Days on the march', String(end.days)], ['Points', String(end.points)],
          ['Battles won', `${game.stats.won} of ${game.stats.battles}`], ['Places freed', String(game.stats.freed)], ['Comrades lost', String(game.stats.losses)],
        ];
        rows.forEach(([label, value], i) => {
          ui.text(label, box.x + 6, box.y + 4 + i * 17, { color: C.label });
          ui.text(value, box.x + 120, box.y + 4 + i * 17, { w: box.w - 126, align: 'right', color: C.gold });
        });
        ui.button({ id: 'title', x: 390, y: 268, w: 132, h: 22, label: 'To the title', style: 'primary', onClick: () => flow.title() });
      } else ui.button({ id: step === 'credits' ? 'skip' : 'continue', x: SPEECH.x + SPEECH.w - 80, y: SPEECH.y + SPEECH.h + 4, w: 80, h: 18, label: step === 'credits' ? 'Skip' : 'Go on', style: 'plain', sfx: null, onClick: goOn });
    },
  });
}

/** The roll of names. It is laid out once: { height, draw(ctx, top) }. */
function credits(app, end) {
  const { ask, session } = app;
  const { game } = session;
  const lines = [];
  let y = 0;
  const add = (text, { font = 'body', color = '#ffffff', after = 0 } = {}) => {
    lines.push({ text, font, color, y });
    y += lineHeight(font) + 4 + after;
  };
  const part = (heading, texts) => {
    add(heading, { color: C.gold, after: 4 });
    texts.forEach((text) => add(text));
    y += 34;
  };
  add('Trollfight', { font: 'title', color: '#f6e6b4', after: 6 });
  add(end.title, { color: C.dim, after: 44 });
  part('The game', ['Made in the spirit of a classic of 1993,', 'in which a small army walked across a whole continent', 'and was judged by how it behaved on the way.']);
  part('The story', ['A new telling, in new words, with new names']);
  part('The pictures', ['Painted by the game itself, one point at a time']);
  part('The music', ['Written anew, and played as you listen']);
  const units = Object.values(game.units);
  const named = (unit) => `${unit.name}, ${ask.classOf(unit).name}`;
  const lead = game.units[game.leaderId];
  part('Those who marched', [lead, ...units.filter((unit) => unit !== lead && !unit.dead).sort((a, b) => b.kills - a.kills || b.level - a.level)].filter(Boolean).map(named));
  const fallen = units.filter((unit) => unit.dead && unit !== lead);
  if (fallen.length) part('Those who fell', fallen.map(named));
  part('Along the way', [`${plural(game.stats.battles, 'battle')}, ${game.stats.won} of them won`, `${plural(game.stats.freed, 'place')} freed`, `${plural(end.days, 'day')} on the march`]);
  add('And you, who led them.', { color: C.gold, after: 30 });
  add('Thank you for playing.', { color: '#f6e6b4' });
  return {
    height: y,
    draw(ctx, top) {
      for (const line of lines) if (top + line.y > -40 && top + line.y < 370) drawLine(ctx, line.text, 320, Math.round((top + line.y) * 2) / 2, { font: line.font, align: 'center', color: line.color, shadow: '#0a0810' });
    },
  };
}
