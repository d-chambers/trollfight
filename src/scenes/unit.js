// Everything about one unit: what it does in each row, what it carries, what it can become.
import { drawBackdrop, header, act } from './army.js';
import { askName, confirm } from './dialogs.js';
import { prodding } from './secrets.js';
import { icon, outline, rect } from '../ui/paint.js';
import { actionTip, alignmentGauge, drawPortrait, drawUnit, fallenMark, hpBar, rowActions, statBlock } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { ELEMENTS, MOVES, plural, reason, signed, SLOTS, STATS, why } from '../ui/words.js';

/** What an item does, as short lines. */
export function itemLines(app, item) {
  const lines = [];
  const stats = Object.entries(item.stats ?? {}).filter(([, n]) => n);
  if (stats.length) lines.push(stats.map(([key, n]) => `${STATS[key]?.[1] ?? key} ${signed(n)}`).join('  '));
  if (item.element && item.element !== 'physical') lines.push(`${ELEMENTS[item.element]} attacks`);
  const resist = Object.entries(item.resist ?? {});
  if (resist.length) lines.push(resist.map(([element, n]) => `${ELEMENTS[element]} ${signed(n)}%`).join('  '));
  return lines;
}
export const itemTip = (app, item) => ({ title: item.name, lines: [{ text: item.description, color: C.dim }, ...itemLines(app, item).map((text) => ({ text, color: C.good }))] });

const TABS = [{ id: 'gear', label: 'Equipment', key: 'Digit1' }, { id: 'promote', label: 'Promotion', key: 'Digit2' }, { id: 'items', label: 'Supplies', key: 'Digit3' }, { id: 'about', label: 'About', key: 'Digit4' }];

export function unitScene(app, unitId, { tab = 'gear' } = {}) {
  const { session, ask, content } = app;
  let id = unitId;
  let slot = null;
  const prods = prodding();

  const all = () => Object.values(session.game.units);
  const unit = () => session.game.units[id];
  function turn(direction) {
    const list = all();
    id = list[(list.findIndex((u) => u.id === id) + direction + list.length) % list.length].id;
    slot = null;
  }

  return createScene(app, {
    name: 'unit',
    opaque: true,
    back() {
      if (slot) slot = null;
      else app.scenes.pop();
    },
    early: (event, ui) => prods.early(event, ui, unit()),
    under: drawBackdrop,
    over: (ctx, ui) => prods.draw(ctx, ui.time, unit()),
    build(ui) {
      const u = unit();
      const cls = content.classes[u.class];
      const stats = ask.stats(id);
      header(ui, app, 'Unit sheet', () => app.scenes.pop(), (right) => {
        const ready = ask.rising();
        const others = ready.filter((other) => other !== id);
        if (ready.length) ui.button({
          id: 'nextReady', x: right - 274, y: 4, w: 128, h: 17, label: `Next to promote (${others.length})`, font: 'small', key: 'KeyP', style: 'primary', disabled: others.length ? false : 'Nobody else can be promoted.', tip: 'The next one who can take up a better trade now.',
          onClick() {
            id = ready[(ready.indexOf(id) + 1) % ready.length];
            tab = 'promote';
            slot = null;
          },
        });
        ui.button({ id: 'next', x: right - 60, y: 4, w: 58, h: 17, label: 'Next', key: 'Period', style: 'plain', onClick: () => turn(1) });
        ui.button({ id: 'previous', x: right - 142, y: 4, w: 80, h: 17, label: 'Previous', key: 'Comma', style: 'plain', onClick: () => turn(-1) });
      });
      identity(ui, u, cls, stats);
      abilities(ui, u, cls, stats);
      ui.window(388, 30, 248, 326);
      ui.tabs({ id: 'tab', x: 394, y: 36, w: 238, tabs: TABS.map((t) => ({ ...t, key: undefined })), current: tab, onSelect: (next) => { tab = next; slot = null; } });
      ({ gear, promote, items, about })[tab](ui, u, cls);
    },
    view: () => ({ unit: id, tab, slot }),
  });

  function identity(ui, u, cls, stats) {
    ui.window(4, 30, 184, 326);
    const portrait = ask.portraitId(u);
    ui.paint((ctx) => {
      drawPortrait(ctx, portrait, 14, 40, 72, { palette: u.palette });
      rect(ctx, 92, 40, 86, 72, C.shade);
      outline(ctx, 92, 40, 86, 72, C.edge);
      ctx.save();
      ctx.beginPath();
      ctx.rect(93, 41, 84, 70);
      ctx.clip();
      drawUnit(ctx, u, 135, 106, { time: ui.time, anim: u.hp > 0 ? 'idle' : 'dead' });
      ctx.restore();
      if (u.hp <= 0) fallenMark(ctx, 164, 44, 9);
    });
    ui.text(u.name, 14, 118, { w: 118 });
    ui.button({ id: 'rename', x: 134, y: 116, w: 44, h: 14, label: 'Name', font: 'small', style: 'plain', tip: 'Rename this unit', disabled: why(session.check({ type: 'renameUnit', unitId: id, name: u.name })), onClick: () => askName(app, { title: 'A new name', value: u.name, onDone: (name) => act(app, { type: 'renameUnit', unitId: id, name }) }) });
    ui.text(cls.name, 14, 118 + lineHeight() + 1, { color: C.gold, w: 164, tip: cls.description });
    let y = 122 + lineHeight() * 2;
    ui.text(`Level ${u.level}`, 14, y, { w: 60 });
    ui.bar(80, y + 2, 98, 7, u.exp, 100, C.exp, { tip: `${u.exp} of 100 experience towards level ${u.level + 1}` });
    if (u.level < content.rules.maxLevel) {
      ui.text(`${100 - u.exp} to level ${u.level + 1}`, 80, y + 10, { font: 'small', color: C.dim, w: 98, align: 'right' });
      y += 6;
    }
    y += lineHeight() + 4;
    ui.text('Health', 14, y, { w: 60, color: C.dim });
    hpBar(ui, 80, y + 2, 98, u.hp, stats.hp, { h: 7, label: true });
    y += lineHeight() + 12;
    y += alignmentGauge(ui, 14, y, 164, u.alignment) + 5;
    ui.text('Charisma', 14, y, { font: 'small', color: C.faint, w: 80 });
    ui.text(String(Math.round(u.charisma)), 94, y, { font: 'small', color: C.dim, w: 84, align: 'right' });
    ui.bar(14, y + lineHeight('small'), 164, 5, u.charisma, 100, C.edgeLit, { tip: { title: `Charisma ${Math.round(u.charisma)} of 100`, text: 'As a leader, makes the whole squad stronger and wins towns over.' } });
    y += lineHeight('small') + 12;
    const home = ask.squadOfUnit(id);
    const lines = [
      home ? `${home.name}${home.leaderId === id ? ', leader' : ''}` : 'In reserve',
      `${MOVES[cls.move]}, ${plural(cls.size, 'slot')}`,
      `${plural(u.kills, 'enemy', 'enemies')} felled`,
    ];
    for (const line of lines) y += ui.text(line, 14, y, { font: 'small', color: C.dim, w: 164 }) + 2;
  }

  function abilities(ui, u, cls, stats) {
    ui.window(192, 30, 192, 326);
    ui.text('Strengths', 202, 40, { color: C.gold });
    let y = 42 + lineHeight();
    y += statBlock(ui, 202, y, 172, stats, u.stats) + 6;
    ui.rule(202, y, 172);
    y += 6;
    ui.text('What it does in each row', 202, y, { color: C.gold, w: 172 });
    y += lineHeight() + 2;
    const member = ask.squadOfUnit(id)?.members.find((m) => m.unitId === id);
    y += rowActions(ui, content, 202, y, 172, ask.actions(id), member?.row ?? -1) + 2;
    ui.text(member ? 'The arrow marks where it stands now.' : 'In reserve, so in no row yet.', 202, y, { font: 'small', color: C.faint, w: 172 });
    y += lineHeight('small') + 6;
    ui.rule(202, y, 172);
    y += 6;
    ui.text('Takes less or more damage', 202, y, { color: C.gold, w: 172 });
    y += lineHeight() + 2;
    const resists = Object.entries(stats.resist).filter(([, n]) => n);
    if (!resists.length) ui.text('Nothing out of the ordinary.', 202, y, { font: 'small', color: C.dim, w: 172 });
    resists.slice(0, 8).forEach(([element, n], i) => {
      const left = 202 + (i % 2) * 88;
      const top = y + Math.floor(i / 2) * 15;
      ui.icon(element, left, top - 2, { size: 12 });
      ui.text(n > 0 ? `${n}% less` : `${-n}% more`, left + 16, top, { font: 'small', color: n > 0 ? C.good : C.bad, w: 68 });
      ui.tip(`resist:${element}`, left, top - 2, 84, 13, `${ELEMENTS[element]}: takes ${Math.abs(n)}% ${n > 0 ? 'less' : 'more'} damage.`);
    });
  }

  function gear(ui, u, cls) {
    let y = 60;
    for (const key of ['weapon', 'armor', 'shield', 'accessory']) {
      const item = content.items[u.equip[key]];
      const has = cls.slots.includes(key);
      const top = y;
      ui.hot({
        id: `slot:${key}`, x: 394, y, w: 236, h: 26, label: SLOTS[key], disabled: has ? false : `A ${cls.name} has no use for this.`,
        tip: item ? itemTip(app, item) : has ? 'Empty. Click to choose something.' : undefined, onClick: () => { slot = slot === key ? null : key; },
        draw(ctx, look) {
          rect(ctx, 394, top, 236, 26, slot === key ? '#53331a' : look.hover && has ? C.panelLit : C.shade);
          outline(ctx, 394, top, 236, 26, slot === key ? C.edgeLit : C.panelLit);
          drawLine(ctx, SLOTS[key], 400, top + 8, { font: 'small', color: C.faint, w: 50 });
          if (item) icon(ctx, item.id, 452, top + 5, 16);
          drawLine(ctx, item?.name ?? (has ? 'Empty' : 'Not used'), 474, top + 3, { color: item ? C.text : C.faint, w: 150 });
          if (item) drawLine(ctx, itemLines(app, item)[0] ?? '', 474, top + 4 + lineHeight(), { font: 'small', color: C.good, w: 150 });
        },
      });
      y += 28;
    }
    y += 4;
    if (!slot) {
      ui.block('Pick a slot to see what fits. Equipment changes strengths, and some weapons change the element of attacks.', 398, y + 2, 228, { font: 'small', color: C.info });
      return;
    }
    const chosen = slot;
    const options = Object.keys(session.game.items).map((key) => content.items[key]).filter((item) => item.type === 'equipment' && item.slot === chosen);
    const worn = u.equip[chosen];
    const rows = [...(worn ? [null] : []), ...options];
    ui.text(`In store for ${SLOTS[chosen].toLowerCase()}`, 398, y, { color: C.gold, w: 228 });
    const current = content.items[worn]?.stats ?? {};
    ui.list({
      id: `gear:${chosen}`, x: 394, y: y + lineHeight() + 2, w: 236, h: 348 - y - lineHeight() - 2, rowH: 27, count: rows.length, empty: 'Nothing for this slot. Buy some where you can trade.',
      row(i, x, top, w) {
        const item = rows[i];
        const command = { type: 'equip', unitId: id, slot: chosen, itemId: item?.id ?? null };
        const refused = why(session.check(command));
        ui.hot({
          id: `equip:${item?.id ?? 'none'}`, x, y: top, w, h: 26, label: item?.name ?? 'Take off', disabled: refused, tip: item ? itemTip(app, item) : 'Put it back in the store.', sfx: SFX.equip, onClick: () => act(app, command),
          draw(ctx, look) {
            rect(ctx, x, top, w, 26, look.hover ? C.panelLit : C.panel);
            if (!item) return drawLine(ctx, 'Take off', x + 26, top + 8, { color: refused ? C.faint : C.text });
            icon(ctx, item.id, x + 5, top + 5, 16, refused ? 0.4 : 1);
            drawLine(ctx, `${item.name}${session.game.items[item.id] > 1 ? ` x${session.game.items[item.id]}` : ''}`, x + 26, top + 3, { color: refused ? C.faint : C.text, w: w - 30 });
            // Change against what is worn now.
            const keys = [...new Set([...Object.keys(item.stats ?? {}), ...Object.keys(current)])];
            const changes = keys.map((key) => [key, (item.stats?.[key] ?? 0) - (current[key] ?? 0)]).filter(([, n]) => n);
            drawLine(ctx, refused ? 'Cannot use' : changes.map(([key, n]) => `${STATS[key]?.[1] ?? key} ${signed(n)}`).join('  ') || itemLines(app, item)[0] || 'Changes nothing', x + 26, top + 4 + lineHeight(), { font: 'small', color: refused ? C.bad : C.good, w: w - 30 });
          },
        });
      },
    });
  }

  function promote(ui, u, cls) {
    const paths = ask.promotions(id);
    if (!paths.length) {
      ui.block(cls.size === 2 ? `A ${cls.name} is already everything it means to be.` : `A ${cls.name} has no further trade to learn.`, 398, 62, 228, { color: C.dim });
      return;
    }
    // The row they stand in now is the one that matters to them.
    const standing = ask.squadOfUnit(id)?.members.find((m) => m.unitId === id)?.row ?? -1;
    ui.list({
      id: 'promotions', x: 394, y: 58, w: 236, h: 292, rowH: 100, count: paths.length,
      row(i, x, y, w) {
        const { classId, ok, reasons } = paths[i];
        const next = content.classes[classId];
        const needs = cls.promotions.find((p) => p.to === classId);
        ui.paint((ctx) => {
          rect(ctx, x, y, w, 98, C.panel);
          rect(ctx, x, y + 98, w, 2, C.ink);
          ctx.save();
          ctx.beginPath();
          ctx.rect(x, y, w, 98);
          ctx.clip();
          drawUnit(ctx, { class: classId, palette: u.palette }, x + 30, y + 58, { time: ui.time });
          ctx.restore();
        });
        ui.text(next.name, x + 62, y + 5, { color: C.gold, w: w - 68, tip: next.description });
        // Each requirement with a tick or a cross beside what the unit has now.
        const checks = [];
        if (needs) {
          checks.push([u.level >= needs.level, `Level ${needs.level}`, `now ${u.level}`]);
          const [low, high] = [needs.alignMin ?? 0, needs.alignMax ?? 100];
          if (low > 0 || high < 100) checks.push([u.alignment >= low && u.alignment <= high, high >= 100 ? `Alignment ${low} or more` : low <= 0 ? `Alignment ${high} or less` : `Alignment ${low} to ${high}`, `now ${Math.round(u.alignment)}`]);
          if (needs.charisma) checks.push([u.charisma >= needs.charisma, `Charisma ${needs.charisma}`, `now ${Math.round(u.charisma)}`]);
          if (needs.item) checks.push([Boolean(session.game.items[needs.item]), content.items[needs.item].name, session.game.items[needs.item] ? 'used up' : 'none']);
        } else checks.push([true, 'Go back to an old trade', '']);
        if (reasons.includes('dead') && checks.length < 4) checks.push([false, 'On their feet', 'fallen']);
        checks.forEach(([met, label, now], j) => {
          const top = y + 8 + lineHeight() + j * 11;
          ui.paint((ctx) => mark(ctx, x + 62, top + 1, met));
          ui.text(label, x + 73, top, { font: 'small', color: met ? C.dim : C.bad, w: w - 124 });
          ui.text(now, x + w - 50, top, { font: 'small', color: C.faint, w: 46, align: 'right' });
        });
        next.rows.forEach((entry, row) => {
          const here = row === standing;
          ui.text(['Front', 'Middle', 'Back'][row], x + 5, y + 66 + row * 10, { font: 'small', color: here ? C.gold : C.faint, w: 30 });
          ui.text(`${content.actions[entry.action].name}, ${plural(entry.count, 'turn')}`, x + 37, y + 66 + row * 10, { font: 'small', color: here ? C.text : C.dim, w: 112, tip: actionTip(content, entry) });
        });
        const refused = why(session.check({ type: 'promote', unitId: id, classId }));
        ui.button({ id: `promote:${classId}`, x: x + w - 84, y: y + 77, w: 80, h: 17, label: needs ? 'Promote' : 'Go back', style: needs ? 'primary' : undefined, tip: needs ? undefined : `They work as a ${next.name} again.`, disabled: refused,
          onClick() {
            const go = () => act(app, { type: 'promote', unitId: id, classId });
            if (needs) return go();
            confirm(app, { title: `Go back to ${next.name}?`, text: `${u.name} gives up being a ${cls.name}, and has to meet its demands again to return.`, yes: 'Go back', no: 'Stay as they are', onYes: go });
          },
        });
      },
    });
  }

  function items(ui) {
    const list = Object.keys(session.game.items).map((key) => content.items[key]).filter((item) => item.type === 'consumable');
    ui.list({
      id: 'supplies', x: 394, y: 58, w: 236, h: 292, rowH: 54, count: list.length, empty: 'No supplies. Buy some where you can trade, or look for buried things on the map.',
      row(i, x, y, w) {
        const item = list[i];
        ui.paint((ctx) => { rect(ctx, x, y, w, 53, C.panel); icon(ctx, item.id, x + 5, y + 5, 16); });
        ui.text(`${item.name} x${session.game.items[item.id]}`, x + 26, y + 4, { w: w - 80 });
        ui.block(item.description, x + 26, y + 6 + lineHeight(), w - 80, { font: 'small', color: C.dim, lines: 3 });
        const command = { type: 'useItem', itemId: item.id, unitId: id };
        ui.button({ id: `use:${item.id}`, x: x + w - 48, y: y + 18, w: 44, h: 17, label: 'Use', disabled: why(session.check(command)), onClick: () => act(app, command) });
        ui.tip(`supply:${item.id}`, x, y, w - 50, 52, itemTip(app, item));
      },
    });
  }

  function about(ui, u, cls) {
    let y = 62;
    const person = content.characters[u.character];
    if (person?.title) y += ui.block(person.title, 398, y, 228, { color: C.gold }) + 6;
    y += ui.block(cls.description, 398, y, 228) + 8;
    if (cls.tags.length) y += ui.text(`Kind: ${cls.tags.join(', ')}`, 398, y, { font: 'small', color: C.dim, w: 228 }) + 4;
    for (const code of cls.abilities ?? []) {
      const known = ABILITIES[code];
      if (!known) continue;
      y += ui.text(known[0], 398, y, { color: C.gold, w: 228 });
      y += ui.block(known[1], 398, y, 228, { font: 'small', color: C.dim }) + 5;
    }
    ui.text(cls.canLead ? 'Can lead a squad.' : reason('cannot_lead'), 398, y, { font: 'small', color: C.info, w: 228 });
  }
}

function mark(ctx, x, y, met) {
  const dots = met ? [[0, 3], [1, 4], [2, 5], [3, 4], [4, 3], [5, 2], [6, 1]] : [[0, 0], [1, 1], [2, 2], [3, 3], [4, 4], [5, 5], [5, 0], [4, 1], [3, 2], [2, 3], [1, 4], [0, 5]];
  for (const [i, j] of dots) rect(ctx, x + i, y + j, 1, 2, met ? C.good : C.bad);
}

/** Passive rules by code, from docs/GDD.md section 3. */
export const ABILITIES = {
  shield_allies: ['Shields others', 'May step in front of a blow meant for a neighbour or whoever stands behind.'],
  rage: ['Rage', 'Hits harder below half health.'],
  keen: ['Keen', 'Lands critical blows more often.'],
  steadfast: ['Steadfast', 'Hexes and stuns rarely stick.'],
  steady: ['Steady', 'Hexes and stuns rarely stick.'],
  unmoved: ['Unmoved', 'Immune to hexes, stuns and being moved.'],
  channel: ['Channels', 'Magic takes the element of what it carries.'],
  banner: ['Banner', 'As leader, makes the whole squad a little stronger.'],
  beast_friend: ['Friend of beasts', 'Beasts in the same squad hit harder.'],
  doll_friend: ['Friend of dolls', 'Golems in the same squad hit harder.'],
  zeal: ['Zeal', 'Fights harder, not worse, once the leader has fallen.'],
  unquiet: ['Unquiet', 'Gets up again after a battle unless burned by fire or light.'],
  day_blood: ['Day blood', 'Stronger by day, weaker by night.'],
  night_blood: ['Night blood', 'Stronger by night, weaker by day.'],
};
