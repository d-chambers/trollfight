// More cards than a hand can hold: compare them all, and give up one at a time until the rest fit.
import { getIcon } from '../art/index.js';
import { act } from './army.js';
import { dim, outline, rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { C } from '../ui/theme.js';
import { plural, why } from '../ui/words.js';

/** @param {{onClose?: () => void}} [options] */
export function giveUpScene(app, { onClose } = {}) {
  const { session, content, ask, flow } = app;
  let chosen = null;
  function close() {
    app.scenes.pop({ quiet: true });
    onClose?.();
  }
  function giveUp() {
    if (!act(app, { type: 'giveUpCard', cardId: chosen })) return;
    flow.note(`${content.cards[chosen].name} goes back under the deck.`);
    chosen = null;
    if (!ask.tooManyCards()) close();
  }
  return createScene(app, {
    name: 'giveUp',
    under: (ctx) => dim(ctx, 0.6),
    back: close,
    build(ui) {
      const over = ask.tooManyCards();
      // The newest first, since the question is whether it is worth more than the others.
      const cards = [...session.game.cards].reverse();
      const box = ui.window(20, 14, 600, 332, { title: `Too many cards: give up ${over}` });
      ui.block(`You hold ${cards.length} cards, and a hand is ${content.rules.handLimit}. You can play none until ${plural(over, 'card')} ${over === 1 ? 'goes' : 'go'} back under the deck. What a card did when it was drawn stays done.`, box.x + 4, box.y, box.w - 8, { font: 'small', color: C.info });
      ui.list({
        id: 'hand', x: box.x, y: 60, w: box.w, h: 254, rowH: 50, count: Math.ceil(cards.length / 2),
        row(i, x, y, w) {
          cards.slice(i * 2, i * 2 + 2).forEach((id, j) => {
            const wide = Math.floor(w / 2) - 3;
            const left = x + j * (wide + 6);
            const card = content.cards[id];
            const picked = id === chosen;
            ui.hot({
              id: `card:${id}`, x: left, y, w: wide, h: 47, label: `${card.name}: ${card.battleText}`, sfx: SFX.move, onClick: () => { chosen = id; },
              draw(ctx, { hover }) {
                rect(ctx, left, y, wide, 47, picked ? C.panelLit : hover ? C.panelLit : C.panel);
                if (picked) outline(ctx, left, y, wide, 47, C.gold);
                const frame = getIcon(id);
                rect(ctx, left + 4, y + 3, 26, 41, '#dccfa8');
                const scale = Math.min(24 / frame.w, 39 / frame.h);
                ctx.drawImage(frame.image, frame.sx, frame.sy, frame.w, frame.h, left + 5, y + 4, Math.round(frame.w * scale), Math.round(frame.h * scale));
              },
            });
            ui.text(card.name, left + 36, y + 4, { color: C.gold, w: wide - 80 });
            if (i === 0 && j < over) ui.text('New', left + wide - 40, y + 6, { font: 'small', color: C.good, w: 34, align: 'right' });
            ui.block(card.battleText, left + 36, y + 19, wide - 42, { font: 'small', lines: 2 });
          });
        },
      });
      ui.button({ id: 'later', x: 180, y: 319, w: 130, h: 20, label: 'Decide later', tip: 'You can come back from the map, or with the Tarot button in a battle.', key: 'Escape', sfx: SFX.back, onClick: close });
      ui.button({
        id: 'giveUp', x: 318, y: 319, w: 200, h: 20, label: chosen ? `Give up ${content.cards[chosen].name}` : 'Give up a card', style: 'primary', key: 'Enter', sfx: SFX.card,
        disabled: chosen ? why(session.check({ type: 'giveUpCard', cardId: chosen })) : 'Pick the card you can best do without.', onClick: giveUp,
      });
    },
    view: () => ({ chosen, over: ask.tooManyCards() }),
  });
}
