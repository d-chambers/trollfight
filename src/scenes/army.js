// The army: squads as panels in columns, the reserve beside them. Units are dragged, or clicked and then put down.
import { icon, outline, rect } from '../ui/paint.js';
import { mini } from '../ui/figure.js';
import { ghostOf, membersOf, purse, squadPanel, unitRow, unitTip } from '../ui/parts.js';
import { freePlaces } from '../ui/rows.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { drawWall } from '../ui/wall.js';
import { MOVES, plural, reason, tacticName, why } from '../ui/words.js';
import { confirm } from './dialogs.js';
import { tacticList } from './mapwindows.js';
import { unitScene } from './unit.js';

const PANEL = { w: 206, h: 97, lane: 26 };
/** Ways to put the reserve in order; the fallen always come last. */
const SORTS = {
  level: { label: 'Level', by: (a, b) => b.level - a.level },
  class: { label: 'Class', by: (a, b, name) => name(a).localeCompare(name(b)) || b.level - a.level },
  name: { label: 'Name', by: (a, b) => a.name.localeCompare(b.name) },
};
const PLACES = [[0, 1], [0, 0], [0, 2], [1, 1], [1, 0], [1, 2]];
let sorted = 'level'; // stays while the game runs

/** @param {{squadId?: string, unitId?: string}} [start] what is chosen at first */
export function armyScene(app, start = {}) {
  const { ask, content, flow, session } = app;
  let unitId = start.unitId ?? null;
  let squadId = start.squadId ?? null;
  let signs = false;
  let tactics = false;
  let naming = null;
  let isList = false; // all squads at a glance, a line each
  const { game } = session;

  const pick = (id) => {
    unitId = id;
    squadId = ask.squadOf(id)?.id ?? squadId;
    tactics = false;
  };
  const sheet = (id) => open(app, unitScene(app, { unitId: id }));
  const order = (command) => {
    const result = flow.order(command, SFX.drop);
    if (!result.ok) app.toasts.add(reason(result.reason), 'bad');
    return result.ok;
  };
  const verdict = (command) => {
    const result = session.check(command);
    return result.ok || (result.reason === 'no_effect' ? null : reason(result.reason));
  };
  /** How a panel takes units: `drop` answers, `onDrop` does. */
  const editing = (id) => {
    const command = (payload, row, col) => ({ type: 'placeUnit', unitId: payload.unitId, squadId: id, row, col: content.classes[game.units[payload.unitId].class].size === 'L' ? Math.min(col, 1) : col });
    return {
      squadId: id,
      drop: (payload, row, col) => (payload.unitId ? verdict(command(payload, row, col)) : null),
      onDrop(payload, row, col) {
        order(command(payload, row, col));
        pick(payload.unitId);
      },
      onCell(row, col) {
        if (unitId && !(ask.squadOf(unitId)?.id === id && game.map?.deployed[id])) order(command({ unitId }, row, col));
        squadId = id;
      },
      onUnit: (next) => (next === unitId ? sheet(next) : pick(next)),
      onOpen: sheet,
    };
  };
  const reserveDrop = {
    drop: (payload) => (payload.unitId ? verdict({ type: 'removeUnit', unitId: payload.unitId }) : null),
    onDrop: (payload) => order({ type: 'removeUnit', unitId: payload.unitId }),
  };
  /** The first place in a squad where somebody fits. */
  const roomIn = (id, one) => {
    if (ask.squadOf(one)?.id === id) return null;
    const isLarge = (unitId) => content.classes[game.units[unitId].class].size === 'L';
    const members = game.squads[id].members.map(({ unitId, row, col }) => ({ row, col, large: isLarge(unitId) }));
    // The rules would let somebody in by sending another one away; that must not happen by itself.
    const isFree = (row, col) => {
      const free = freePlaces(row, members);
      return free.includes(col) && (!isLarge(one) || (col < 2 && free.includes(col + 1)));
    };
    return PLACES.filter(([row, col]) => isFree(row, col)).map(([row, col]) => ({ type: 'placeUnit', unitId: one, squadId: id, row, col })).find((command) => session.check(command).ok);
  };
  /** For a squad's name or line: whoever is dropped there takes the first free place. */
  const joining = (id) => ({
    drop: (payload) => (!payload.unitId || ask.squadOf(payload.unitId)?.id === id ? null : roomIn(id, payload.unitId) ? true : verdict({ type: 'placeUnit', unitId: payload.unitId, squadId: id, row: 1, col: 0 }) === true ? reason('squad_full') : verdict({ type: 'placeUnit', unitId: payload.unitId, squadId: id, row: 1, col: 0 })),
    onDrop(payload) {
      if (order(roomIn(id, payload.unitId))) pick(payload.unitId);
    },
  });
  const found = (payload) => ({ type: 'createSquad', unitId: payload.unitId, row: 0, col: 1 });

  /** Goes to a squad's panel. */
  function show(ui, id) {
    squadId = id;
    isList = false;
    ui.recall('scroll:panels', { at: 0 }).at = Math.max(0, Math.floor(Object.keys(game.squads).indexOf(id) / 2) * (PANEL.h + 2) - 30); // clear of the edge, where dragging scrolls
  }
  function buildList(ui) {
    const squads = Object.values(game.squads);
    ui.list({
      id: 'lines', x: 6, y: 54, w: 432, h: 300, rowH: 25, count: squads.length, empty: 'You have no squads yet.',
      row(i, x, y, w) {
        const squad = squads[i];
        const info = ask.squad(squad.id);
        const isOut = Boolean(game.map?.deployed[squad.id]);
        const members = membersOf(app, squad.id);
        ui.hot({
          id: `line:${squad.id}`, x, y, w, h: 24, label: squad.name, sfx: SFX.tab, onClick: () => show(ui, squad.id), ...joining(squad.id),
          draw(ctx, look) {
            rect(ctx, x, y, w, 24, look.drop === true ? '#2f7a4a' : typeof look.drop === 'string' ? '#8a2a2a' : squad.id === squadId ? C.chosen : look.hover || look.focus ? C.panelLit : C.panel);
            drawLine(ctx, squad.name, x + 5, y + 5, { color: C.gold, w: 128 });
            members.forEach((member, k) => mini(ctx, member.look, x + 152 + k * 27, y + 24, { width: 26, height: 23, dead: member.dead }));
            drawLine(ctx, `Lv ${Math.round(members.reduce((sum, { level }) => sum + level, 0) / members.length)}`, x + 294, y + 7, { font: 'small', color: C.dim });
            drawLine(ctx, MOVES[info.move][0], x + 328, y + 7, { font: 'small', color: C.label });
            drawLine(ctx, isOut ? 'on the map' : info.cost.toLocaleString('en'), x + w - 5, y + 7, { font: 'small', align: 'right', color: isOut ? C.good : C.text });
          },
        });
      },
    });
  }

  function buildSquads(ui) {
    const squads = Object.values(game.squads);
    const slots = [...squads, null]; // the last one makes a new squad
    const rows = Math.ceil(slots.length / 2);
    const rising = ask.rising();
    ui.list({
      id: 'panels', x: 6, y: 54, w: 432, h: 300, rowH: PANEL.h + 2, count: rows,
      row(i, x, y) {
        for (let k = 0; k < 2; k++) {
          if (i * 2 + k >= slots.length) continue;
          const squad = slots[i * 2 + k];
          const left = x + 3 + k * (PANEL.w + 4);
          if (squad) onePanel(ui, squad, left, y + 1, rising);
          else newPanel(ui, left, y + 1);
        }
      },
    });
  }
  function onePanel(ui, squad, x, y, rising) {
    const isOut = Boolean(game.map?.deployed[squad.id]);
    const chosen = squad.id === squadId;
    const info = ask.squad(squad.id);
    ui.hot({
      id: `panel:${squad.id}`, x, y, w: PANEL.w, h: 16, label: squad.name, sfx: SFX.tab, onClick() { squadId = squad.id; tactics = false; }, ...joining(squad.id),
      draw(ctx, { hover, drop }) {
        rect(ctx, x, y, PANEL.w, PANEL.h, C.ink);
        rect(ctx, x + 1, y + 1, PANEL.w - 2, PANEL.h - 2, isOut ? C.panelLit : C.panel);
        rect(ctx, x + 1, y + 1, PANEL.w - 2, 15, drop === true ? '#2f7a4a' : chosen ? C.chosen : hover ? C.panelLit : C.panelUp);
        outline(ctx, x, y, PANEL.w, PANEL.h, chosen ? C.edgeLit : C.edge, chosen ? 1.5 : 1);
        drawLine(ctx, squad.name, x + 5, y + 2, { color: C.gold, w: 116 });
        drawLine(ctx, isOut ? 'on the map' : info.cost.toLocaleString('en'), x + PANEL.w - 5, y + 4, { font: 'small', align: 'right', color: isOut ? C.good : C.text });
      },
    });
    squadPanel(ui, {
      x: x + 3, y: y + 17, w: PANEL.w - 6, lane: PANEL.lane, members: membersOf(app, squad.id), leaderId: squad.leaderId, selected: unitId, edit: editing(squad.id), tip: (id) => (ui.dragging ? null : unitTip(app, ask.unit(id))),
      signs: (id) => (rising.has(id) ? 'up' : signs && ask.promotions(id).length ? 'right' : null),
    });
  }
  function newPanel(ui, x, y) {
    const command = unitId ? found({ unitId }) : null;
    ui.hot({
      id: 'new', x, y, w: PANEL.w, h: PANEL.h, label: 'New squad', disabled: command ? why(session.check(command)) : 'Choose who should lead it, or drag a unit here.',
      drop: (payload) => (payload.unitId ? verdict(found(payload)) : null), onDrop: (payload) => make(payload), onClick: () => make({ unitId }),
      draw(ctx, look) {
        rect(ctx, x, y, PANEL.w, PANEL.h, look.drop === true ? 'rgba(47,122,74,0.8)' : look.hover ? C.panelLit : C.veil);
        outline(ctx, x, y, PANEL.w, PANEL.h, 'rgba(240,202,98,0.5)', 0.5);
        drawLine(ctx, 'New squad', x + PANEL.w / 2, y + 34, { align: 'center', color: C.gold });
        drawLine(ctx, 'Drag somebody here who can lead', x + PANEL.w / 2, y + 52, { font: 'small', align: 'center', color: C.dim });
      },
    });
  }
  function make(payload) {
    if (order(found(payload))) pick(payload.unitId);
  }

  function buildReserve(ui) {
    const units = ask.reserve().sort((a, b) => Number(a.dead) - Number(b.dead) || SORTS[sorted].by(a, b, (unit) => ask.formOf(unit).name));
    const rising = ask.rising();
    ui.hot({
      id: 'reserve', x: 444, y: 54, w: 190, h: 300, label: 'Reserve', focusable: false, passive: !ui.dragging, ...reserveDrop,
      draw(ctx, look) {
        rect(ctx, 444, 54, 190, 300, look.drop === true ? '#2f7a4a' : C.panel);
        outline(ctx, 444, 54, 190, 300, C.edge);
        drawLine(ctx, `Reserve: ${units.length}`, 450, 57, { color: C.gold });
        drawLine(ctx, 'costs nothing', 628, 59, { font: 'small', align: 'right', color: C.dim });
      },
    });
    ui.choice({ id: 'sort', x: 447, y: 71, w: 184, h: 15, font: 'small', value: sorted, options: Object.entries(SORTS).map(([value, { label }]) => ({ value, label, tip: `Puts the reserve in order: ${label.toLowerCase()}` })), onChange: (value) => { sorted = value; } });
    ui.list({
      id: 'reserve', x: 447, y: 88, w: 184, h: 263, rowH: 30, count: units.length, empty: 'Everybody is in a squad.',
      row(i, x, y, w) {
        const unit = units[i];
        const form = ask.formOf(unit);
        unitRow(ui, app, unit, x, y, w, 30, {
          id: `unit:${unit.id}`, selected: unit.id === unitId, onClick: () => (unit.id === unitId ? sheet(unit.id) : pick(unit.id)), onRight: () => sheet(unit.id),
          sign: rising.has(unit.id) ? 'up' : null, drag: () => ({ unitId: unit.id }), ghost: ghostOf({ look: ask.look(unit) }), right: form.size === 'L' ? 'large' : '',
          ...reserveDrop,
        });
      },
    });
  }

  function buildHeader(ui) {
    const squad = game.squads[squadId];
    const unit = game.units[unitId];
    ui.paint((ctx) => {
      rect(ctx, 0, 0, 640, 50, C.ink);
      rect(ctx, 0, 0, 640, 48, C.panel);
      rect(ctx, 0, 48, 640, 1.5, C.edgeLit);
    });
    purse(ui, app, 634, 4, 104);
    ui.button({ id: 'close', x: 552, y: 25, w: 82, h: 19, label: 'Done', style: 'primary', onClick: () => app.scenes.pop() });
    if (naming !== null && squad) {
      ui.input({ id: 'squadname', x: 8, y: 4, w: 170, max: 20, value: naming, label: 'Name of the squad', onChange: (value) => { naming = value; }, onEnter: rename });
      ui.button({ id: 'rename:ok', x: 184, y: 5, w: 60, h: 19, label: 'Name it', disabled: naming.trim() ? false : 'It needs a name.', onClick: rename });
    } else if (squad) {
      const info = ask.squad(squadId);
      ui.text(squad.name, 8, 6, { color: C.gold, w: 150 });
      ui.text(`${MOVES[info.move][0]}, costs ${info.cost.toLocaleString('en')}, alignment ${Math.round(info.ali)}, tactic ${tacticName(squad.tactic).toLowerCase()}`, 164, 6, { w: 350 });
    } else ui.text(`${plural(Object.keys(game.squads).length, 'squad')}, ${plural(Object.keys(game.units).length, 'unit')}. Click a unit, then a place; or drag it. Click it twice for its class and equipment.`, 8, 6, { w: 500 });
    const lead = squad && unitId && squad.members.some((m) => m.unitId === unitId) ? { type: 'setLeader', squadId, unitId } : null;
    const buttons = [
      ['sheet', 'Unit sheet', unit ? false : 'Choose a unit first.', () => sheet(unitId), 'KeyN'],
      ['lead', 'Make leader', lead ? why(session.check(lead)) : 'Choose a member of a squad first.', () => order(lead), 'KeyM'],
      ['out', 'To reserve', unit ? why(session.check({ type: 'removeUnit', unitId })) : 'Choose a unit first.', () => order({ type: 'removeUnit', unitId }), 'KeyR'],
      ['tactic', 'Tactic', squad ? false : 'Choose a squad first.', () => { tactics = !tactics; }, 'KeyG'],
      ['rename', 'Rename', squad ? false : 'Choose a squad first.', () => {
        naming = squad.name;
      }],
      ['disband', 'Disband', squad ? why(session.check({ type: 'disbandSquad', squadId })) : 'Choose a squad first.', () => confirm(app, { title: 'Disband', text: `Send everybody in ${squad.name} to the reserve?`, onYes: () => order({ type: 'disbandSquad', squadId }) })],
    ];
    buttons.forEach(([id, label, disabled, onClick, key], i) => ui.button({ id, x: 8 + i * 74, y: 25, w: 72, h: 19, label, disabled, onClick, key, showKey: false }));
    ui.hot({
      id: 'signs', x: 456, y: 25, w: 30, h: 19, label: 'Show who has another class ahead', tip: 'Marks everybody who has another class ahead. An arrow upwards: it can be taken up now.', onClick: () => { signs = !signs; },
      draw(ctx, { hover }) {
        rect(ctx, 456, 25, 30, 19, signs ? C.chosen : hover ? C.panelLit : C.panelUp);
        outline(ctx, 456, 25, 30, 19, C.edge, 0.5);
        icon(ctx, 'up', 463, 27, 15);
      },
    });
    ui.button({ id: 'lines', x: 490, y: 25, w: 56, h: 19, label: isList ? 'Panels' : 'List', tip: isList ? 'The squads in formation' : 'All squads at a glance', key: 'KeyL', showKey: false, sfx: SFX.tab, onClick: () => { isList = !isList; } });
  }
  function rename() {
    if (order({ type: 'renameSquad', squadId, name: naming.trim() })) naming = null;
  }

  return createScene(app, {
    name: 'army',
    opaque: true,
    under: drawWall,
    toasts: { top: 336, overAll: true }, // clear of the heading, which names the squad
    enter() {
      for (const unit of Object.values(game.units)) app.warmer.portrait(ask.look(unit));
      squadId ??= Object.keys(game.squads)[0] ?? null;
    },
    exit: () => flow.autosave(),
    update: () => app.warmer.run(4),
    back() {
      if (naming !== null) naming = null;
      else if (tactics) tactics = false;
      else if (unitId && !start.unitId) unitId = null;
      else app.scenes.pop();
    },
    view: () => ({ squadId, unitId, isList, sorted }),
    build(ui) {
      if (unitId && !game.units[unitId]) unitId = null;
      if (squadId && !game.squads[squadId]) squadId = null;
      if (isList) buildList(ui);
      else buildSquads(ui);
      buildReserve(ui);
      buildHeader(ui);
      if (tactics && squadId) {
        ui.modal();
        ui.hot({ id: 'away', x: 0, y: 0, w: 640, h: 360, label: 'Close', sfx: null, focusable: false, onClick: () => { tactics = false; } });
        tacticList(app, ui, squadId, 260, 52, () => { tactics = false; });
      }
    },
  });
}
