// Between stages: the realm on an old chart, the stages that are open, and the army.
import { chartPlace, getBackground, getPin, prepare } from '../art/index.js';
import { blit } from '../core/draw.js';
import { outline, rect } from '../ui/paint.js';
import { purse } from '../ui/parts.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { drawLine } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural } from '../ui/words.js';
import { armyScene } from './army.js';
import { cardsScene } from './cards.js';
import { openMenu } from './dialogs.js';
import { itemsScene } from './items.js';
import { logScene } from './log.js';
import { endCardScene } from './outcome.js';

const BOX = { w: 224, h: 138 };
/** Corners for the stage window, the usual one first. */
const CORNERS = [[330, 158], [86, 158], [330, 54], [86, 54]];
/** The corner that leaves the chosen stage in sight and hides the fewest others. */
function cornerFor(chosen, stages) {
  const hides = ([x, y], id) => { const [a, b] = chartPlace(id); return a > x - 16 && a < x + BOX.w + 16 && b > y - 16 && b < y + BOX.h + 16; };
  const cost = (corner) => stages.filter((id) => hides(corner, id)).length + (hides(corner, chosen) ? 100 : 0);
  return CORNERS.reduce((best, corner) => (cost(corner) < cost(best) ? corner : best));
}

function stone(ctx, x, y, w, h, text, color = '#f4efe2') {
  rect(ctx, x + 2, y + 2, w, h, 'rgba(0,0,0,0.45)');
  rect(ctx, x, y, w, h, C.ink);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#6d6a78');
  rect(ctx, x + 1, y + 1, w - 2, 1.5, '#a5a2b4');
  rect(ctx, x + 1, y + h - 2.5, w - 2, 1.5, '#403d4c');
  outline(ctx, x + 4, y + 4, w - 8, h - 8, '#8c8998', 0.5);
  drawLine(ctx, text, x + 8, y + Math.round((h - 13) / 2), { w: w - 16, align: 'center', color, shadow: '#1c1a26' });
}

export function chartScene(app) {
  const { ask, content, flow, session } = app;
  const { game } = session;
  let mapId = game.mapsOpen.find((id) => !game.mapsWon.includes(id)) ?? null;
  let painted = false;
  prepare({ backgrounds: ['chart'] }).then(() => { painted = true; });
  const start = (id) => {
    flow.order({ type: 'startMap', mapId: id });
    flow.next();
  };
  return createScene(app, {
    name: 'chart',
    opaque: true,
    music: 'camp',
    enter() {
      flow.autosave();
      flow.next(); // somebody may be waiting with something to say
    },
    uncovered: () => flow.next(),
    resync: () => flow.resync(),
    update: () => app.warmer.run(3),
    back: () => (mapId && game.mapsWon.includes(mapId) ? (mapId = null) : openMenu(app)),
    view: () => ({ mapId }),
    under(ctx) {
      if (painted) blit(ctx, getBackground('chart'), 0, 0);
      else rect(ctx, 0, 0, 640, 360, '#2a1a10');
      stone(ctx, 218, 26, 204, 25, 'The realm of the Raven Empress');
    },
    build(ui) {
      purse(ui, app, 634, 5);
      for (const id of game.mapsOpen) {
        const [x, y] = chartPlace(id);
        const state = game.mapsWon.includes(id) ? 'won' : 'open';
        ui.hot({
          id: `stage:${id}`, x: x - 16, y: y - 16, w: 32, h: 32, label: content.maps[id].name, sfx: SFX.tab, onClick: () => { mapId = id; },
          draw: (ctx, { hover, focus }) => blit(ctx, getPin(state, { lit: hover || focus || mapId === id }), x - 18, y - 18),
        });
      }
      const def = content.maps[mapId];
      if (def) {
        const isWon = game.mapsWon.includes(mapId);
        const box = ui.window(...cornerFor(mapId, game.mapsOpen), BOX.w, BOX.h, { title: def.name });
        ui.block(isWon ? 'This land is free. Go back to hire, trade and rest. Staying past a noon costs reputation.' : def.briefing, box.x + 2, box.y + 4, box.w - 4, { lines: 5 });
        ui.button({ id: 'start', x: box.x + 64, y: box.y + box.h - 21, w: 142, h: 20, label: isWon ? 'Go back there' : 'March', style: 'primary', onClick: () => start(mapId) });
      } else ui.paint((ctx) => stone(ctx, 200, 296, 240, 26, `${game.leaderName}'s camp: ${plural(Object.keys(game.units).length, 'unit')}`));
      const done = game.flags.part_one_done || game.mapsWon.includes(content.rules.firstMap);
      ui.tiles({
        x: 218, y: 326, w: 34, h: 22, above: true,
        tiles: [
          { id: 'army', icon: 'army', label: 'Army', key: 'KeyU', badge: ask.rising().size || null, onClick: () => open(app, armyScene(app)) },
          { id: 'cards', icon: 'cards', label: 'Cards', key: 'KeyC', badge: game.cards.length || null, onClick: () => open(app, cardsScene(app)) },
          { id: 'items', icon: 'field_kit', label: 'Things', key: 'KeyI', onClick: () => open(app, itemsScene(app)) },
          { id: 'log', icon: 'book', label: 'Log', key: 'KeyL', onClick: () => open(app, logScene(app, { tab: 'reputation' })) },
          done && { id: 'end', icon: 'scroll', label: 'The story so far', onClick: () => open(app, endCardScene(app)) },
          { id: 'menu', icon: 'options', label: 'Menu', onClick: () => openMenu(app) },
        ],
      });
    },
  });
}
