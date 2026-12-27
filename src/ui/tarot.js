// Fate cards at their full size.
import { getCard } from '../art/index.js';
import { faded, outline, rect } from './paint.js';
import { drawLine } from './text.js';
import { numeral } from './words.js';

export const CARD = { w: 108, h: 194 };

/** A card with its numeral and name on a cream border. `turn` runs from 0, its back, to 1, its face. */
export function bigCard(ctx, card, x, y, { turn = 1, lit = false } = {}) {
  const width = Math.abs(Math.cos(turn * Math.PI));
  const isFace = turn > 0.5;
  ctx.save();
  ctx.translate(x + CARD.w / 2, y);
  ctx.scale(Math.max(0.02, width), 1);
  ctx.translate(-CARD.w / 2, 0);
  rect(ctx, 4, 4, CARD.w, CARD.h, 'rgba(0,0,0,0.45)');
  rect(ctx, 0, 0, CARD.w, CARD.h, '#120f1c');
  rect(ctx, 1, 1, CARD.w - 2, CARD.h - 2, isFace ? '#efe6cc' : '#d9c79a');
  outline(ctx, 2.5, 2.5, CARD.w - 5, CARD.h - 5, '#8f6d34', 0.5);
  const frame = getCard(isFace ? card.id : 'card_back');
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, 6, 17, 96, 160);
  if (isFace) {
    drawLine(ctx, numeral(card.number), CARD.w / 2, 3, { align: 'center', color: '#3a2618' });
    drawLine(ctx, card.name, 4, 179, { w: CARD.w - 8, align: 'center', color: '#3a2618' });
  }
  if (lit) outline(ctx, 0, 0, CARD.w, CARD.h, '#ffd970', 1.5);
  ctx.restore();
}

/** A card at its own small size. */
export function smallCard(ctx, id, x, y, { lit = false, dimmed = false } = {}) {
  const frame = getCard(id);
  faded(ctx, dimmed ? 0.4 : 1, () => ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, x, y, 48, 80));
  if (lit) outline(ctx, x - 1.5, y - 1.5, 51, 83, '#ffd970', 1.5);
}
