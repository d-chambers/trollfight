// Squads and the reserve: formation, leader, tactic, and who stands where.
import { playSfx } from '../audio/index.js';
import { rect } from '../ui/paint.js';
import { formation, purse, risingMark, unitGhost, unitRow } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { alignmentWord, MOVES, plural, reason, TACTICS, why } from '../ui/words.js';
import { askName, confirm } from './dialogs.js';
import { shopScene } from './shop.js';
import { unitScene } from './unit.js';

/** Issue a command, explain a refusal, and log what followed. Returns whether it worked. */
export function act(app, command) {
  const result = app.session.issue(command);
  if (!result.ok) app.toasts.add(reason(result.reason), 'bad');
  app.flow.pump();
  return result.ok;
}

/** The command that puts a unit in a squad's grid. A large one dropped on the right-hand column belongs one cell to the left. */
export function placing({ session, content }, squadId, unitId, row, col) {
  const { size } = content.classes[session.game.units[unitId].class];
  return { type: 'placeUnit', unitId, squadId, row, col: size === 2 ? Math.min(col, 1) : col };
}

export function drawBackdrop(ctx) {
  rect(ctx, 0, 0, 640, 360, '#16121e');
  for (let y = 0; y < 360; y += 24) for (let x = (y / 24) % 2 ? -12 : 0; x < 640; x += 48) {
    rect(ctx, x, y, 47, 23, '#1b1625');
    rect(ctx, x, y, 47, 1, '#221c2e');
  }
}

/** Title strip shared by the full-screen management pages. */
export function header(ui, app, title, onBack, extra) {
  ui.paint((ctx) => {
    rect(ctx, 0, 0, 640, 24, C.panel);
    rect(ctx, 0, 24, 640, 1, C.edge);
    rect(ctx, 0, 25, 640, 2, 'rgba(0,0,0,0.4)');
  });
  ui.button({ id: 'back', x: 5, y: 4, w: 62, h: 17, label: 'Back', style: 'plain', tip: 'Escape or right click also goes back.', onClick: onBack });
  ui.text(title, 78, 7, { color: C.gold, w: 230 });
  const used = purse(ui, app, 632, 6);
  extra?.(632 - used - 12);
}

export function armyScene(app, { squadId = null, unitId = null } = {}) {
  const { session, ask, content } = app;
  let current = squadId;
  let selected = unitId;
  let moving = false; // after "Move": the next click says where to
  let past = []; // formations to go back to
  let creating = null; // cell chosen for a new squad's leader

  // Squads with nobody standing come last.
  const squads = () => Object.values(session.game.squads).sort((a, b) => ask.isWipedOut(a) - ask.isWipedOut(b));
  const squad = () => session.game.squads[current] ?? null;
  const memberOf = (id) => squad()?.members.find((m) => m.unitId === id);
  const deployed = (id) => Boolean(ask.deployed(id));

  function put(id, row, col) {
    change(placing(app, current, id, row, col));
    selected = id;
    moving = false;
  }
  /** Change the formation in a way that can be undone. */
  function change(command) {
    const before = squad();
    const members = before?.members.map((member) => ({ ...member }));
    if (!act(app, command)) return;
    if (before) past.push({ squadId: before.id, members });
    playSfx(SFX.order);
  }
  /** Put everyone back where they stood. */
  function undo() {
    const { squadId: id, members } = past.pop();
    current = id;
    moving = false;
    const now = () => session.game.squads[id]?.members ?? [];
    const issue = (command) => session.issue(command);
    for (const { unitId } of now().filter((member) => !members.some((old) => old.unitId === member.unitId))) issue({ type: 'removeUnit', unitId });
    for (let tries = 0; tries < 3; tries++) {
      for (const { unitId, row, col } of members) {
        const at = now().find((member) => member.unitId === unitId);
        if (session.game.units[unitId] && !(at?.row === row && at.col === col)) issue({ type: 'placeUnit', unitId, squadId: id, row, col });
      }
    }
    app.flow.pump();
    const same = members.every((old) => now().some((member) => member.unitId === old.unitId && member.row === old.row && member.col === old.col));
    app.toasts.add(same ? 'Undone. Everyone is back where they stood.' : 'Only part of that could be undone.', same ? 'info' : 'bad');
    playSfx(SFX.back);
  }
  /** The last one standing goes to the reserve, which leaves nobody to lead the others: they go there too. */
  function release(entry) {
    const { name } = session.game.units[entry.leaderId];
    if (!act(app, { type: 'disbandSquad', squadId: entry.id })) return;
    current = null;
    selected = entry.leaderId;
    playSfx(SFX.order);
    app.toasts.add(`${name} is in reserve, free to join another squad. The fallen of ${entry.name} are there too.`, 'info');
  }
  function makeSquad(id) {
    const unit = session.game.units[id];
    const before = new Set(Object.keys(session.game.squads));
    const col = content.classes[unit.class].size === 2 ? 0 : 1;
    if (act(app, { type: 'createSquad', unitId: id, row: 1, col })) {
      current = Object.keys(session.game.squads).find((key) => !before.has(key));
      selected = id;
      creating = null;
    }
  }

  return createScene(app, {
    name: 'army',
    opaque: true,
    back() {
      if (moving) moving = false;
      else if (creating) creating = null;
      else app.scenes.pop();
    },
    under: drawBackdrop,
    build(ui) {
      if (!squad()) current = squads()[0]?.id ?? null;
      if (selected && !session.game.units[selected]) selected = null;
      if (!selected) moving = false;
      past = past.filter((entry) => session.game.squads[entry.squadId] && !deployed(entry.squadId));
      header(ui, app, 'Army', () => app.scenes.pop(), (right) => {
        const inCamp = session.activity() === 'camp';
        const ready = ask.rising();
        if (ready.length) ui.button({ id: 'promoteNext', x: right - 224, y: 4, w: 128, h: 17, label: `Promote (${ready.length})`, key: 'KeyP', style: 'primary', tip: 'Go through everyone who can take up a better trade now. It is free.', onClick: () => open(app, unitScene(app, ready.includes(selected) ? selected : ready[0], { tab: 'promote' })) });
        ui.button({ id: 'shop', x: right - 92, y: 4, w: 90, h: 17, label: 'Trade', icon: 'shop', key: 'KeyT', disabled: inCamp ? false : 'You can trade in camp, or in a town where a squad of yours stands.', onClick: () => open(app, shopScene(app, null)) });
      });
      squadList(ui);
      squadPanel(ui);
      reserveList(ui);
    },
    view: () => ({ squad: current, selected }),
  });

  function squadList(ui) {
    ui.window(4, 30, 154, 326, { title: `Squads (${squads().length})` });
    const all = squads();
    ui.list({
      id: 'squads', x: 10, y: 52, w: 142, h: 272, rowH: 34, count: all.length, empty: 'No squads yet. Make one from a unit in reserve.',
      row(i, x, y, w) {
        const entry = all[i];
        const info = ask.squad(entry.id);
        const leader = session.game.units[entry.leaderId];
        const out = deployed(entry.id);
        const ready = entry.members.filter(({ unitId }) => ask.rising().includes(unitId)).length;
        const later = out ? entry.members.filter(({ unitId }) => ask.canRise(unitId)).length : 0;
        ui.hot({
          id: `squad:${entry.id}`, x, y, w, h: 33, label: entry.name, onClick: () => { current = entry.id; selected = null; creating = null; moving = false; },
          tip: { title: entry.name, lines: [{ text: `Led by ${leader?.name ?? 'nobody'}` }, { text: `${info.slots} of 5 slots, costs ${info.cost} to deploy` }, ready && { text: `${ready} can be promoted`, color: C.gold }, later && { text: `${later} can be promoted once this squad is off the map`, color: C.gold }, ...info.problems.map((code) => ({ text: reason(code), color: C.bad }))] },
          drop: (payload) => (payload.unitId ? (ask.squadOfUnit(payload.unitId)?.id === entry.id ? null : 'Pick the squad first, then drag onto its grid.') : null),
          draw(ctx, look) {
            rect(ctx, x, y, w, 33, entry.id === current ? '#53331a' : look.hover ? C.panelLit : C.panel);
            if (entry.id === current) rect(ctx, x, y, 2, 33, C.gold);
            drawLine(ctx, entry.name, x + 7, y + 4, { color: entry.id === current ? C.gold : C.text, w: w - 12 });
            const down = entry.members.filter(({ unitId }) => ask.unit(unitId).hp <= 0).length;
            const state = out ? 'On the map' : info.valid ? `${info.slots}/5 slots${down ? `, ${down} fallen` : ', ready'}` : 'Not ready';
            drawLine(ctx, state, x + 7, y + 6 + lineHeight(), { font: 'small', color: out ? C.info : info.valid ? C.dim : C.bad, w: w - (ready ? 36 : 12) });
            if (ready) {
              risingMark(ctx, x + w - 24, y + 5 + lineHeight());
              drawLine(ctx, String(ready), x + w - 12, y + 6 + lineHeight(), { font: 'small', color: C.gold });
            }
          },
        });
      },
    });
    ui.button({
      id: 'newSquad', x: 10, y: 330, w: 142, h: 19, label: creating ? 'Pick a leader..' : 'New squad', key: 'KeyN', active: Boolean(creating),
      disabled: ask.reserve().length ? false : 'You need a unit in reserve to lead it.', tip: 'Then pick a leader from the reserve.',
      onClick: () => { creating = creating ? null : { yes: true }; },
    });
  }

  function squadPanel(ui) {
    const entry = squad();
    ui.window(162, 30, 218, 326, { title: entry?.name ?? 'No squad' });
    if (!entry) {
      ui.block('Pick a unit in reserve who can lead, and make a squad around them.', 174, 60, 194, { color: C.dim });
      return;
    }
    const info = ask.squad(entry.id);
    const out = deployed(entry.id) ? reason('squad_deployed') : false;
    ui.button({ id: 'rename', x: 340, y: 33, w: 34, h: 14, font: 'small', label: 'Name', style: 'plain', tip: 'Rename this squad', onClick: () => askName(app, { title: 'Name this squad', value: entry.name, max: 18, onDone: (name) => act(app, { type: 'renameSquad', squadId: entry.id, name }) }) });
    ui.text('Enemy this way', 162, 50, { font: 'small', color: C.faint, w: 218, align: 'center' });
    ui.paint((ctx) => { for (let i = 0; i < 4; i++) { rect(ctx, 214 - i, 52 + i, 1 + i * 2, 1, C.faint); rect(ctx, 327 - i, 52 + i, 1 + i * 2, 1, C.faint); } });
    ['Front', 'Middle', 'Back'].forEach((name, row) => ui.text(name.slice(0, 1), 167, 84 + row * 60, { color: C.dim, w: 10, tip: { title: `${name} row`, text: ['Hits hardest up close, and shelters whoever stands behind.', 'Sheltered by the front row. Fewer or weaker blows for fighters.', 'Safest. Best for archers, casters and healers.'][row] } }));
    formation(ui, app, 178, 60, {
      members: entry.members, unitOf: (id) => session.game.units[id], leaderId: entry.leaderId, selected,
      edit: {
        emptyTip: () => (moving ? `Put ${session.game.units[selected].name} here` : 'Drag someone here. Or pick a unit, press Move, then click here.'),
        onCell(row, col) {
          if (moving) put(selected, row, col);
          else app.toasts.add(selected ? `To put ${session.game.units[selected].name} here, press Move first, or drag them.` : 'Drag someone here. Or pick a unit, press Move, then click a place.', 'info');
        },
        onUnit(id) {
          const target = memberOf(id);
          if (moving && selected !== id) put(selected, target.row, target.col);
          else {
            selected = selected === id && !moving ? null : id;
            moving = false;
          }
        },
        onInspect: (id) => open(app, unitScene(app, id)),
        drop(payload, row, col) {
          if (!payload.unitId) return null;
          return why(session.check(placing(app, current, payload.unitId, row, col))) || true;
        },
        onDrop: (payload, row, col) => put(payload.unitId, row, col),
      },
    });
    let y = 243;
    const facts = [
      ['Deploy', info.cost ? `${info.cost} gold` : 'Free', 'Gold to deploy this squad.', C.gold],
      ['Speed', `${Math.round(info.speed * 10) / 10}`, 'Tiles an hour on a road. The slowest member sets the pace.'],
      ['Travel', MOVES[info.move] ?? info.move, 'Decides which ground is quick or slow.'],
      ['Alignment', `${alignmentWord(info.alignment)}`, `Average alignment ${Math.round(info.alignment)}. Kind squads fight better by day, grim ones by night.`],
    ];
    facts.forEach(([name, value, tip, color = C.text], i) => {
      const left = 172 + (i % 2) * 96;
      const inset = i % 2 ? 50 : 38;
      const top = y + Math.floor(i / 2) * 13;
      ui.text(name, left, top, { font: 'small', color: C.dim, w: inset });
      ui.text(value, left + inset, top, { font: 'small', color, w: 94 - inset });
      ui.tip(`fact:${name}`, left, top, 94, 12, tip);
    });
    y += 28;
    ui.text('Whom to attack', 172, y, { font: 'small', color: C.dim, w: 198 });
    ui.choice({
      id: 'tactic', x: 172, y: y + 10, w: 200, h: 15, value: entry.tactic, onChange: (tactic) => act(app, { type: 'setTactic', squadId: entry.id, tactic }),
      options: TACTICS.map((tactic) => ({ value: tactic.id, label: tactic.short, tip: { title: tactic.name, text: tactic.text } })), font: 'small',
    });
    y += 28;
    const member = memberOf(selected);
    const unit = member && session.game.units[selected];
    const who = session.game.units[selected];
    ui.button({
      id: 'move', x: 172, y, w: 65, label: moving ? 'Where?' : 'Move', key: 'KeyM', showKey: false, active: moving, style: 'primary', disabled: !who ? 'Pick a unit first.' : out,
      tip: 'Then click a place in the grid. Someone standing there swaps places. Dragging does the same.', onClick: () => { moving = !moving; },
    });
    ui.button({ id: 'undo', x: 239, y, w: 65, label: 'Undo', key: 'KeyZ', showKey: false, sfx: null, disabled: past.length ? false : 'Nobody has been moved yet.', tip: 'Put everyone back where they stood before the last move.', onClick: undo });
    ui.button({ id: 'inspect', x: 306, y, w: 65, label: 'Sheet', key: 'KeyU', showKey: false, disabled: selected ? false : 'Pick a unit first.', tip: 'Everything about this unit: strengths, gear, promotion.', onClick: () => open(app, unitScene(app, selected)) });
    y += 20;
    ui.button({
      id: 'leader', x: 172, y, w: 65, font: 'small', label: 'Make leader', disabled: !unit ? 'Pick a unit in this squad first.' : selected === entry.leaderId ? `${unit.name} already leads.` : why(session.check({ type: 'setLeader', squadId: entry.id, unitId: selected })),
      onClick: () => act(app, { type: 'setLeader', squadId: entry.id, unitId: selected }),
    });
    const last = ask.lastOneStanding(entry);
    if (last) ui.button({
      id: 'release', x: 239, y, w: 65, font: 'small', label: 'Free leader', style: 'primary', disabled: why(session.check({ type: 'disbandSquad', squadId: entry.id })),
      tip: `Only ${session.game.units[last].name} still stands. They go to the reserve, ready for another squad. The fallen go there too, and ${entry.name} is no more.`,
      onClick: () => confirm(app, { title: `Break up ${entry.name}?`, text: `${session.game.units[last].name} and the fallen go to the reserve. Nobody leaves the company.`, yes: 'Free leader', onYes: () => release(entry) }),
    });
    else ui.button({
      id: 'remove', x: 239, y, w: 65, font: 'small', label: 'To reserve', disabled: !unit ? 'Pick a unit in this squad first.' : why(session.check({ type: 'removeUnit', unitId: selected })),
      onClick: () => change({ type: 'removeUnit', unitId: selected }),
    });
    ui.button({
      id: 'disband', x: 306, y, w: 65, font: 'small', label: 'Disband', style: 'danger', disabled: why(session.check({ type: 'disbandSquad', squadId: entry.id })),
      onClick: () => confirm(app, { title: `Disband ${entry.name}?`, text: 'Everyone goes back to the reserve. Nobody leaves the company.', yes: 'Disband', danger: true, onYes: () => act(app, { type: 'disbandSquad', squadId: entry.id }) }),
    });
  }

  function reserveList(ui) {
    const list = ask.reserve();
    ui.window(384, 30, 252, 326, { title: creating ? 'Who will lead?' : `Reserve (${list.length})` });
    ui.hot({
      id: 'reserve', x: 390, y: 52, w: 240, h: 250, label: 'Reserve', passive: false, focusable: false, sfx: null,
      drop: (payload) => (!payload.unitId || !ask.squadOfUnit(payload.unitId) ? null : why(session.check({ type: 'removeUnit', unitId: payload.unitId })) || true),
      onDrop: (payload) => change({ type: 'removeUnit', unitId: payload.unitId }),
    });
    ui.list({
      id: 'reserve', x: 390, y: 52, w: 240, h: 250, rowH: 26, count: list.length, empty: 'Everyone is in a squad. Hire more trolls where you can trade.',
      row(i, x, y, w) {
        const unit = list[i];
        const canLead = content.characters[unit.character]?.canLead ?? content.classes[unit.class].canLead;
        unitRow(ui, app, unit, x, y, w, 26, {
          id: `reserve:${unit.id}`, selected: selected === unit.id, right: content.classes[unit.class].size === 2 ? '2 slots' : '',
          disabled: creating ? why(session.check({ type: 'createSquad', unitId: unit.id, row: 1, col: content.classes[unit.class].size === 2 ? 0 : 1 })) || (canLead ? false : reason('cannot_lead')) : false,
          onClick: () => (creating ? makeSquad(unit.id) : (selected = selected === unit.id ? null : unit.id)),
          onRight: () => open(app, unitScene(app, unit.id)),
          drag: () => ({ unitId: unit.id }), ghost: unitGhost(app, unit),
        });
      },
    });
    ui.block(creating ? 'Pick who leads the new squad. Greyed units cannot lead.' : selected ? 'Drag them onto the grid, or press Move and click a place. Right click opens the unit sheet.' : `${plural(squads().length, 'squad')}. Drag units between the grid and here.`, 392, 306, 236, { font: 'small', color: C.info, lines: 2 });
    const unit = session.game.units[selected];
    const free = unit && !ask.squadOfUnit(unit.id);
    ui.button({
      id: 'dismiss', x: 390, y: 330, w: 118, h: 19, label: 'Let go', style: 'danger', disabled: !free ? 'Pick a unit in reserve first.' : why(session.check({ type: 'dismiss', unitId: selected })),
      onClick: () => confirm(app, { title: `Let ${unit.name} go?`, text: 'They leave the company for good, with nothing but their hat.', yes: 'Let go', danger: true, onYes: () => { if (act(app, { type: 'dismiss', unitId: unit.id })) selected = null; } }),
    });
    ui.button({ id: 'lead', x: 512, y: 330, w: 118, h: 19, label: 'Lead new squad', disabled: !free ? 'Pick a unit in reserve first.' : why(session.check({ type: 'createSquad', unitId: selected, row: 1, col: content.classes[unit.class].size === 2 ? 0 : 1 })), onClick: () => makeSquad(selected) });
  }
}
