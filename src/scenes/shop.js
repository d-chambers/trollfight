// Trade over the map: a town's shop or the travelling trader, people for hire, and a temple that brings back the fallen.
import { figure, mini } from '../ui/figure.js';
import { dim, itemIcon, rect } from '../ui/paint.js';
import { purse, rowActions, unitRow } from '../ui/parts.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { MOVES, reason, why } from '../ui/words.js';
import { confirm } from './dialogs.js';
import { gives } from './unit.js';

const close = (app, ui, x, y, w = 96) => ui.button({ id: 'close', x, y, w, h: 20, label: 'Back', onClick: () => app.scenes.pop() });
const order = (app, command, sound) => {
  const result = app.flow.order(command, sound);
  if (!result.ok) app.toasts.add(reason(result.reason), 'bad');
  return result.ok;
};

/** Why somebody should think twice before selling this, or null. */
export function regret(content, game, itemId, count = 1) {
  if (content.items[itemId].type === 'story' || JSON.stringify(content.endings).includes(`"${itemId}"`)) return 'Somebody may ask for it one day, or the story may turn on it, and no shop will sell it back to you.';
  const opens = Object.values(content.classes).some(({ needs }) => needs?.item === itemId);
  return opens && count >= game.items[itemId] ? 'It opens a class that is reached in no other way, and this is the last you have.' : null;
}

/** @param {{siteId?: string}} where no site: the travelling trader */
export function shopScene(app, { siteId } = {}) {
  const { ask, content, session } = app;
  const { game } = session;
  let mode = 'buy';
  let itemId = null;
  let count = 1;
  const at = siteId ? { siteId } : {};
  return createScene(app, {
    name: 'shop',
    under: (ctx) => dim(ctx, 0.35),
    back: () => app.scenes.pop(),
    exit: () => app.flow.autosave(),
    view: () => ({ mode, itemId, count }),
    build(ui) {
      const box = ui.window(122, 28, 396, 304, { title: siteId ? `Shop in ${ask.siteDef(siteId).name}` : 'The travelling trader' });
      purse(ui, app, box.x + box.w, box.y + 3);
      ui.tabs({ id: 'mode', x: box.x, y: box.y + 2, w: 190, h: 18, tabs: [{ id: 'buy', label: 'Buy' }, { id: 'sell', label: 'Sell' }], current: mode, onSelect(id) { mode = id; itemId = null; count = 1; } });
      const goods = mode === 'buy' ? ask.goods(siteId) ?? [] : Object.keys(game.items);
      if (!goods.includes(itemId)) {
        itemId = goods[0] ?? null;
        count = 1;
      }
      const price = (id) => (mode === 'buy' ? content.items[id].price : ask.sellPrice(id));
      ui.list({
        id: `goods:${mode}`, x: box.x, y: box.y + 24, w: box.w, h: 134, rowH: 22, count: goods.length, empty: mode === 'buy' ? 'Nothing is on sale here.' : 'You have nothing to sell.',
        row(i, x, y, w) {
          const item = content.items[goods[i]];
          ui.hot({
            id: `goods:${item.id}`, x, y, w, h: 21, label: item.name, sfx: SFX.tab, onClick() { itemId = item.id; count = 1; },
            draw(ctx, { hover, focus }) {
              rect(ctx, x, y, w, 21, item.id === itemId ? C.chosen : hover || focus ? C.panelLit : C.panel);
              itemIcon(ctx, item, x + 4, y + 2);
              const dear = mode === 'buy' && price(item.id) > game.gold;
              drawLine(ctx, item.name, x + 26, y + 4, { w: 190, color: dear ? C.faint : C.text });
              if (game.items[item.id]) drawLine(ctx, `have ${game.items[item.id]}`, x + w - 90, y + 6, { font: 'small', align: 'right', color: C.dim });
              drawLine(ctx, price(item.id).toLocaleString('en'), x + w - 8, y + 4, { align: 'right', color: dear ? C.bad : C.gold });
            },
          });
        },
      });
      const y = box.y + 164;
      if (itemId) {
        const item = content.items[itemId];
        ui.block(item.type === 'equipment' ? `${item.text} ${gives(item)}.` : item.text, box.x + 4, y, box.w - 8, { color: C.dim });
        const command = { type: mode, itemId, count, ...at };
        const more = session.check({ ...command, count: count + 1 });
        ui.text('How many', box.x + 4, y + 52, { color: C.label });
        ui.button({ id: 'less', x: box.x + 72, y: y + 49, w: 22, h: 19, label: '-', sfx: SFX.tab, disabled: count > 1 ? false : 'One is the least.', onClick: () => { count--; } });
        ui.text(String(count), box.x + 96, y + 52, { w: 30, align: 'center', color: C.gold });
        ui.button({ id: 'more', x: box.x + 128, y: y + 49, w: 22, h: 19, label: '+', sfx: SFX.tab, disabled: why(more), onClick: () => { count++; } });
        ui.text(`${(price(itemId) * count).toLocaleString('en')} gold`, box.x + 160, y + 52, { w: 100, color: C.gold });
        ui.button({ id: 'trade', x: box.x + 262, y: y + 49, w: 116, h: 20, label: mode === 'buy' ? 'Buy' : 'Sell', style: 'primary', sfx: null, disabled: why(session.check(command)), onClick() {
          const trade = () => order(app, command, SFX.coin) && (count = 1);
          const rue = mode === 'sell' && regret(content, game, itemId, count);
          if (rue) confirm(app, { title: `Sell ${item.name}`, text: `For ${(price(itemId) * count).toLocaleString('en')} gold? ${rue}`, yes: 'Sell it', no: 'Keep it', style: 'danger', onYes: trade });
          else trade();
        } });
      }
      close(app, ui, box.x + 282, box.y + box.h - 21);
    },
  });
}

export function hireScene(app, { squadId }) {
  const { ask, content, session } = app;
  let classId = null;
  function hire(command) {
    const { units, squads } = session.game;
    const before = new Set(Object.keys(units));
    if (!order(app, command, SFX.coin)) return;
    const text = `${Object.values(units).find(({ id }) => !before.has(id)).name} joined ${squads[squadId].name}`;
    if (ask.squad(squadId).slots < 5) return void app.toasts.add(text, 'good');
    app.flow.say(text, 'good');
    app.scenes.pop(); // the squad is full
  }
  return createScene(app, {
    name: 'hire',
    toasts: { top: 6 },
    under: (ctx) => dim(ctx, 0.35),
    back: () => app.scenes.pop(),
    exit: () => app.flow.autosave(),
    build(ui) {
      const offers = ask.hires(squadId);
      if (!offers.some((offer) => offer.classId === classId)) classId = offers[0]?.classId ?? null;
      const leader = ask.leaderOf(squadId);
      const { slots } = ask.squad(squadId);
      const box = ui.window(88, 28, 464, 304, { title: `Hiring: who comes to a ${ask.classOf(leader).name}` });
      ui.list({
        id: 'offers', x: box.x, y: box.y + 2, w: 186, h: box.h - 4, rowH: 34, count: offers.length, empty: 'Nobody here will join this leader.',
        row(i, x, y, w) {
          const { classId: id, level, price } = offers[i];
          const def = content.classes[id];
          ui.hot({
            id: `offer:${id}`, x, y, w, h: 33, label: def.name, sfx: SFX.tab, onClick: () => { classId = id; },
            draw(ctx, { hover, focus }) {
              rect(ctx, x, y, w, 33, id === classId ? C.chosen : hover || focus ? C.panelLit : C.panel);
              mini(ctx, id, x + 18, y + 33, { width: 32, height: 32 });
              drawLine(ctx, def.name, x + 38, y + 3, { w: w - 42 });
              drawLine(ctx, `Level ${level}`, x + 38, y + 18, { font: 'small', color: C.dim });
              drawLine(ctx, price.toLocaleString('en'), x + w - 6, y + 17, { align: 'right', color: price > session.game.gold ? C.bad : C.gold });
            },
          });
        },
      });
      const offer = offers.find((one) => one.classId === classId);
      const x = box.x + 196;
      const w = box.w - 198;
      if (offer) {
        const def = content.classes[classId];
        ui.paint((ctx) => {
          rect(ctx, x, box.y + 2, 62, 62, C.shade);
          figure(ctx, classId, x + 31, box.y + 58, { time: ui.time });
        });
        ui.text(def.name, x + 70, box.y + 4, { color: C.gold, w: w - 70 });
        ui.text(`${def.size === 'L' ? 'Large' : 'Small'}, ${def.canLead ? 'can lead' : 'cannot lead'}`, x + 70, box.y + 20, { color: C.dim, w: w - 70 });
        ui.text(MOVES[def.move][0], x + 70, box.y + 36, { color: C.dim });
        const used = ui.block(def.text, x, box.y + 72, w);
        rowActions(ui, app, x, box.y + 80 + used, w, def.rows);
        const size = def.size === 'L' ? 2 : 1;
        const command = { type: 'hire', squadId, classId };
        const answer = session.check(command);
        const isBarred = !answer.ok && answer.reason !== 'not_enough_gold'; // the purse says that much
        ui.block(slots + size > 5 ? reason('squad_full') : isBarred ? reason(answer.reason) : 'Joins this squad at once.', x, box.y + 128 + used, w, { color: isBarred ? C.bad : C.dim });
        ui.button({ id: 'hire', x, y: box.y + box.h - 48, w, h: 21, label: `Hire for ${offer.price.toLocaleString('en')}`, style: 'primary', sfx: null, disabled: why(answer), onClick: () => hire(command) });
      }
      purse(ui, app, x + 104, box.y + box.h - 20);
      close(app, ui, box.x + box.w - 98, box.y + box.h - 22);
    },
  });
}

export function reviveScene(app, { siteId }) {
  const { ask, session } = app;
  return createScene(app, {
    name: 'revive',
    music: 'temple',
    under: (ctx) => dim(ctx, 0.35),
    back: () => app.scenes.pop(),
    exit: () => app.flow.autosave(),
    build(ui) {
      const fallen = ask.fallenAt(siteId);
      const box = ui.window(160, 58, 320, 244, { title: `${ask.siteDef(siteId).name}: the fallen` });
      purse(ui, app, box.x + box.w, box.y + 3);
      ui.list({
        id: 'fallen', x: box.x, y: box.y + 24, w: box.w, h: box.h - 52, rowH: 32, count: fallen.length, empty: 'Nobody here has fallen. The bells are quiet.',
        row(i, x, y, w) {
          const unit = fallen[i];
          const command = { type: 'revive', unitId: unit.id, siteId };
          unitRow(ui, app, unit, x, y, w, 32, { id: `revive:${unit.id}`, right: `${ask.reviveCost(unit).toLocaleString('en')} gold`, disabled: why(session.check(command)), sfx: null, onClick: () => order(app, command, SFX.revive) });
        },
      });
      const price = fallen.reduce((sum, unit) => sum + ask.reviveCost(unit), 0);
      ui.button({
        id: 'all', x: box.x, y: box.y + box.h - 22, w: 200, h: 20, label: `Bring back all: ${price.toLocaleString('en')}`, style: 'primary', sfx: null,
        disabled: !fallen.length ? 'Nobody here has fallen.' : price > session.game.gold ? reason('not_enough_gold') : false,
        onClick: () => fallen.forEach((unit) => order(app, { type: 'revive', unitId: unit.id, siteId }, SFX.revive)),
      });
      close(app, ui, box.x + box.w - 98, box.y + box.h - 22);
    },
  });
}
