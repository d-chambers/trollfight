// The talking part of story scenes: portraits, a text box that types, and choices.
import { getBackground } from '../art/index.js';
import { playSfx } from '../audio/index.js';
import { drawFrame } from '../core/draw.js';
import { dim, outline, rect, windowFrame } from './paint.js';
import { drawPortrait } from './parts.js';
import { voiceOf } from './sound.js';
import { drawLine, lineHeight, textWidth, wrap } from './text.js';
import { C } from './theme.js';

const BOX = { x: 20, y: 262, w: 600, h: 90 };
const PORTRAIT = 130;
const LETTERS_PER_SECOND = 32;

export function speakerName(app, id) {
  const name = app.content.characters[id]?.name ?? app.content.classes[id]?.name ?? '';
  return name.replaceAll('{leader}', app.session.game?.leaderName ?? 'You');
}

export function createSpeech(app) {
  let line = null;
  let shown = 0;
  let tick = 0;
  let pages = [''];
  let page = 0;
  /** Who was last seen on each side. */
  let cast = { left: null, right: null };
  let background = null;
  let previous = null;
  let blend = 1;

  const width = BOX.w - 40;
  const rowsPerPage = () => Math.floor((BOX.h - 32) / lineHeight('body'));
  const length = () => pages[page].length;
  const instant = () => app.settings.textSpeed >= 99;

  return {
    get done() {
      return shown >= length();
    },
    /** Whether somebody's portrait stands on each side. */
    get sides() {
      return { left: Boolean(cast.left), right: Boolean(cast.right) };
    },
    get lastPage() {
      return page >= pages.length - 1;
    },
    /** Show a line. Does nothing when it is already showing. */
    say(next, nextBackground = background) {
      if (nextBackground !== background) {
        previous = background;
        background = nextBackground;
        blend = previous ? 0 : 1;
        cast = { left: null, right: null };
      }
      if (line && line.key === next.key) return;
      line = next;
      const rows = wrap(next.text, 'body', width);
      const per = rowsPerPage();
      pages = [];
      for (let i = 0; i < rows.length; i += per) pages.push(rows.slice(i, i + per).join('\n'));
      page = 0;
      shown = instant() ? length() : 0;
      if (next.speaker) {
        const side = next.side ?? (next.speaker === 'leader' ? 'left' : 'right');
        const other = side === 'left' ? 'right' : 'left';
        if (cast[other]?.speaker === next.speaker) cast[other] = null;
        cast[side] = next;
      }
    },
    /** Returns true when the line had already been read to the end. */
    press() {
      if (shown < length()) shown = length();
      else if (page < pages.length - 1) {
        page++;
        shown = instant() ? length() : 0;
      } else return true;
      return false;
    },
    update(dt) {
      blend = Math.min(1, blend + dt * 2);
      if (shown >= length()) return;
      const before = Math.floor(shown);
      shown = Math.min(length(), shown + dt * LETTERS_PER_SECOND * app.settings.textSpeed);
      tick += Math.floor(shown) - before;
      if (tick >= 4) {
        tick = 0;
        if (line.speaker && app.settings.voices) playSfx(voiceOf(app.content, line.speaker, line.palette), { volume: 0.3 });
      }
    },
    drawBackground(ctx) {
      if (!background) {
        dim(ctx, 0.45);
        return;
      }
      if (blend < 1 && previous) drawFrame(ctx, getBackground(previous), 0, 0);
      drawFrame(ctx, getBackground(background), 0, 0, { alpha: blend });
    },
    build(ui, { choices = false, hideText = false } = {}) {
      if (!line) return;
      for (const side of ['left', 'right']) {
        const who = cast[side];
        if (!who) continue;
        const speaking = line.speaker === who.speaker;
        ui.paint((ctx) => {
          const x = side === 'left' ? 24 : 640 - 24 - PORTRAIT;
          const y = BOX.y - PORTRAIT + (speaking ? 2 : 8);
          rect(ctx, x + 3, y + 3, PORTRAIT, PORTRAIT, 'rgba(0,0,0,0.45)');
          drawPortrait(ctx, who.speaker, x, y, PORTRAIT, { palette: who.palette ?? app.content.characters[who.speaker]?.palette, mood: who.mood, flip: side === 'right' });
          if (speaking) outline(ctx, x - 1, y - 1, PORTRAIT + 2, PORTRAIT + 2, C.edgeLit);
          else rect(ctx, x, y, PORTRAIT, PORTRAIT, 'rgba(13,10,20,0.55)');
        });
      }
      if (hideText) return;
      ui.paint((ctx) => {
        windowFrame(ctx, BOX.x, BOX.y, BOX.w, BOX.h, { alpha: 0.96 });
        const name = line.speaker ? speakerName(app, line.speaker) : '';
        if (name) drawLine(ctx, name, BOX.x + 20, BOX.y + 8, { color: C.gold, w: 300 });
        const top = BOX.y + (name ? 11 + lineHeight('body') : 14);
        // Clip whole rows instead of drawing every prefix, which would fill the font cache.
        let left = Math.floor(shown);
        pages[page].split('\n').forEach((row, i) => {
          if (left <= 0) return;
          const y = top + i * lineHeight('body');
          ctx.save();
          if (left < row.length) {
            ctx.beginPath();
            ctx.rect(BOX.x + 20, y, textWidth(row.slice(0, left), 'body') + 1, lineHeight('body'));
            ctx.clip();
          }
          drawLine(ctx, row, BOX.x + 20, y, { color: line.speaker ? C.text : C.info });
          ctx.restore();
          left -= row.length + 1;
        });
        if (shown >= length() && !choices) {
          const bob = Math.floor(ui.time * 3) % 2;
          // Left of the Skip button, which would hide it.
          drawLine(ctx, 'Click to go on', BOX.x + BOX.w - 106, BOX.y + BOX.h - 14, { font: 'small', color: C.gold, align: 'right' });
          for (let i = 0; i < 4; i++) rect(ctx, BOX.x + BOX.w - 101 + i, BOX.y + BOX.h - 12 + i + bob, 8 - i * 2, 1, C.gold);
        }
      });
    },
  };
}

/** Choices stacked just above the text box. Where no portrait stands they spread out, so that fewer rows cover the picture. */
export function choiceList(ui, options, onPick, { left, right } = { left: true, right: true }) {
  const x = left ? 165 : 20;
  const w = (right ? 475 : 620) - x;
  const heights = options.map((option) => wrap(option.text, 'body', w - 34).length * lineHeight('body') + 9);
  const total = heights.reduce((sum, h) => sum + h + 3, 0);
  let y = Math.max(20, 256 - total);
  options.forEach((option, i) => {
    const top = y;
    const h = heights[i];
    y += h + 3;
    ui.hot({
      id: `choice:${option.id}`, x, y: top, w, h, label: option.text, key: i < 9 ? `Digit${i + 1}` : undefined, onClick: () => onPick(option),
      draw(ctx, look) {
        const lit = look.hover || look.focus;
        rect(ctx, x + 2, top + 2, w, h, 'rgba(0,0,0,0.45)');
        rect(ctx, x, top, w, h, lit ? '#53331a' : C.panel);
        outline(ctx, x, top, w, h, lit ? C.gold : C.edge);
        drawLine(ctx, `${i + 1}`, x + 9, top + 5, { color: C.gold });
        wrap(option.text, 'body', w - 34).forEach((row, j) => drawLine(ctx, row, x + 24, top + 5 + j * lineHeight('body'), { color: C.text }));
      },
    });
  });
}
