// Short messages at the top of the screen. Anything that matters is also in the map log.
import { rect, outline, icon } from './paint.js';
import { drawBlock, blockHeight, textWidth } from './text.js';
import { C } from './theme.js';

const MARK = { good: ['+', C.good], bad: ['!', C.bad], info: ['i', C.info], gold: ['*', C.gold] };

export function createToasts() {
  /** @type {{text: string, kind: string, icon?: string, left: number, age: number}[]} */
  let list = [];
  const visible = ({ shown = 1, only }) => list.filter((toast) => !only || toast.kind === only).slice(0, shown);
  return {
    add(text, kind = 'info', iconId) {
      const same = list.find((toast) => toast.text === text);
      if (same) {
        same.left = Math.max(same.left, 2);
        return;
      }
      list.push({ text, kind, icon: iconId, age: 0, left: 2.4 + text.length * 0.045 });
    },
    clear() {
      list = [];
    },
    get texts() {
      return list.map((toast) => toast.text);
    },
    update(dt, spot = {}) {
      for (const toast of visible(spot)) {
        toast.age += dt;
        // A queue moves faster.
        toast.left -= dt * (list.length > 3 ? 2 : 1);
      }
      list = list.filter((toast) => toast.left > 0);
    },
    draw(ctx, spot = {}) {
      const { x: middle = 320, top = 2 } = spot;
      let y = top;
      for (const toast of visible(spot)) {
        const [mark, color] = MARK[toast.kind];
        const w = Math.min(260, textWidth(toast.text, 'body')) + 2;
        const h = blockHeight(toast.text, 'body', w) + 8;
        const lead = toast.icon ? 22 : 14;
        const boxW = w + lead + 10;
        const x = Math.round(middle - boxW / 2);
        const slide = Math.round(Math.max(0, 1 - toast.age * 8) * -10);
        ctx.save();
        ctx.globalAlpha = Math.min(1, toast.left * 4);
        rect(ctx, x + 2, y + slide + 2, boxW, h, 'rgba(0,0,0,0.5)');
        rect(ctx, x, y + slide, boxW, h, C.ink);
        outline(ctx, x, y + slide, boxW, h, color);
        rect(ctx, x + 1, y + slide + 1, 3, h - 2, color);
        if (toast.icon) icon(ctx, toast.icon, x + 6, y + slide + Math.floor((h - 16) / 2), 16);
        else drawBlock(ctx, mark, x + 7, y + slide + 5, 10, { color });
        drawBlock(ctx, toast.text, x + lead + 4, y + slide + 5, w, { color: C.text });
        ctx.restore();
        y += h + 3;
      }
    },
  };
}
