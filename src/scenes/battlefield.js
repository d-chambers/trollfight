// The moving picture of a battle. Turns battle events into timed beats: wind up, land, settle.
// It keeps its own copy of what is on screen, which always trails the simulation by at most one turn.
import { getAnim, getSprite } from '../art/index.js';
import { playSfx } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { bar, icon, outline, rect } from '../ui/paint.js';
import { drawUnit, fallenMark, leaderMark } from '../ui/parts.js';
import { drawLine, textWidth } from '../ui/text.js';
import { C, hpColor } from '../ui/theme.js';
import { STATUSES } from '../ui/words.js';

const WINDUP = 0.3;
const LAND = 0.46;
const RETURN = 0.14;
const ELEMENT_COLOR = { physical: '#f5eed0', fire: '#fdc850', frost: '#b2e2f0', storm: '#e2d6ff', earth: '#c8a95a', light: '#fff3bc', dark: '#dba6da' };
export const BAD_STATUS = new Set(['poison', 'sleep', 'stun', 'charm', 'weaken']);

/** Where a unit's feet go. Rows run away from the centre; each side's left is mirrored, as they face each other. */
function spot(side, row, col, size) {
  const across = col + (size === 2 ? 0.5 : 0);
  const lane = side === 'left' ? across : 2 - across;
  const x = 258 - row * 112 - lane * 12;
  // Far enough apart that a health bar clears the head of whoever stands in front.
  return { x: side === 'left' ? x : 640 - x, y: 176 + lane * 61 };
}

/** Conditions explained since the page opened. */
const seen = new Set();

export function createField(app, input, fighters) {
  const { content, settings } = app;
  /** @type {Record<string, any>} */
  const units = {};
  for (const side of ['left', 'right']) {
    for (const unit of input[side].units) {
      const now = fighters[unit.id];
      units[unit.id] = {
        ...unit, side, max: unit.stats.hp, size: content.classes[unit.class].size,
        row: now.row, col: now.col, hp: now.hp, ghost: now.hp, actionsLeft: now.actionsLeft,
        statuses: new Set(now.statuses.map((s) => s.status)),
        leader: input[side].leaderId === unit.id,
        anim: now.hp > 0 ? 'idle' : 'dead', since: now.hp > 0 ? 0 : 9, push: 0, tint: 0, dx: 0, dy: 0,
      };
      Object.assign(units[unit.id], spot(side, now.row, now.col, content.classes[unit.class].size));
    }
  }
  let beats = [];
  let beat = null;
  let floats = [];
  let effects = [];
  let shake = 0;
  let banner = null;
  let card = null;
  let acting = null;

  let lessons = [];
  /** Say what a condition does, the first time one is seen. */
  function explain(status) {
    if (seen.has(status)) return;
    seen.add(status);
    lessons.push({ status, left: 5 });
  }

  const pose = (unit, anim) => {
    unit.anim = anim;
    unit.since = 0;
  };
  function float(unit, text, color, { big = false, delay = 0 } = {}) {
    const stacked = floats.filter((f) => f.unit === unit && f.age < 0.25).length;
    floats.push({ unit, text, color, big, age: -delay, lift: stacked * 13 });
  }

  // ---------------------------------------------------------------- beats

  function windup(event) {
    const unit = units[event.unitId];
    const action = content.actions[event.actionId];
    return {
      time: WINDUP,
      start() {
        acting = event.unitId;
        unit.actionsLeft = event.actionsLeft;
        banner = { text: action.name, side: unit.side, age: 0 };
        pose(unit, action.anim);
        const target = units[event.targets[0]];
        // Melee steps in; everyone else leans a little.
        if (action.kind === 'melee' && target) {
          const gap = (target.size + unit.size) * 13;
          unit.goal = { x: target.x + (unit.side === 'left' ? -gap : gap) - unit.x, y: target.y - unit.y };
        } else unit.goal = { x: unit.side === 'left' ? 8 : -8, y: 0 };
      },
      tick(t) {
        const ease = t * t;
        unit.dx = unit.goal.x * ease;
        unit.dy = unit.goal.y * ease;
      },
    };
  }

  function land(events, action) {
    return {
      time: LAND,
      start() {
        let heard = false;
        const hear = (id, options) => {
          if (heard) return;
          heard = true;
          playSfx(id, options);
        };
        const swung = new Set();
        for (const event of events) {
          const unit = units[event.target ?? event.unitId];
          if (!unit) continue;
          const pan = unit.side === 'left' ? -0.3 : 0.3;
          if (event.type === 'hit') {
            unit.ghost = Math.max(unit.hp, unit.ghost);
            unit.hp = event.hpAfter;
            unit.tint = 1;
            if (unit.hp > 0) pose(unit, 'hurt');
            float(unit, `${event.amount}${event.critical ? '!' : ''}`, event.source === null && !action ? '#cce254' : ELEMENT_COLOR[event.element], { big: event.critical });
            if (event.critical) float(unit, 'Critical', C.gold);
            const heavy = event.critical || event.amount * 4 >= unit.max;
            if (heavy && settings.screenShake) shake = Math.max(shake, event.critical ? 5 : 3);
            effects.push({ id: action?.fx ?? `fx_${event.element}`, unit, age: 0 });
            if (!swung.has('hit')) playSfx(event.critical ? 'critical' : action?.sfx ?? 'melee_light', { pan });
            swung.add('hit');
          } else if (event.type === 'miss') {
            float(unit, 'Miss', C.dim);
            unit.dodge = 1;
            hear('miss', { pan });
          } else if (event.type === 'heal') {
            unit.hp = event.hpAfter;
            unit.ghost = event.hpAfter;
            float(unit, `+${event.amount}`, C.good);
            effects.push({ id: 'fx_heal', unit, age: 0 });
            hear('heal', { pan });
          } else if (event.type === 'status') {
            if (event.on) {
              unit.statuses.add(event.status);
              explain(event.status);
              float(unit, STATUSES[event.status][0], BAD_STATUS.has(event.status) ? C.bad : C.good, { delay: 0.12 });
              effects.push({ id: BAD_STATUS.has(event.status) ? 'fx_status' : 'fx_buff', unit, age: 0 });
              hear(BAD_STATUS.has(event.status) ? 'debuff' : 'buff', { pan });
            } else unit.statuses.delete(event.status);
          } else if (event.type === 'stats') {
            const up = Object.values(event.stats).reduce((sum, n) => sum + n, 0) >= 0;
            float(unit, up ? 'Stronger' : 'Weaker', up ? C.good : C.bad);
            effects.push({ id: up ? 'fx_buff' : 'fx_status', unit, age: 0 });
            hear(up ? 'buff' : 'debuff', { pan });
          } else if (event.type === 'guard') {
            float(unit, 'Steps in', C.info);
            hear('guard', { pan });
          } else if (event.type === 'death') {
            unit.hp = 0;
            unit.statuses.clear();
            pose(unit, 'dead');
            if (unit.leader) float(unit, 'Leader down', C.bad, { delay: 0.2 });
            playSfx('death', { pan });
          } else if (event.type === 'raise') {
            unit.hp = event.hpAfter;
            unit.ghost = event.hpAfter;
            pose(unit, 'idle');
            float(unit, 'Gets up', C.magic);
            effects.push({ id: 'fx_raise', unit, age: 0 });
            hear('raise_dead', { pan });
          } else if (event.type === 'skip') {
            unit.actionsLeft = Math.max(0, unit.actionsLeft - 1); // a turn lost is a turn spent
            float(unit, STATUSES[event.reason]?.[0] ?? 'Waits', C.dim);
          } else if (event.type === 'moved') {
            const from = { x: unit.x, y: unit.y };
            Object.assign(unit, { row: event.row, col: event.col }, spot(unit.side, event.row, event.col, unit.size));
            unit.slide = { x: from.x - unit.x, y: from.y - unit.y };
          }
        }
      },
      tick() {},
    };
  }

  const settle = (id) => ({
    time: RETURN,
    start() {
      units[id].from = { x: units[id].dx, y: units[id].dy };
    },
    tick(t) {
      const unit = units[id];
      unit.dx = unit.from.x * (1 - t);
      unit.dy = unit.from.y * (1 - t);
    },
    end() {
      const unit = units[id];
      unit.dx = 0;
      unit.dy = 0;
      if (unit.hp > 0) pose(unit, 'idle');
      acting = null;
      banner = null;
    },
  });

  /** Cut a run of events into beats. */
  function add(events) {
    let i = 0;
    while (i < events.length) {
      const event = events[i];
      i++;
      if (event.type === 'end' || event.type === 'tactic') continue;
      if (event.type === 'round') {
        if (event.round > 1) beats.push({ time: 0.5, start() { banner = { text: `Round ${event.round}`, side: null, age: 0 }; }, tick() {}, end() { banner = null; } });
        continue;
      }
      const turn = event.type === 'turn' ? event : null;
      const played = event.type === 'card' ? event : null;
      const group = turn || played ? [] : [event];
      while (i < events.length && !['turn', 'round', 'end', 'card', 'tactic'].includes(events[i].type)) group.push(events[i++]);
      if (turn) beats.push(windup(turn));
      if (played) {
        beats.push({
          time: 1.1,
          start() {
            card = { id: played.cardId, age: 0 };
            playSfx('card_play');
          },
          tick() {},
          end() { card = null; },
        });
      }
      if (group.length) beats.push(land(group, turn && content.actions[turn.actionId]));
      if (turn) beats.push(settle(turn.unitId));
    }
  }

  return {
    units,
    add,
    /** Words across the middle before the first blow. */
    announce(text) {
      beats.push({ time: 0.7, start() { banner = { text, side: null, age: 0 }; }, tick() {}, end() { banner = null; } });
    },
    get busy() {
      return beat !== null || beats.length > 0;
    },
    get card() {
      return card;
    },
    get acting() {
      return acting;
    },
    /** Jump to how things stand. */
    settle(state) {
      beats = [];
      beat = null;
      floats = [];
      effects = [];
      banner = null;
      card = null;
      acting = null;
      for (const unit of Object.values(units)) {
        const hp = state[unit.id];
        if (hp === undefined) continue;
        Object.assign(unit, { hp, ghost: hp, dx: 0, dy: 0, tint: 0 });
        if ((hp <= 0) !== (unit.anim === 'dead')) pose(unit, hp <= 0 ? 'dead' : 'idle');
      }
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
        beat.tick(Math.min(1, beat.age / beat.time));
        if (beat.age >= beat.time - 1e-9) {
          beat.end?.();
          beat = null;
        }
      }
      shake = Math.max(0, shake - dt * 14);
      if (banner) banner.age += dt;
      if (card) card.age += dt;
      for (const lesson of lessons) lesson.left -= dt / settings.battleSpeed;
      lessons = lessons.filter((lesson) => lesson.left > 0);
      for (const unit of Object.values(units)) {
        unit.since += dt;
        unit.tint = Math.max(0, unit.tint - dt * 5);
        unit.dodge = Math.max(0, (unit.dodge ?? 0) - dt * 3);
        unit.ghost += (unit.hp - unit.ghost) * Math.min(1, dt * 4);
        if (unit.slide) {
          unit.slide.x *= 1 - Math.min(1, dt * 8);
          unit.slide.y *= 1 - Math.min(1, dt * 8);
          if (Math.abs(unit.slide.x) + Math.abs(unit.slide.y) < 1) unit.slide = null;
        }
        if (unit.anim === 'hurt' && unit.since > 0.35) pose(unit, 'idle');
      }
      for (const f of floats) f.age += dt;
      floats = floats.filter((f) => f.age < 1);
      for (const e of effects) e.age += dt;
      effects = effects.filter((e) => e.age < 0.5);
    },

    draw(ctx, time) {
      ctx.save();
      if (shake > 0.3) ctx.translate(Math.round(Math.sin(time * 90) * shake), Math.round(Math.cos(time * 77) * shake * 0.6));
      const all = Object.values(units);
      for (const unit of all) {
        const { x, y } = place(unit);
        ctx.save();
        ctx.globalAlpha = 0.4;
        ctx.fillStyle = '#05030a';
        ctx.beginPath();
        ctx.ellipse(x, y + 1, unit.size === 2 ? 30 : 15, unit.size === 2 ? 8 : 5, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      if (acting && units[acting]) {
        const { x, y } = place(units[acting]);
        ctx.save();
        ctx.strokeStyle = C.gold;
        ctx.beginPath();
        ctx.ellipse(x, y + 1, units[acting].size === 2 ? 34 : 19, units[acting].size === 2 ? 10 : 7, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      // The dead lie under everyone else.
      for (const unit of all.sort((a, b) => (a.hp > 0) - (b.hp > 0) || a.y + a.dy - b.y - b.dy)) {
        const { x, y } = place(unit);
        const facing = unit.side === 'left' ? 'right' : 'left';
        const asleep = unit.statuses.has('sleep') || unit.statuses.has('stun');
        const options = { anim: unit.anim, time: unit.anim === 'idle' ? (asleep ? 0 : time + unit.x) : unit.since, facing, alpha: unit.hp > 0 ? 1 : Math.max(0.45, 1 - unit.since * 0.5) };
        drawUnit(ctx, unit, x, y, options);
        if (unit.tint > 0) {
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          drawUnit(ctx, unit, x, y, { ...options, alpha: unit.tint * 0.8 });
          ctx.restore();
        }
      }
      for (const unit of all) drawBars(ctx, unit);
      for (const { id, unit, age } of effects) {
        const { frames } = getAnim(id, 'idle');
        drawFrame(ctx, getSprite(id, { frame: Math.min(frames - 1, Math.floor((age / 0.5) * frames)) }), unit.x, unit.y - (unit.size === 2 ? 26 : 18), {});
      }
      for (const f of floats) drawFloat(ctx, f);
      ctx.restore();
      drawLessons(ctx);
      if (banner) drawBanner(ctx, banner);
    },
    /** For hover boxes. */
    boxOf(unit) {
      const w = unit.size === 2 ? 64 : 36;
      const h = unit.size === 2 ? 60 : 46;
      return { x: Math.round(unit.x - w / 2), y: Math.round(unit.y - h + 6), w, h };
    },
  };

  function place(unit) {
    const back = unit.side === 'left' ? -1 : 1;
    const flinch = unit.anim === 'hurt' ? Math.round(Math.max(0, 0.25 - unit.since) * 20) * back : 0;
    return {
      x: Math.round(unit.x + unit.dx + (unit.slide?.x ?? 0) + flinch + back * Math.sin((unit.dodge ?? 0) * Math.PI) * 10),
      y: Math.round(unit.y + unit.dy + (unit.slide?.y ?? 0)),
    };
  }

  function drawLessons(ctx) {
    lessons.slice(-3).forEach(({ status }, i) => {
      const [name, meaning] = STATUSES[status];
      const text = `${name}: ${meaning}.`;
      const w = textWidth(text, 'body') + 34;
      const x = Math.round(320 - w / 2);
      const y = 86 + i * 22; // in the sky, clear of everyone
      const color = BAD_STATUS.has(status) ? C.bad : C.good;
      rect(ctx, x, y, w, 20, C.ink);
      outline(ctx, x, y, w, 20, color);
      icon(ctx, status, x + 4, y + 2, 16);
      drawLine(ctx, text, x + 25, y + 5, { color: C.text });
    });
  }

  function drawBars(ctx, unit) {
    if (unit.hp <= 0 && unit.ghost < 1) {
      fallenMark(ctx, unit.x - 5, unit.y - 8, 8);
      return;
    }
    const w = unit.size === 2 ? 52 : 32;
    const x = Math.round(unit.x - w / 2);
    const y = Math.round(unit.y + 6);
    bar(ctx, x, y, w, 6, unit.hp, unit.max, hpColor(unit.hp, unit.max), { ghost: unit.ghost });
    for (let i = 0; i < unit.actionsLeft; i++) rect(ctx, x + 1 + i * 4, y + 7, 3, 2, C.gold);
    if (unit.leader) leaderMark(ctx, x - 10, y + 1);
    let left = x + w + 2;
    for (const status of unit.statuses) {
      // Good ones have a pointed frame, bad ones a square one.
      const good = !BAD_STATUS.has(status);
      rect(ctx, left, y - 6, 18, 18, C.ink);
      outline(ctx, left, y - 6, 18, 18, good ? C.good : C.bad);
      if (good) for (let i = 0; i < 3; i++) rect(ctx, left + 6 + i, y - 7 - i, 6 - i * 2, 1, C.good);
      icon(ctx, status, left + 1, y - 5, 16);
      left += 19;
    }
  }

  function drawFloat(ctx, { unit, text, color, big, age, lift }) {
    if (age < 0) return;
    const rise = Math.min(1, age * 4);
    const { x } = unit;
    const y = unit.y - (unit.size === 2 ? 60 : 44) - lift - Math.round(rise * 5 + Math.max(0, age - 0.25) * 6);
    const font = big ? 'title' : 'body';
    ctx.save();
    ctx.globalAlpha = Math.min(1, (1 - age) * 4);
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) drawLine(ctx, text, x + dx, y + dy, { font, color: C.ink, align: 'center' });
    drawLine(ctx, text, x, y, { font, color, align: 'center' });
    ctx.restore();
  }

  function drawBanner(ctx, { text, side, age }) {
    const w = textWidth(text, 'body') + 24;
    const slide = Math.round(Math.max(0, 1 - age * 8) * 12);
    const x = side === null ? 320 - w / 2 : side === 'left' ? 60 - slide : 580 - w + slide;
    rect(ctx, x, 62, w, 17, 'rgba(13,10,20,0.88)');
    rect(ctx, side === 'right' ? x + w - 3 : x, 62, 3, 17, side === null ? C.gold : side === 'left' ? C.player : C.enemy);
    drawLine(ctx, text, x + w / 2, 65, { color: C.gold, align: 'center' });
  }
}
