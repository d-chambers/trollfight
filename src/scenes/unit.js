// One unit: every number, the classes ahead, and what it wears.
import { playSfx } from '../audio/index.js';
import { figure, portrait } from '../ui/figure.js';
import { bar, icon, itemIcon, rect } from '../ui/paint.js';
import { membersOf, moveTip, rowActions, squadPanel, statTip, unitTip } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C, hpColor } from '../ui/theme.js';
import { drawWall } from '../ui/wall.js';
import { ELEMENTS, explain, MISSING, MOVES, reason, signed, STATS, why } from '../ui/words.js';
import { confirm } from './dialogs.js';

const TABS = [{ id: 'numbers', label: 'Numbers' }, { id: 'classes', label: 'Classes' }, { id: 'equipment', label: 'Equipment' }];
const X = 262;
const STRIKES = ['blow', 'strike', 'special', 'none']; // what is done in the back row as well as in front

/** What a piece of equipment gives, in a few words. */
export function gives(item) {
  const parts = Object.entries(item.stats ?? {}).map(([key, n]) => `${STATS[key][1]} ${signed(n)}`);
  if (item.element && item.element !== 'physical') parts.push(`${ELEMENTS[item.element].toLowerCase()} blows`);
  for (const [element, n] of Object.entries(item.resist ?? {})) parts.push(`${ELEMENTS[element].toLowerCase()} ${signed(n)}%`);
  return parts.join(', ') || 'No effect';
}
const equipmentOf = (app) => Object.entries(app.session.game.items).map(([id, count]) => ({ ...app.content.items[id], count })).filter(({ type }) => type === 'equipment');

export function unitScene(app, { unitId: first, tab: firstTab = 'numbers' }) {
  const { ask, content, flow, session } = app;
  let unitId = first;
  let tab = firstTab;
  let classId = null;
  let naming = null;
  const { game } = session;
  const unitNow = () => game.units[unitId];
  /** Neighbours: the squad, or the reserve. */
  const row = () => ask.squadOf(unitId)?.members.map((m) => m.unitId) ?? ask.reserve().map(({ id }) => id);
  const turn = (by) => {
    const all = row();
    playSfx(SFX.page);
    unitId = all[(all.indexOf(unitId) + by + all.length) % all.length];
    classId = null;
    naming = null;
  };
  const order = (command, sound) => {
    const result = flow.order(command, sound);
    if (!result.ok) app.toasts.add(reason(result.reason), 'bad');
    return result.ok;
  };

  function left(ui, unit, stats) {
    const form = ask.formOf(unit);
    const box = ui.window(6, 6, 248, 348);
    ui.paint((ctx) => {
      portrait(ctx, ask.look(unit), box.x + 3, box.y + 3, { size: 96, alpha: unit.dead ? 0.4 : 1 });
      rect(ctx, box.x + 108, box.y + 40, 56, 62, C.shade);
      figure(ctx, ask.look(unit), box.x + 136, box.y + 97, { time: ui.time, anim: unit.dead ? 'dead' : 'idle' });
    });
    if (naming !== null) ui.input({ id: 'name', x: box.x + 106, y: box.y, w: 124, max: 16, value: naming, label: 'Name', onChange: (value) => { naming = value; }, onEnter: rename });
    else ui.text(unit.name, box.x + 108, box.y + 4, { color: C.gold, w: 122 });
    ui.text(form.name, box.x + 108, box.y + 21, { w: 122 });
    ui.text(`Level ${unit.level}`, box.x + 170, box.y + 42, { w: 60 });
    ui.text(form.size === 'L' ? 'Large' : 'Small', box.x + 170, box.y + 58, { color: C.dim, tip: form.size === 'L' ? 'Takes two of the five places in a squad.' : 'Takes one of the five places in a squad.', w: 60 });
    ui.text(stats.canLead ? 'Can lead' : 'Cannot lead', box.x + 170, box.y + 74, { font: 'small', color: stats.canLead ? C.good : C.faint });
    ui.text(`${unit.kills} beaten`, box.x + 170, box.y + 88, { font: 'small', color: C.dim });
    ui.text('Hit points', box.x + 4, box.y + 110, { color: C.label });
    if (form.undead) ui.text('Undead', box.x + 76, box.y + 110);
    else {
      ui.paint((ctx) => bar(ctx, box.x + 76, box.y + 114, 90, 6, unit.hp, stats.hp, hpColor(unit.hp, stats.hp)));
      ui.text(unit.dead ? 'Fallen' : `${unit.hp}/${stats.hp}`, box.x + 170, box.y + 110, { w: 60, align: 'right', color: unit.dead ? C.bad : C.text });
    }
    ui.text('Experience', box.x + 4, box.y + 126, { color: C.label });
    ui.paint((ctx) => bar(ctx, box.x + 76, box.y + 130, 90, 6, unit.exp, 100, C.exp));
    ui.text(`${100 - unit.exp} to go`, box.x + 170, box.y + 126, { w: 60, align: 'right' });
    ui.rule(box.x, box.y + 144, box.w);
    const squad = ask.squadOf(unitId);
    ui.text(squad ? squad.name : 'In the reserve', box.x + 4, box.y + 149, { color: C.gold, w: 220 });
    if (squad) squadPanel(ui, { x: box.x, y: box.y + 166, w: box.w, lane: 36, members: membersOf(app, squad.id), leaderId: squad.leaderId, selected: unitId, onPick: (id) => { unitId = id; classId = null; naming = null; }, tip: (id) => unitTip(app, ask.unit(id)) });
    else ui.block('In the reserve nobody fights, nobody heals and nobody asks for pay.', box.x + 4, box.y + 170, 222, { color: C.dim });
    const y = box.y + 305;
    ui.button({ id: 'prev', x: box.x, y: box.y + 280, w: 34, h: 19, icon: 'left', tip: 'The one before', sfx: null, onClick: () => turn(-1), key: 'BracketLeft', showKey: false });
    ui.button({ id: 'next', x: box.x + 36, y: box.y + 280, w: 34, h: 19, icon: 'right', tip: 'The next one', sfx: null, onClick: () => turn(1), key: 'BracketRight', showKey: false });
    ui.button({ id: 'rename', x: box.x + 74, y: box.y + 280, w: 76, h: 19, label: naming === null ? 'Rename' : 'Name it', onClick: () => (naming === null ? (naming = unit.name) : rename()) });
    const dismissal = { type: 'dismiss', unitId };
    ui.button({
      id: 'dismiss', x: box.x + 154, y: box.y + 280, w: 76, h: 19, label: 'Dismiss', style: 'danger', disabled: why(session.check(dismissal)),
      onClick: () => confirm(app, {
        title: `Dismiss ${unit.name}`, yes: 'Dismiss', style: 'danger', text: `${unit.name}, a level ${unit.level} ${form.name}, leaves for good. ${unit.equip ? 'What it wears stays with you.' : ''}`,
        onYes() {
          const next = row().find((id) => id !== unitId) ?? Object.keys(game.units)[0];
          if (!order(dismissal)) return;
          unitId = next;
          app.scenes.pop();
        },
      }),
    });
    ui.button({ id: 'close', x: box.x, y: y, w: box.w, h: 20, label: 'Back', style: 'primary', onClick: () => app.scenes.pop() });
  }
  function rename() {
    if (naming.trim() && (naming.trim() === unitNow().name || order({ type: 'renameUnit', unitId, name: naming.trim() }))) naming = null;
  }

  function numbers(ui, box, unit, stats) {
    ['str', 'agi', 'int', 'cha', 'ali', 'luk'].forEach((key, i) => {
      const x = box.x + 4 + (i % 2) * 178;
      const y = box.y + 6 + Math.floor(i / 2) * 18;
      const extra = stats[key] - unit.stats[key];
      ui.icon(key, x, y - 1);
      ui.text(STATS[key][0], x + 20, y, { color: C.label });
      ui.text(String(stats[key]), x + 96, y, { w: 28, align: 'right', color: C.gold });
      if (extra) ui.text(`(${signed(extra)})`, x + 128, y + 2, { font: 'small', color: C.info });
      ui.tip(`stat:${key}`, x, y - 1, 170, 17, () => ({ ...statTip(key), lines: extra ? [{ text: `${unit.stats[key]} of its own, ${signed(extra)} from what it wears` }] : [] }));
    });
    ui.rule(box.x, box.y + 61, box.w);
    ui.text('In battle', box.x + 4, box.y + 66, { color: C.gold });
    const at = ask.squadOf(unitId)?.members.find((m) => m.unitId === unitId)?.row;
    rowActions(ui, app, box.x + 4, box.y + 82, box.w - 8, ask.actions(unitId), at);
    ui.rule(box.x, box.y + 124, box.w);
    ui.text('Takes off a blow', box.x + 4, box.y + 129, { color: C.gold, tip: 'Part of the unit\'s own strength or mind that is taken off a blow of this kind.', w: 120 });
    Object.keys(ELEMENTS).forEach((element, i) => {
      const x = box.x + 4 + (i % 3) * 118;
      const y = box.y + 145 + Math.floor(i / 3) * 18;
      const n = stats.resist[element];
      ui.icon(element, x, y - 1);
      ui.text(ELEMENTS[element], x + 20, y, { color: C.label });
      ui.text(`${n}%`, x + 76, y, { w: 34, align: 'right', color: n < 0 ? C.bad : n >= 60 ? C.good : C.text });
    });
    ui.rule(box.x, box.y + 184, box.w);
    const cost = stats.cost.toLocaleString('en');
    [['Marches over', MOVES[stats.move][0], moveTip(stats.move)], ['Daily pay', `${cost} gold`, 'Paid when its squad is sent out, and every noon on the map.'], ['Carries', `${stats.carry}`, 'The one who carries most decides how the squad marches.'], ['Kinship', `${stats.affinity}`, 'From 0 to 100, what sort of person this is. Towns pay more, and thank you more, the nearer they feel to it. Wild creatures join those who are near their own.']].forEach(([label, value, tip], i) => {
      const x = box.x + 4 + (i % 2) * 178;
      const y = box.y + 190 + Math.floor(i / 2) * 16;
      ui.text(label, x, y, { color: C.label });
      ui.text(value, x + 78, y, { w: 90, align: 'right' });
      ui.tip(`fact:${label}`, x, y, 170, 14, tip);
    });
    ui.rule(box.x, box.y + 224, box.w);
    const changes = game.changes.filter((change) => change.unitId === unitId && ['ali', 'cha'].includes(change.what)).slice(-4).reverse();
    ui.text('Changes of heart', box.x + 4, box.y + 229, { color: C.gold });
    if (!changes.length) ui.text('Nothing lately.', box.x + 4, box.y + 245, { color: C.dim });
    changes.forEach((change, i) => {
      const [short, long] = explain(content, game, change);
      const y = box.y + 245 + i * 15;
      ui.icon(change.what, box.x + 4, y - 1, { size: 14 });
      ui.text(`${signed(change.amount)} to ${change.value}`, box.x + 22, y, { color: change.amount > 0 ? C.good : C.bad, w: 78 });
      ui.text(short, box.x + 104, y, { w: 236 });
      if (long) ui.tip(`change:${i}`, box.x, y, box.w, 14, long);
    });
  }

  function classes(ui, box, unit) {
    const list = ask.promotions(unitId);
    if (!list.length) return void ui.block(content.classes[unit.class].kind === 'leader' ? 'Those who lead an army keep their class. They grow in other ways.' : 'There is no other class for this one.', box.x + 6, box.y + 10, 330, { color: C.dim });
    if (!list.some((one) => one.classId === classId)) classId = (list.find(({ ok, back }) => ok && !back) ?? list[0]).classId;
    ui.list({
      id: 'classes', x: box.x, y: box.y + 2, w: 142, h: 296, rowH: 34, count: list.length,
      row(i, x, y, w) {
        const one = list[i];
        const def = content.classes[one.classId];
        ui.hot({
          id: `class:${one.classId}`, x, y, w, h: 33, label: def.name, sfx: SFX.tab, onClick: () => { classId = one.classId; },
          draw(ctx, { hover, focus }) {
            rect(ctx, x, y, w, 33, one.classId === classId ? C.chosen : hover || focus ? C.panelLit : C.panel);
            icon(ctx, one.ok ? (one.back ? 'left' : 'up') : 'delete', x + 3, y + 8, 15, one.ok ? 1 : 0.6);
            drawLine(ctx, def.name, x + 22, y + 3, { w: w - 26, color: one.ok ? C.text : C.faint });
            drawLine(ctx, one.ok ? (one.back ? 'a step back' : 'open now') : 'not yet', x + 22, y + 18, { font: 'small', color: one.ok ? C.good : C.faint });
          },
        });
      },
    });
    const one = list.find((option) => option.classId === classId);
    const def = content.classes[classId];
    const x = box.x + 150;
    const w = box.w - 152;
    ui.paint((ctx) => {
      rect(ctx, x, box.y + 2, 54, 58, C.shade);
      figure(ctx, def.id, x + 27, box.y + 54, { time: ui.time });
    });
    ui.text(def.name, x + 60, box.y + 4, { color: C.gold, w: w - 60 });
    ui.text(`${def.size === 'L' ? 'Large' : 'Small'}, ${def.canLead ? 'can lead' : 'cannot lead'}`, x + 60, box.y + 20, { font: 'small', color: C.dim });
    ui.text(`${MOVES[def.move][0]}, pay ${(def.cost.first + def.cost.perLevel * (unit.level - 1)).toLocaleString('en')}`, x + 60, box.y + 32, { font: 'small', color: C.dim });
    const used = 66 + ui.block(def.text, x, box.y + 66, w);
    rowActions(ui, app, x, box.y + used + 6, w, def.rows.map((entry) => entry));
    const needs = [
      one.needs.level && ['level', `Level ${one.needs.level}`, `is ${unit.level}`],
      one.needs.ali && [one.missing.includes('ali_low') ? 'ali_low' : 'ali_high', `Alignment ${one.needs.ali[0]} to ${one.needs.ali[1]}`, `is ${unit.stats.ali}`],
      one.needs.cha && ['cha', `Charisma ${one.needs.cha} or more`, `is ${unit.stats.cha}`],
      one.needs.item && ['item', `Use ${content.items[one.needs.item].name} on it`, `have ${game.items[one.needs.item] ?? 0}`],
    ].filter(Boolean);
    const top = box.y + used + 52;
    ui.text(needs.length ? 'It needs' : 'It needs nothing', x, top, { color: C.label });
    needs.forEach(([key, text, now], i) => {
      const lacking = one.missing.includes(key);
      ui.icon(lacking ? 'delete' : 'ok', x, top + 16 + i * 16, { size: 14 });
      ui.text(text, x + 18, top + 17 + i * 16, { w: w - 70, color: lacking ? C.bad : C.text });
      ui.text(now, x, top + 17 + i * 16, { w, align: 'right', color: C.dim });
    });
    // On the map nobody changes places, so whoever turns to casting there stays in the front row.
    const squad = ask.squadOf(unitId);
    const isOut = Boolean(squad && game.map?.deployed[squad.id]);
    if (isOut && one.ok && def.size === 'S' && squad.members.find((m) => m.unitId === unitId).row === 0 && !STRIKES.includes(content.actions[def.rows[1].action].type)) {
      ui.block('It belongs in the back row, but stands in front, and on the map nobody changes places.', x, box.y + 250, w, { font: 'small', color: C.bad });
    }
    const command = { type: 'promote', unitId, classId };
    ui.button({
      id: 'promote', x: x + w - 150, y: box.y + 276, w: 150, h: 21, label: one.back ? `Go back to ${def.name}` : `Become a ${def.name}`, style: 'primary', sfx: null,
      disabled: one.ok ? why(session.check(command)) : one.missing.map((key) => MISSING[key](one.needs, content, one.needs)).join('. '),
      onClick: () => order(command, SFX.promote) && (classId = null),
    });
    return undefined;
  }

  function equipment(ui, box, unit) {
    const worn = unit.equip && content.items[unit.equip];
    ui.text('Wears', box.x + 4, box.y + 6, { color: C.label });
    ui.text(worn ? worn.name : 'Nothing', box.x + 66, box.y + 6, { color: worn ? C.gold : C.dim, w: 180 });
    if (worn) {
      ui.icon(worn.id, box.x + 46, box.y + 4, { kind: worn.kind });
      ui.text(gives(worn), box.x + 66, box.y + 21, { font: 'small', color: C.info, w: 270 });
      ui.button({ id: 'unequip', x: box.x + 264, y: box.y + 2, w: 84, h: 19, label: 'Take off', disabled: why(session.check({ type: 'equip', unitId, itemId: null })), onClick: () => order({ type: 'equip', unitId, itemId: null }) });
    }
    ui.text('One piece each, whatever it is.', box.x + 4, box.y + 36, { font: 'small', color: C.dim });
    const list = equipmentOf(app);
    ui.list({
      id: 'equipment', x: box.x, y: box.y + 50, w: box.w, h: 246, rowH: 31, count: list.length, empty: 'There is nothing to wear in the baggage. No town sells any. It comes out of the ground, from temples and as a gift, so walk where nobody goes.',
      row(i, x, y, w) {
        const item = list[i];
        const command = { type: 'equip', unitId, itemId: item.id };
        ui.hot({
          id: `equip:${item.id}`, x, y, w, h: 30, label: item.name, tip: { title: item.name, text: item.text }, disabled: why(session.check(command)), onClick: () => order(command),
          draw(ctx, { hover, focus, disabled }) {
            rect(ctx, x, y, w, 30, hover || focus ? C.panelLit : C.panel);
            itemIcon(ctx, item, x + 4, y + 7, 16, disabled ? 0.5 : 1);
            drawLine(ctx, item.name, x + 26, y + 3, { color: disabled ? C.faint : C.text, w: w - 70 });
            drawLine(ctx, gives(item), x + 26, y + 18, { font: 'small', color: C.info, w: w - 34 });
            drawLine(ctx, `x${item.count}`, x + w - 6, y + 3, { align: 'right', color: C.dim });
          },
        });
      },
    });
  }

  return createScene(app, {
    name: 'unit',
    opaque: true,
    under: drawWall,
    back: () => app.scenes.pop(),
    view: () => ({ unitId, tab }),
    build(ui) {
      const unit = unitNow();
      if (!unit) return;
      const stats = ask.stats(unitId);
      left(ui, unit, stats);
      ui.tabs({ id: 'tab', x: X, y: 6, w: 372, h: 19, tabs: TABS.map((one) => ({ ...one, label: one.id === 'classes' && ask.rising().has(unitId) ? 'Classes (!)' : one.label })), current: tab, onSelect: (id) => { tab = id; } });
      const box = ui.window(X, 27, 372, 327);
      ({ numbers, classes, equipment })[tab](ui, box, unit, stats);
    },
  });
}
