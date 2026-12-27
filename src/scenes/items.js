// The baggage: a thing on the left, whoever or whatever it can be used on at the right.
import { itemIcon, rect } from '../ui/paint.js';
import { purse, unitRow } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { drawWall } from '../ui/wall.js';
import { plural, reason, SITES, why } from '../ui/words.js';
import { gives } from './unit.js';

/** @param {{squadId?: string, itemId?: string}} [start] `squadId` puts its members first */
export function itemsScene(app, start = {}) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  let itemId = start.itemId ?? null;
  let news = '';

  const bag = () => Object.entries(game.items).map(([id, count]) => ({ ...content.items[id], count })).sort((a, b) => (a.type > b.type ? 1 : a.type < b.type ? -1 : a.name.localeCompare(b.name)));

  /** Everything the chosen thing can be aimed at: {id, command, unit?} or {id, command, name, note}. */
  function aims(item) {
    const units = () => {
      const near = new Set(game.squads[start.squadId]?.members.map(({ unitId }) => unitId));
      return Object.values(game.units).sort((a, b) => Number(near.has(b.id)) - Number(near.has(a.id)));
    };
    if (item.type === 'equipment') return units().map((unit) => ({ id: unit.id, unit, command: { type: 'equip', unitId: unit.id, itemId: item.id } }));
    if (item.type === 'story') return [];
    const command = { type: 'useItem', itemId: item.id };
    switch (item.target) {
      case 'unit': return units().map((unit) => ({ id: unit.id, unit, command: { ...command, unitId: unit.id } }));
      case 'squad': return Object.values(game.squads).map(({ id, name }) => ({ id, name, note: game.map?.deployed[id] ? 'on the map' : '', command: { ...command, squadId: id } }));
      case 'site': return Object.values(game.squads).filter(({ id }) => game.map?.deployed[id]).flatMap(({ id: squadId, name }) => ask.sites().map((site) => ({ id: `${squadId}:${site.id}`, name: `${name} to ${site.name}`, note: SITES[site.type], command: { ...command, squadId, siteId: site.id } })));
      case 'enemy': return (game.map ? ask.others() : []).map(({ id }) => ({ id, name: ask.squadData(id).name, note: '', command: { ...command, targetId: id } }));
      default: return [{ id: 'now', name: 'Use it now', note: '', command }];
    }
  }

  function use(item, aim) {
    const before = new Map(aim.unit ? [[aim.unit.id, { ...aim.unit, stats: { ...aim.unit.stats } }]] : []);
    const at = flow.lines.length;
    const result = flow.order(aim.command, item.type === 'equipment' ? SFX.drop : SFX.revive);
    if (!result.ok) return void app.toasts.add(reason(result.reason), 'bad');
    const was = aim.unit && before.get(aim.unit.id);
    const now = aim.unit && game.units[aim.unit.id];
    const told = flow.lines.slice(at).map(({ text }) => text);
    news = item.type === 'equipment' ? `${aim.unit.name} wears ${item.name}.`
      : was?.dead && now && !now.dead ? `${now.name} is back.`
        : was && now?.hp > was.hp ? `${now.name} has ${now.hp} hit points, ${now.hp - was.hp} more.`
          : told.at(-1) ?? `Used ${item.name}.`;
    if (flow.waits) app.scenes.pop(); // something is to be shown on the map
    return undefined;
  }

  return createScene(app, {
    name: 'items',
    opaque: true,
    under: drawWall,
    back: () => app.scenes.pop(),
    exit: () => flow.autosave(),
    view: () => ({ itemId, news }),
    build(ui) {
      const list = bag();
      if (!list.some(({ id }) => id === itemId)) itemId = list[0]?.id ?? null;
      const box = ui.window(6, 6, 290, 348, { title: `Baggage: ${plural(list.length, 'kind')}` });
      ui.list({
        id: 'bag', x: box.x, y: box.y + 2, w: box.w, h: box.h - 2, rowH: 22, count: list.length, empty: 'The baggage is empty. Towns sell supplies; most of what can be worn is buried, or given.',
        row(i, x, y, w) {
          const item = list[i];
          ui.hot({
            id: `item:${item.id}`, x, y, w, h: 21, label: item.name, sfx: SFX.tab, onClick() { itemId = item.id; news = ''; },
            draw(ctx, { hover, focus }) {
              rect(ctx, x, y, w, 21, item.id === itemId ? C.chosen : hover || focus ? C.panelLit : C.panel);
              itemIcon(ctx, item, x + 4, y + 2);
              drawLine(ctx, item.name, x + 26, y + 4, { w: w - 106 });
              drawLine(ctx, { equipment: 'to wear', story: 'to keep' }[item.type] ?? '', x + w - 34, y + 6, { font: 'small', align: 'right', color: C.info });
              drawLine(ctx, `x${item.count}`, x + w - 6, y + 4, { align: 'right', color: C.gold });
            },
          });
        },
      });
      purse(ui, app, 634, 6);
      ui.button({ id: 'close', x: 302, y: 5, w: 96, h: 19, label: 'Back', style: 'primary', onClick: () => app.scenes.pop() });
      const item = content.items[itemId];
      const right = ui.window(302, 28, 332, 326, { title: item?.name ?? 'Nothing chosen' });
      if (!item) return;
      const used = ui.block(item.type === 'equipment' ? `${item.text}\n${gives(item)}` : item.text, right.x + 4, right.y + 5, right.w - 8);
      const all = aims(item);
      const top = right.y + used + 13;
      ui.text(news || (item.type === 'equipment' ? 'Who should wear it?' : item.type === 'story' ? 'Nothing to use: it matters to somebody, or to the story.' : item.target === 'none' || !item.target ? 'It needs no target.' : 'On whom?'), right.x + 4, top, { color: news ? C.good : C.label, w: right.w - 8 });
      ui.list({
        id: 'aims', x: right.x, y: top + 18, w: right.w, h: right.y + right.h - top - 18, rowH: 30, count: all.length, empty: item.type === 'story' ? 'Keep it, and see who asks for it. A shop would pay half its worth.' : 'There is nothing in sight to use it on.',
        row(i, x, y, w) {
          const aim = all[i];
          const spec = { id: `aim:${aim.id}`, disabled: why(session.check(aim.command)), onClick: () => use(item, aim), sfx: null };
          if (aim.unit) unitRow(ui, app, aim.unit, x, y, w, 30, { ...spec, right: aim.unit.equip && item.type === 'equipment' ? content.items[aim.unit.equip].name : '' });
          else ui.button({ ...spec, x, y, w, h: 29, label: aim.note ? `${aim.name} (${aim.note})` : aim.name, style: 'plain' });
        },
      });
    },
  });
}
