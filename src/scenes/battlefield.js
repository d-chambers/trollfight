// The moving picture of a battle. Turns battle events into timed beats: wind up, land, settle.
// It keeps its own copy of what is on screen, which trails the rules by at most one turn.
import { fieldSpot, getAnim, getSprite } from '../art/index.js';
import { playSfx } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { lookId } from '../ui/figure.js';
import { faded, icon, outlined, rect } from '../ui/paint.js';
import { standsAt } from '../ui/rows.js';
import { SFX } from '../ui/sound.js';
import { bigCard } from '../ui/tarot.js';
import { C } from '../ui/theme.js';
import { STATUSES } from '../ui/words.js';

const WINDUP = 0.3; // the moment a blow falls in the drawings
const LAND = 0.5;
const RETURN = 0.18;
const COLOR = { physical: '#ffffff', fire: '#ffc060', ice: '#a8e8ff', lightning: '#fff08a', dark: '#e0a8ff', holy: '#fff6c4' };
const GOOD = new Set(['kissed']);
/** Kinds of action that need the attacker beside the target. */
const CLOSE = new Set(['blow', 'halve', 'strike', 'petrify']);

/** The god below is three fighters in one body: no part of it leaves the others. */
const isRooted = (unit) => unit.class.startsWith('dark_god');

/** `time` is the light of the ground: day, dusk or night. */
export function createField(app, input, fighters, time = 'day') {
  const { content } = app;
  /** @type {Record<string, any>} */
  const units = {};
  const spotOf = (unit) => {
    const mates = input[unit.side].units.filter(({ id }) => id !== unit.id).map(({ id, class: kind }) => ({ row: units[id]?.row ?? fighters[id].row, col: units[id]?.col ?? fighters[id].col, large: content.classes[kind].size === 'L' }));
    return fieldSpot(unit.owner, unit.row, standsAt(unit, mates), false, unit.large || mates.some(({ large }) => large));
  };
  for (const side of ['left', 'right']) {
    for (const unit of input[side].units) {
      const now = fighters[unit.id];
      const cls = content.classes[unit.class];
      const one = {
        id: unit.id, name: unit.name, level: unit.level, class: unit.class, side, owner: side === 'left' ? 'player' : 'enemy', palette: input[side].side, look: lookId(unit), large: cls.size === 'L', undead: Boolean(cls.undead),
        row: now.row, col: now.col, hp: now.hp, ghost: now.hp, max: unit.stats.hp, dead: now.dead, away: now.away, statuses: [...now.statuses], actionsLeft: now.actionsLeft,
        anim: 'idle', since: Math.random() * 2, shade: now.dead || now.away ? 0 : 1, struck: 0, dx: 0, dy: 0,
      };
      units[unit.id] = Object.assign(one, { spot: spotOf(one) });
    }
  }
  let beats = [];
  let beat = null;
  let floats = [];
  let effects = [];
  let banner = null;
  let card = null;
  let acting = null;
  let tally = { left: 0, right: 0 }; // damage of the blows that have landed
  let dark = 0; // the floor darkens for magic
  let wantDark = 0;

  const pose = (unit, anim) => Object.assign(unit, { anim, since: 0 });
  function float(unit, text, color, delay = 0) {
    const stacked = floats.filter((f) => f.unit === unit && f.age < 0.3).length;
    floats.push({ unit, text, color, age: -delay, lift: stacked * 13 });
  }

  // ---------------------------------------------------------------- beats

  function windup(event) {
    const unit = units[event.unitId];
    const action = content.actions[event.actionId];
    const isClose = CLOSE.has(action.type) && !isRooted(unit);
    return {
      time: isClose ? WINDUP + 0.12 : WINDUP,
      start() {
        acting = event.unitId;
        unit.actionsLeft = event.actionsLeft;
        if (action.type !== 'blow') banner = { text: action.name, side: unit.side };
        if (action.anim === 'cast') wantDark = 0.45;
        if (input[unit.side].boss && unit.id === input[unit.side].leaderId && !CLOSE.has(action.type)) playSfx(SFX.special);
        const target = units[event.targets[0]];
        unit.goal = isRooted(unit) ? { x: 0, y: 0 } : { x: unit.side === 'left' ? -5 : 5, y: unit.side === 'left' ? -3 : 3 };
        if (isClose && target) {
          const reach = target.large || unit.large ? 38 : 26;
          const back = unit.side === 'left' ? 1 : -1;
          unit.goal = { x: target.spot.x + back * reach - unit.spot.x, y: target.spot.y + back * reach * 0.55 - unit.spot.y };
        }
        pose(unit, isClose ? 'walk' : action.anim);
        unit.next = isClose ? action.anim : null;
      },
      tick(t) {
        const ease = isClose ? Math.min(1, t * 1.35) : t;
        unit.dx = unit.goal.x * ease;
        unit.dy = unit.goal.y * ease;
        if (unit.next && t > 0.45) {
          pose(unit, unit.next);
          unit.since = 0.12;
          unit.next = null;
        }
      },
    };
  }

  const heard = new Set();
  const hear = (id, side) => {
    if (heard.has(id)) return;
    heard.add(id);
    playSfx(id, { pan: side === 'left' ? 0.3 : -0.3 });
  };
  const react = {
    hit(event, unit, action) {
      unit.ghost = Math.max(unit.hp, unit.ghost);
      unit.hp = event.hpAfter;
      unit.struck = 1;
      if (!unit.dead) pose(unit, 'hurt');
      float(unit, String(event.amount), COLOR[event.element]);
      effects.push({ id: action?.fx ?? `fx_${event.element}`, unit, age: 0 });
      hear(action?.sfx ?? { fire: 'fire', ice: 'ice', lightning: 'lightning', dark: 'dark', holy: 'holy' }[event.element] ?? 'blunt', unit.side);
    },
    miss(event, unit) {
      float(unit, { dodged: 'Miss', undead: 'No harm', warded: 'Warded' }[event.reason], '#dfe6ff');
      hear(event.reason === 'dodged' ? 'miss' : 'guard', unit.side);
    },
    recoil(event, unit) {
      unit.hp = event.hpAfter;
      unit.struck = 1;
      float(unit, String(event.amount), '#ffb0a0');
    },
    heal(event, unit) {
      unit.hp = event.hpAfter;
      unit.ghost = event.hpAfter;
      float(unit, `+${event.amount}`, C.good);
      effects.push({ id: 'fx_heal', unit, age: 0 });
      hear('heal', unit.side);
    },
    status(event, unit) {
      unit.statuses = unit.statuses.filter((status) => status !== event.status);
      if (!event.on) return;
      unit.statuses.push(event.status);
      const isGood = GOOD.has(event.status);
      float(unit, STATUSES[event.status][0], isGood ? C.good : '#ffd0a0');
      effects.push({ id: isGood ? 'fx_buff' : 'fx_status', unit, age: 0 });
      hear(isGood ? 'buff' : event.status === 'stun' ? 'stun' : event.status === 'charm' ? 'charm' : 'debuff', unit.side);
    },
    bitten: (_, unit) => float(unit, 'Bitten', '#e0a8ff', 0.2),
    death(_, unit) {
      Object.assign(unit, { dead: true, hp: 0, statuses: [] });
      pose(unit, 'dead');
      if (unit.id === input[unit.side].leaderId) float(unit, 'Leader down', C.hpLow, 0.25);
      hear('death', unit.side);
    },
    away(_, unit) {
      unit.away = true;
      float(unit, 'Leaves', '#dfe6ff');
    },
    moved(event, unit) {
      Object.assign(unit, { row: event.row, col: event.col });
      // Whoever shares the old or the new row may have to move over as well.
      for (const other of Object.values(units).filter(({ side }) => side === unit.side)) {
        const from = other.spot;
        other.spot = spotOf(other);
        if (from.x !== other.spot.x || from.y !== other.spot.y) other.slide = { x: from.x - other.spot.x + (other.slide?.x ?? 0), y: from.y - other.spot.y + (other.slide?.y ?? 0) };
      }
    },
    skip: (_, unit) => float(unit, 'Waits', '#dfe6ff'),
    persuade(event, unit) {
      float(unit, event.success ? 'Listens!' : 'Will not listen', event.success ? C.good : C.bad);
      hear(event.success ? 'charm' : 'ui_error', unit.side);
    },
  };
  const land = (events, action, damage) => ({
    time: LAND,
    start() {
      if (damage) tally = damage;
      heard.clear();
      for (const event of events) {
        const unit = units[event.target ?? event.unitId];
        if (unit) react[event.type]?.(event, unit, action);
      }
    },
  });
  const settle = (id) => ({
    time: RETURN,
    start() {
      const unit = units[id];
      unit.from = { x: unit.dx, y: unit.dy };
      if (!unit.dead && Math.abs(unit.dx) > 12) pose(unit, 'walk');
      wantDark = 0;
    },
    tick(t) {
      const unit = units[id];
      unit.dx = unit.from.x * (1 - t);
      unit.dy = unit.from.y * (1 - t);
    },
    end() {
      const unit = units[id];
      Object.assign(unit, { dx: 0, dy: 0 });
      if (!unit.dead) pose(unit, 'idle');
      acting = null;
      banner = null;
    },
  });
  const showCard = ({ cardId }) => ({
    time: 1.3,
    start() {
      card = { def: content.cards[cardId], age: 0 };
      wantDark = 0.6;
      playSfx('card_play');
    },
    end() {
      card = null;
      wantDark = 0;
    },
  });

  const ALONE = new Set(['turn', 'round', 'end', 'card', 'tactic', 'persuade']);
  return {
    units,
    /** Cuts the events of one turn into beats. `after` is how the fighters stand then, because cards change who may still act; `damage` is the score. */
    add(events, after, damage) {
      for (let i = 0; i < events.length;) {
        const event = events[i++];
        if (event.type === 'round') {
          if (event.round > 1) beats.push({ time: 0.45, start() { banner = { text: `Round ${event.round}`, side: null }; }, end() { banner = null; } });
          continue;
        }
        if (event.type === 'end' || event.type === 'tactic') continue;
        const group = ['turn', 'card'].includes(event.type) ? [] : [event];
        while (i < events.length && !ALONE.has(events[i].type)) group.push(events[i++]);
        if (event.type === 'turn') beats.push(windup(event));
        if (event.type === 'card') beats.push(showCard(event));
        if (group.length) beats.push(land(group, event.type === 'turn' && content.actions[event.actionId], damage));
        if (event.type === 'turn') beats.push(settle(event.unitId));
      }
      if (!after) return;
      const left = Object.entries(after).map(([id, { actionsLeft }]) => [id, actionsLeft]);
      beats.push({ time: 0, start() { for (const [id, n] of left) if (units[id]) units[id].actionsLeft = n; } });
    },
    announce(text) {
      beats.push({ time: 0.8, start() { banner = { text, side: null }; }, end() { banner = null; } });
    },
    get busy() {
      return beat !== null || beats.length > 0;
    },
    get banner() {
      return banner;
    },
    get tally() {
      return tally;
    },
    get acting() {
      return acting;
    },
    /** Jumps to how things stand. @param {Record<string, any>} state fighters by id */
    jump(state, damage) {
      tally = damage;
      [beats, floats, effects] = [[], [], []];
      [beat, banner, card, acting, wantDark] = [null, null, null, null, 0];
      for (const unit of Object.values(units)) {
        const now = state[unit.id];
        if (!now) continue;
        Object.assign(unit, { row: now.row, col: now.col, hp: now.hp, ghost: now.hp, dead: now.dead, away: now.away, statuses: [...now.statuses], actionsLeft: now.actionsLeft, dx: 0, dy: 0, shade: now.dead || now.away ? 0 : 1 });
        pose(unit, now.dead ? 'dead' : 'idle');
      }
      for (const unit of Object.values(units)) unit.spot = spotOf(unit);
    },
    update(dt) {
      for (let left = dt; left > 0;) {
        if (!beat) {
          if (!beats.length) break;
          beat = { ...beats.shift(), age: 0 };
          beat.start();
        }
        const used = Math.min(left, beat.time - beat.age);
        beat.age += used;
        left -= used;
        beat.tick?.(Math.min(1, beat.age / beat.time));
        if (beat.age >= beat.time - 1e-9) {
          beat.end?.();
          beat = null;
        }
      }
      dark += (wantDark - dark) * Math.min(1, dt * 8);
      if (card) card.age += dt;
      for (const unit of Object.values(units)) {
        unit.since += dt;
        unit.struck = Math.max(0, unit.struck - dt * 5);
        unit.ghost += (unit.hp - unit.ghost) * Math.min(1, dt * 4);
        if ((unit.dead && unit.since > 0.7) || unit.away) unit.shade = Math.max(0, unit.shade - dt * 2);
        if (unit.slide) {
          unit.slide.x *= 1 - Math.min(1, dt * 7);
          unit.slide.y *= 1 - Math.min(1, dt * 7);
          if (Math.abs(unit.slide.x) + Math.abs(unit.slide.y) < 1) unit.slide = null;
        }
        if (unit.anim === 'hurt' && unit.since > 0.4) pose(unit, 'idle');
      }
      for (const f of floats) f.age += dt;
      floats = floats.filter((f) => f.age < 1.1);
      for (const e of effects) e.age += dt;
      effects = effects.filter((e) => e.age < 0.5);
    },

    draw(ctx) {
      if (dark > 0.01) rect(ctx, 0, 0, 640, 360, `rgba(4,6,26,${dark})`);
      const at = (unit) => ({ x: unit.spot.x + unit.dx + (unit.slide?.x ?? 0), y: unit.spot.y + unit.dy + (unit.slide?.y ?? 0) });
      const all = Object.values(units).filter(({ shade }) => shade > 0).sort((a, b) => at(a).y - at(b).y);
      for (const unit of all) {
        const { x, y } = at(unit);
        ctx.beginPath();
        ctx.ellipse(x, y, unit.large ? 27 : 14, unit.large ? 9 : 5.5, 0, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(6,8,24,${0.42 * unit.shade})`;
        if (!isRooted(unit)) ctx.fill(); // that one has a shadow of its own
        if (unit.id !== acting) continue;
        ctx.strokeStyle = C.gold;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
      for (const unit of all) {
        const { x, y } = at(unit);
        const { frames, fps, loop } = getAnim(unit.look, unit.anim);
        const n = Math.floor(unit.since * fps);
        const frozen = unit.statuses.includes('petrify') || unit.statuses.includes('sleep') || unit.statuses.includes('stun');
        const frame = frozen && unit.anim === 'idle' ? 0 : loop ? n % frames : Math.min(frames - 1, n);
        const picture = getSprite(unit.look, { side: unit.palette, facing: unit.side === 'left' ? 'back' : 'front', anim: unit.anim, frame, time });
        const shaken = unit.struck > 0.2 ? Math.sin(unit.struck * 40) * 2 : 0;
        // Whoever stands behind a comrade, one of them a large beast, is a little darker, so that the two stay two
        const covered = all.some((other) => other !== unit && other.side === unit.side && (other.large || unit.large) && at(other).y > y && at(other).y - y < 70 && Math.abs(at(other).x - x) < 80);
        ctx.save();
        if (unit.statuses.includes('petrify')) ctx.filter = 'grayscale(1) brightness(0.85)';
        else if (unit.struck > 0.55) ctx.filter = 'brightness(1.9)';
        else if (covered) ctx.filter = 'brightness(0.84)';
        drawFrame(ctx, picture, x + shaken, y, { alpha: unit.shade });
        ctx.restore();
      }
      for (const { id, unit, age } of effects) {
        const { fps, frames } = getAnim(id, 'fx');
        const { x, y } = at(unit);
        drawFrame(ctx, getSprite(id, { frame: Math.min(frames - 1, Math.floor(age * fps)) }), x, y - (unit.large ? 28 : 20), { scale: unit.large ? 1.4 : 1 });
      }
      for (const unit of all) {
        if (unit.dead) continue;
        const { x, y } = at(unit);
        const top = y - (unit.large ? 84 : 58);
        unit.statuses.forEach((status, i) => icon(ctx, status, x - unit.statuses.length * 7 + i * 14, top - 6, 14));
      }
      for (const { unit, text, color, age, lift } of floats) {
        if (age < 0) continue;
        const { x, y } = at(unit);
        const hop = age < 0.25 ? Math.sin((age / 0.25) * Math.PI) * 8 : 0;
        faded(ctx, Math.min(1, (1.1 - age) * 4), () => outlined(ctx, text, x, y - (unit.large ? 78 : 60) - hop - lift - age * 5, { align: 'center', color }));
      }
      if (card) {
        const turn = Math.min(1, card.age * 2.4);
        faded(ctx, Math.min(1, (1.3 - card.age) * 5), () => bigCard(ctx, card.def, 266, 60, { turn, lit: turn >= 1 }));
      }
    },
  };
}
