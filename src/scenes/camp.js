// Between maps: mend the army, spend the money, then choose the road.
import { getBackground } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { act, armyScene } from './army.js';
import { confirm, menu, saves } from './dialogs.js';
import { reviveScene } from './mapwindows.js';
import { shopScene } from './shop.js';
import { drawUnit } from '../ui/parts.js';
import { outline, rect } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { blockHeight, drawLine, lineHeight, wrap } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { plural, reputationWord, why } from '../ui/words.js';

const BACKDROPS = { map1: 'camp_marsh', map2: 'camp_hills', map3: 'camp_snow', side1: 'camp_drowned', side2: 'camp_fair', side3: 'camp_quarry' };

/** What waits on a map: how strong they are, and what winning brings. */
function expect(content, map) {
  const foes = map.enemies.filter((squad) => (squad.side ?? 'enemy') === 'enemy');
  const levels = (squads) => squads.flatMap(({ members }) => members.map(({ level, character }) => level ?? content.characters[character]?.level)).filter(Number.isFinite);
  const all = levels(foes);
  const boss = levels(foes.filter((squad) => squad.boss));
  const [low, high] = [Math.min(...all), Math.max(...all)];
  return {
    foes: `${plural(foes.length, 'enemy squad')}, level ${low === high ? low : `${low} to ${high}`}${boss.length ? `, commander ${Math.max(...boss)}` : ''}`,
    // What winning brings for certain; what the squads carry comes on top.
    offer: map.offer ?? (map.onWin ?? []).flatMap((effect) => (effect.type === 'gold' ? [`${effect.amount} gold`] : effect.type === 'item' ? [content.items[effect.itemId].name] : [])).join(' and '),
  };
}

export function campScene(app) {
  const { session, content, flow } = app;
  let next = null;
  let reminded = false; // of the fallen, once in this camp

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
      // An optional journey ends at the fire it started from.
      const won = session.game.mapsWon.findLast((id) => BACKDROPS[id]);
      drawFrame(ctx, getBackground(BACKDROPS[won] ?? 'camp_marsh'), 0, 0);
      // The company around the fire.
      const living = Object.values(session.game.units).filter((unit) => unit.hp > 0).sort((a, b) => b.level - a.level).slice(0, 7);
      living.forEach((unit, i) => drawUnit(ctx, unit, 250 + i * 56 - (i % 2) * 8, 318 + (i % 2) * 20, { time: ui.time + i * 0.4, facing: i < 3 ? 'right' : 'left' }));
      rect(ctx, 0, 0, 640, 360, 'rgba(10,8,24,0.18)');
    },
    build(ui) {
      const { game } = session;
      // The main road first.
      const open_ = game.mapsOpen.map((id) => content.maps[id]).filter(Boolean).sort((a, b) => Boolean(a.opens) - Boolean(b.opens));
      if (!open_.some((map) => map.id === next)) next = open_[0]?.id ?? null;
      const map = content.maps[next];
      const fallen = Object.values(game.units).filter((unit) => unit.hp <= 0).length;
      const base = 184 + (fallen ? 24 : 0); // one more button when somebody has fallen
      const box = ui.window(8, 8, 186, base - 8, { title: 'Camp' });
      ui.icon('gold', box.x, box.y, { size: 16 });
      ui.text(String(game.gold), box.x + 20, box.y + 3, { color: C.gold, w: 40, tip: 'Gold' });
      ui.icon('reputation', box.x + 60, box.y, { size: 16 });
      ui.text(reputationWord(game.reputation), box.x + 79, box.y + 3, { w: box.w - 79, tip: `Reputation ${Math.round(game.reputation)} of 100. It decides who joins you, and how this ends.` });
      ui.text(`${plural(Object.keys(game.units).length, 'troll')}, ${plural(Object.keys(game.squads).length, 'squad')}${fallen ? `, ${fallen} fallen` : ''}`, box.x, box.y + 20, { font: 'small', color: fallen ? C.bad : C.dim, w: box.w });
      const todo = app.ask.suggestions();
      if (todo.length) {
        // Under the camp window, where it can be read before marching off.
        const h = todo.reduce((sum, text) => sum + blockHeight(`${text}.`, 'small', 166) + 2, 0) + 6;
        ui.hot({
          id: 'todo', x: 8, y: base + 4, w: 186, h, label: 'Things to do in Army', focusable: false, onClick: () => open(app, armyScene(app)),
          draw(ctx) {
            rect(ctx, 8, base + 4, 186, h, 'rgba(13,10,20,0.85)');
            rect(ctx, 8, base + 4, 2, h, C.gold);
          },
        });
        let top = base + 8;
        for (const text of todo) top += ui.block(`${text}.`, 16, top, 166, { font: 'small', color: C.gold }) + 2;
      }
      const entries = [
        ['army', app.ask.rising().length ? `Army: ${app.ask.rising().length} to promote` : 'Army', 'KeyA', () => open(app, armyScene(app)), todo.length ? { text: 'Squads, formations, equipment and promotions.', lines: todo.map((text) => ({ text: `${text}.`, color: C.gold })) } : 'Squads, formations, equipment and promotions.'],
        ...(fallen ? [['revive', `Revive the fallen (${fallen})`, 'KeyR', () => open(app, reviveScene(app)), 'Bring them back for gold. The price grows with their level.']] : []),
        ['trade', 'Trade and hire', 'KeyT', () => open(app, shopScene(app, null)), 'Buy supplies and equipment, sell spares, hire trolls.'],
        ['save', 'Save', 'KeyS', () => saves(app, 'save'), 'Keep this moment in a slot of your own.'],
        ['menu', 'Menu', 'Escape', () => menu(app), 'Options, loading and leaving.'],
      ];
      entries.forEach(([id, label, key, onClick, tip], i) => ui.button({ id, x: box.x, y: box.y + 36 + i * 24, w: box.w, h: 21, label, key, onClick, tip }));

      if (!map) return;
      const w = 262;
      const several = open_.length > 1;
      const foot = several ? 240 : 184;
      ui.window(370, 8, w, foot - 8, { title: 'The road ahead' });
      let y = 28;
      if (several) {
        open_.forEach((entry) => {
          const top = y;
          const picked = entry.id === next;
          ui.hot({
            id: `map:${entry.id}`, x: 380, y: top, w: w - 20, h: 20, label: entry.name, sfx: SFX.tab, onClick: () => { next = entry.id; },
            draw(ctx, { hover }) {
              rect(ctx, 380, top, w - 20, 20, picked ? '#53331a' : hover ? C.panelLit : C.shade);
              outline(ctx, 380, top, w - 20, 20, picked ? C.gold : C.edge);
              drawLine(ctx, entry.name, 387, top + 5, { color: picked ? C.gold : C.text, w: 138 });
              drawLine(ctx, entry.opens ? 'Side road, optional' : 'Main road', w + 354, top + 6, { font: 'small', color: entry.opens ? C.info : C.dim, align: 'right' });
            },
          });
          y += 22;
        });
        y += 2;
      } else y += ui.text(map.name, 380, y + 4, { font: 'title', color: C.gold, w: w - 20 }) + 6;
      const lost = open_.filter((entry) => entry.opens?.before === next).map(({ name }) => name);
      const { foes, offer } = expect(content, map);
      // What else there is to know stands above the button, and the briefing has the rest.
      const facts = [
        [foes, C.text],
        ...(map.opens ? [['You come back to this camp afterwards.', C.info], [`For winning: ${offer}`, C.gold], [`Closes when you march to ${content.maps[map.opens.before]?.name ?? 'the next map'}.`, C.dim]] : []),
        ...lost.map((name) => [`Marching now closes ${name}.`, C.bad]),
      ];
      const tall = facts.reduce((sum, [text]) => sum + blockHeight(text, 'small', w - 20) + 1, 0);
      const bottom = foot - 44;
      const room = bottom - tall - y - 2;
      ui.block(map.briefing, 380, y, w - 20, { font: wrap(map.briefing, 'body', w - 20).length * lineHeight() > room ? 'small' : 'body' });
      let top = bottom - tall;
      for (const [text, color] of facts) top += ui.block(text, 380, top, w - 20, { font: 'small', color }) + 1;
      const ready = Object.keys(game.squads).filter((id) => app.ask.squad(id).valid).length;
      ui.text(ready ? `${plural(ready, 'squad')} ready to march` : 'No squad is ready to march', 380, foot - 42, { color: ready ? C.info : C.bad, w: w - 20 });
      const march = () => {
        if (!act(app, { type: 'startMap', mapId: next })) return;
        app.toasts.clear(); // camp news stays in camp
        flow.sync();
      };
      ui.button({
        id: 'march', x: 380, y: foot - 28, w: w - 20, h: 22, label: `March to ${map.name}`, style: 'primary', key: 'KeyM',
        disabled: ready ? why(session.check({ type: 'startMap', mapId: next })) : 'Make a squad with a living leader first, in Army.',
        onClick() {
          // Everything to be said comes in one question.
          const down = fallen && !reminded ? `${fallen === 1 ? 'One of you has' : `${fallen} of you have`} fallen, and cannot fight as they are. ${app.ask.wayBack()}` : '';
          const gone = lost.length ? `Once you march to ${map.name}, you cannot go to ${lost.join(' or ')} any more. It is optional, and the story goes on without it.` : '';
          if (!down && !gone) return march();
          reminded = true;
          confirm(app, { title: gone ? `Leave ${lost[0]} behind?` : `${plural(fallen, 'troll')} still down`, text: [gone, down].filter(Boolean).join(' '), yes: 'March on', no: 'Stay in camp', onYes: march, other: down ? { label: 'Revive the fallen', onClick: () => open(app, reviveScene(app)) } : null });
        },
      });
    },
    view: () => ({ next }),
  });
}
