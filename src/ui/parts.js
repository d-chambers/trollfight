// Pieces of game information that several screens share.
import { getAnim, getPortrait, getSprite, lookOf } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { bar, frameIn, outline, rect, well } from './paint.js';
import { drawLine, lineHeight, textWidth, wrap } from './text.js';
import { C, hpColor } from './theme.js';
import { alignmentWord, ELEMENTS, signed, STATS, STATUSES } from './words.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');

/** A unit standing with its feet at (x, y). */
export function drawUnit(ctx, unit, x, y, { anim = 'idle', time = 0, facing = 'right', size = 'battle', alpha = 1, frame } = {}) {
  const { frames, fps, loop } = getAnim(unit.class, anim);
  const n = Math.floor((still.matches ? 0 : time) * fps);
  const shown = frame ?? (loop ? n % frames : Math.min(frames - 1, n));
  drawFrame(ctx, getSprite(lookOf(unit), { palette: unit.palette, anim, frame: shown, facing, size }), x, y, { alpha });
}

const heights = new Map();
/** Pixels from a standing unit's feet to the top of its head. */
function heightOf(unit) {
  const look = lookOf(unit);
  if (!heights.has(look)) {
    const canvas = Object.assign(document.createElement('canvas'), { width: 200, height: 160 });
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    drawUnit(ctx, unit, 100, 150, { frame: 0 });
    const first = ctx.getImageData(0, 0, 200, 160).data.findIndex((value, i) => i % 4 === 3 && value > 127);
    heights.set(look, first < 0 ? 0 : 150 - Math.floor(first / 800));
  }
  return heights.get(look);
}

export function drawPortrait(ctx, id, x, y, size, { palette, mood, flip } = {}) {
  well(ctx, x, y, size, size, C.shade);
  const frame = getPortrait(id, { palette, mood });
  const scale = frame.w > size - 2 ? 1 : Math.max(1, Math.floor((size - 2) / frame.w));
  frameIn(ctx, frame, x + 1, y + 1, size - 2, size - 2, { flip, scale });
  outline(ctx, x, y, size, size, C.edge);
}

export function hpBar(ui, x, y, w, now, max, { h = 5, label = false } = {}) {
  ui.bar(x, y, w, h, now, max, hpColor(now, max));
  if (label) ui.text(`${now}/${max}`, x, y + h + 1, { font: 'small', color: now > 0 ? C.dim : C.bad, w, align: 'right' });
}

/** A gauge from pale to bright, with a word and a number so it never relies on colour. */
export function alignmentGauge(ui, x, y, w, value, { label = 'Alignment' } = {}) {
  const step = lineHeight('small');
  const rounded = Math.round(value);
  ui.text(label, x, y, { font: 'small', color: C.faint, w: w * 0.45 });
  ui.text(`${alignmentWord(value)} ${rounded}`, x + w * 0.45, y, { font: 'small', color: C.dim, w: w * 0.55, align: 'right' });
  ui.paint((ctx) => {
    const top = y + step;
    rect(ctx, x, top, w, 5, C.ink);
    const colors = ['#6d7089', '#8587a0', '#887862', '#bf8e30', '#f0cf6c'];
    const part = (w - 2) / colors.length;
    colors.forEach((color, i) => rect(ctx, x + 1 + Math.round(i * part), top + 1, Math.ceil(part) - 1, 3, color));
    const at = x + 1 + Math.round(((w - 5) * rounded) / 100);
    rect(ctx, at - 1, top - 1, 5, 7, C.ink);
    rect(ctx, at, top, 3, 5, C.text);
  });
  ui.tip(`gauge:${label}:${x}:${y}`, x, y, w, step + 6, {
    title: `${label}: ${alignmentWord(value)}, ${rounded} of 100`,
    text: 'Kindly units fight better by day, grim ones by night. Towns warm to a liberator who is as kind as they are.',
  });
  return step + 8;
}

export const statTip = (key) => ({ title: STATS[key][0], text: STATS[key][2] });

/** Seven stats in two columns, with the part that comes from equipment. */
export function statBlock(ui, x, y, w, stats, base) {
  const step = lineHeight('body') + 2;
  const keys = ['str', 'vit', 'int', 'men', 'agi', 'dex'];
  const half = Math.floor((w - 10) / 2);
  keys.forEach((key, i) => {
    const left = x + (i % 2) * (half + 10);
    const top = y + Math.floor(i / 2) * step;
    ui.text(STATS[key][0], left, top + 2, { font: 'small', color: C.dim });
    ui.text(String(stats[key]), left, top, { w: half, align: 'right' });
    const extra = base ? stats[key] - base[key] : 0;
    if (extra) ui.text(signed(extra), left, top + 2, { w: half - 22, align: 'right', font: 'small', color: extra > 0 ? C.good : C.bad });
    ui.tip(`stat:${key}:${left}:${top}`, left, top, half, step, statTip(key));
  });
  return 3 * step;
}

export function actionTip(content, { action, count }) {
  const def = content.actions[action];
  if (!def) return action;
  const area = { one: 'one target', row: 'a whole row', column: 'a whole file', all: 'everyone', self: 'itself' }[def.area];
  const reach = {
    melee: 'Weaker against anyone standing behind a squadmate.', ranged: 'Reaches over the front row.', magic: 'Magic. Reaches over the front row.',
    status: 'Magic. Reaches over the front row.', raise: 'Raises a fallen squadmate, or strikes if nobody has fallen.',
  }[def.kind];
  return {
    title: `${def.name}, ${count} ${count === 1 ? 'time' : 'times'} per battle`,
    lines: [
      { text: `${ELEMENTS[def.element]}, ${def.target === 'ally' ? 'helps' : 'hits'} ${area}` },
      reach && { text: reach },
      def.power > 0 && { text: `Power ${def.power}, accuracy ${def.accuracy}%` },
      def.status && { text: `${STATUSES[def.status][0]}: ${STATUSES[def.status][1]}${def.statusChance ? ` (${def.statusChance}%)` : ''}` },
    ],
  };
}

/** What the unit does from each row. `current` marks where it stands. */
export function rowActions(ui, content, x, y, w, rows, current = -1) {
  const step = lineHeight('body') + 5;
  ['Front', 'Middle', 'Back'].forEach((name, row) => {
    const top = y + row * step;
    const entry = rows[row];
    const def = content.actions[entry.action];
    const here = row === current;
    ui.paint((ctx) => {
      rect(ctx, x, top, w, step - 1, here ? C.panelLit : C.shade);
      if (here) for (let i = 0; i < 4; i++) rect(ctx, x + 2 + i, top + 3 + i, 1, 7 - i * 2, C.gold);
    });
    ui.text(name, x + 9, top + 3, { color: here ? C.gold : C.dim, w: 44 });
    ui.text(def?.name ?? entry.action, x + 54, top + 3, { w: w - 92 });
    ui.text(entry.count === 1 ? '1 turn' : `${entry.count} turns`, x + w - 38, top + 5, { font: 'small', w: 34, align: 'right', color: entry.count ? C.gold : C.faint });
    ui.tip(`action:${x}:${top}`, x, top, w, step - 1, () => actionTip(content, entry));
  });
  return 3 * step;
}

/** Lines explaining a unit, for tooltips. */
export function unitTip(app, unit) {
  const { content, ask } = app;
  const stats = ask.stats(unit.id);
  const cls = content.classes[unit.class];
  return {
    title: unit.name,
    lines: [
      { text: `${cls.name}, level ${unit.level}` },
      { text: unit.hp > 0 ? `Health ${unit.hp} of ${stats.hp}` : `Fallen. ${ask.wayBack()}`.trim(), color: unit.hp > 0 ? undefined : C.bad },
      { text: `STR ${stats.str}  VIT ${stats.vit}  INT ${stats.int}` },
      { text: `MEN ${stats.men}  AGI ${stats.agi}  DEX ${stats.dex}` },
      { text: `${alignmentWord(unit.alignment)} ${Math.round(unit.alignment)}, charisma ${Math.round(unit.charisma)}` },
    ],
  };
}

/** Cross over a fallen unit, so death does not depend on tint. */
export function fallenMark(ctx, x, y, size = 9) {
  for (let i = 0; i < size; i++) {
    rect(ctx, x + i, y + i, 2, 2, C.bad);
    rect(ctx, x + size - 1 - i, y + i, 2, 2, C.bad);
  }
}

/** A small crown over whoever leads. */
export function leaderMark(ctx, x, y) {
  ['#..#..#', '##.#.##', '#######', '.#####.'].forEach((line, j) => [...line].forEach((c, i) => c === '#' && rect(ctx, x + i, y + j, 1, 1, C.gold)));
}

/** An arrow up on a plate: this troll can take up a better trade. */
export function risingMark(ctx, x, y) {
  rect(ctx, x, y, 9, 9, C.ink);
  ['...#...', '..###..', '.#####.', '..###..', '..###..'].forEach((line, j) => [...line].forEach((c, i) => c === '#' && rect(ctx, x + 1 + i, y + 2 + j, 1, 1, C.gold)));
}

/** Who stands in a formation cell: name on top, gold and crowned for the leader; level and health below. */
function nameplate(ctx, unit, left, top, w, ch, max, leads) {
  const name = textWidth(unit.name, 'small') <= w - (leads ? 14 : 6) ? unit.name : unit.name.split(' ')[0];
  // The crown gives way to a long name, and hangs below it.
  const below = leads && textWidth(name, 'small') > w - 14;
  const room = w - (leads && !below ? 14 : 6);
  const rows = wrap(name, 'small', room); // only a word of very wide letters needs a second
  rect(ctx, left + 1, top + 1, w - 2, 1 + rows.length * 9, leads ? '#7a4f14' : 'rgba(13,10,20,0.78)');
  if (leads) leaderMark(ctx, left + 3, top + (below ? 4 + rows.length * 9 : 4));
  rows.forEach((row, i) => drawLine(ctx, row, left + (leads && !below ? 11 : 3), top + 2 + i * 9, { font: 'small', color: leads ? '#ffe9a8' : C.text, align: 'center', w: room }));
  rect(ctx, left + 1, top + ch - 17, w - 2, 10, 'rgba(13,10,20,0.78)');
  drawLine(ctx, `Lv${unit.level}`, left + 3, top + ch - 16, { font: 'small', color: C.dim });
  drawLine(ctx, unit.hp > 0 ? `${unit.hp}/${max}` : 'Fallen', left + w - 3, top + ch - 16, { font: 'small', color: unit.hp > 0 ? C.text : C.bad, align: 'right' });
}

/**
 * The 3x3 grid as the squad sees it, front row on top. With `edit`, units can be dragged and cells clicked.
 * @param {{members: any[], unitOf: (id: string) => any, leaderId: string, selected?: string|null, edit?: any, cell?: [number, number], prefix?: string}} options
 */
export function formation(ui, app, x, y, { members, unitOf, leaderId, selected, edit, cell = [66, 60], prefix = 'cell', onPick }) {
  const [cw, ch] = cell;
  const sizeOf = (unit) => app.content.classes[unit.class].size;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 3; col++) {
      const left = x + col * cw;
      const top = y + row * ch;
      const occupant = members.find((m) => m.row === row && (m.col === col || (m.col + 1 === col && sizeOf(unitOf(m.unitId)) === 2)));
      const plate = (ctx, look = {}) => {
        rect(ctx, left, top, cw - 2, ch - 2, C.ink);
        rect(ctx, left + 1, top + 1, cw - 4, ch - 4, look.drop === true ? '#30553c' : typeof look.drop === 'string' ? '#5e1c22' : look.hover && edit ? C.panelLit : row === 0 ? '#2c2740' : row === 1 ? '#262236' : '#201c2d');
        if (!occupant && edit) {
          rect(ctx, left + cw / 2 - 4, top + ch / 2 - 1, 6, 1, C.faint);
          rect(ctx, left + cw / 2 - 2, top + ch / 2 - 3, 1, 5, C.faint);
        }
      };
      if (!edit) ui.paint(plate);
      else if (!occupant) {
        ui.hot({
          id: `${prefix}:${row}:${col}`, x: left, y: top, w: cw - 2, h: ch - 2, label: `${['front', 'middle', 'back'][row]} ${col + 1}`,
          draw: plate, tip: edit.emptyTip?.(row, col), onClick: () => edit.onCell(row, col),
          drop: (payload) => edit.drop(payload, row, col), onDrop: (payload) => edit.onDrop(payload, row, col),
        });
      } else ui.paint(plate);
    }
  }
  for (const member of members) {
    const unit = unitOf(member.unitId);
    const large = sizeOf(unit) === 2;
    const left = x + member.col * cw;
    const top = y + member.row * ch;
    const w = cw * (large ? 2 : 1) - 2;
    const max = app.ask.stats(unit.id).hp;
    const draw = (ctx, look = {}) => {
      const on = selected === unit.id;
      rect(ctx, left + 1, top + 1, w - 2, ch - 4, look.drop === true ? '#30553c' : typeof look.drop === 'string' ? '#5e1c22' : on ? '#53331a' : look.hover ? C.panelLit : ['#2c2740', '#262236', '#201c2d'][member.row]);
      ctx.save();
      ctx.beginPath();
      ctx.rect(left + 1, top + 1, w - 2, ch - 4);
      ctx.clip();
      // Someone too tall for the cell shows head and shoulders rather than boots.
      drawUnit(ctx, unit, left + w / 2, top + (unit.hp > 0 ? Math.max(ch - 13, 12 + heightOf(unit)) : ch - 13), { time: ui.time + member.col * 0.3, anim: unit.hp > 0 ? 'idle' : 'dead', alpha: unit.hp > 0 ? 1 : 0.6 });
      ctx.restore();
      nameplate(ctx, unit, left, top, w, ch, max, unit.id === leaderId);
      if (on) outline(ctx, left, top, w, ch - 2, C.edgeLit);
      bar(ctx, left + 2, top + ch - 7, w - 4, 4, unit.hp, max, hpColor(unit.hp, max));
      if (unit.hp <= 0) fallenMark(ctx, left + w / 2 - 6, top + 18, 11);
      else if (edit && app.ask.rising().includes(unit.id)) risingMark(ctx, left + w - 11, top + 13);
    };
    const common = { id: `unit:${unit.id}`, x: left, y: top, w, h: ch - 2, label: unit.name, tip: () => unitTip(app, unit), draw };
    if (edit) {
      ui.hot({
        ...common, onClick: () => edit.onUnit(unit.id), onRight: edit.onInspect && (() => edit.onInspect(unit.id)),
        drag: () => ({ unitId: unit.id }), ghost: unitGhost(app, unit),
        drop: (payload) => edit.drop(payload, member.row, member.col), onDrop: (payload) => edit.onDrop(payload, member.row, member.col),
      });
    } else ui.hot({ ...common, passive: !onPick, onClick: onPick && (() => onPick(unit.id)) });
  }
}

export const unitGhost = (app, unit) => (ctx, x, y) => drawUnit(ctx, unit, x, y + 18, { alpha: 0.85 });

/** Name, class, level and health in one row, with a small sprite. */
export function unitRow(ui, app, unit, x, y, w, h, { selected, right, ...spec } = {}) {
  const cls = app.content.classes[unit.class];
  const max = app.ask.stats(unit.id).hp;
  ui.hot({
    label: unit.name, tip: () => unitTip(app, unit), ...spec, x, y, w, h: h - 1,
    draw(ctx, look) {
      rect(ctx, x, y, w, h - 1, selected ? '#53331a' : look.drop === true ? '#30553c' : look.hover ? C.panelLit : C.panel);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h - 1);
      ctx.clip();
      drawUnit(ctx, unit, x + 14, y + h - 4, { size: 'map', time: look.hover ? ui.time : 0, alpha: unit.hp > 0 ? 1 : 0.5 });
      ctx.restore();
      if (unit.hp <= 0) fallenMark(ctx, x + 9, y + 6, 10);
      else if (app.ask.rising().includes(unit.id)) risingMark(ctx, x + w - 56, y + 1 + lineHeight('body'));
      const color = look.disabled ? C.faint : C.text;
      const tail = right ? textWidth(right, 'small') + 6 : 0;
      drawLine(ctx, unit.name, x + 30, y + 2, { color, w: w - 34 - tail });
      drawLine(ctx, `${cls.name} Lv ${unit.level}`, x + 30, y + 2 + lineHeight('body'), { font: 'small', color: C.dim, w: w - 34 - 46 });
      if (right) drawLine(ctx, right, x + w - tail, y + 3, { font: 'small', color: C.gold });
      bar(ctx, x + w - 44, y + 4 + lineHeight('body'), 40, 5, unit.hp, max, hpColor(unit.hp, max));
      if (selected) outline(ctx, x, y, w, h - 1, C.edgeLit);
    },
  });
}

/** Gold and reputation, for the top right of any screen. Returns the width used. */
export function purse(ui, app, right, y) {
  const { gold } = app.session.game;
  const text = String(gold);
  const w = textWidth(text, 'body') + 20;
  ui.icon('gold', right - w, y - 2, { size: 16 });
  ui.text(text, right - w + 19, y + 1, { color: C.gold });
  ui.tip('purse', right - w, y - 2, w, 16, { title: `${gold} gold`, text: 'Pays for deploying squads, hiring and supplies. Towns you hold pay you every day.' });
  return w;
}
