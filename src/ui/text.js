// Text that never leaves its box: measuring, wrapping and shortening on top of the art fonts.
import { drawText, measureText } from '../art/index.js';

const cache = new Map();
function cached(key, make) {
  let value = cache.get(key);
  if (value === undefined) {
    if (cache.size > 6000) cache.clear();
    value = make();
    cache.set(key, value);
  }
  return value;
}

/** Strings that had to be cut to fit, for the browser tests. @type {Set<string>} */
export const cutText = new Set();

export const textWidth = (text, font = 'body') => cached(`w|${font}|${text}`, () => measureText(text, { font }).width);
const LEADING = { small: 0, body: 0, title: 0 };
export const lineHeight = (font = 'body') => cached(`h|${font}`, () => measureText('Ag', { font }).height + LEADING[font]);

/** Break text into lines no wider than `width`. Words longer than a line are split. */
export function wrap(text, font, width) {
  return cached(`l|${font}|${width}|${text}`, () => {
    const lines = [];
    for (const paragraph of String(text).split('\n')) {
      let line = '';
      for (let word of paragraph.split(' ')) {
        const longer = line ? `${line} ${word}` : word;
        if (textWidth(longer, font) <= width) {
          line = longer;
          continue;
        }
        if (line) lines.push(line);
        while (textWidth(word, font) > width && word.length > 1) {
          let cut = word.length - 1;
          while (cut > 1 && textWidth(word.slice(0, cut), font) > width) cut--;
          lines.push(word.slice(0, cut));
          word = word.slice(cut);
        }
        line = word;
      }
      lines.push(line);
    }
    return lines;
  });
}

/** Shorten to one line with a trailing `..`. */
export function shorten(text, font, width) {
  const all = String(text);
  if (textWidth(all, font) <= width) return all;
  return cached(`s|${font}|${width}|${all}`, () => {
    let cut = all.length;
    while (cut > 0 && textWidth(`${all.slice(0, cut).trimEnd()}..`, font) > width) cut--;
    cutText.add(all);
    return `${all.slice(0, cut).trimEnd()}..`;
  });
}

/** The small font when the wanted one is too wide. */
export const fitting = (text, font, w) => (font !== 'small' && textWidth(text, font) > w ? 'small' : font);

/** One line. With `w`, the text takes the small font, or at worst is shortened, to fit; `align` is within that width. */
export function drawLine(ctx, text, x, y, { font: wanted = 'body', color, align = 'left', w, shadow } = {}) {
  const font = w === undefined ? wanted : fitting(text, wanted, w);
  const shown = w === undefined ? String(text) : shorten(text, font, w);
  const width = align === 'left' ? 0 : textWidth(shown, font);
  let left = x;
  if (align === 'center') left = w === undefined ? x - width / 2 : x + (w - width) / 2;
  if (align === 'right') left = w === undefined ? x - width : x + w - width;
  drawText(ctx, shown, Math.round(left), Math.round(y + (lineHeight(wanted) - lineHeight(font)) / 2), { font, color, shadow });
}

/** Wrapped text, at most `lines` lines. Returns the height used. */
export function drawBlock(ctx, text, x, y, w, { font = 'body', color, align = 'left', lines = Infinity, shadow } = {}) {
  let rows = wrap(text, font, w);
  if (rows.length > lines) {
    cutText.add(String(text));
    rows = rows.slice(0, lines);
    let last = rows[lines - 1];
    while (last && textWidth(`${last}..`, font) > w) last = last.slice(0, -1);
    rows[lines - 1] = `${last}..`;
  }
  const step = lineHeight(font);
  rows.forEach((row, i) => drawLine(ctx, row, x, y + i * step, { font, color, align, w: w + 1, shadow }));
  return rows.length * step;
}

export const blockHeight = (text, font, w) => wrap(text, font, w).length * lineHeight(font);
