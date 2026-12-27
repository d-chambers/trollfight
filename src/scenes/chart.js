// Between stages: the realm on an old chart, the stages that are open, and the army.
import { DETAIL } from '../core/draw.js';
import { icon, outline, rect } from '../ui/paint.js';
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

/** Where each stage lies on the chart. */
const PLACE = { stage01: [212, 236], trial: [366, 150] };
const INK = '#5a4326';

let paper = null;
/** Coast, hills and rivers of the realm, drawn once. */
function paintChart() {
  const canvas = document.createElement('canvas');
  canvas.width = 640 * DETAIL;
  canvas.height = 360 * DETAIL;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.scale(DETAIL, DETAIL);
  let n = 77;
  const dice = () => ((n = (n * 16807) % 2147483647) / 2147483647);
  ctx.fillStyle = '#2a1a10';
  ctx.fillRect(0, 0, 640, 360);
  for (let y = 0; y < 360; y += 2) {
    const tone = Math.sin(y * 0.09 + Math.sin(y * 0.031) * 3) * 7;
    ctx.fillStyle = `rgb(${52 + tone},${33 + tone * 0.7},${20 + tone * 0.5})`;
    ctx.fillRect(0, y, 640, 1.5);
  }
  const sheet = ctx.createLinearGradient(80, 0, 560, 0);
  for (const [stop, color] of [[0, '#b99a62'], [0.12, '#e2cd9b'], [0.5, '#efdfb4'], [0.88, '#e0ca96'], [1, '#b08f56']]) sheet.addColorStop(stop, color);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillRect(74, 22, 500, 326);
  ctx.fillStyle = sheet;
  ctx.fillRect(70, 18, 500, 324);
  ctx.save();
  ctx.beginPath();
  ctx.rect(84, 20, 472, 320);
  ctx.clip();
  // The sea lies to the west and south.
  const coast = [[84, 40], [150, 46], [178, 84], [160, 122], [196, 150], [182, 190], [204, 214], [190, 250], [226, 268], [270, 258], [300, 282], [352, 276], [392, 304], [450, 292], [506, 312], [556, 300]];
  const trace = (grow) => {
    ctx.beginPath();
    ctx.moveTo(84 - grow, 340 + grow);
    ctx.lineTo(84 - grow, coast[0][1]);
    let [px, py] = coast[0];
    n = 991;
    for (const [x, y] of coast.slice(1)) {
      for (let i = 1; i <= 6; i++) ctx.lineTo(px + ((x - px) * i) / 6 + (dice() - 0.5) * 7 - grow, py + ((y - py) * i) / 6 + (dice() - 0.5) * 7 + grow);
      [px, py] = [x, y];
    }
    ctx.lineTo(556, 340 + grow);
    ctx.closePath();
  };
  trace(0);
  ctx.fillStyle = '#93a9b4';
  ctx.fill();
  for (const [width, alpha] of [[9, 0.18], [5, 0.25], [1.5, 0.95]]) {
    ctx.strokeStyle = `rgba(70,52,34,${alpha})`;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(74,96,110,0.7)';
  ctx.lineWidth = 1;
  for (const [x, y] of [[110, 120], [130, 200], [120, 280], [200, 310], [300, 320], [440, 326], [140, 160], [98, 236], [250, 296]]) {
    ctx.beginPath();
    ctx.arc(x, y, 5, Math.PI, 0);
    ctx.arc(x + 10, y, 5, Math.PI, 0);
    ctx.stroke();
  }
  ctx.strokeStyle = '#7f98a6';
  ctx.lineWidth = 2;
  for (const line of [[[470, 60], [430, 110], [392, 130], [352, 190], [300, 220], [262, 262]], [[300, 60], [282, 120], [230, 150], [192, 152]]]) {
    ctx.beginPath();
    line.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.stroke();
  }
  const peak = (x, y, s) => {
    ctx.beginPath();
    ctx.moveTo(x - s, y);
    ctx.lineTo(x, y - s * 1.3);
    ctx.lineTo(x + s, y);
    ctx.fillStyle = '#c9ad78';
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y - s * 1.3);
    ctx.lineTo(x + s, y);
    ctx.lineTo(x + s * 0.2, y);
    ctx.fillStyle = 'rgba(90,67,38,0.55)';
    ctx.fill();
  };
  for (const [x, y, s] of [[486, 92, 13], [510, 104, 16], [530, 88, 12], [462, 78, 9], [500, 74, 10], [254, 86, 9], [270, 94, 11], [420, 214, 9], [438, 224, 12], [456, 214, 9], [340, 80, 8]]) peak(x, y, s);
  ctx.fillStyle = '#7c8a52';
  for (let i = 0; i < 90; i++) {
    const [cx, cy] = [[330, 110], [400, 170], [260, 190], [480, 250]][i % 4];
    ctx.beginPath();
    ctx.arc(cx + (dice() - 0.5) * 60, cy + (dice() - 0.5) * 34, 2 + dice() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (let i = 0; i < 260; i++) {
    ctx.fillStyle = `rgba(110,80,40,${dice() * 0.12})`;
    ctx.fillRect(84 + dice() * 470, 20 + dice() * 318, 1 + dice() * 9, 0.5 + dice());
  }
  // The Empress's keep, far in the northeast.
  ctx.fillStyle = INK;
  ctx.fillRect(518, 52, 14, 14);
  for (const x of [516, 523, 530]) ctx.fillRect(x, 46, 4, 8);
  ctx.restore();
  for (const x of [50, 548]) {
    const roll = ctx.createLinearGradient(x, 0, x + 42, 0);
    for (const [stop, color] of [[0, '#5c4322'], [0.3, '#e8d3a0'], [0.55, '#cdb074'], [1, '#4a3418']]) roll.addColorStop(stop, color);
    ctx.fillStyle = 'rgba(0,0,0,0.4)';
    ctx.fillRect(x + 4, 14, 42, 340);
    ctx.fillStyle = roll;
    ctx.fillRect(x, 10, 42, 338);
    ctx.fillStyle = '#3a2410';
    ctx.fillRect(x + 10, 4, 22, 7);
    ctx.fillRect(x + 10, 347, 22, 7);
  }
  return canvas;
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
      paper ??= paintChart();
      ctx.drawImage(paper, 0, 0, 640, 360);
      stone(ctx, 218, 26, 204, 25, 'The realm of the Raven Empress');
    },
    build(ui) {
      purse(ui, app, 634, 5);
      for (const id of game.mapsOpen) {
        const [x, y] = PLACE[id] ?? [320, 180];
        const isWon = game.mapsWon.includes(id);
        ui.hot({
          id: `stage:${id}`, x: x - 16, y: y - 16, w: 32, h: 32, label: content.maps[id].name, sfx: SFX.tab, onClick: () => { mapId = id; },
          draw(ctx, { hover, focus }) {
            const lit = hover || focus || mapId === id;
            ctx.beginPath();
            ctx.arc(x, y, 14, 0, Math.PI * 2);
            ctx.fillStyle = lit ? '#fff1b8' : 'rgba(250,236,190,0.75)';
            ctx.fill();
            ctx.lineWidth = lit ? 2 : 1;
            ctx.strokeStyle = lit ? '#c47a10' : INK;
            ctx.stroke();
            icon(ctx, isWon ? 'flag' : 'attack', x - 9, y - 9, 18);
          },
        });
      }
      const def = content.maps[mapId];
      if (def) {
        const isWon = game.mapsWon.includes(mapId);
        const box = ui.window(330, 158, 224, 138, { title: def.name });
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
          done && { id: 'end', icon: 'crown', label: 'The story so far', onClick: () => open(app, endCardScene(app)) },
          { id: 'menu', icon: 'options', label: 'Menu', onClick: () => openMenu(app) },
        ],
      });
    },
  });
}
