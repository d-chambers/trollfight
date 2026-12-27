// What has happened, and why money, reputation, alignment and charisma moved.
import { rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { C } from '../ui/theme.js';
import { drawWall } from '../ui/wall.js';
import { explain, hhmm, signed, WHAT } from '../ui/words.js';

const TABS = [{ id: 'news', label: 'News' }, { id: 'gold', label: 'Money' }, { id: 'reputation', label: 'Reputation' }, { id: 'ali', label: 'Alignment' }, { id: 'cha', label: 'Charisma' }];

export function logScene(app, { tab: first = 'news' } = {}) {
  const { content, flow, session } = app;
  const { game } = session;
  let tab = first;
  let who = 'all';
  return createScene(app, {
    name: 'log',
    opaque: true,
    under: drawWall,
    back: () => app.scenes.pop(),
    view: () => ({ tab }),
    build(ui) {
      ui.tabs({ id: 'tab', x: 6, y: 6, w: 520, h: 20, tabs: TABS, current: tab, onSelect: (id) => { tab = id; } });
      ui.button({ id: 'close', x: 534, y: 6, w: 100, h: 19, label: 'Back', style: 'primary', onClick: () => app.scenes.pop() });
      const box = ui.window(6, 30, 628, 324);
      if (tab === 'news') {
        const lines = [...flow.lines].reverse();
        ui.list({
          id: 'news', x: box.x, y: box.y, w: box.w, h: box.h, rowH: 17, count: lines.length, empty: 'Nothing has happened yet.',
          row(i, x, y, w) {
            const { text, when, kind } = lines[i];
            ui.paint((ctx) => i % 2 && rect(ctx, x, y, w, 17, 'rgba(255,255,255,0.05)'));
            ui.text(when, x + 6, y + 2, { color: C.label, w: 84 });
            ui.text(text, x + 96, y + 2, { color: kind === 'bad' ? C.bad : kind === 'good' ? C.good : C.text, w: w - 104 });
          },
        });
        return;
      }
      const isHeart = tab === 'ali' || tab === 'cha';
      if (isHeart) ui.toggle({ id: 'mine', x: box.x + 4, y: box.y, w: 220, value: who === 'leader', label: `Only ${game.leaderName}`, onChange: (on) => { who = on ? 'leader' : 'all'; } });
      const top = isHeart ? 20 : 0;
      const changes = game.changes.filter(({ what, unitId }) => what === tab && (who === 'all' || !isHeart || unitId === game.leaderId)).reverse();
      ui.list({
        id: `changes:${tab}`, x: box.x, y: box.y + top, w: box.w, h: box.h - top, rowH: 32, count: changes.length, empty: `${WHAT[tab]} has not changed lately.`,
        row(i, x, y, w) {
          const change = changes[i];
          const [short, long] = explain(content, game, change);
          const unit = isHeart && (game.units[change.unitId]?.name ?? 'Somebody who has left');
          ui.paint((ctx) => i % 2 && rect(ctx, x, y, w, 32, 'rgba(255,255,255,0.05)'));
          ui.text(change.mapId ? `Day ${change.day}, ${hhmm(change)}` : 'Camp', x + 6, y + 3, { color: C.label, w: 84 });
          ui.text(signed(change.amount).replace(/(\d)(?=(\d{3})+$)/g, '$1,'), x + 92, y + 3, { color: change.amount < 0 ? C.bad : C.good, w: 48, align: 'right' });
          ui.text(`now ${change.value.toLocaleString('en')}`, x + 146, y + 4, { font: 'small', color: C.dim, w: 64 });
          ui.text(unit ? `${unit}: ${short}` : short, x + 214, y + 3, { w: w - 220 });
          if (long) ui.text(long, x + 92, y + 18, { font: 'small', color: C.dim, w: w - 98 });
        },
      });
    },
  });
}
