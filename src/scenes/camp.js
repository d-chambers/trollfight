// Between maps: mend the army, spend the money, then choose the road.
import { getBackground } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { act, armyScene } from './army.js';
import { menu, saves } from './dialogs.js';
import { shopScene } from './shop.js';
import { drawUnit } from '../ui/parts.js';
import { rect } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { blockHeight, lineHeight, wrap } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural, reputationWord, why } from '../ui/words.js';

const BACKDROPS = { map1: 'camp_marsh', map2: 'camp_hills', map3: 'camp_snow' };

export function campScene(app) {
  const { session, content, flow } = app;
  let next = null;

  return createScene(app, {
    name: 'camp',
    fades: true,
    music: 'camp',
    toasts: { top: 192, shown: 2 },
    back: () => menu(app),
    update() {
      flow.pump();
      flow.cues.length = 0;
      flow.sync();
    },
    under(ctx, ui) {
      const won = session.game.mapsWon.at(-1);
      drawFrame(ctx, getBackground(BACKDROPS[won] ?? 'camp_marsh'), 0, 0);
      // The company around the fire.
      const living = Object.values(session.game.units).filter((unit) => unit.hp > 0).sort((a, b) => b.level - a.level).slice(0, 7);
      living.forEach((unit, i) => drawUnit(ctx, unit, 250 + i * 56 - (i % 2) * 8, 318 + (i % 2) * 20, { time: ui.time + i * 0.4, facing: i < 3 ? 'right' : 'left' }));
      rect(ctx, 0, 0, 640, 360, 'rgba(10,8,24,0.18)');
    },
    build(ui) {
      const { game } = session;
      const open_ = game.mapsOpen.map((id) => content.maps[id]).filter(Boolean);
      if (!open_.some((map) => map.id === next)) next = open_[0]?.id ?? null;
      const map = content.maps[next];
      const box = ui.window(8, 8, 186, 176, { title: 'Camp' });
      ui.icon('gold', box.x, box.y, { size: 16 });
      ui.text(String(game.gold), box.x + 20, box.y + 3, { color: C.gold, w: 40, tip: 'Gold' });
      ui.icon('reputation', box.x + 60, box.y, { size: 16 });
      ui.text(reputationWord(game.reputation), box.x + 79, box.y + 3, { w: box.w - 79, tip: `Reputation ${Math.round(game.reputation)} of 100. It decides who joins you, and how this ends.` });
      const fallen = Object.values(game.units).filter((unit) => unit.hp <= 0).length;
      ui.text(`${plural(Object.keys(game.units).length, 'troll')}, ${plural(Object.keys(game.squads).length, 'squad')}${fallen ? `, ${fallen} fallen` : ''}`, box.x, box.y + 20, { font: 'small', color: fallen ? C.bad : C.dim, w: box.w });
      const todo = app.ask.suggestions();
      if (todo.length) {
        // Under the camp window, where it can be read before marching off.
        const h = todo.reduce((sum, text) => sum + blockHeight(`${text}.`, 'small', 166) + 2, 0) + 6;
        ui.hot({
          id: 'todo', x: 8, y: 188, w: 186, h, label: 'Things to do in Army', focusable: false, onClick: () => open(app, armyScene(app)),
          draw(ctx) {
            rect(ctx, 8, 188, 186, h, 'rgba(13,10,20,0.85)');
            rect(ctx, 8, 188, 2, h, C.gold);
          },
        });
        let top = 192;
        for (const text of todo) top += ui.block(`${text}.`, 16, top, 166, { font: 'small', color: C.gold }) + 2;
      }
      const entries = [
        ['army', app.ask.rising().length ? `Army: ${app.ask.rising().length} to promote` : 'Army', 'KeyA', () => open(app, armyScene(app)), todo.length ? { text: 'Squads, formations, equipment and promotions.', lines: todo.map((text) => ({ text: `${text}.`, color: C.gold })) } : 'Squads, formations, equipment and promotions.'],
        ['trade', 'Trade and hire', 'KeyT', () => open(app, shopScene(app, null)), 'Buy supplies and equipment, sell spares, hire trolls.'],
        ['save', 'Save', 'KeyS', () => saves(app, 'save'), 'Keep this moment in a slot of your own.'],
        ['menu', 'Menu', 'Escape', () => menu(app), 'Options, loading and leaving.'],
      ];
      entries.forEach(([id, label, key, onClick, tip], i) => ui.button({ id, x: box.x, y: box.y + 36 + i * 24, w: box.w, h: 21, label, key, onClick, tip }));

      if (!map) return;
      const w = 262;
      ui.window(370, 8, w, 176, { title: 'The road ahead' });
      let y = 30;
      if (open_.length > 1) {
        ui.choice({ id: 'map', x: 380, y, w: w - 20, options: open_.map((entry) => ({ value: entry.id, label: entry.name })), value: next, onChange: (id) => { next = id; } });
        y += 22;
      } else y += ui.text(map.name, 380, y + 2, { font: 'title', color: C.gold, w: w - 20 }) + 4;
      y += ui.block(map.briefing, 380, y, w - 20, { font: wrap(map.briefing, 'body', w - 20).length * lineHeight() > 118 - y ? 'small' : 'body' }) + 6;
      const ready = Object.keys(game.squads).filter((id) => app.ask.squad(id).valid).length;
      ui.text(ready ? `${plural(ready, 'squad')} ready to march` : 'No squad is ready to march', 380, 142, { color: ready ? C.info : C.bad, w: w - 20 });
      ui.button({
        id: 'march', x: 380, y: 156, w: w - 20, h: 22, label: `March to ${map.name}`, style: 'primary', key: 'KeyM',
        disabled: ready ? why(session.check({ type: 'startMap', mapId: next })) : 'Make a squad with a living leader first, in Army.',
        onClick() {
          if (!act(app, { type: 'startMap', mapId: next })) return;
          app.toasts.clear(); // camp news stays in camp
          flow.sync();
        },
      });
    },
  });
}
