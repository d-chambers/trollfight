// Naming the troll, and Pell's tarot reading.
import { getIcon } from '../art/index.js';
import { playSfx, setIntensity } from '../audio/index.js';
import { startingLeader } from '../sim/index.js';
import { outline, rect, windowFrame } from '../ui/paint.js';
import { drawPortrait, rowActions } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { choiceList, createSpeech } from '../ui/speech.js';
import { drawBlock, drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural } from '../ui/words.js';
import { menu } from './dialogs.js';
import { drawNameRemark, spareCard } from './secrets.js';

const DEFAULT_NAME = 'Bramble';

/** A large tarot card, turning over as `open` goes from 0 to 1. */
export function drawCard(ctx, card, x, y, open = 1, { w = 104, h = 186 } = {}) {
  const turn = Math.abs(Math.cos(open * Math.PI));
  const face = open > 0.5;
  const wide = Math.max(2, Math.round(w * turn));
  const left = Math.round(x + (w - wide) / 2);
  rect(ctx, left + 3, y + 3, wide, h, 'rgba(0,0,0,0.5)');
  rect(ctx, left, y, wide, h, C.ink);
  rect(ctx, left + 1, y + 1, Math.max(1, wide - 2), h - 2, face ? '#dccfa8' : '#411f3f');
  if (wide < w * 0.6) return;
  if (!face) {
    outline(ctx, left + 4, y + 4, wide - 8, h - 8, C.edge);
    for (let i = 0; i < 7; i++) for (let j = 0; j < 10; j++) if ((i + j) % 2 === 0) rect(ctx, left + 12 + i * 13, y + 14 + j * 17, 3, 3, C.edgeLit);
    return;
  }
  outline(ctx, left + 3, y + 3, wide - 6, h - 6, '#887862');
  const frame = getIcon(card.id);
  const scale = Math.max(1, Math.floor(Math.min((w - 8) / frame.w, (h - 26) / frame.h)));
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.w, frame.h, Math.round(x + (w - frame.w * scale) / 2), Math.round(y + 4 + (h - 26 - frame.h * scale) / 2), frame.w * scale, frame.h * scale);
  rect(ctx, left + 4, y + h - 20, wide - 8, 1, '#887862');
  drawBlock(ctx, card.name, x + 5, y + h - 15, w - 10, { font: 'small', color: '#2b2222', align: 'center', lines: 1 });
}

/** Pell asks for a name; then the simulation takes over with the opening scene. */
export function naming(app) {
  const { text } = app.content.story;
  const speech = createSpeech(app);
  let name = '';
  const start = () => {
    if (name.trim()) app.flow.newGame({ seed: app.seed(), leaderName: name.trim() });
  };
  return createScene(app, {
    name: 'naming',
    opaque: true,
    music: 'dialogue',
    enter: () => speech.say({ text: text.name_prompt, speaker: text.name_speaker, side: 'left', key: 'name' }, 'kitchen_night'),
    back: () => app.scenes.pop(),
    update(dt, ui) {
      speech.update(dt);
      const asked = ui.recall('asked', { yes: false });
      if (!asked.yes) {
        asked.yes = true;
        ui.edit('name');
      }
    },
    under: (ctx) => speech.drawBackground(ctx),
    build(ui) {
      speech.build(ui, { choices: true });
      ui.button({ id: 'back', x: 6, y: 6, w: 68, h: 16, label: 'Back', style: 'plain', font: 'small', onClick: () => app.scenes.pop() });
      ui.window(190, 84, 260, 96, { title: 'Your name' });
      ui.input({ id: 'name', x: 204, y: 112, w: 232, value: name, label: 'Name', max: 14, onChange: (v) => { name = v; }, onEnter: start });
      ui.button({ id: 'suggest', x: 204, y: 148, w: 112, h: 20, label: DEFAULT_NAME, tip: 'Use this name.', onClick: () => { name = DEFAULT_NAME; } });
      ui.button({ id: 'named', x: 324, y: 148, w: 112, h: 20, label: 'That is me', style: 'primary', disabled: name.trim() ? false : 'Type a name first, or use the one offered.', key: ['Enter', 'NumpadEnter'], onClick: start });
      ui.paint((ctx) => drawNameRemark(ctx, name));
    },
    view: () => ({ name }),
  });
}

/** Pell's reading. Answers stay here, and can be changed, until the player accepts what they add up to. */
export function questionnaireScene(app) {
  const { content, flow, session } = app;
  const { text, questionnaire } = content.story;
  const speech = createSpeech(app);
  let phase = 'question';
  let step = 0;
  let answers = [];
  let outcome = null;
  let turned = 0;
  const spare = spareCard();

  function show() {
    if (phase === 'question') speech.say({ text: questionnaire[step].text, speaker: 'pell', side: 'left', key: `q${step}` }, 'kitchen_night');
    else speech.say({ text: text.reading_result, speaker: text.reading_result_speaker, side: 'left', key: 'reading' }, 'kitchen_night');
  }
  function go(to, at = 0) {
    phase = to;
    step = at;
    turned = 0;
    if (to === 'question') playSfx(SFX.card);
    // The drums come closer every two questions.
    setIntensity(to === 'question' ? Math.min(3, Math.floor(at / 2)) : 3);
    show();
  }
  function answer(option) {
    answers = [...answers.slice(0, step), option.id];
    if (step + 1 < questionnaire.length) return go('question', step + 1);
    outcome = content.leaders[startingLeader(content, answers).leaderId];
    go('reading');
  }
  // Answers the simulation already has (an interrupted Begin) cannot be changed.
  const first = () => session.game.answers.length;
  function back() {
    if (phase === 'reading') go('question', questionnaire.length - 1);
    else if (step > first()) go('question', step - 1);
    else menu(app);
  }
  function begin() {
    for (const answerId of answers.slice(first())) session.issue({ type: 'answer', answerId });
    flow.advance();
  }

  function reading(ui) {
    ui.paint((ctx) => {
      windowFrame(ctx, 150, 4, 340, bottom + 22, { alpha: 0.97 });
      drawPortrait(ctx, 'leader', 164, 18, 66);
      drawLine(ctx, session.game.leaderName, 242, 18, { w: 234, color: C.text });
      drawLine(ctx, outcome.name, 242, 32, { font: 'title', color: C.gold, w: 238 });
    });
    ui.block(outcome.description, 242, 58, 236, { font: 'small', color: C.dim, lines: 4 });
    ui.rule(164, 98, 312);
    ui.text('What you start with', 164, 104, { color: C.gold });
    const squads = outcome.squads.map((id) => content.squads[id]);
    const members = squads.reduce((sum, squad) => sum + squad.members.length, 0);
    const lines = [
      `${plural(squads.length, 'squad')}, ${plural(members, 'troll')}: ${squads.map((squad) => squad.name).join(', ')}`,
      outcome.cards.length && `Tarot: ${outcome.cards.map((id) => content.cards[id].name).join(', ')}`,
      Object.keys(outcome.items).length && `Supplies: ${Object.entries(outcome.items).map(([id, n]) => `${content.items[id].name}${n > 1 ? ` x${n}` : ''}`).join(', ')}`,
      `Alignment ${outcome.alignment}, charisma ${outcome.charisma}`,
    ].filter(Boolean);
    let y = 120;
    for (const row of lines) y += ui.block(row, 164, y, 312, { font: 'small', lines: 2 }) + 3;
    y += 2;
    const bottom = y + rowActions(ui, content, 164, y, 312, outcome.rows) + 3;
    ui.button({ id: 'again', x: 164, y: bottom, w: 130, h: 20, label: 'Change answers', onClick: () => go('question', first()) });
    ui.button({ id: 'begin', x: 346, y: bottom, w: 130, h: 20, label: 'Begin', style: 'primary', key: 'Enter', onClick: begin });
  }

  return createScene(app, {
    name: 'questionnaire',
    opaque: true,
    music: 'questionnaire',
    exit: () => setIntensity(0),
    enter() {
      step = first();
      answers = [...session.game.answers];
      if (session.activity() === 'questionnaire') show();
    },
    uncovered() {
      if (session.activity() === 'questionnaire') show();
    },
    back,
    early: (event, ui) => spare.early(event, ui, phase === 'question' ? step : null),
    update(dt) {
      if (session.activity() !== 'questionnaire') return flow.advance();
      speech.update(dt);
      turned = Math.min(1, turned + dt * 2);
    },
    under: (ctx) => speech.drawBackground(ctx),
    build(ui) {
      if (session.activity() !== 'questionnaire') return;
      if (phase === 'question') ui.hot({ id: 'next', x: 0, y: 0, w: 640, h: 360, label: 'Continue', focusable: false, sfx: null, key: ['Space', 'Enter', 'NumpadEnter'], onClick: () => speech.press() });
      speech.build(ui, { choices: true });
      ui.button({ id: 'back', x: 6, y: 6, w: 68, h: 16, label: phase === 'question' && step <= first() ? 'Menu' : 'Back', style: 'plain', font: 'small', onClick: back });
      if (phase === 'reading') return reading(ui);
      const question = questionnaire[step];
      ui.paint((ctx) => spare.draw(ctx, ui.time) || drawCard(ctx, content.cards[question.card], 512, 62 + Math.round((1 - turned) * 40), turned));
      ui.text(`Card ${step + 1} of ${questionnaire.length}`, 506, 48, { font: 'small', color: C.gold, w: 116, align: 'center', shadow: true });
      if (speech.done && speech.lastPage) choiceList(ui, question.answers, answer);
    },
    view: () => ({ phase, step, answers, typed: speech.done && speech.lastPage }),
  });
}
