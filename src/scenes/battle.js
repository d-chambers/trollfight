// A battle: theirs at the upper left, ours at the lower right seen from behind. The rules run one turn at a time,
// and wait until what they did has been shown.
import { getField, prepare, timeOf } from '../art/index.js';
import { playSfx } from '../audio/index.js';
import { blit } from '../core/draw.js';
import { lookId, mini } from '../ui/figure.js';
import { dim, icon, outline, outlined, rect } from '../ui/paint.js';
import { doingName, squadPanel, statusTip } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { smallCard } from '../ui/tarot.js';
import { drawLine } from '../ui/text.js';
import { C, SIDE } from '../ui/theme.js';
import { numeral, reason, TACTICS, tacticName, why } from '../ui/words.js';
import { createField } from './battlefield.js';
import { resultScene } from './battleresult.js';
import { openOptions } from './dialogs.js';
import { storyScene } from './story.js';

const MINE = { x: 418, y: 6, w: 216, h: 118 };
const THEIRS = { x: 6, y: 236, w: 216, h: 118 };
const MUSTER = 1.6; // seconds at most that they stand and look at each other
/** Some have music of their own. */
const THEIR_TUNE = { corvane: 'villain', malvern: 'last_boss', baalgrim: 'last_boss' };

/** @param {{input: any, fighters: any, events: any[], ended: any, extras: any[], cards: number, resumed?: boolean}} fight collected by the flow */
export function battleScene(app, fight) {
  const { ask, content, flow, session } = app;
  const { input } = fight;
  const boss = input.right.boss;
  const isGod = input.right.units.some(({ class: id }) => id === 'dark_god'); // so tall that the count of rounds has to make way
  let ground = null;
  let wait = 0;
  let muster = 0; // seconds since the armies came into sight
  let paused = false;
  let menu = null; // 'cards' or 'tactics'
  let last = { round: 1, rounds: input.rounds ?? 1, order: [] };
  let shown = false; // the result has been opened
  let finished = false; // and read
  const hidden = !app.settings.showBattles;
  let skipping = hidden;
  // When this one is over, the rules may be at the next battle already: that is not ours to command.
  const battle = () => (fight.ended ? null : session.game?.map?.battle ?? null);
  const squadId = input.left.squadId;

  const { hour } = session.game.map ? ask.clock() : { hour: 12 };
  // The god beneath is fought where he was shut in.
  const wanted = [isGod ? 'pit' : ask.battleground(session.game.map?.contact?.siteId, input.terrain), timeOf(hour)];
  const field = createField(app, input, fight.fighters, wanted[1]);

  /** What the fighters are going to do is painted while the armies face each other, so that no blow has to wait for its picture. */
  function paintAhead() {
    const { warmer } = app;
    for (const side of ['left', 'right']) {
      for (const unit of input[side].units) {
        const actions = ask.rows(unit).flatMap(({ action, turns }) => [action, ...(turns ?? []).flat()]).map((id) => content.actions[id]);
        const owner = input[side].side;
        warmer.fighter(lookId(unit), owner, true, [...new Set(['idle', ...actions.map(({ anim }) => anim), 'hurt'])]);
        warmer.fighter(lookId(unit), owner, false, ['dead']);
        for (const { fx, elements } of actions) {
          warmer.effect(fx);
          if (elements.length > 1) for (const element of elements) warmer.effect(`fx_${element}`);
        }
      }
    }
  }

  /** Hands what the rules have reported to the picture. */
  function feed() {
    flow.pump();
    if (fight.events.length) field.add(fight.events.splice(0), battle()?.fighters, { ...(battle() ?? fight.ended.result).damage });
  }
  function finish() {
    if (shown) return;
    shown = true;
    if (session.game.ended) { // nothing comes between the last blow and the last scene
      finished = true;
      return void app.scenes.pop();
    }
    open(app, resultScene(app, fight, () => { finished = true; }));
  }
  /** One turn of the rules. */
  function advance() {
    if (fight.ended) return void finish();
    if (session.activity() === 'dialogue') return void open(app, storyScene(app));
    if (session.activity() !== 'battle') return void app.scenes.pop();
    session.step();
    feed();
    return undefined;
  }
  /** Straight to the end, or to something that has to be read. */
  function rush() {
    skipping = true;
    menu = null;
    while (!fight.ended && session.activity() === 'battle') {
      session.step();
      flow.pump();
      fight.events.length = 0;
    }
    if (fight.ended) finish();
    else advance();
  }

  function order(command, sound) {
    const result = session.issue(command);
    if (!result.ok) {
      playSfx(SFX.deny);
      app.toasts.add(reason(result.reason), 'bad');
      return;
    }
    if (sound) playSfx(sound);
    menu = null;
    feed();
  }

  // ---------------------------------------------------------------- what is on screen

  const membersOn = (side) => Object.values(field.units).filter((unit) => unit.side === side);
  function panel(ui, side, { x, y, w, h }) {
    const { side: owner, name, leaderId } = input[side];
    const box = ui.window(x, y, w, h, { title: name, side: owner });
    const unitStatus = (id) => {
      const unit = field.units[id];
      const data = input[side].units.find((one) => one.id === id);
      return {
        title: unit.name,
        lines: [
          { text: `${content.classes[unit.class].name}, level ${unit.level}` },
          { text: `STR ${data.stats.str}   AGI ${data.stats.agi}   INT ${data.stats.int}   ALI ${data.stats.ali}` },
          { text: `${doingName(content, ask.rows(data)[unit.row])}, ${unit.actionsLeft} left` },
          ...unit.statuses.map((status) => ({ text: statusTip(status), color: C.info })),
        ],
      };
    };
    squadPanel(ui, {
      x: box.x, y: box.y, w: box.w, lane: Math.floor(box.h / 3), side: owner, prefix: side, leaderId, members: membersOn(side), tip: unitStatus, state: (id) => ({ ghostHp: field.units[id].ghost, struck: field.units[id].struck }),
      signs: (id) => (field.acting === id ? 'attack' : null),
    });
  }
  function topLine(ui) {
    const { round, rounds, order: turns } = battle() ?? last;
    last = { round, rounds, order: [] }; // for the final blow, when the rules are through
    const top = isGod ? 192 : 6;
    ui.paint((ctx) => {
      ctx.save();
      ctx.translate(0, top - 6);
      rect(ctx, 6, 6, 226, 40, C.veil);
      outline(ctx, 6, 6, 226, 40, C.edge, 0.5);
      drawLine(ctx, `Round ${Math.max(1, round)} of ${rounds}`, 12, 9, { color: C.gold });
      drawLine(ctx, 'Damage', 104, 11, { font: 'small', color: C.dim });
      drawLine(ctx, String(field.tally.left), 176, 9, { color: SIDE.player.color, align: 'right' });
      drawLine(ctx, ':', 186, 9, { color: C.dim, align: 'center' });
      drawLine(ctx, String(field.tally.right), 222, 9, { color: SIDE[input.right.side].color, align: 'right' });
      if (turns.length) drawLine(ctx, 'Next', 12, 29, { font: 'small', color: C.dim });
      turns.filter((id) => field.units[id] && !field.units[id].dead && !field.units[id].away).slice(0, 8).forEach((id, i) => {
        const unit = field.units[id];
        rect(ctx, 40 + i * 23, 23, 22, 21, SIDE[unit.palette].panel);
        rect(ctx, 40 + i * 23, 43, 22, 1, SIDE[unit.palette].color);
        mini(ctx, unit.look, 51 + i * 23, 43, { side: unit.palette, width: 22, height: 20 });
      });
      ctx.restore();
    });
    ui.tip('tally', 100, top, 132, 16, 'Damage dealt by each side, ours first. Whoever has dealt more when the rounds are over wins. Cards do not count.');
    ui.tip('order', 6, top + 16, 226, 24, 'Who acts next, from the left.');
  }

  function caption(ui) {
    const { banner } = field;
    const { x, y, w, h } = { x: 352, y: 277, w: 282, h: 36 };
    const side = banner?.side ? input[banner.side].side : 'player';
    ui.paint((ctx) => {
      rect(ctx, x + 2, y + 2, w, h, 'rgba(4,6,16,0.5)');
      rect(ctx, x, y, w, h, SIDE[side].panel);
      outline(ctx, x, y, w, h, C.ink, 1);
      outline(ctx, x + 1, y + 1, w - 2, h - 2, C.edge, 1);
      if (banner) drawLine(ctx, banner.text, x + 8, y + 11, { w: w - 16, align: 'center', color: '#ffffff' });
      else {
        const state = battle();
        const own = state?.tactics.left ?? input.left.tactic;
        icon(ctx, own, x + 8, y + 11, 16);
        drawLine(ctx, `We go for: ${{ best: 'the biggest threat', strong: 'the strongest', weak: 'the weakest', leader: 'their leader' }[own]}`, x + 30, y + 5, { w: w - 38 });
        drawLine(ctx, `They go for: ${{ best: 'the biggest threat', strong: 'the strongest', weak: 'the weakest', leader: 'our leader' }[state?.tactics.right ?? input.right.tactic]}`, x + 30, y + 20, { w: w - 38, color: C.dim });
      }
    });
  }

  function controls(ui) {
    const { battleSpeed } = app.settings;
    const over = !battle();
    const cards = session.game.cards.length;
    const done = over ? 'The battle is over.' : false;
    ui.tiles({
      x: 352, y: 333, w: 35, h: 22, above: true,
      tiles: [
        { id: 'cards', icon: 'cards', label: 'Cards', key: 'KeyC', badge: cards || null, active: menu === 'cards', disabled: done || (cards ? false : 'You have no cards.'), onClick: () => { menu = menu === 'cards' ? null : 'cards'; } },
        { id: 'tactics', icon: battle()?.tactics.left ?? 'best', label: 'Tactic', key: 'KeyG', active: menu === 'tactics', disabled: done, onClick: () => { menu = menu === 'tactics' ? null : 'tactics'; } },
        input.wild && { id: 'persuade', icon: 'cha', label: over ? 'Persuade' : `Persuade: ${ask.persuasion()} in 100`, key: 'KeyP', disabled: done || why(session.check({ type: 'persuade' })), onClick: () => order({ type: 'persuade' }) },
        { id: 'retreat', icon: 'retreat', label: 'Leave the field', key: 'KeyR', style: 'danger', disabled: done || why(session.check({ type: 'retreat' })), tip: 'The battle is lost, and everybody in the squad loses 1 charisma.', onClick: () => order({ type: 'retreat' }, SFX.back) },
        { id: 'pause', icon: paused ? 'play' : 'pause', label: paused ? 'Go on' : 'Stop', key: 'Space', active: paused, onClick: () => { paused = !paused; } },
        { id: 'speed', icon: ['play', 'fast', 'faster'][[1, 2, 4].indexOf(battleSpeed)], label: `Speed ${battleSpeed}`, key: 'KeyV', onClick() { app.settings.battleSpeed = { 1: 2, 2: 4, 4: 1 }[battleSpeed]; app.storage.saveSettings(app.settings); } },
        { id: 'skip', icon: 'right', label: 'To the end', key: 'KeyX', onClick: rush },
        { id: 'options', icon: 'options', label: 'Options', onClick: () => openOptions(app) },
      ],
    });
  }

  function cardMenu(ui) {
    const hand = [...new Set(session.game.cards)].map((id) => content.cards[id]).sort((a, b) => a.number - b.number);
    const held = (id) => session.game.cards.filter((one) => one === id).length;
    const picked = ui.recall('card', { id: null });
    if (!hand.some(({ id }) => id === picked.id)) picked.id = hand[0]?.id ?? null;
    const box = ui.window(6, 6, 402, 26 + Math.ceil(hand.length / 7) * 88, { title: 'Play a card' });
    hand.forEach((card, i) => {
      const x = box.x + 2 + (i % 7) * 54;
      const y = box.y + 2 + Math.floor(i / 7) * 88;
      ui.hot({
        id: `card:${card.id}`, x, y, w: 48, h: 80, label: card.name, sfx: SFX.tab, onClick: () => { picked.id = card.id; },
        draw(ctx, { hover, focus }) {
          smallCard(ctx, card.id, x, y, { lit: picked.id === card.id || hover || focus });
          rect(ctx, x, y + 71, 48, 9, 'rgba(10,12,24,0.75)');
          drawLine(ctx, `${numeral(card.number)}${held(card.id) > 1 ? `  x${held(card.id)}` : ''}`, x + 24, y + 71, { font: 'small', align: 'center', color: '#ffe9b0' });
        },
      });
    });
    const card = content.cards[picked.id];
    if (!card) return;
    const info = ui.window(230, 236, 404, 88, { title: card.name });
    ui.block(card.battleText, info.x + 2, info.y + 3, info.w - 118);
    ui.button({ id: 'play', x: info.x + info.w - 108, y: info.y + 2, w: 108, h: 21, label: 'Play it', style: 'primary', sfx: null, disabled: why(session.check({ type: 'playCard', cardId: card.id })), onClick: () => order({ type: 'playCard', cardId: card.id }) });
    ui.button({ id: 'cancel', x: info.x + info.w - 108, y: info.y + 27, w: 108, h: 19, label: 'Keep it', onClick: () => { menu = null; } });
  }
  function tacticMenu(ui) {
    const box = ui.window(130, 60, 278, 132, { title: 'Tactic: go for' });
    TACTICS.forEach(({ id, name, whom }, i) => {
      const y = box.y + 2 + i * 25;
      ui.hot({
        id: `tactic:${id}`, x: box.x, y, w: box.w, h: 24, label: name, key: `Digit${i + 1}`, onClick: () => (battle()?.tactics.left === id ? (menu = null) : order({ type: 'setTactic', squadId, tactic: id })),
        draw(ctx, { hover, focus }) {
          const on = battle()?.tactics.left === id;
          if (on || hover || focus) rect(ctx, box.x, y, box.w, 24, on ? C.chosen : C.panelLit);
          icon(ctx, id, box.x + 4, y + 4, 16);
          drawLine(ctx, tacticName(id), box.x + 26, y + 1);
          drawLine(ctx, `${whom}${{ strong: '; 4 less damage each way', weak: '; 4 more damage each way' }[id] ?? ''}`, box.x + 26, y + 14, { font: 'small', color: C.dim });
        },
      });
    });
  }

  return createScene(app, {
    name: 'battle',
    opaque: !hidden,
    music: input.right.units.map(({ character }) => THEIR_TUNE[character]).find(Boolean) ?? (boss ? 'battle_boss' : 'battle'),
    toasts: { top: 50 },
    enter() {
      if (fight.resumed) {
        flow.follow(fight);
        field.jump(fight.fighters, { ...battle().damage });
      }
      if (skipping) return;
      playSfx(SFX.battle);
      paintAhead();
      prepare({ fields: [wanted] }).then(() => { ground = getField(...wanted); });
      if (input.right.units.some(({ character }) => character === 'malvern')) prepare({ fields: [['pit', wanted[1]]] }); // who comes after him is fought there
      field.announce(boss ? `${input.right.name}, the commander!` : `${input.left.name} meets ${input.right.name}`);
      feed();
    },
    covered: () => { menu = null; },
    uncovered() {
      if (finished) app.scenes.pop();
      else feed();
    },
    resync() {
      const state = battle();
      if (!state || state.input.left.squadId !== squadId || state.input.seed !== input.seed) return void flow.resync();
      flow.follow(fight);
      fight.events.length = 0;
      field.jump(state.fighters, { ...state.damage });
      return undefined;
    },
    update(dt) {
      if (skipping) return void rush();
      if (!ground) return void app.warmer.run(10);
      muster += dt;
      if (app.warmer.soon && muster < MUSTER) app.warmer.run(14);
      if (paused || menu) return undefined;
      const speed = app.settings.battleSpeed;
      field.update(dt * speed);
      if (field.busy || (app.warmer.soon && muster < MUSTER)) return undefined;
      if (app.warmer.soon) app.warmer.run(1); // between two turns nobody moves
      wait += dt * speed;
      if (wait < (fight.ended ? 0.5 : 0.08)) return undefined;
      wait = 0;
      advance();
      return undefined;
    },
    back() {
      if (menu) menu = null;
      else paused = !paused;
    },
    view: () => ({ paused, menu, busy: field.busy, ended: Boolean(fight.ended), banner: field.banner?.text ?? null }),
    under(ctx) {
      if (hidden) return undefined;
      if (!ground) return void rect(ctx, 0, 0, 640, 360, '#0a0c18');
      blit(ctx, ground, 0, 0);
      field.draw(ctx);
      return undefined;
    },
    build(ui) {
      if (skipping) return;
      topLine(ui);
      panel(ui, 'left', MINE);
      panel(ui, 'right', THEIRS);
      caption(ui);
      controls(ui);
      if (paused && !menu) ui.paint((ctx) => outlined(ctx, 'Stopped', 320, 60, { align: 'center', color: C.gold }));
      if (!menu) return;
      ui.modal();
      ui.paint((ctx) => dim(ctx, 0.35));
      ui.hot({ id: 'away', x: 0, y: 0, w: 640, h: 360, label: 'Close', sfx: null, focusable: false, onClick: () => { menu = null; } });
      if (menu === 'cards') cardMenu(ui);
      else tacticMenu(ui);
    },
  });
}
