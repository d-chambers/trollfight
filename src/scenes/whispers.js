// News that needs no answer: a few quiet lines in the corner below the map. The clock runs on, and a click goes there.
import { rect } from '../ui/paint.js';
import { SFX } from '../ui/sound.js';
import { drawLine, lineHeight, wrap } from '../ui/text.js';
import { C } from '../ui/theme.js';

/** Beside the panel of the chosen squad or town, and above nothing that can be used. */
const BOX = { x: 406, bottom: 357, w: 99, h: 66 };
const LASTS = 9;

/** @typedef {{text: string, kind: string, at?: {x: number, y: number}, squadId?: string, siteId?: string, left: number}} Whisper */

export function createWhispers() {
  /** Newest last. @type {Whisper[]} */
  let list = [];
  return {
    /** @param {Omit<Whisper, 'left'>} news */
    add(news) {
      list = list.filter((old) => old.text !== news.text);
      list.push({ ...news, left: LASTS });
      if (list.length > 6) list.shift();
    },
    /** Forget what somebody said, because something bigger has happened to them. */
    drop(squadId) {
      list = list.filter((entry) => entry.squadId !== squadId);
    },
    clear() {
      list = [];
    },
    update(dt) {
      for (const entry of list) entry.left -= dt;
      list = list.filter((entry) => entry.left > 0);
    },
    get texts() {
      return list.map((entry) => entry.text);
    },
    /** The newest that fit. @param {(entry: Whisper) => void} onPick */
    build(ui, onPick) {
      let bottom = BOX.bottom;
      for (const entry of [...list].reverse()) {
        const rows = wrap(entry.text, 'small', BOX.w - 9);
        const h = rows.length * (lineHeight('small') - 1) + 4;
        const y = bottom - h;
        if (y < BOX.bottom - BOX.h && bottom !== BOX.bottom) break;
        const color = { good: C.good, bad: C.bad, gold: C.gold }[entry.kind] ?? C.info;
        ui.hot({
          id: `whisper:${entry.squadId ?? entry.siteId ?? entry.text}`, x: BOX.x, y, w: BOX.w, h, label: entry.text, focusable: false, sfx: SFX.select, tip: entry.at ? 'Click to go there.' : undefined,
          onClick() {
            list = list.filter((other) => other !== entry);
            onPick(entry);
          },
          draw(ctx, { hover }) {
            rect(ctx, BOX.x, y, BOX.w, h, hover ? 'rgba(42,36,52,0.95)' : 'rgba(13,10,20,0.8)');
            rect(ctx, BOX.x, y, 2, h, color);
            // Bad news also has a mark, so that colour is not all there is.
            rows.forEach((row, i) => drawLine(ctx, row, BOX.x + 6, y + 2 + i * (lineHeight('small') - 1), { font: 'small', color: entry.kind === 'bad' ? C.bad : C.text }));
          },
        });
        bottom = y - 1;
      }
    },
  };
}
