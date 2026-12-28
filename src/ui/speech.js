// The speech window: words that appear as if written, and answers to choose from.
import { playSfx } from '../audio/index.js';
import { icon, outlined, rect, speechFrame } from './paint.js';
import { SFX, voiceOf } from './sound.js';
import { drawLine, lineHeight, textWidth, wrap } from './text.js';
import { C } from './theme.js';

export const SPEECH = { x: 32, y: 234, w: 576, h: 97 };
export const ABOVE = SPEECH.y - 21; // where the buttons of a talk lie: below it is the toolbar of the map
const LETTERS_PER_SECOND = 34;

export function createSpeech(app, box = SPEECH) {
  let line = null;
  let shown = 0;
  let ticks = 0;
  let pages = [''];
  let page = 0;
  const width = box.w - 32;
  const step = lineHeight('body') + 4;
  const start = () => {
    shown = app.settings.textSpeed >= 99 ? pages[page].length : 0;
  };
  return {
    get done() {
      return shown >= pages[page].length;
    },
    get lastPage() {
      return page === pages.length - 1;
    },
    /** @param {{key: string, name?: string, speaker?: string|null, text: string}} next does nothing when it is showing already */
    say(next) {
      if (line?.key === next.key) return;
      line = next;
      const rows = wrap(next.text, 'body', width);
      const per = Math.floor((box.h - (next.name ? 30 : 18)) / step);
      pages = [];
      for (let i = 0; i < rows.length; i += per) pages.push(rows.slice(i, i + per).join('\n'));
      page = 0;
      start();
    },
    /** Hurries, or turns the page. True when everything has been read. */
    press() {
      if (shown < pages[page].length) shown = pages[page].length;
      else if (page < pages.length - 1) {
        page++;
        playSfx(SFX.page);
        start();
      } else return true;
      return false;
    },
    update(dt) {
      if (!line || shown >= pages[page].length) return;
      const before = Math.floor(shown);
      shown = Math.min(pages[page].length, shown + dt * LETTERS_PER_SECOND * app.settings.textSpeed);
      ticks += Math.floor(shown) - before;
      if (ticks < 3) return;
      ticks = 0;
      if (line.speaker) playSfx(voiceOf(line.speaker), { volume: 0.4 });
    },
    build(ui, { waits = true } = {}) {
      if (!line) return;
      ui.paint((ctx) => {
        speechFrame(ctx, box.x, box.y, box.w, box.h);
        let top = box.y + 10;
        if (line.name) {
          drawLine(ctx, line.name, box.x + 16, top, { color: C.gold, w: width });
          top += step;
        }
        // Whole rows are clipped, so that no half-written line is drawn and kept.
        let left = Math.floor(shown);
        for (const row of pages[page].split('\n')) {
          if (left <= 0) break;
          ctx.save();
          if (left < row.length) {
            ctx.beginPath();
            ctx.rect(box.x + 16, top, textWidth(row.slice(0, left), 'body') + 1, step);
            ctx.clip();
          }
          drawLine(ctx, row, box.x + 16, top);
          ctx.restore();
          left -= row.length + 1;
          top += step;
        }
        if (waits && shown >= pages[page].length) icon(ctx, 'down', box.x + box.w / 2 - 6, box.y + box.h - 9 + (Math.floor(ui.time * 3) % 2), 12);
      });
    },
  };
}

/** Numbered answers in the lower part of the screen. */
export function answers(ui, options, { x, y, w, onPick }) {
  options.forEach((option, i) => {
    const top = y + i * 20;
    ui.hot({
      id: `answer:${option.id}`, eager: true, x, y: top, w, h: 19, label: option.text, key: `Digit${i + 1}`, onClick: () => onPick(option),
      draw(ctx, look) {
        const lit = look.hover || look.focus;
        if (lit) rect(ctx, x, top, w, 19, 'rgba(207,174,102,0.22)');
        if (lit) icon(ctx, 'right', x + 2, top + 2, 14);
        outlined(ctx, `${i + 1}.`, x + 32, top + 3, { align: 'right', color: lit ? C.gold : C.label });
        outlined(ctx, option.text, x + 38, top + 3, { color: lit ? C.gold : C.text });
      },
    });
  });
}
