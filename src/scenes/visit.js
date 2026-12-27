// What the people of a place have to say to those who come by.
import { getStanding } from '../art/index.js';
import { drawFrame } from '../core/draw.js';
import { dim, INK, parchment } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { createSpeech, SPEECH } from '../ui/speech.js';
import { drawLine } from '../ui/text.js';
import { siteLook } from './mapview.js';

export function visitScene(app, siteId) {
  const { ask } = app;
  const site = ask.siteDef(siteId);
  const speech = createSpeech(app);
  const goOn = () => { if (speech.press()) app.scenes.pop(); };
  return createScene(app, {
    name: 'visit',
    music: site.type === 'temple' ? 'temple' : undefined,
    toasts: false,
    enter: () => speech.say({ key: siteId, speaker: null, text: ask.siteText(siteId) }),
    under: (ctx) => dim(ctx, 0.3),
    update: (dt) => speech.update(dt),
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter', 'NumpadEnter'].includes(event.code) && !event.repeat)) goOn();
    },
    back: goOn,
    view: () => ({ siteId, done: speech.done }),
    build(ui) {
      ui.paint((ctx) => {
        parchment(ctx, 236, 92, 168, 118);
        drawFrame(ctx, getStanding(siteLook(site), { side: 'player', scale: 2.5 }), 320, 184);
        drawLine(ctx, site.name, 244, 191, { w: 152, align: 'center', color: INK });
      });
      speech.build(ui);
      ui.button({ id: 'continue', x: SPEECH.x + SPEECH.w - 80, y: SPEECH.y + SPEECH.h + 4, w: 80, h: 18, label: 'Go on', style: 'primary', sfx: null, onClick: goOn });
    },
  });
}
