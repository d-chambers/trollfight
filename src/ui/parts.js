// Pieces of game information that several screens share.
import { crownMark, figure, mini } from './figure.js';
import { bar, icon, outline, rect } from './paint.js';
import { freePlaces, seatOf } from './rows.js';
import { drawLine, lineHeight, textWidth } from './text.js';
import { C, hpColor, SIDE } from './theme.js';
import { ELEMENTS, MOVES, plural, ROWS, signed, STATS, STATUSES } from './words.js';

export const statTip = (key) => ({ title: STATS[key][0], text: STATS[key][2] });

/** Lines about a unit, for tooltips. */
export function unitTip(app, unit) {
  const stats = app.ask.stats(unit.id);
  const form = app.ask.formOf(unit);
  return {
    title: unit.name,
    lines: [
      { text: `${form.name}, level ${unit.level}${form.size === 'L' ? ', large' : ''}` },
      { text: unit.dead ? 'Fallen' : form.undead ? 'Undead: only holy power ends it' : `HP ${unit.hp} of ${stats.hp}`, color: unit.dead ? C.bad : undefined },
      { text: `STR ${stats.str}   AGI ${stats.agi}   INT ${stats.int}` },
      { text: `CHA ${stats.cha}   ALI ${stats.ali}   LUK ${stats.luk}` },
      unit.equip && { text: app.content.items[unit.equip].name, color: C.info },
    ],
  };
}

/** What somebody does in a row, in words: most do one thing, some one after another, or one of several by chance. */
export const doingName = (content, { action, turns }) => {
  const names = (ids) => [...new Set(ids.map((id) => content.actions[id].name))].join(' or ');
  return turns ? turns.map(names).join(', then ') : content.actions[action].name;
};

/** What a row's actions do, for tooltips. */
function actionTip(content, entry) {
  const { action, turns, count } = entry;
  if (turns?.flat().length > 1) {
    const ids = [...new Set(turns.flat())];
    return {
      title: `${plural(count, 'action')} a battle`,
      lines: [{ text: turns.length > 1 ? 'One after another:' : 'Every time one of these, by chance:' }, ...ids.map((id) => ({ text: `${content.actions[id].name}: ${kindOf(content.actions[id])}` }))],
    };
  }
  const def = content.actions[turns?.[0][0] ?? action];
  return { title: `${def.name}, ${count} a battle`, lines: [{ text: kindOf(def) }, { text: reachOf(def) }] };
}
const kindOf = (def) => `${def.elements.map((id) => ELEMENTS[id]).join(' or ')}, ${def.all ? 'everybody' : 'one target'}`;
function reachOf(def) {
  return {
    blow: 'Reaches the front row first.', halve: 'Takes half of what the target has left. Reaches the front row first.', petrify: 'Turns to stone. Reaches the front row first.',
    special: 'Reaches anyone, with strength.', magic: 'Reaches anyone, with intelligence.', drain: 'Reaches anyone, and heals the user by as much.', stun: 'Stuns. Reaches anyone.', charm: 'Charms. Reaches anyone.',
    strike: 'Reaches anyone and does half as much again, but hurts the user.', heal: 'Heals the most wounded friend, or burns the undead.', kiss: 'Makes a friend\'s blows stronger.', none: 'Does nothing.',
  }[def.type];
}

/** What a unit does in each row; `current` is where it stands. */
export function rowActions(ui, app, x, y, w, rows, current = -1) {
  rows.forEach((entry, row) => {
    const top = y + row * 19;
    const def = app.content.actions[entry.action];
    ui.paint((ctx) => {
      rect(ctx, x, top, w, 18, row === current ? C.panelLit : C.shade);
      icon(ctx, def.elements.length > 1 ? 'magic' : def.type === 'heal' ? 'heal' : def.elements[0], x + 66, top + 2, 14);
    });
    ui.text(ROWS[row], x + 5, top + 3, { color: row === current ? C.gold : C.label, w: 60 });
    ui.paint((ctx) => drawLine(ctx, doingName(app.content, entry), x + 84, top + 3, { w: w - 116 }));
    ui.text(`x${entry.count}`, x + w - 28, top + 3, { w: 24, align: 'right', color: entry.count ? C.gold : C.faint });
    ui.tip(`action:${x}:${top}`, x, top, w, 18, () => actionTip(app.content, entry));
  });
  return rows.length * 19;
}

const FULL = 'A squad has five places, and a large unit takes two of them.';
/** The members of a squad as `squadPanel` wants them. */
export const membersOf = (app, squadId) => {
  const { ask } = app;
  return ask.squadData(squadId).members.map(({ unitId, row, col }) => {
    const unit = ask.unit(unitId);
    const form = ask.formOf(unit);
    return { id: unitId, name: unit.name, level: unit.level, look: ask.look(unit), undead: Boolean(form.undead), large: form.size === 'L', row, col, hp: unit.hp, max: unit.stats.hp, dead: unit.dead, statuses: [] };
  });
};

/** Where a cell lies in a panel, turned as the side stands on the field: our front row is on the left, theirs on the right. */
function cellBox({ x, y, w, lane, side }, row, col, size = 1) {
  const wide = (w - 2) / 2;
  const mirrored = side === 'enemy' || side === 'neutral';
  const isLeft = mirrored ? row === 1 : row === 0;
  return { x: isLeft ? x : x + wide + 2, y: y + (mirrored ? col : 3 - col - size) * lane, w: wide, h: lane * size - 1 };
}
/** How much of a place the gap between two large units takes while a squad is put in order: somebody small fits in there. */
const GAP = 0.5;
/** Two large ones in a row with nobody between them. */
const isOpenPair = (row, members) => members.filter((m) => m.row === row && m.large).length === 2 && !members.some((m) => m.row === row && !m.large);
function memberBox(at, member, members, isEdited) {
  const { from, size } = seatOf(member, members);
  if (isEdited && isOpenPair(member.row, members)) return cellBox(at, member.row, member.col * (size + GAP / 2), size - GAP / 2);
  return cellBox(at, member.row, from, size);
}

function plate(ctx, box, member, { side, leaderId, selected, sign, look = {}, ghostHp, struck }) {
  const { x, y, w, h } = box;
  const { deep, lit } = SIDE[side];
  rect(ctx, x, y, w, h, look.drop === true ? '#2f7a4a' : typeof look.drop === 'string' ? '#8a2a2a' : selected ? C.chosen : look.hover ? lit : deep);
  outline(ctx, x, y, w, h, selected ? C.edgeLit : C.ink, 0.5);
  if (struck > 0) rect(ctx, x, y, w, h, `rgba(255,255,255,${struck * 0.7})`);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  mini(ctx, member.look, x + (member.large ? 17 : 14), y + h, { side, width: member.large ? 32 : 26, height: h - 1, dead: member.dead || member.away });
  ctx.restore();
  const left = x + (member.large ? 34 : 29);
  const room = x + w - 2 - left;
  const leads = member.id === leaderId;
  if (leads) crownMark(ctx, x + 1.5, y + 1.5);
  const space = room - (sign ? 11 : 0);
  drawLine(ctx, textWidth(member.name, 'small') > space ? member.name.replace(/^The /, '') : member.name, left, y + 2, { font: 'small', color: member.dead ? C.faint : leads ? C.gold : C.text, w: space });
  if (sign) icon(ctx, sign, x + w - 12, y + 1, 11);
  drawLine(ctx, `Lv ${member.level}`, left, y + 11, { font: 'small', color: C.dim });
  const state = member.dead ? 'Fallen' : member.away ? 'Away' : member.undead ? 'Undead' : `${member.hp}/${member.max}`;
  drawLine(ctx, state, x + w - 3, y + 11, { font: 'small', color: member.dead ? C.bad : C.text, align: 'right' });
  if (member.undead && !member.dead) rect(ctx, left, y + 21.5, room - 1, 4, '#8a78b8');
  else bar(ctx, left, y + 21.5, room - 1, 4, member.hp, member.max, hpColor(member.hp, member.max), { ghost: ghostHp });
  member.statuses.forEach((status, i) => icon(ctx, status, x + 1 + i * 11, y + (leads ? 8 : 1), 11));
}

/**
 * A squad in formation: two rows side by side, three places deep. With `edit`, units can be dragged and places clicked.
 * @param {{x: number, y: number, w?: number, lane?: number, side?: string, members: any[], leaderId: string, selected?: string|null, signs?: (id: string) => string|null,
 *   prefix?: string, onPick?: (id: string) => void, tip?: (id: string) => any, edit?: any, state?: (id: string) => {ghostHp?: number, struck?: number}}} options
 */
export function squadPanel(ui, options) {
  const { x, y, w = 190, lane = 30, side = 'player', members, leaderId, selected = null, signs, prefix = 'unit', onPick, tip, edit, state } = options;
  const at = { x, y, w, lane, side };
  // In a full squad the empty places are closed, but its own people can still change places.
  const isFull = members.reduce((sum, { large }) => sum + (large ? 2 : 1), 0) >= 5;
  const mover = edit && (ui.dragging?.unitId ?? selected);
  const isClosed = isFull && !members.some(({ id }) => id === mover);
  for (let row = 0; row < 2; row++) {
    const isGap = edit && isOpenPair(row, members);
    for (const col of isGap ? [1] : freePlaces(row, members)) {
      const box = isGap ? cellBox(at, row, 1.5 - GAP / 2, GAP) : cellBox(at, row, col);
      const draw = (ctx, look = {}) => {
        rect(ctx, box.x, box.y, box.w, box.h, look.drop === true ? '#2f7a4a' : typeof look.drop === 'string' ? '#8a2a2a' : look.hover && !isClosed ? SIDE[side].up : isClosed ? C.ink : 'rgba(4,6,16,0.35)');
        if (edit) drawLine(ctx, isClosed ? 'full' : isGap ? 'between' : row === 0 ? 'front' : 'back', box.x + box.w / 2, box.y + (isGap ? 2 : 10), { font: 'small', color: C.faint, align: 'center' });
      };
      if (!edit) ui.paint(draw);
      else {
        ui.hot({
          id: `${prefix}:cell:${edit.squadId}:${row}:${col}`, ...box, label: `${ROWS[row]}, place ${col + 1}`, draw, disabled: false,
          tip: isClosed ? { title: 'The squad is full', text: FULL } : undefined,
          drop: (payload) => edit.drop(payload, row, col), onDrop: (payload) => edit.onDrop(payload, row, col), onClick: () => edit.onCell(row, col),
        });
      }
    }
  }
  for (const member of members) {
    const box = memberBox(at, member, members, Boolean(edit));
    const draw = (ctx, look = {}) => plate(ctx, box, member, { side, leaderId, selected: selected === member.id, sign: signs?.(member.id), look, ...state?.(member.id) });
    const spec = { id: `${prefix}:${member.id}`, ...box, label: member.name, draw, tip: tip && (() => tip(member.id)) };
    if (edit) {
      ui.hot({
        ...spec, onClick: () => edit.onUnit(member.id), onRight: () => edit.onOpen(member.id), drag: () => ({ unitId: member.id }), ghost: ghostOf(member, side),
        drop: (payload) => edit.drop(payload, member.row, member.col), onDrop: (payload) => edit.onDrop(payload, member.row, member.col),
      });
    } else ui.hot({ ...spec, passive: !onPick, onClick: onPick && (() => onPick(member.id)) });
  }
  return lane * 3;
}

export const ghostOf = ({ look }, side = 'player') => (ctx, x, y) => figure(ctx, look, x, y + 20, { side, alpha: 0.85 });

/** One unit in a line: figure, name, class, level, hit points. */
export function unitRow(ui, app, unit, x, y, w, h, { right, sign, selected, ...spec } = {}) {
  const max = unit.stats.hp;
  const form = app.ask.formOf(unit);
  const tail = right ? textWidth(right, 'small') + 8 : 0;
  ui.hot({
    label: unit.name, tip: () => unitTip(app, unit), ...spec, x, y, w, h: h - 1,
    draw(ctx, look) {
      rect(ctx, x, y, w, h - 1, selected ? C.chosen : look.drop === true ? '#2f7a4a' : look.hover && !look.disabled ? C.panelLit : C.panel);
      if (selected) outline(ctx, x, y, w, h - 1, C.edgeLit, 0.5);
      mini(ctx, app.ask.look(unit), x + 14, y + h - 1, { height: h - 2, dead: unit.dead });
      drawLine(ctx, unit.name, x + 30, y + 2, { color: look.disabled ? C.faint : C.text, w: w - 34 - tail - (sign ? 12 : 0) });
      drawLine(ctx, `${form.name}  Lv ${unit.level}`, x + 30, y + 2 + lineHeight('body'), { font: 'small', color: C.dim, w: w - 34 - 72 });
      if (right) drawLine(ctx, right, x + w - 5, y + 4, { font: 'small', color: C.gold, align: 'right' });
      if (sign) icon(ctx, sign, x + w - tail - 14, y + 1, 12);
      const low = y + 3 + lineHeight('body');
      if (unit.dead) drawLine(ctx, 'Fallen', x + w - 5, low, { font: 'small', color: C.bad, align: 'right' });
      else if (!form.undead) {
        drawLine(ctx, String(unit.hp), x + w - 40, low, { font: 'small', color: C.text, align: 'right' });
        bar(ctx, x + w - 38, low + 2, 34, 4, unit.hp, max, hpColor(unit.hp, max));
      }
    },
  });
}

/** The black strip with the money, right-aligned at `right`. */
export function purse(ui, app, right, y, w = 104) {
  const { gold } = app.session.game;
  ui.paint((ctx) => {
    rect(ctx, right - w, y, w, 16, C.edge);
    outline(ctx, right - w, y, w, 16, C.edgeLit, 0.5);
    rect(ctx, right - w + 1.5, y + 1.5, w - 3, 13, '#05060c');
    icon(ctx, 'gold', right - w + 3, y + 1, 14);
    drawLine(ctx, gold.toLocaleString('en'), right - 5, y + 2, { align: 'right', color: '#ffffff' });
  });
  ui.tip('purse', right - w, y, w, 16, () => {
    const { income, upkeep } = app.ask.upkeep();
    return { title: `${gold.toLocaleString('en')} gold`, lines: app.session.game.map ? [{ text: `At noon: ${signed(income)} from towns, ${signed(-upkeep)} for squads` }] : [{ text: 'Pays for squads on the map, hiring and supplies.' }] };
  });
}

export const moveTip = (move) => ({ title: `Marches over: ${MOVES[move][0]}`, text: MOVES[move][1] });
export const statusTip = (status) => `${STATUSES[status][0]}: ${STATUSES[status][1]}`;
