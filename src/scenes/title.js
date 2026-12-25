import { getBackground } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { drawUnit } from '../ui/parts.js';
import { rect } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { drawLine, lineHeight } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { credits } from './endings.js';
import { confirm, options, saves } from './dialogs.js';
import { naming } from './newgame.js';

// The Parade crosses the bottom of the title screen, forever.
const MARCH = ['drummer', 'paleling', 'paleling', 'pale_guard', 'candlebearer', 'paleling', 'mourner', 'pale_guard', 'paleling', 'paleling', 'bonewagon', 'paleling', 'paleling', 'pale_guard'];
const SPACING = 58;

function snow(ctx, time) {
  for (let i = 0; i < 70; i++) {
    const speed = 12 + (i % 7) * 4;
    const x = (i * 97 + Math.sin(time * 0.6 + i) * 9 + time * 6) % 640;
    const y = (i * 53 + time * speed) % 360;
    const size = i % 5 === 0 ? 2 : 1;
    rect(ctx, x, y, size, size, i % 3 ? 'rgba(219,216,210,0.5)' : 'rgba(251,247,233,0.85)');
  }
}

export function titleScene(app) {
  const newest = () => app.storage.list().find((save) => save.ok);
  let latest = newest();
  return createScene(app, {
    name: 'title',
    opaque: true,
    music: 'title',
    uncovered() {
      latest = newest();
    },
    under(ctx, ui) {
      drawFrame(ctx, getBackground('title'), 0, 0);
      const length = MARCH.length * SPACING;
      MARCH.forEach((id, i) => {
        const x = ((ui.time * 9 + i * SPACING) % length) - 80;
        drawUnit(ctx, { class: id, palette: 'parade' }, x, 350, { anim: 'walk', time: ui.time + (i % 2) * 0.25 });
      });
      snow(ctx, ui.time);
      const shade = ctx.createLinearGradient(0, 0, 0, 120);
      shade.addColorStop(0, 'rgba(5,3,10,0.75)');
      shade.addColorStop(1, 'rgba(5,3,10,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 640, 120);
      ctx.save();
      ctx.scale(3, 3);
      for (const [dx, dy, color] of [[1, 1, C.ink], [0, 1, '#53331a'], [0, 0, C.gold]]) drawLine(ctx, 'TROLLFIGHT', 107 + dx, 10 + dy, { font: 'title', color, align: 'center' });
      ctx.restore();
      drawLine(ctx, 'Parade of the White King', 320, 36 + 3 * lineHeight('title'), { color: C.text, align: 'center', shadow: true });
    },
    build(ui) {
      const begin = () => open(app, naming(app));
      const entries = [
        latest && ['continue', 'Continue', () => app.flow.load(latest.slot), { style: 'primary', tip: `Pick up where ${latest.meta.leaderName} left off.` }],
        ['new', 'New game', latest
          ? () => confirm(app, { title: 'Start again?', text: 'A new game replaces the autosave once it begins. Your numbered saves stay.', yes: 'New game', onYes: begin })
          : begin, { style: latest ? 'normal' : 'primary' }],
        ['load', 'Load', () => saves(app, 'load'), { disabled: latest ? false : 'There are no saved games yet.' }],
        ['options', 'Options', () => options(app), {}],
        ['credits', 'Credits', () => open(app, credits(app)), {}],
      ].filter(Boolean);
      entries.forEach(([id, label, onClick, more], i) => ui.button({ id, x: 245, y: 132 + i * 27, w: 150, h: 22, label, onClick, ...more }));
      if (!app.storage.available) ui.text('This browser is blocking storage, so games cannot be saved.', 0, 118, { font: 'small', color: C.bad, w: 640, align: 'center' });
    },
  });
}
