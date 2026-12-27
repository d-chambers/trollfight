// Short messages at the top of the screen. Anything that matters is also in the map log.
import { rect, outline, icon } from './paint.js';
import { drawBlock, blockHeight, textWidth } from './text.js';
import { C } from './theme.js';

const MARK = { good: ['+', C.good], bad: ['!', C.bad], info: ['i', C.info], gold: ['*', C.gold] };

const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** The nearest box to the wished-for spot that covers no control, or null. */
function place({ text, icon: iconId }, { x: middle = 320, top = 2, highest = 0 }, clear) {
  const lead = (iconId ? 22 : 14) + 10;
  const sizes = [['body', 260], ['small', 290], ['small', 180]].map(([font, limit]) => {
    const w = Math.min(limit, textWidth(text, font)) + 2;
    return { font, w: w + lead, h: Math.max(iconId ? 18 : 0, blockHeight(text, font, w) + 8) };
  });
  const tryRow = (y) => {
    for (const { font, w, h } of sizes) {
      if (y + h > 358) continue;
      for (let off = 0; off < 640; off += 8) {
        for (const x of [Math.round(middle - w / 2) + off, Math.round(middle - w / 2) - off]) {
          const box = { x, y, w, h, font };
          if (x >= 2 && x + w <= 638 && clear(box)) return box;
        }
      }
    }
    return null;
  };
  for (let off = 0; off < 360; off += 6) {
    const found = tryRow(top + off) ?? (off && top - off >= highest ? tryRow(top - off) : null);
    if (found) return found;
  }
  return null;
}

export function createToasts() {
  /** @type {{text: string, kind: string, icon?: string, left: number, age: number, at?: any}[]} */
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
    /** Drop everything but complaints. */
    settle() {
      list = list.filter((toast) => toast.kind === 'bad');
    },
    clear() {
      list = [];
    },
    get texts() {
      return list.map((toast) => toast.text);
    },
    /** Where the messages on screen are. */
    get boxes() {
      return list.flatMap(({ text, at }) => (at ? [{ text, x: at.x, y: at.y, w: at.w, h: at.h }] : []));
    },
    /** `free(box)` says whether a box covers nothing that can be clicked. `spot.hides(box)` names what is better left uncovered, if there is room. */
    update(dt, spot = {}, free = () => true) {
      const shown = visible(spot);
      const taken = [];
      for (const toast of list) if (!shown.includes(toast)) toast.at = null;
      for (const toast of shown) {
        const clear = (box) => free(box) && !taken.some((other) => overlaps(box, other));
        // One brought along from the last screen may sit where this one wants none.
        if (!toast.at || !clear(toast.at) || toast.at.y < (spot.highest ?? 0)) toast.at = (spot.hides && place(toast, spot, (box) => clear(box) && !spot.hides(box))) || place(toast, spot, clear);
        if (!toast.at) continue; // No room: it waits for some.
        taken.push(toast.at);
        toast.age += dt;
        // A queue moves faster.
        toast.left -= dt * (list.length > 3 ? 2 : 1);
      }
      list = list.filter((toast) => toast.left > 0);
    },
    draw(ctx, spot = {}) {
      for (const toast of visible(spot)) {
        if (!toast.at) continue;
        const { x, y, w, h, font } = toast.at;
        const [mark, color] = MARK[toast.kind];
        const lead = toast.icon ? 22 : 14;
        const slide = Math.round(Math.max(0, 1 - toast.age * 8) * -10);
        ctx.save();
        ctx.globalAlpha = Math.min(1, toast.left * 4);
        rect(ctx, x + 2, y + slide + 2, w, h, 'rgba(0,0,0,0.5)');
        rect(ctx, x, y + slide, w, h, '#10172f');
        outline(ctx, x, y + slide, w, h, color);
        rect(ctx, x + 1, y + slide + 1, 3, h - 2, color);
        if (toast.icon) icon(ctx, toast.icon, x + 6, y + slide + Math.floor((h - 16) / 2), 16);
        else drawBlock(ctx, mark, x + 7, y + slide + 5, 10, { color });
        drawBlock(ctx, toast.text, x + lead + 4, y + slide + (font === 'small' ? 4 : 5), w - lead - 10, { color: C.text, font });
        ctx.restore();
      }
    },
  };
}
