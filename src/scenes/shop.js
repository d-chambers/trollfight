// Buying, selling and hiring, in camp or at a town with a squad in it.
import { act, drawBackdrop, header } from './army.js';
import { itemLines, itemTip } from './unit.js';
import { icon, outline, rect } from '../ui/paint.js';
import { drawUnit, rowActions } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight, textWidth } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { ELEMENTS, MOVES, plural, signed, SLOTS, STATS, why } from '../ui/words.js';

export function shopScene(app, siteId, { tab = 'buy' } = {}) {
  const { session, ask, content } = app;
  const at = siteId ? { siteId } : {};
  let chosen = null;
  let count = 1;
  /** Who gains by the chosen item, in the order first shown: a second click must not fall on somebody else. */
  let order = [];

  const pick = (id) => {
    chosen = id;
    count = 1;
    order = [];
  };
  const owned = (id) => session.game.items[id] ?? 0;

  return createScene(app, {
    name: 'shop',
    opaque: true,
    back: () => app.scenes.pop(),
    under: drawBackdrop,
    build(ui) {
      const site = siteId && ask.siteDef(siteId);
      const stock = ask.trade(siteId ?? undefined);
      header(ui, app, site ? `Trade at ${site.name}` : 'Trade in camp', () => app.scenes.pop());
      const tabs = [
        { id: 'buy', label: 'Buy', disabled: stock.items.length ? false : 'Nothing is sold here.' },
        { id: 'sell', label: 'Sell' },
        { id: 'hire', label: 'Hire', disabled: stock.hires.length ? false : 'Nobody here is looking for work.' },
      ];
      if (tabs.find((t) => t.id === tab).disabled) tab = tabs.find((t) => !t.disabled).id;
      ui.window(4, 30, 366, 326);
      ui.tabs({ id: 'tab', x: 11, y: 36, w: 353, tabs, current: tab, onSelect: (next) => { tab = next; pick(null); } });
      ui.window(374, 30, 262, 326);
      if (tab === 'hire') hire(ui, stock.hires);
      else trade(ui, tab === 'buy' ? stock.items.map(({ itemId, buy }) => ({ id: itemId, price: buy })) : ownedItems());
    },
    view() {
      const list = tab !== 'hire' && content.items[chosen]?.type === 'equipment' && ask.gains(chosen);
      return { tab, chosen, count, gains: list ? { of: list.length, helped: list.filter(({ effect }) => effect.useful).length } : null };
    },
  });

  /** One line for the list: the whole text, or the sentence that matters most. The rest is beside the list. */
  function inShort({ description, type }) {
    if (textWidth(description, 'small') <= 220) return description;
    const sentences = description.split(/(?<=\.) /);
    return type === 'key' ? sentences.at(-1) : sentences[0];
  }
  function ownedItems() {
    return Object.keys(session.game.items).map((id) => ({ id, price: ask.sellPrice(id) }));
  }

  function trade(ui, list) {
    if (!list.some((entry) => entry.id === chosen)) pick(list[0]?.id ?? null);
    ui.list({
      id: `stock:${tab}`, x: 11, y: 57, w: 352, h: 292, rowH: 28, count: list.length, empty: 'There is nothing in the store to sell.',
      row(i, x, y, w) {
        const { id, price } = list[i];
        const item = content.items[id];
        const poor = tab === 'buy' && price > session.game.gold;
        ui.hot({
          id: `item:${id}`, x, y, w, h: 27, label: item.name, tip: itemTip(app, item), onClick: () => pick(id),
          draw(ctx, look) {
            rect(ctx, x, y, w, 27, chosen === id ? '#53331a' : look.hover ? C.panelLit : C.panel);
            if (chosen === id) outline(ctx, x, y, w, 27, C.edgeLit);
            icon(ctx, id, x + 6, y + 5, 16);
            drawLine(ctx, item.name, x + 28, y + 3, { w: 190, color: C.text });
            drawLine(ctx, itemLines(app, item)[0] ?? inShort(item), x + 28, y + 4 + lineHeight(), { font: 'small', color: item.stats ? C.good : C.dim, w: 220 });
            drawLine(ctx, price ? `${price} g` : 'Not for sale', x + w - 74, y + 3, { color: poor || !price ? C.bad : C.gold, w: 68, align: 'right' });
            drawLine(ctx, poor ? 'too dear' : `have ${owned(id)}`, x + w - 74, y + 4 + lineHeight(), { font: 'small', color: poor ? C.bad : owned(id) ? C.text : C.dim, w: 68, align: 'right' });
          },
        });
      },
    });
    if (!chosen) return;
    const item = content.items[chosen];
    const { price } = list.find((entry) => entry.id === chosen);
    ui.well(386, 42, 40, 40);
    ui.icon(chosen, 390, 46, { size: 32 });
    ui.text(item.name, 434, 44, { color: C.gold, w: 192 });
    ui.text(item.type === 'equipment' ? SLOTS[item.slot] : item.type === 'consumable' ? 'Used on one unit' : 'Keepsake', 434, 46 + lineHeight(), { font: 'small', color: C.dim, w: 192 });
    let y = 90;
    y += ui.block(item.description, 386, y, 238) + 6;
    for (const text of itemLines(app, item)) y += ui.block(text, 386, y, 238, { color: C.good }) + 2;
    if (item.type === 'equipment') {
      y += 4;
      whoGains(ui, item, ask.gains(chosen), y, price);
    }
    const command = { type: tab, itemId: chosen, count, ...at };
    const refused = why(session.check(command));
    ui.rule(386, 292, 238);
    ui.button({ id: 'less', x: 386, y: 300, w: 22, h: 20, label: '-', key: 'Minus', showKey: false, disabled: count > 1 ? false : 'One is the least.', onClick: () => { count--; } });
    ui.text(String(count), 408, 305, { w: 34, align: 'center' });
    ui.button({ id: 'more', x: 442, y: 300, w: 22, h: 20, label: '+', key: 'Equal', showKey: false, disabled: count >= 99 ? 'Ninety-nine at a time is the most.' : why(session.check({ ...command, count: count + 1 })), onClick: () => { count++; } });
    ui.text(`Total ${price * count} gold`, 474, 305, { color: C.gold, w: 150, align: 'right' });
    ui.button({
      id: tab, x: 386, y: 326, w: 238, h: 22, label: tab === 'buy' ? 'Buy' : 'Sell', key: 'KeyB', style: 'primary', disabled: refused, sfx: SFX.coin,
      onClick() {
        if (!act(app, command)) return;
        app.toasts.add(tab === 'buy' ? `Bought ${item.name}${count > 1 ? ` x${count}` : ''}.` : `Sold ${item.name}${count > 1 ? ` x${count}` : ''}.`, 'gold', item.id);
        count = 1;
      },
    });
  }

  /** Everybody who can wear it, those it helps first, with what it would change. */
  function whoGains(ui, item, gains, y, price) {
    if (!order.length) order = gains.map(({ unit }) => unit.id);
    const list = [...gains].sort((a, b) => order.indexOf(a.unit.id) - order.indexOf(b.unit.id));
    const helped = list.filter(({ effect }) => effect.useful).length;
    if (!list.length) return y + ui.text('Nobody in the company can use this.', 386, y, { color: C.bad, w: 238 });
    if (!helped) y += ui.block(list.every(({ unit }) => Object.values(unit.equip).includes(item.id)) ? 'Everyone who can use this wears it already.' : `${plural(list.length, 'troll')} could wear this, but it would change nothing for any of them.`, 386, y, 238, { color: C.bad }) + 3;
    else y += ui.text(helped === list.length ? `Changes something for ${plural(helped, 'troll')}` : `Changes something for ${helped} of ${list.length} who can wear it`, 386, y, { font: 'small', color: C.info, w: 238 }) + 3;
    if (tab === 'buy' && helped) y += ui.text(owned(item.id) ? 'Click a troll to give them the one you have.' : `Click a troll to buy one for them: ${price} gold.`, 386, y - 2, { font: 'small', color: C.gold, w: 238 });
    const room = Math.max(0, Math.floor((288 - y) / 13));
    const shown = list.length > room ? list.slice(0, room - 1) : list;
    for (const { unit, effect } of shown) {
      const element = effect.elements[0];
      const says = [
        ...Object.entries(effect.stats).map(([key, n]) => `${STATS[key][1]} ${signed(n)}`),
        ...(element ? [`${ELEMENTS[element.to]} attacks`] : []),
        ...Object.entries(effect.resist).map(([key, n]) => `${ELEMENTS[key]} ${signed(n)}%`),
      ].join(' ');
      if (tab === 'buy' && effect.useful) give(ui, item, unit, y);
      ui.text(unit.name, 390, y, { font: 'small', w: 90, color: effect.useful ? C.text : C.faint });
      const worn = Object.values(unit.equip).includes(item.id);
      ui.text(worn ? 'wears it' : says || 'does nothing', 484, y, { font: 'small', color: effect.useful ? C.good : C.faint, w: 142, tip: says || undefined });
      y += 13;
    }
    if (shown.length < list.length) ui.text(`and ${list.length - shown.length} more`, 390, y, { font: 'small', color: C.faint, w: 236 });
    return y;
  }

  /** A row that puts the item straight on a troll: one from the supplies, or else one bought for them. */
  function give(ui, item, unit, y) {
    const buy = { type: 'buy', itemId: item.id, count: 1, ...at };
    const wear = { type: 'equip', unitId: unit.id, slot: item.slot, itemId: item.id };
    const have = owned(item.id) > 0;
    const { ok, reason: code } = session.check(wear);
    const refused = ok || code === 'not_enough_items' ? !have && why(session.check(buy)) : why({ ok, reason: code });
    ui.hot({
      id: `give:${unit.id}`, x: 386, y: y - 2, w: 238, h: 12, label: `Give it to ${unit.name}`, disabled: refused, sfx: SFX.equip,
      tip: have ? `Give ${unit.name} the one in your supplies.` : `Buy one and give it to ${unit.name}. What they wear now goes to your supplies.`,
      onClick() {
        if ((!have && !act(app, buy)) || !act(app, wear)) return;
        app.toasts.add(`${unit.name} now has ${item.name}.`, 'good', item.id);
      },
      draw: (ctx, { hover, disabled }) => { if (hover && !disabled) rect(ctx, 386, y - 2, 238, 12, C.panelLit); },
    });
  }

  function hire(ui, list) {
    if (!list.some((entry) => entry.classId === chosen)) pick(list[0]?.classId ?? null);
    ui.list({
      id: 'hires', x: 11, y: 57, w: 352, h: 292, rowH: 44, count: list.length,
      row(i, x, y, w) {
        const { classId, level, cost } = list[i];
        const cls = content.classes[classId];
        const poor = cost > session.game.gold;
        ui.hot({
          id: `hire:${classId}`, x, y, w, h: 43, label: cls.name, tip: cls.description, onClick: () => pick(classId),
          draw(ctx, look) {
            rect(ctx, x, y, w, 43, chosen === classId ? '#53331a' : look.hover ? C.panelLit : C.panel);
            if (chosen === classId) outline(ctx, x, y, w, 43, C.edgeLit);
            ctx.save();
            ctx.beginPath();
            ctx.rect(x + 1, y + 1, 60, 41);
            ctx.clip();
            drawUnit(ctx, { class: classId, palette: 'hearth' }, x + 30, y + 40, { time: look.hover ? ui.time : 0 });
            ctx.restore();
            drawLine(ctx, cls.name, x + 66, y + 7, { w: 180, color: C.text });
            drawLine(ctx, `Level ${level}, ${plural(cls.size, 'slot')}, ${MOVES[cls.move].toLowerCase()}`, x + 66, y + 9 + lineHeight(), { font: 'small', color: C.dim, w: 200 });
            drawLine(ctx, `${cost} g`, x + w - 74, y + 7, { color: poor ? C.bad : C.gold, w: 68, align: 'right' });
            if (poor) drawLine(ctx, 'too dear', x + w - 74, y + 9 + lineHeight(), { font: 'small', color: C.bad, w: 68, align: 'right' });
          },
        });
      },
    });
    if (!chosen) return;
    const cls = content.classes[chosen];
    const { cost } = list.find((entry) => entry.classId === chosen);
    ui.text(cls.name, 386, 42, { color: C.gold, w: 238 });
    let y = 46 + lineHeight();
    y += ui.block(cls.description, 386, y, 238) + 8;
    y += rowActions(ui, content, 386, y, 238, cls.rows) + 6;
    y += ui.text(cls.canLead ? 'Can lead a squad.' : 'Cannot lead a squad.', 386, y, { font: 'small', color: C.info, w: 238 }) + 2;
    y += ui.text(`${cls.cost} gold more each time their squad deploys.`, 386, y, { font: 'small', color: C.dim, w: 238 }) + 2;
    ui.text(`Joins the reserve (${app.ask.reserve().length} there now). Place them in Army.`, 386, y, { font: 'small', color: C.info, w: 238 });
    const command = { type: 'hire', classId: chosen, ...at };
    ui.text(`${cost} gold`, 386, 305, { color: C.gold, w: 238, align: 'right' });
    ui.button({ id: 'hire', x: 386, y: 326, w: 238, h: 22, label: `Hire a ${cls.name}`, key: 'KeyB', style: 'primary', disabled: why(session.check(command)), sfx: SFX.coin, onClick: () => act(app, command) });
  }
}
