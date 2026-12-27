// The crossing by night: six cards with a question each, a seventh that is drawn unseen, and what they make of the player.
import { getBackground } from '../art/index.js';
import { playSfx, setIntensity } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { figure, portrait } from '../ui/figure.js';
import { bar, dim, icon, outlined, rect } from '../ui/paint.js';
import { membersOf, squadPanel, statTip, unitTip } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { answers } from '../ui/speech.js';
import { wrap } from '../ui/text.js';
import { bigCard, CARD } from '../ui/tarot.js';
import { C } from '../ui/theme.js';
import { signed, STATS } from '../ui/words.js';

const FAN = 13;
const low = ({ name }) => name.replace(/^The /, 'the ');
const ADVISER = 'osmer'; // he asks what he speaks of at Greywatch

export function openingScene(app) {
  const { ask, content, flow, session } = app;
  let phase = 'ask'; // ask, fan, seventh, leader, ashore
  let turn = 0;
  let picked = 0;
  let scores = null;
  let clock = 0;
  const drift = Array.from({ length: 16 }, (_, i) => ({ x: 206 + ((i * 97) % 230), y: (i * 53) % 330, v: 5 + (i % 5) * 3, s: 1 + (i % 3) }));

  const answer = (option) => {
    session.issue({ type: 'answer', answerId: option.id });
    playSfx(SFX.card);
    turn = 0;
    if (session.game.leaderType === null) {
      setIntensity(Math.min(3, Math.floor(session.game.answers.length / 2)));
      flow.pump();
      return;
    }
    // The score is told once, on the way to the last card.
    const events = session.takeEvents();
    scores = events.find(({ type }) => type === 'leaderChosen')?.scores ?? null;
    phase = 'fan';
  };
  const goOn = () => {
    if (phase === 'seventh' && turn >= 1) {
      phase = 'leader';
      playSfx(SFX.levelUp);
    }
  };
  const leave = () => {
    setIntensity(0);
    phase = 'ashore';
    flow.autosave();
    flow.next();
  };

  function stage(ctx) {
    blit(ctx, getBackground('title_empty'), 0, 0);
    dim(ctx, 0.62);
    // Bits of the shore, drifting upwards.
    for (const { x, y, v, s } of drift) rect(ctx, x, 350 - ((y + clock * v) % 350), s, s, 'rgba(150,170,220,0.35)');
    if (phase === 'leader') return;
    const glow = ctx.createRadialGradient(320, 0, 4, 320, 0, 96);
    glow.addColorStop(0, 'rgba(255,150,70,0.65)');
    glow.addColorStop(0.6, 'rgba(210,50,40,0.35)');
    glow.addColorStop(1, 'rgba(160,20,30,0)');
    ctx.save();
    ctx.translate(0, 226);
    ctx.scale(1, 0.32);
    ctx.fillStyle = glow;
    ctx.translate(0, 0);
    ctx.fillRect(210, -100, 220, 200);
    ctx.restore();
    figure(ctx, ADVISER, 320, 228, { side: 'neutral', time: clock, scale: 2 });
  }

  const scene = createScene(app, {
    name: 'opening',
    opaque: true,
    music: 'questionnaire',
    enter() {
      for (const id of session.game.questions) app.warmer.add(`card:${id}`, () => bigCard(document.createElement('canvas').getContext('2d'), content.cards[id], 0, 0));
      flow.next();
    },
    uncovered: () => flow.next(),
    update(dt) {
      clock += dt;
      const before = turn;
      if (phase !== 'fan') turn = Math.min(1, turn + dt * 1.6);
      if (before < 0.5 && turn >= 0.5 && phase !== 'leader') playSfx(SFX.card);
      if (turn >= 1) app.warmer.run(4);
    },
    under: stage,
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter'].includes(event.code) && !event.repeat)) goOn();
    },
    view: () => ({ phase, turn }),
    resync() {
      if (session.game?.leaderType && phase === 'ask') flow.next();
    },
    build(ui) {
      if (!session.game) return;
      if (phase === 'ask') buildQuestion(ui);
      else if (phase === 'fan') buildFan(ui);
      else if (phase === 'seventh') buildSeventh(ui);
      else if (phase === 'leader') buildLeader(ui);
    },
  });

  function buildQuestion(ui) {
    const question = ask.question();
    if (!question || session.activity() !== 'questionnaire') return;
    ui.paint((ctx) => {
      bigCard(ctx, content.cards[question.card], 96, 22, { turn });
      bigCard(ctx, content.cards[question.card], 640 - 96 - CARD.w, 22, { turn: 0 });
    });
    if (turn < 1) return;
    ui.paint((ctx) => {
      rect(ctx, 0, 232, 640, 128, 'rgba(4,6,20,0.72)');
      wrap(question.text, 'body', 480).forEach((row, i) => outlined(ctx, row, 320, 240 + i * 17, { align: 'center', color: '#ffffff' }));
      outlined(ctx, `Card ${question.number} of ${question.of}`, 632, 346, { font: 'small', align: 'right', color: C.faint });
    });
    answers(ui, question.answers, { x: 124, y: 280, w: 392, onPick: answer });
  }

  function buildFan(ui) {
    ui.paint((ctx) => {
      rect(ctx, 0, 300, 640, 60, 'rgba(4,6,20,0.72)');
      outlined(ctx, 'One more, and this time without a question. Take a card.', 320, 320, { align: 'center' });
    });
    for (let i = 0; i < FAN; i++) {
      const x = 80 + i * 31;
      ui.hot({
        id: `card:${i}`, x, y: 14, w: i === FAN - 1 ? CARD.w : 31, h: CARD.h, label: `Card ${i + 1}`, sfx: null,
        onClick() {
          picked = i;
          phase = 'seventh';
          turn = 0;
        },
        draw: (ctx, { hover, focus }) => bigCard(ctx, content.cards.fool, x, hover || focus ? 6 : 14, { turn: 0, lit: hover || focus }),
      });
    }
    // Whichever is pointed at has to be seen whole.
    ui.paint((ctx) => {
      const { x, y } = ui.mouse;
      const i = Math.min(FAN - 1, Math.floor((x - 80) / 31));
      if (i >= 0 && x < 80 + (FAN - 1) * 31 + CARD.w && y >= 14 && y < 14 + CARD.h) bigCard(ctx, content.cards.fool, 80 + i * 31, 6, { turn: 0, lit: true });
      figure(ctx, ADVISER, 320, 290, { side: 'neutral', time: clock, scale: 2 });
    });
  }

  /** What the last card did: the leader began with the numbers of the class. */
  function gifts() {
    const { stats, class: classId } = session.game.units[session.game.leaderId];
    const { base } = content.classes[classId];
    return Object.keys(STATS).map((key) => ({ key, now: stats[key], change: stats[key] - base[key] }));
  }

  function buildSeventh(ui) {
    const card = content.cards[session.game.lastCard];
    const from = 80 + picked * 31;
    const slide = Math.min(1, turn * 2);
    ui.paint((ctx) => bigCard(ctx, card, from + (96 - from) * slide, 14 + 8 * slide, { turn: Math.max(0, turn * 2 - 1) }));
    if (turn < 1) return;
    const box = ui.window(404, 30, 170, 176, { title: 'It changes you' });
    gifts().forEach(({ key, now, change }, i) => {
      const y = box.y + 4 + i * 18;
      ui.icon(key, box.x, y - 2);
      ui.text(STATS[key][0], box.x + 20, y, { w: 78 });
      ui.text(String(now), box.x + 100, y, { w: 24, align: 'right' });
      ui.text(change ? signed(change) : '-', box.x + 126, y, { w: 26, align: 'right', color: change > 0 ? C.good : change < 0 ? C.bad : C.faint });
    });
    ui.paint((ctx) => {
      rect(ctx, 0, 292, 640, 68, 'rgba(4,6,20,0.72)');
      outlined(ctx, `${card.name}. All seven cards go with you; each can be played once in battle.`, 320, 306, { align: 'center' });
    });
    ui.button({ id: 'continue', x: 260, y: 330, w: 120, h: 20, label: 'Who am I?', style: 'primary', onClick: goOn });
  }

  function buildLeader(ui) {
    const { game } = session;
    const unit = game.units[game.leaderId];
    const type = content.leaders[game.leaderType];
    const cls = content.classes[unit.class];
    const box = ui.window(40, 14, 560, 332, { title: `${unit.name}, ${type.name.replace('The', 'the')}` });
    ui.paint((ctx) => {
      portrait(ctx, ask.look(unit), box.x + 6, box.y + 6, { size: 128 });
      rect(ctx, box.x + 144, box.y + 5, 70, 130, C.shade);
      figure(ctx, ask.look(unit), box.x + 180, box.y + 122, { time: clock, scale: 2 });
    });
    ui.text(cls.name, box.x + 6, box.y + 142, { color: C.gold });
    ui.block(type.text, box.x + 6, box.y + 158, 210);
    ui.text('With you from the start', box.x + 6, box.y + 196, { color: C.label });
    const squad = ask.squadOf(unit.id);
    squadPanel(ui, { x: box.x + 6, y: box.y + 211, w: 212, lane: 28, members: membersOf(app, squad.id), leaderId: unit.id, tip: (id) => unitTip(app, ask.unit(id)) });

    const right = box.x + 240;
    ui.text('What you can do', right, box.y + 6, { color: C.label });
    gifts().forEach(({ key, now, change }, i) => {
      const x = right + (i % 2) * 152;
      const y = box.y + 23 + Math.floor(i / 2) * 17;
      ui.icon(key, x, y - 2);
      ui.text(STATS[key][0], x + 19, y, { w: 76 });
      ui.text(String(now), x + 96, y, { w: 24, align: 'right', color: C.gold });
      if (change) ui.text(signed(change), x + 122, y, { w: 24, align: 'right', color: change > 0 ? C.good : C.bad });
      ui.tip(`gift:${key}`, x, y - 2, 146, 17, statTip(key));
    });
    const why = box.y + 100;
    ui.rule(right, why - 6, 302);
    ui.text('Why', right, why, { color: C.label });
    const ranked = game.typeOrder.map((id) => ({ ...content.leaders[id], points: scores?.[id] }));
    ui.block(`Your six answers spoke most for ${low(ranked[0])}. The seventh card, ${low(content.cards[game.lastCard])}, moved the numbers beside your own.`, right, why + 16, 302);
    if (scores) {
      ranked.forEach(({ name, points }, i) => {
        const y = why + 64 + i * 16;
        ui.text(name, right, y, { color: i === 0 ? C.gold : C.text, w: 84 });
        ui.paint((ctx) => bar(ctx, right + 88, y + 4, 180, 7, points, 30, i === 0 ? C.edgeLit : C.exp));
        ui.text(String(points), right + 272, y, { w: 26, align: 'right' });
      });
    }
    ui.block(`Friends of ${low(ranked[0])}, ${low(ranked[1])} and ${low(ranked[2])} will look for you once the first stage is won.`, right, why + 132, 302, { color: C.dim });
    ui.paint((ctx) => icon(ctx, 'cards', right, why + 158, 16));
    ui.text(`${game.cards.length} cards in hand, ${game.gold.toLocaleString('en')} gold`, right + 20, why + 160);
    ui.button({ id: 'continue', x: 454, y: 318, w: 136, h: 20, label: 'Go ashore', style: 'primary', onClick: leave });
  }
  return scene;
}
