// Between stages: the continent on an old chart, the stages that are open, and the army.
import { chartPlace, getBackground, getPin, prepare } from '../art/index.js';
import { blit } from '../core/draw.js';
import { icon, INK, outline, parchment, rect } from '../ui/paint.js';
import { purse } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, drawLine, textWidth } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural, visitText } from '../ui/words.js';
import { armyScene } from './army.js';
import { cardsScene } from './cards.js';
import { openMenu } from './dialogs.js';
import { itemsScene } from './items.js';
import { logScene } from './log.js';

const BOX = { w: 236, h: 150 }; // the lowest it is
const INNER = BOX.w - 22; // the room for words in it
const PAN = 360; // pixels a second
const DRAWN = 1.6; // seconds in which a new way is inked in
/** Corners for the stage window, the usual one first. */
const CORNERS = [[396, 158], [8, 158], [396, 28], [8, 28]];

export function chartScene(app) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  const isWon = (id) => game.mapsWon.includes(id);
  const news = new Set([...flow.opened].filter((id) => game.mapsOpen.includes(id)));
  let mapId = [...news][0] ?? game.mapsOpen.find((id) => !isWon(id)) ?? null;
  let painted = false;
  let listing = false;
  let time = 0;
  let size = { w: 640, h: 360 };
  const eye = { x: 0, y: 0 };
  const keys = new Set();
  let drag = null;
  prepare({ backgrounds: ['chart'] }).then(() => {
    const { w, h } = getBackground('chart');
    size = { w, h };
    painted = true;
    if (mapId) look(mapId);
  });

  const clampEye = () => {
    eye.x = Math.max(0, Math.min(size.w - 640, eye.x));
    eye.y = Math.max(0, Math.min(size.h - 360, eye.y));
  };
  function look(id) {
    const [x, y] = chartPlace(id);
    Object.assign(eye, { x: Math.round(x - 320), y: Math.round(y - 170) });
    clampEye();
  }
  const spot = (id) => {
    const [x, y] = chartPlace(id);
    return [x - Math.round(eye.x), y - Math.round(eye.y)];
  };
  /** The corner that leaves the chosen stage in sight and hides the fewest others. */
  function cornerFor(chosen, tall) {
    const hides = ([x, y], id) => { const [a, b] = spot(id); return a > x - 16 && a < x + BOX.w + 16 && b > y - 16 && b < y + tall + 16; };
    const cost = (corner) => game.mapsOpen.filter((id) => hides(corner, id)).length + (hides(corner, chosen) ? 100 : 0);
    const corners = CORNERS.map(([x, y]) => [x, y === 158 ? 308 - tall : y]);
    return corners.reduce((best, corner) => (cost(corner) < cost(best) ? corner : best));
  }
  const choose = (id, isFar) => {
    mapId = id;
    listing = false;
    if (isFar) look(id);
  };
  const start = (id) => {
    if (flow.order({ type: 'startMap', mapId: id }).ok) flow.opened.clear();
    flow.next();
  };

  /** The ways walked so far: from every stage that is won to those it opened. A new one is inked in as one watches. */
  function ways(ctx) {
    const done = Math.min(1, time / DRAWN);
    for (const from of game.mapsWon) {
      for (const to of content.maps[from]?.unlocks ?? []) {
        if (!game.mapsOpen.includes(to)) continue;
        const [[ax, ay], [bx, by]] = [spot(from), spot(to)];
        const far = Math.hypot(bx - ax, by - ay);
        const bend = Math.min(18, far * 0.16) * ((from + to).length % 2 ? 1 : -1);
        const [mx, my] = [(ax + bx) / 2 - ((by - ay) / far) * bend, (ay + by) / 2 + ((bx - ax) / far) * bend];
        const upTo = news.has(to) ? done : 1;
        for (let d = 19; d < far - 17; d += 6) {
          const t = d / far;
          if (t > upTo) break;
          const at = (a, m, b) => (1 - t) ** 2 * a + 2 * t * (1 - t) * m + t * t * b;
          const [x, y] = [at(ax, mx, bx), at(ay, my, by)];
          rect(ctx, x - 1.5, y - 1.5, 4, 4, '#4a1a12');
          rect(ctx, x - 1, y - 1, 3, 3, isWon(to) ? '#a4553a' : '#d8482c');
        }
      }
    }
  }

  function stages(ui) {
    for (const id of game.mapsOpen) {
      const [x, y] = spot(id);
      if (x < -20 || x > 660 || y < -20 || y > 380) continue;
      const state = isWon(id) ? 'won' : 'open';
      ui.hot({
        id: `stage:${id}`, x: x - 16, y: y - 16, w: 32, h: 32, label: content.maps[id].name, ground: true, sfx: SFX.tab, onClick: () => choose(id),
        draw(ctx, { hover, focus }) {
          const lit = hover || focus || mapId === id;
          if (news.has(id) && time < DRAWN) return; // the way there is still being drawn
          blit(ctx, getPin(state, { lit }), x - 18, y - 18 - (state === 'open' && Math.floor(time * 2) % 2 ? 1 : 0));
          if (!lit) return;
          const name = content.maps[id].name;
          const w = textWidth(name, 'body') + 14;
          const left = Math.max(2, Math.min(638 - w, x - w / 2));
          parchment(ctx, left, y + 18, w, 17);
          drawLine(ctx, name, left + w / 2, y + 20, { align: 'center', color: INK });
        },
      });
    }
  }

  function stageWindow(ui) {
    const def = content.maps[mapId];
    const words = isWon(mapId) ? visitText(def) : def.briefing;
    const note = isWon(mapId) ? 'The way there costs a day, and every noon you stay costs reputation.' : `You have ${plural(def.deadline, 'noon')} to win it. Every noon after that costs reputation.`;
    const h = Math.max(BOX.h, blockHeight(words, 'body', INNER) + blockHeight(note, 'small', INNER) + 72);
    const box = ui.window(...cornerFor(mapId, h), BOX.w, h, { title: def.name });
    const used = ui.block(words, box.x + 2, box.y + 3, INNER);
    ui.block(note, box.x + 2, box.y + used + 7, INNER, { font: 'small', color: C.dim });
    ui.button({ id: 'unpick', x: box.x, y: box.y + box.h - 21, w: 62, h: 20, label: 'Close', style: 'plain', onClick: () => { mapId = null; } });
    ui.button({ id: 'start', x: box.x + box.w - 142, y: box.y + box.h - 21, w: 142, h: 20, label: isWon(mapId) ? 'Go back there' : 'March', style: 'primary', onClick: () => start(mapId) });
  }

  /** Every land on the chart: those still to be won first. */
  function landList(ui) {
    const list = [...game.mapsOpen].sort((a, b) => isWon(a) - isWon(b));
    const box = ui.window(6, 28, 236, 284, { title: `Lands: ${plural(game.mapsWon.length, 'one', 'of them')} free` });
    ui.list({
      id: 'lands', x: box.x, y: box.y + 1, w: box.w, h: box.h - 2, rowH: 21, count: list.length,
      row(i, x, y, w) {
        const id = list[i];
        ui.hot({
          id: `land:${id}`, x, y, w, h: 20, label: content.maps[id].name, sfx: SFX.tab, onClick: () => choose(id, true),
          draw(ctx, { hover, focus }) {
            rect(ctx, x, y, w, 20, hover || focus ? C.panelLit : C.panel);
            icon(ctx, isWon(id) ? 'flag' : 'attack', x + 3, y + 2, 16);
            drawLine(ctx, content.maps[id].name, x + 24, y + 3, { w: w - 90, color: isWon(id) ? C.text : C.gold });
            drawLine(ctx, isWon(id) ? 'free' : 'to be won', x + w - 5, y + 5, { font: 'small', align: 'right', color: isWon(id) ? C.good : C.bad });
          },
        });
      },
    });
  }

  function move(dt, ui) {
    if (size.w <= 640 && size.h <= 360) return;
    const { x, y, inside } = app.input;
    const by = (a, b) => (a.some((key) => keys.has(key)) ? 1 : 0) - (b.some((key) => keys.has(key)) ? 1 : 0);
    let dx = by(['ArrowRight', 'KeyD'], ['ArrowLeft', 'KeyA']);
    let dy = by(['ArrowDown', 'KeyS'], ['ArrowUp', 'KeyW']);
    if (app.settings.edgeScroll && inside && !drag && !ui.usingKeyboard) {
      dx ||= Number(x >= 636) - Number(x <= 3);
      dy ||= Number(y >= 356) - Number(y <= 3);
    }
    eye.x += dx * PAN * dt;
    eye.y += dy * PAN * dt;
    clampEye();
  }

  return createScene(app, {
    name: 'chart',
    opaque: true,
    music: 'chart',
    enter() {
      flow.autosave();
      flow.next(); // somebody may be waiting with something to say
    },
    covered: () => { keys.clear(); drag = null; },
    uncovered: () => flow.next(),
    resync: () => flow.resync(),
    update(dt, ui) {
      if (painted) time += dt;
      move(dt, ui);
      app.warmer.run(3);
    },
    early(event, ui) {
      if (event.type === 'keydown') keys.add(event.code);
      if (event.type === 'keyup') keys.delete(event.code);
      if (event.type === 'cancel') { keys.clear(); drag = null; }
      if (event.type === 'down' && event.button === 0 && ui.under === null) drag = { x: event.x, y: event.y };
      if (event.type === 'move' && drag) {
        eye.x -= event.x - drag.x;
        eye.y -= event.y - drag.y;
        drag = { x: event.x, y: event.y };
        clampEye();
      }
      if (event.type === 'up') drag = null;
      return false;
    },
    back() {
      if (listing) listing = false;
      else if (mapId) mapId = null;
      else openMenu(app);
    },
    view: () => ({ mapId, listing, painted }),
    under(ctx) {
      if (!painted) {
        rect(ctx, 0, 0, 640, 360, '#2a1a10');
        return void drawLine(ctx, 'Unrolling the chart', 320, 172, { align: 'center', color: '#d8c090' });
      }
      blit(ctx, getBackground('chart'), -Math.round(eye.x), -Math.round(eye.y));
      return void ways(ctx);
    },
    build(ui) {
      if (painted) stages(ui);
      ui.paint((ctx) => {
        const title = `${game.leaderName}'s camp: ${plural(Object.values(game.units).filter(({ dead }) => !dead).length, 'soul')}, ${plural(Object.keys(game.squads).length, 'squad')}`;
        const w = textWidth(title, 'body') + 24;
        rect(ctx, 6, 5, w, 18, C.veil);
        outline(ctx, 6, 5, w, 18, C.edge, 0.5);
        drawLine(ctx, title, 18, 8, { color: C.text });
      });
      purse(ui, app, 634, 5);
      if (listing) landList(ui);
      else if (content.maps[mapId]) stageWindow(ui);
      ui.tiles({
        x: 218, y: 333, w: 34, h: 22, above: true,
        tiles: [
          { id: 'army', icon: 'army', label: 'Army', key: 'KeyU', badge: ask.rising().size || null, onClick: () => open(app, armyScene(app)) },
          { id: 'cards', icon: 'cards', label: 'Cards', key: 'KeyC', badge: game.cards.length || null, onClick: () => open(app, cardsScene(app)) },
          { id: 'items', icon: 'field_kit', label: 'Things', key: 'KeyI', onClick: () => open(app, itemsScene(app)) },
          { id: 'log', icon: 'book', label: 'Log', key: 'KeyL', onClick: () => open(app, logScene(app, { tab: 'reputation' })) },
          { id: 'places', icon: 'map', label: 'Lands', key: 'KeyP', active: listing, badge: game.mapsOpen.length > 1 ? game.mapsOpen.length : null, onClick: () => { listing = !listing; } },
          { id: 'menu', icon: 'options', label: 'Menu', onClick: () => openMenu(app) },
        ],
      });
    },
  });
}
