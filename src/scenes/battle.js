// A battle: the simulation decides each turn, the field animates it, and the player may step in between turns.
import { getBackground, getIcon, skyTint } from '../art/index.js';
import { playMusic, playSfx } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { act } from './army.js';
import { BAD_STATUS, createField } from './battlefield.js';
import { battleResult, readResult } from './battleresult.js';
import { menu } from './dialogs.js';
import { giveUpScene } from './hand.js';
import { drawCard } from './newgame.js';
import { dim, outline, rect, windowFrame } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C, SIDE } from '../ui/theme.js';
import { plural, ROWS, STATUSES, TACTICS, why } from '../ui/words.js';

const SPEED = 1.15;

export function battleScene(app) {
  const { session, content, ask, flow, settings } = app;
  let input;
  let field;
  let intro = 0;
  let paused = false;
  let hand = null; // the card being read, while choosing one
  let leaving = false; // the order to retreat has been given
  let wanted = false; // the cards have been asked for, and come once this turn has played out
  let score = { left: 0, right: 0 };
  let tally = {};
  let cards = null; // the card played, and what it did itself
  let fromCard = false;
  let result = null;
  let age = 0;

  function count(events) {
    const entry = (id) => (tally[id] ??= { dealt: 0, healed: 0, felled: 0, fell: false, rose: false });
    const sideOf = (id) => field.units[id]?.side;
    for (const event of events) {
      if (event.type === 'card') cards = { id: event.cardId, dealt: 0, healed: [] };
      if (event.type === 'card') fromCard = true;
      else if (event.type === 'turn' || event.type === 'round') fromCard = false;
      // Only what is done to the other side counts for ours.
      if (event.type === 'hit' && event.source && sideOf(event.source) !== sideOf(event.target)) entry(event.source).dealt += event.amount;
      // Poison also has no source, and is always physical.
      if (event.type === 'hit' && !event.source && fromCard && event.element !== 'physical' && sideOf(event.target) === 'right') cards.dealt += event.amount;
      if (event.type === 'heal' && !event.source && fromCard && sideOf(event.target) === 'left') cards.healed.push(event.amount);
      if (event.type === 'heal' && event.source) entry(event.source).healed += event.amount;
      if (event.type === 'death') {
        entry(event.unitId).fell = true;
        // A charmed troll that fells a friend gets no credit for it.
        if (event.killer && field.units[event.killer]?.side !== field.units[event.unitId]?.side) entry(event.killer).felled++;
      }
      if (event.type === 'raise') entry(event.target).rose = true;
    }
  }

  function setup() {
    const { battle } = session.game.map;
    if (flow.battle.input?.seed !== battle.input.seed) {
      // Loaded in the middle of a battle: nobody saw it start.
      const everyone = [...battle.input.left.units, ...battle.input.right.units];
      flow.battle = { events: [], input: battle.input, ended: null, name: `${battle.input.left.name} met ${battle.input.right.name}`, before: Object.fromEntries(everyone.map((unit) => [unit.id, { ...ask.unit(unit.id) }])) };
    }
    input = battle.input;
    field = createField(app, input, battle.fighters);
    flow.battle.events = []; // already part of the state just drawn
    tally = {};
    cards = null;
    fromCard = false;
    count(battle.log);
    score = { ...battle.damage };
    result = null;
  }

  /** Hand new events to the field. */
  function collect() {
    flow.pump();
    const events = flow.battle.events.splice(0);
    count(events);
    field.add(events);
  }
  const tallyStarted = () => session.game.map.battle.log.some((event) => event.type === 'turn');
  // Once this battle has ended, the simulation may already hold the next one.
  const live = () => (flow.battle.ended ? null : session.game.map?.battle);
  const fighting = () => Boolean(live()) && session.activity() === 'battle';
  function advance() {
    session.step();
    collect();
  }
  function showScore() {
    score = { ...(flow.battle.ended?.result.damage ?? live()?.damage ?? score) };
  }
  function finish() {
    result = flow.battle.ended;
    field.settle(result.result.hp);
    showScore();
    hand = null;
    wanted = false;
    age = 0;
    playMusic(app.ask.mapMusic());
    if (result.result.winner === 'left' || flow.battle.triumph) playSfx(SFX.won);
  }
  /** Everything decided so far has been seen, so a card finds things as they look. */
  function showCards() {
    wanted = false;
    if (ask.tooManyCards()) open(app, giveUpScene(app, { onClose: () => { if (!ask.tooManyCards()) hand = session.game.cards[0]; } }));
    else hand = session.game.cards[0];
  }
  function skip() {
    paused = false; // or the result would wait too
    while (fighting()) advance();
    field.settle(flow.battle.ended?.result.hp ?? Object.fromEntries(Object.entries(session.game.map.battle.fighters).map(([id, fighter]) => [id, fighter.hp])));
    showScore();
  }
  function leave(command) {
    if (command) act(app, command);
    flow.leaveBattle();
  }
  const def = () => ask.mapDef();
  function music() {
    const boss = def().enemies.some((entry) => entry.id === input.right.squadId && entry.boss);
    playMusic(def().music === 'finale' ? 'finale' : boss ? 'battle_boss' : 'battle');
  }

  return createScene(app, {
    name: 'battle',
    opaque: true,
    // Only complaints, and those clear of the score and the turn order.
    toasts: { only: 'bad', top: 84, highest: 84 },
    enter() {
      setup();
      if (!tallyStarted()) field.announce(input.attacker === 'left' ? 'We attack' : 'They attack us');
      music();
      playSfx(SFX.encounter);
    },
    covered() {
      intro = 1; // Whoever interrupts talks about what can be seen.
    },
    uncovered() {
      if (!result) music();
    },
    back() {
      if (result) leave();
      else if (hand !== null) hand = null;
      else if (wanted) wanted = false;
      else menu(app);
    },
    resync() {
      flow.pump();
      if (live()) setup();
      else leave();
    },
    update(dt) {
      age += dt;
      if (result) return field.update(dt);
      if (intro < 1) {
        intro = Math.min(1, intro + dt * 2.5);
        return;
      }
      if (hand !== null || (paused && !wanted)) return;
      field.update(dt * settings.battleSpeed * SPEED);
      if (field.busy) return;
      showScore();
      if (flow.battle.ended) finish();
      else if (!fighting()) flow.sync();
      else if (wanted) showCards();
      else advance();
    },
    under(ctx, ui) {
      drawFrame(ctx, getBackground(content.terrain[input.terrain].backdrop), 0, 0);
      if (input.night) {
        ctx.save();
        ctx.globalCompositeOperation = 'multiply';
        rect(ctx, 0, 0, 640, 360, skyTint(22));
        ctx.restore();
      }
      field.draw(ctx, ui.time);
      if (field.card) {
        dim(ctx, 0.4);
        drawCard(ctx, content.cards[field.card.id], 268, 70, Math.min(1, field.card.age * 2.2));
      }
      if (intro < 1) curtain(ctx);
    },
    build(ui) {
      if (result) return void (age > 0.3 && battleResult(ui, app, { input, result, tally, cards, before: flow.battle.before, triumph: flow.battle.triumph, onDone: leave }));
      scoreBar(ui);
      hovers(ui);
      controls(ui);
      if (hand !== null) handWindow(ui);
    },
    over(ctx) {
      if (result && age <= 0.3) dim(ctx, age * 2);
    },
    view: () => ({ score, paused, hand, wanted, close: isClose(), result: result?.result ?? null, report: result && readResult(app, { input, result, tally, cards, triumph: flow.battle.triumph }), busy: field?.busy ?? false, speed: settings.battleSpeed, round: live()?.round ?? null, fighters: Object.keys(field?.units ?? {}) }),
  });

  /** Neither side is far ahead, and it will soon be over. */
  function isClose() {
    return live()?.round >= 2 && Math.abs(score.left - score.right) <= (score.left + score.right) * 0.15;
  }

  /** Two curtains part. */
  function curtain(ctx) {
    const gap = Math.round(320 * intro ** 2);
    rect(ctx, 0, 43, 320 - gap, 276, C.ink);
    rect(ctx, 320 + gap, 43, 320 - gap, 276, C.ink);
  }

  function scoreBar(ui) {
    ui.paint((ctx) => {
      rect(ctx, 0, 0, 640, 42, 'rgba(13,10,20,0.82)');
      rect(ctx, 0, 42, 640, 1, C.edge);
    });
    const { left, right } = score;
    ui.side(input.left.side, 8, 7, SIDE[input.left.side].name);
    ui.text(input.left.name, 22, 5, { w: 180 });
    ui.side(input.right.side, 623, 7, SIDE[input.right.side].name);
    ui.text(input.right.name, 438, 5, { w: 180, align: 'right' });
    ui.text(left === right ? 'Even so far' : left > right ? 'We are ahead' : 'They are ahead', 210, 5, { w: 220, align: 'center', color: left > right ? C.good : right > left ? C.bad : C.dim });
    const share = left + right ? left / (left + right) : 0.5;
    ui.paint((ctx) => {
      const middle = 60 + Math.round(520 * share);
      rect(ctx, 59, 22, 522, 10, C.ink);
      rect(ctx, 60, 23, middle - 60, 8, C.player);
      rect(ctx, middle, 23, 580 - middle, 8, C.enemy);
      for (let x = middle + 2; x < 580; x += 6) rect(ctx, x, 23, 1, 8, C.enemyDeep);
      rect(ctx, middle - 1, 20, 2, 14, C.text);
      rect(ctx, 319, 34, 2, 3, C.gold);
    });
    ui.text(String(left), 8, 21, { w: 46, align: 'right', color: C.gold });
    ui.text(String(right), 586, 21, { w: 46, color: C.gold });
    ui.tip('score', 0, 18, 640, 24, { title: 'Who is winning', text: `Whoever has dealt more damage after round ${content.rules.battle.rounds} wins and holds the ground. Healing counts for three quarters. The loser is pushed back.` });
    const battle = live();
    if (!battle) return;
    const next = battle.order.slice(0, 3).map((id) => field.units[id]?.name).filter(Boolean);
    ui.paint((ctx) => rect(ctx, 130, 44, 380, 12, 'rgba(13,10,20,0.7)'));
    ui.text(`Round ${battle.round} of ${content.rules.battle.rounds}${next.length ? `. Next: ${next.join(', ')}` : ''}`, 132, 46, { font: 'small', w: 376, align: 'center' });
  }

  function hovers(ui) {
    const battle = live();
    for (const unit of Object.values(field.units)) {
      ui.hot({
        id: `fighter:${unit.id}`, ...field.boxOf(unit), passive: true, label: unit.name,
        tip() {
          const { action } = unit.rows[unit.row];
          return {
            title: `${unit.name}${unit.leader ? ', leader' : ''}`,
            lines: [
              { text: `${content.classes[unit.class].name}, level ${unit.level}` },
              { text: unit.hp > 0 ? `Health ${unit.hp} of ${unit.max}` : 'Fallen', color: unit.hp > 0 ? undefined : C.bad },
              { text: `${ROWS[unit.row]} row: ${content.actions[action].name}, ${plural(battle?.fighters[unit.id]?.actionsLeft ?? 0, 'action')} left` },
              ...[...unit.statuses].map((status) => ({ text: `${STATUSES[status][0]}: ${STATUSES[status][1]}`, color: BAD_STATUS.has(status) ? C.bad : C.good })),
            ],
          };
        },
      });
    }
  }

  function controls(ui) {
    const { game } = session;
    const battle = live();
    const y = 320;
    ui.paint((ctx) => {
      rect(ctx, 0, y - 1, 640, 41, C.panel);
      rect(ctx, 0, y - 1, 640, 1, C.edge);
    });
    const over = battle && fighting() ? false : 'The fighting is over.';
    ui.text('Whom to attack', 8, y + 3, { font: 'small', color: C.dim, w: 120 });
    TACTICS.forEach((tactic, i) => ui.button({
      id: `tactic:${tactic.id}`, x: 8 + i * 64, y: y + 14, w: 63, h: 22, label: tactic.short, font: 'small', key: `Key${'QWER'[i]}`, active: battle?.tactics.left === tactic.id, style: 'plain', disabled: over,
      tip: { title: tactic.name, text: `${tactic.text} It takes effect from the next turn.` },
      onClick() {
        if (battle.tactics.left !== tactic.id && act(app, { type: 'setTactic', squadId: input.left.squadId, tactic: tactic.id })) collect();
      },
    }));
    const { cards } = game;
    const card = cards.length ? session.check({ type: 'playCard', cardId: cards[0] }) : null;
    // With too many in hand, the button leads to giving some up.
    const noCard = card ? card.reason !== 'hand_full' && why(card) : 'You hold no cards. Freeing a town for the first time gives you one.';
    if (!over && !noCard && isClose()) {
      ui.paint((ctx) => {
        if (Math.floor(ui.time * 3) % 2) outline(ctx, 268, y + 4, 90, 32, C.gold);
        rect(ctx, 226, y - 17, 174, 14, C.ink);
        outline(ctx, 226, y - 17, 174, 14, C.gold);
      });
      ui.text('It is close. A card could decide it.', 230, y - 14, { font: 'small', color: C.gold, w: 166, align: 'center' });
    }
    ui.button({ id: 'cards', x: 270, y: y + 6, w: 86, h: 28, label: wanted ? 'Tarot...' : `Tarot ${cards.length}`, icon: 'cards', key: 'KeyC', showKey: false, active: wanted, disabled: over || noCard, tip: wanted ? 'The cards come out when this turn is over.' : ask.tooManyCards() ? 'You hold too many cards. Give one up, and then you can play one.' : 'Play one card per battle. They come out once the turn is over, and the fight waits while you choose.', onClick: () => { wanted = !wanted; } });
    const stay = (leaving && 'You are leaving the field.') || over || (!input.left.canRetreat ? 'There is no way out of this fight.' : why(session.check({ type: 'retreat' })) && 'You can retreat once the first round is over.');
    ui.button({
      id: 'retreat', x: 359, y: y + 6, w: 86, h: 28, label: 'Retreat', icon: 'retreat', key: 'KeyX', showKey: false, style: 'danger', disabled: stay, tip: 'Leave the field. It counts as a loss, but whoever still stands lives.',
      onClick() {
        if (!act(app, { type: 'retreat' })) return;
        leaving = true;
        paused = false;
        collect();
      },
    });
    ui.button({ id: 'pause', x: 456, y: y + 6, w: 26, h: 28, icon: paused ? 'play' : 'pause', key: 'Space', showKey: false, active: paused, style: 'plain', tip: paused ? 'Go on' : 'Pause', onClick: () => { paused = !paused; } });
    [1, 2, 4].forEach((speed, i) => ui.button({
      id: `speed:${speed}`, x: 485 + i * 27, y: y + 6, w: 26, h: 28, label: `${speed}x`, style: 'plain', key: `Digit${i + 1}`, showKey: false, active: settings.battleSpeed === speed, tip: `Battle speed ${speed}x`,
      onClick() {
        settings.battleSpeed = speed;
        app.storage.saveSettings(settings);
      },
    }));
    ui.button({ id: 'skip', x: 568, y: y + 6, w: 66, h: 28, label: 'Skip', key: 'KeyS', tip: 'Go straight to the result. Your tactic still holds.', disabled: over, onClick: skip });
    if (paused) ui.text('Paused', 220, 288, { font: 'title', color: C.gold, w: 200, align: 'center', shadow: true });
  }

  function handWindow(ui) {
    const { cards } = session.game;
    if (!cards.includes(hand)) hand = cards[0] ?? null;
    if (hand === null) return;
    const card = content.cards[hand];
    ui.paint((ctx) => dim(ctx, 0.55));
    ui.modal();
    ui.hot({ id: 'closeHand', x: 0, y: 0, w: 640, h: 360, label: 'Close', focusable: false, sfx: null, onClick: () => { hand = null; } });
    ui.hot({ id: 'handPanel', x: 60, y: 60, w: 520, h: 240, label: '', focusable: false, sfx: null, draw: (ctx) => windowFrame(ctx, 60, 60, 520, 240, { title: 18 }) });
    ui.text('Choose a card to play. The rest stay with you.', 70, 65, { color: C.gold, w: 480 });
    const each = 60;
    const left = 320 - (cards.length * each) / 2;
    cards.forEach((id, i) => {
      const x = left + i * each;
      ui.hot({
        id: `card:${id}`, x: x + 4, y: 90, w: 52, h: 84, label: content.cards[id].name, tip: content.cards[id].name, sfx: null,
        onClick() {
          hand = id;
          playSfx(SFX.move);
        },
        draw(ctx, { hover }) {
          const top = 90 - (id === hand ? 4 : hover ? 2 : 0);
          rect(ctx, x + 4, top, 52, 84, '#dccfa8');
          drawFrame(ctx, getIcon(id), x + 6, top + 2);
          outline(ctx, x + 4, top, 52, 84, id === hand ? C.gold : C.ink);
          if (id === hand) outline(ctx, x + 3, top - 1, 54, 86, C.gold);
        },
      });
    });
    ui.text(card.name, 80, 182, { w: 480, color: C.gold, align: 'center' });
    ui.block(content.story.text[`card_${hand}`] ?? '', 90, 198, 460, { font: 'small', color: C.dim, align: 'center', lines: 2 });
    ui.block(card.battleText, 90, 222, 460, { align: 'center', lines: 2 });
    ui.button({ id: 'cancelCard', x: 190, y: 268, w: 120, h: 22, label: 'Not now', key: 'Escape', sfx: SFX.back, onClick: () => { hand = null; } });
    ui.button({
      id: 'playCard', x: 330, y: 268, w: 120, h: 22, label: 'Play it', style: 'primary', key: 'Enter', disabled: why(session.check({ type: 'playCard', cardId: hand })), sfx: null,
      onClick() {
        const cardId = hand;
        hand = null;
        if (act(app, { type: 'playCard', cardId })) collect();
      },
    });
  }
}
