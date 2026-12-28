// A place has been freed: a view of it on parchment, thanks in words, and a card to draw.
import { getStanding } from '../art/index.js';
import { playMusic, playSfx } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { dim, outline, outlined, rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { ABOVE, createSpeech, SPEECH } from '../ui/speech.js';
import { bigCard } from '../ui/tarot.js';
import { C } from '../ui/theme.js';
import { explain, signed, WHAT } from '../ui/words.js';
import { siteLook } from './mapview.js';

/** @param {{siteId: string, squadId: string, first: boolean, changes: any[], card: string|null, kept: boolean}} freed */
export function freedScene(app, freed) {
  const { ask, content, session } = app;
  const site = ask.siteDef(freed.siteId);
  const speech = createSpeech(app);
  let step = 'place'; // place, card
  let turn = 0;
  const card = freed.card && content.cards[freed.card];

  const effect = (changes) => changes.map(({ what, amount, unitId }) => `${unitId ? `${ask.unit(unitId)?.name}: ` : ''}${WHAT[what]} ${signed(amount)}`);
  const thanks = freed.changes.find(({ cause }) => cause === 'site_freed');
  const drawn = freed.changes.filter(({ cause }) => cause === 'card');

  function tell() {
    if (step === 'place') speech.say({ key: 'place', name: site.name, speaker: null, text: freed.first ? ask.siteText(site.id) : 'It is in your hands again.' });
    else speech.say({ key: 'card', name: card.name, speaker: null, text: `${card.drawText}${drawn.length && !/[+-]\d/.test(card.drawText) ? ` ${effect(drawn.slice(0, 5)).join(', ')}${drawn.length > 5 ? ' and more' : ''}.` : ''} ${freed.kept ? 'It is in your hand now, to be played once in battle.' : 'Your hand is full, so the card is gone.'}` });
  }
  function goOn() {
    if (step === 'card' && turn < 1) turn = 1;
    if (!speech.press()) return;
    if (step === 'place' && card) {
      step = 'card';
      playSfx(SFX.card);
      tell();
    } else app.scenes.pop();
  }

  return createScene(app, {
    name: 'freed',
    enter() {
      playMusic(site.type === 'temple' ? 'temple' : 'liberation');
      playSfx(SFX.cheer);
      tell();
    },
    exit: () => playMusic(ask.tune()),
    under: (ctx) => dim(ctx, 0.35),
    update(dt) {
      speech.update(dt);
      if (step === 'card') turn = Math.min(1, turn + dt * 1.5);
    },
    late(event) {
      if (event.type === 'up' || (event.type === 'keydown' && ['Space', 'Enter'].includes(event.code) && !event.repeat)) goOn();
    },
    back: goOn,
    view: () => ({ step, card: freed.card, done: speech.done }),
    build(ui) {
      ui.paint((ctx) => {
        parchment(ctx, 160, 70, 320, 108);
        ctx.save();
        ctx.beginPath();
        ctx.rect(180, 76, 280, 96);
        ctx.clip();
        const sky = ctx.createLinearGradient(0, 76, 0, 172);
        sky.addColorStop(0, '#e6cf9a');
        sky.addColorStop(0.55, '#d8b87c');
        sky.addColorStop(0.56, '#b89458');
        sky.addColorStop(1, '#9a7440');
        ctx.fillStyle = sky;
        ctx.fillRect(180, 76, 280, 96);
        for (const [id, x, y] of [['mount0', 222, 132], ['mount2', 262, 130], ['hill1', 416, 136], ['tree3', 206, 158], ['tree0', 232, 166], ['tree1', 412, 160], ['tree2', 440, 168]]) drawFrame(ctx, getStanding(id, { side: 'neutral', scale: 2 }), x, y);
        drawFrame(ctx, getStanding(siteLook(site), { side: 'player', scale: 2.5 }), 320, 166);
        // Sepia, like an old drawing.
        ctx.globalCompositeOperation = 'color';
        ctx.fillStyle = '#a07c48';
        ctx.globalAlpha = 0.72;
        ctx.fillRect(180, 76, 280, 96);
        ctx.restore();
      });
      ui.paint((ctx) => outlined(ctx, freed.first ? `${site.name} is free` : `${site.name} is yours again`, 320, 48, { align: 'center', color: '#ffe9a8' }));
      if (thanks) {
        const [, why] = explain(content, session.game, thanks);
        ui.paint((ctx) => rect(ctx, 236, 182, 168, 20, C.veil));
        ui.paint((ctx) => outlined(ctx, `Reputation ${signed(thanks.amount)}`, 320, 186, { align: 'center', color: thanks.amount < 0 ? C.bad : C.good }));
        ui.tip('thanks', 260, 184, 120, 16, why);
      } else if (freed.first && site.type === 'town') {
        ui.paint((ctx) => {
          rect(ctx, 236, 182, 168, 20, C.veil);
          outlined(ctx, 'Reputation stays as it is', 320, 186, { align: 'center' });
        });
      }
      if (step === 'card') {
        ui.paint((ctx) => bigCard(ctx, card, 44, 14, { turn, lit: turn >= 1 }));
      }
      speech.build(ui);
      ui.button({ id: 'continue', x: SPEECH.x + SPEECH.w - 110, y: ABOVE, w: 110, h: 18, label: step === 'place' && card ? 'Draw a card' : 'Go on', style: 'primary', sfx: null, onClick: goOn });
    },
  });
}

/** A sheet with rolled edges. */
function parchment(ctx, x, y, w, h) {
  rect(ctx, x + 4, y + 4, w, h, 'rgba(0,0,0,0.4)');
  rect(ctx, x, y, w, h, '#ead9ae');
  outline(ctx, x, y, w, h, '#4a3012', 1);
  for (const [rx, light] of [[x, '#fff3d0'], [x + w - 12, '#fff3d0']]) {
    rect(ctx, rx - 2, y - 5, 16, h + 10, '#4a3012');
    rect(ctx, rx - 1, y - 4, 14, h + 8, '#c8a566');
    rect(ctx, rx + 2, y - 4, 4, h + 8, light);
    rect(ctx, rx + 9, y - 4, 3, h + 8, '#99723a');
  }
}
