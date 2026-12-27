// Fate cards at their full size.
import { getCard } from '../art/index.js';
import { faded, outline, rect } from './paint.js';
import { drawLine } from './text.js';
import { numeral } from './words.js';

export const CARD = { w: 108, h: 194 };

/** Darker towards the edges, where hands have held it. */
function worn(ctx) {
  for (const [x, y, w, h, alpha] of [[1, 1, 106, 2, 0.3], [1, 191, 106, 2, 0.34], [1, 1, 2, 192, 0.24], [105, 1, 2, 192, 0.3], [1, 1, 9, 5, 0.18], [96, 187, 11, 6, 0.22], [1, 186, 7, 7, 0.16]]) rect(ctx, x, y, w, h, `rgba(52,30,12,${alpha})`);
}

/** A card with its numeral and name on a border of worn parchment. `turn` runs from 0, its back, to 1, its face. */
export function bigCard(ctx, card, x, y, { turn = 1, lit = false } = {}) {
  const width = Math.abs(Math.cos(turn * Math.PI));
  const isFace = turn > 0.5;
  ctx.save();
  ctx.translate(x + CARD.w / 2, y);
  ctx.scale(Math.max(0.02, width), 1);
  ctx.translate(-CARD.w / 2, 0);
  rect(ctx, 4, 4, CARD.w, CARD.h, 'rgba(0,0,0,0.45)');
  rect(ctx, 0, 0, CARD.w, CARD.h, '#120f1c');
  rect(ctx, 1, 1, CARD.w - 2, CARD.h - 2, isFace ? '#b09a70' : '#8a734c');
  if (isFace) worn(ctx);
  outline(ctx, 2.5, 2.5, CARD.w - 5, CARD.h - 5, '#5e4522', 0.5);
  const frame = getCard(isFace ? card.id : 'card_back');
  ctx.drawImage(frame.image, frame.sx, frame.sy, frame.sw, frame.sh, 6, 17, 96, 160);
  if (isFace) {
    drawLine(ctx, numeral(card.number), CARD.w / 2, 3, { align: 'center', color: '#1e1209' });
    drawLine(ctx, card.name, 4, 179, { w: CARD.w - 8, align: 'center', color: '#1e1209' });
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
