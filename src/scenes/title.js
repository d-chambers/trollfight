import { drawText, getBackground } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { rect } from '../ui/paint.js';
import { createScene, open } from '../ui/scene.js';
import { drawLine, textWidth } from '../ui/text.js';
import { C } from '../ui/theme.js';
import { credits } from './endings.js';
import { confirm, options, saves } from './dialogs.js';
import { naming } from './newgame.js';
import { titleSecrets } from './secrets.js';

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
  const { flow, storage } = app;
  let latest;
  let any;
  function look() {
    latest = flow.newest().best;
    any = storage.list().length > 0;
  }
  look();
  const secrets = titleSecrets();
  return createScene(app, {
    name: 'title',
    opaque: true,
    music: 'title',
    uncovered: look,
    late: secrets.late,
    under(ctx, ui) {
      drawFrame(ctx, getBackground('title'), 0, 0);
      snow(ctx, ui.time);
      const shade = ctx.createLinearGradient(0, 0, 0, 120);
      shade.addColorStop(0, 'rgba(5,3,10,0.75)');
      shade.addColorStop(1, 'rgba(5,3,10,0)');
      ctx.fillStyle = shade;
      ctx.fillRect(0, 0, 640, 120);
      ctx.save();
      ctx.scale(3, 3);
      ctx.imageSmoothingEnabled = true;
      for (const [dx, dy, color] of [[1, 1, C.ink], [0, 1, '#53331a'], [0, 0, C.gold]]) drawText(ctx, 'TROLLFIGHT', 107 + dx, 10 + dy, { font: 'title', color, align: 'center', detail: 8 });
      ctx.restore();
      const text = 'Parade of the White King';
      const w = textWidth(text, 'body') + 28;
      rect(ctx, 320 - w / 2, 92, w, 19, 'rgba(13,10,20,0.88)');
      rect(ctx, 320 - w / 2, 92, w, 1, C.edgeLit);
      rect(ctx, 320 - w / 2, 110, w, 1, C.edgeLit);
      drawLine(ctx, text, 320, 95, { color: C.text, align: 'center' });
      secrets.draw(ctx, ui.time);
    },
    build(ui) {
      const begin = () => open(app, naming(app));
      const entries = [
        latest && ['continue', 'Continue', flow.continueGame, { style: 'primary', tip: `Pick up where ${latest.meta.leaderName} left off.` }],
        ['new', 'New game', latest
          ? () => confirm(app, { title: 'Start again?', text: 'A new game replaces the autosave once it begins. Your numbered saves stay.', yes: 'New game', onYes: begin })
          : begin, { style: latest ? 'normal' : 'primary' }],
        ['load', 'Load', () => saves(app, 'load'), { disabled: any ? false : 'There are no saved games yet.' }],
        ['options', 'Options', () => options(app), {}],
        ['credits', 'Credits', () => open(app, credits(app)), {}],
      ].filter(Boolean);
      // Along the water, so the bridge and everyone on it stay in view.
      const each = 118;
      const left = 320 - (entries.length * each) / 2;
      entries.forEach(([id, label, onClick, more], i) => ui.button({ id, x: left + i * each + 4, y: 318, w: each - 8, h: 24, label, onClick, ...more }));
      const warning = !storage.available ? 'This browser is blocking storage, so games cannot be saved.' : any && !latest ? 'None of your saves can be loaded. Load shows what is there.' : null;
      if (warning) {
        const w = textWidth(warning, 'small') + 16;
        ui.paint((ctx) => rect(ctx, 320 - w / 2, 297, w, 15, 'rgba(13,10,20,0.88)'));
        ui.text(warning, 0, 300, { font: 'small', color: C.bad, w: 640, align: 'center' });
      }
    },
  });
}
