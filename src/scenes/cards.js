// The hand of fate cards: what each does in battle. They are played there.
import { rect } from '../ui/paint.js';
import { createScene } from '../ui/scene.js';
import { SFX } from '../ui/sound.js';
import { bigCard, smallCard } from '../ui/tarot.js';
import { C } from '../ui/theme.js';
import { drawWall } from '../ui/wall.js';
import { numeral, why } from '../ui/words.js';
import { confirm } from './dialogs.js';

export function cardsScene(app) {
  const { content, flow, session } = app;
  const { game } = session;
  let at = 0;
  return createScene(app, {
    name: 'cards',
    opaque: true,
    under: drawWall,
    back: () => app.scenes.pop(),
    build(ui) {
      const hand = game.cards.map((id) => content.cards[id]).sort((a, b) => a.number - b.number);
      at = Math.max(0, Math.min(hand.length - 1, at));
      const box = ui.window(6, 6, 398, 348, { title: `Cards: ${hand.length} of ${content.rules.maxCards}` });
      if (!hand.length) ui.block('Your hand is empty. The first time a place is freed, you may draw a card.', box.x + 6, box.y + 10, 360, { color: C.dim });
      hand.forEach((card, i) => {
        const x = box.x + 6 + (i % 7) * 54;
        const y = box.y + 14 + Math.floor(i / 7) * 140;
        ui.hot({ id: `card:${i}`, x, y, w: 48, h: 80, label: card.name, sfx: SFX.tab, onClick: () => { at = i; }, draw: (ctx, { hover, focus }) => smallCard(ctx, card.id, x, y - (hover || focus ? 2 : 0), { lit: i === at }) });
        ui.text(numeral(card.number), x, y + 84, { w: 48, align: 'center', color: i === at ? C.gold : C.dim });
      });
      ui.window(410, 6, 224, 348);
      const card = hand[at];
      if (card) {
        ui.paint((ctx) => {
          rect(ctx, 422, 16, 200, 206, C.shade);
          bigCard(ctx, card, 468, 22);
        });
        ui.text('Played in battle', 422, 230, { color: C.label });
        const used = ui.block(card.battleText, 422, 245, 200);
        ui.text('Drawn from a place', 422, 251 + used, { color: C.label });
        ui.block(card.drawText, 422, 266 + used, 200, { font: 'small', color: C.dim });
        const command = { type: 'discardCard', cardId: card.id };
        ui.button({ id: 'discard', x: 420, y: 328, w: 100, h: 19, label: 'Throw away', style: 'danger', disabled: why(session.check(command)), onClick: () => confirm(app, { title: 'Throw away', text: `Throw ${card.name} away for good?`, yes: 'Throw away', style: 'danger', onYes: () => flow.order(command) }) });
      }
      ui.button({ id: 'close', x: 526, y: 328, w: 100, h: 19, label: 'Back', style: 'primary', onClick: () => app.scenes.pop() });
    },
  });
}
