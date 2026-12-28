// The widget layer. A scene describes its whole interface in `build(ui)`, which runs before every
// frame and after every input event. Only small things persist between builds, by widget id:
// scroll positions, hover, keyboard focus, and the press or drag in progress.
//
// Every clickable thing goes through `ui.hot`, which gives it mouse, keyboard focus, a shortcut,
// a tooltip, a reason when disabled, and an entry in the test hook's `targets`.
import { playSfx } from '../audio/index.js';
import { bar, buttonFace, focusRing, icon, outline, outlined, rect, well, windowFrame } from './paint.js';
import { SFX } from './sound.js';
import { fitting, blockHeight, drawBlock, drawLine, lineHeight, shorten, textWidth, wrap } from './text.js';
import { C } from './theme.js';

const TIP_DELAY = 0.45;
const DRAG_DISTANCE = 4;
const DOUBLE_CLICK = 400; // ms
const EDGE = 16; // of a list, where a thing being dragged scrolls it

/**
 * @typedef {Object} Hot
 * @property {string} id
 * @property {number} x
 * @property {number} y
 * @property {number} w
 * @property {number} h
 * @property {string} [label]                 for tests and screen reading; also the default tooltip title when text was cut
 * @property {(ctx: CanvasRenderingContext2D, look: Look) => void} [draw]
 * @property {() => void} [onClick]
 * @property {() => void} [onRight]
 * @property {string|false} [disabled]        why it cannot be used, in words
 * @property {any} [tip]                      string, or {title, text, lines}, or a function returning one
 * @property {string|string[]} [key]          KeyboardEvent.code shortcuts
 * @property {() => any} [drag]               starts a drag, returning its payload
 * @property {(ctx: CanvasRenderingContext2D, x: number, y: number) => void} [ghost]
 * @property {(payload: any) => true|string|null} [drop]  true, a reason why not, or null when irrelevant
 * @property {(payload: any) => void} [onDrop]
 * @property {(x: number, y: number) => void} [slide]     called while pressed
 * @property {boolean} [passive]              tooltip only
 * @property {boolean} [ground]              part of the scenery: messages may pass over it
 * @property {string} [sfx]
 */
/** @typedef {{hover: boolean, down: boolean, focus: boolean, disabled: boolean, drop: true|string|null}} Look */

const KEY_NAMES = { Space: 'Space', Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', Comma: ',', Period: '.', Minus: '-', Equal: '+', Slash: '/', BracketLeft: '[', BracketRight: ']' };
const keyName = (code) => KEY_NAMES[code] ?? code.replace(/^(Key|Digit|Arrow)/, '');
const firstKey = (key) => (Array.isArray(key) ? key[0] : key);

export function createUi(app, { toast = () => {} } = {}) {
  let items = [];
  let clip = null;
  let listId = null;
  let time = 0;
  let hoverId = null;
  let under = null;
  let hoverFor = 0;
  let hoverMeant = false; // the mouse has moved since this came under it, so somebody pointed at it
  let moved = false;
  let focusId = null;
  let keyboard = false;
  let press = null;
  let drag = null;
  let editing = null;
  let layer = 0; // goes up with every window opened inside the scene
  const memory = new Map();

  const recall = (id, initial) => {
    if (!memory.has(id)) memory.set(id, structuredClone(initial));
    return memory.get(id);
  };
  const inside = (r, x, y) => x >= r.x && y >= r.y && x < r.x + r.w && y < r.y + r.h;
  const hits = (item, x, y) => item.hot && inside(item, x, y) && (!item.clip || inside(item.clip, x, y));
  /** Whether something can be used: not when a window lies over it. */
  const live = (item) => item.hot && item.layer === layer;
  const at = (x, y, test = () => true) => {
    const item = items.findLast((one) => (live(one) && hits(one, x, y) && test(one)) || (one.solid && inside(one, x, y)));
    return item?.hot ? item : null; // a window lets nothing through
  };
  const byId = (id) => (id === null ? null : items.find((item) => live(item) && item.id === id) ?? null);
  /** The part of an item that can be seen, or null. */
  function visible(item) {
    if (!item.clip) return item;
    const x = Math.max(item.x, item.clip.x);
    const y = Math.max(item.y, item.clip.y);
    const w = Math.min(item.x + item.w, item.clip.x + item.clip.w) - x;
    const h = Math.min(item.y + item.h, item.clip.y + item.clip.h) - y;
    return w > 2 && h > 2 ? { x, y, w, h } : null;
  }

  function activate(item) {
    if (item.disabled) {
      playSfx(SFX.deny);
      toast(item.disabled, 'bad');
      return;
    }
    if (!item.onClick) return;
    if (item.sfx !== null) playSfx(item.sfx ?? SFX.click);
    item.onClick();
  }

  /** Something held at the upper or lower edge of a list moves it along. */
  function scrollWhileDragging(dt) {
    const { x, y } = app.input;
    for (const [id, state] of memory) {
      if (!id.startsWith('scroll:') || !state.box || !inside(state.box, x, y) || !items.some((item) => item.listId && `scroll:${item.listId}` === id)) continue;
      const { box } = state;
      const push = y < box.y + EDGE ? -1 : y > box.y + box.h - EDGE ? 1 : 0;
      state.at = Math.max(0, Math.min(state.most, state.at + push * 260 * dt));
    }
  }

  // ---------------------------------------------------------------- building

  const ui = {
    get time() {
      return time;
    },
    get mouse() {
      return { x: app.input.x, y: app.input.y };
    },
    /** What the mouse was on in the last build: 'widget', 'window', 'ground' for things of the scenery, or null. */
    get under() {
      return under;
    },
    get dragging() {
      return drag?.payload ?? null;
    },
    get usingKeyboard() {
      return keyboard;
    },
    get editing() {
      return editing;
    },
    /** State kept between builds. */
    recall,
    forget: (id) => memory.delete(id),
    focus(id) {
      focusId = id;
    },

    /** Anything drawn that is not a widget. */
    paint(draw) {
      items.push({ draw, clip });
    },
    /** @param {Hot} spec */
    hot(spec) {
      items.push({ ...spec, hot: true, clip, listId, layer });
    },
    /** Explains an area on hover. */
    tip(id, x, y, w, h, tip) {
      items.push({ id, x, y, w, h, tip, hot: true, passive: true, clip, layer });
    },

    /** Everything added so far is behind a window: it is still drawn, but no click or key reaches it. */
    modal() {
      layer++;
    },
    /** A data window. Returns the space inside it. */
    window(x, y, w, h, { title, side } = {}) {
      items.push({ x, y, w, h, solid: true });
      const band = title ? lineHeight('body') + 4 : 0;
      ui.paint((ctx) => {
        windowFrame(ctx, x, y, w, h, { side, title: band });
        if (title) drawLine(ctx, title, x + 10, y + 7, { font: 'body', color: C.gold, w: w - 20 });
      });
      return { x: x + 9, y: y + 8 + band, w: w - 18, h: h - 16 - band };
    },
    well(x, y, w, h, fill) {
      ui.paint((ctx) => well(ctx, x, y, w, h, fill));
    },
    text(text, x, y, options = {}) {
      const font = options.font ?? 'body';
      const { tip } = options;
      ui.paint((ctx) => drawLine(ctx, text, x, y, { color: C.text, ...options, font }));
      if (options.w !== undefined && (tip || textWidth(String(text), font) > options.w)) {
        ui.tip(`text:${x}:${y}`, x, y, options.w, lineHeight(font), tip ?? String(text));
      }
      return lineHeight(font);
    },
    /** Wrapped text. Returns its height. */
    block(text, x, y, w, options = {}) {
      const font = options.font ?? 'body';
      ui.paint((ctx) => drawBlock(ctx, text, x, y, w, { color: C.text, ...options, font }));
      return Math.min(wrap(text, font, w).length, options.lines ?? Infinity) * lineHeight(font);
    },
    icon(id, x, y, { size = 16, tip, alpha, kind } = {}) {
      ui.paint((ctx) => icon(ctx, id, x, y, size, alpha, { kind }));
      if (tip) ui.tip(`icon:${id}:${x}:${y}`, x, y, size, size, tip);
    },
    bar(x, y, w, h, value, max, color, { tip, ...options } = {}) {
      ui.paint((ctx) => bar(ctx, x, y, w, h, value, max, color, options));
      if (tip) ui.tip(`bar:${x}:${y}`, x, y, w, h, tip);
    },
    rule(x, y, w, color = 'rgba(255,255,255,0.25)') {
      ui.paint((ctx) => rect(ctx, x, y, w, 0.5, color));
    },
    /** Clip everything `inner` adds. */
    clipped(x, y, w, h, inner) {
      const before = clip;
      clip = { x, y, w, h };
      inner();
      clip = before;
    },

    button({ x, y, w, h = 18, label = '', icon: iconId, style, active, font: wanted = 'body', showKey = true, align = 'center', ...spec }) {
      const shortcut = spec.key && showKey ? keyName(firstKey(spec.key)) : '';
      const keyWidth = shortcut ? textWidth(shortcut, 'small') + 6 : 0;
      const iconSize = iconId ? Math.min(16, h - 4) : 0;
      const room = w - 8 - (keyWidth ? keyWidth + 2 : 0) - (iconSize && label ? iconSize + 3 : 0);
      const font = fitting(label, wanted, room);
      const cut = label && textWidth(label, font) > room;
      ui.hot({
        ...spec,
        x, y, w, h, label,
        tip: spec.tip ?? (cut ? label : undefined),
        draw(ctx, look) {
          buttonFace(ctx, x, y, w, h, { style, active, ...look });
          const push = look.down ? 1 : 0;
          const color = look.disabled ? C.faint : active ? '#fff4c8' : C.text;
          const shown = label ? shorten(label, font, room) : '';
          const used = (iconSize ? iconSize + (label ? 3 : 0) : 0) + textWidth(shown, font);
          let left = align === 'center' ? x + 4 + Math.max(0, Math.floor((room + (iconSize && label ? iconSize + 3 : 0) - used) / 2)) : x + 6;
          if (iconId) {
            icon(ctx, iconId, label ? left : x + Math.floor((w - iconSize - keyWidth) / 2), y + Math.floor((h - iconSize) / 2) + push, iconSize, look.disabled ? 0.45 : 1);
            left += iconSize + 3;
          }
          if (shown) drawLine(ctx, shown, left, y + Math.ceil((h - lineHeight(font) + 1) / 2) + push, { font, color });
          if (shortcut) {
            const top = y + Math.floor((h - lineHeight('small') - 2) / 2) + push;
            rect(ctx, x + w - keyWidth - 1, top, keyWidth - 2, lineHeight('small') + 2, C.ink);
            drawLine(ctx, shortcut, x + w - keyWidth + 1, top + 1, { font: 'small', color: look.disabled ? C.faint : C.dim });
          }
        },
      });
    },

    /**
     * Square icon commands side by side. The name of the one pointed at is written once, under the row or, with `above`, over it.
     * @param {{tiles: any[], x: number, y: number, w?: number, h?: number, above?: boolean}} row
     */
    tiles({ tiles, x, y, w = 36, h = 22, above = false, align = 'center' }) {
      const shown = tiles.filter(Boolean);
      const width = shown.length * w;
      shown.forEach(({ icon: iconId, active, style, badge, ...spec }, i) => {
        const left = x + i * w;
        ui.hot({
          ...spec, x: left, y, w: w - 1, h,
          draw(ctx, look) {
            buttonFace(ctx, left, y, w - 1, h, { style, active, ...look });
            icon(ctx, iconId, left + (w - 17) / 2, y + (h - 16) / 2 + (look.down ? 1 : 0), 16, look.disabled ? 0.4 : 1);
            if (badge) outlined(ctx, String(badge), left + w - 4, y + h - 10, { font: 'small', align: 'right', color: C.gold });
            if (!look.hover && !look.focus) return;
            const name = spec.key ? `${spec.label} (${keyName(firstKey(spec.key))})` : spec.label;
            const half = textWidth(name, 'body') / 2 + 3;
            const middle = align === 'right' ? x + width - half : Math.max(half + 2, Math.min(638 - half, x + width / 2));
            outlined(ctx, name, middle, above ? y - 15 : y + h + 3, { align: 'center' });
          },
        });
      });
      return width;
    },

    /** @param {{id: string, label: string, tip?: any, badge?: string}[]} tabs */
    tabs({ id, x, y, w, tabs, current, onSelect, h = 17 }) {
      const each = Math.floor(w / tabs.length);
      const named = (tab) => (tab.badge ? `${tab.label} (${tab.badge})` : tab.label);
      const font = tabs.some((tab) => textWidth(named(tab), 'body') > each - 10) ? 'small' : 'body';
      tabs.forEach((tab, i) => ui.button({
        id: `${id}:${tab.id}`, x: x + i * each, y, w: each - 1, h, label: named(tab), font,
        active: tab.id === current, tip: tab.tip, disabled: tab.disabled, key: tab.key, sfx: SFX.tab, onClick: () => onSelect(tab.id),
      }));
      return h;
    },

    /** A scrolling list. `row(i, x, y, w)` builds one row. */
    list({ id, x, y, w, h, rowH, count, row, empty = 'Nothing here yet.', emptyColor = C.faint }) {
      ui.well(x, y, w, h);
      const state = recall(`scroll:${id}`, { at: 0 });
      const view = { x: x + 1, y: y + 1, w: w - 2, h: h - 2 };
      const total = count * rowH;
      const most = Math.max(0, total - view.h);
      state.at = Math.max(0, Math.min(most, state.at));
      state.box = view;
      state.most = most;
      const scrolls = most > 0;
      const rowW = view.w - (scrolls ? 7 : 0);
      if (!count) {
        ui.block(empty, x + 6, y + 6, w - 12, { color: emptyColor });
        return state;
      }
      const outerList = listId;
      listId = id;
      ui.clipped(view.x, view.y, rowW, view.h, () => {
        const first = Math.max(0, Math.floor(state.at / rowH) - 1);
        const last = Math.min(count - 1, Math.ceil((state.at + view.h) / rowH));
        for (let i = first; i <= last; i++) row(i, view.x, view.y + i * rowH - state.at, rowW);
      });
      listId = outerList;
      if (scrolls) {
        const track = { x: x + w - 7, y: y + 1, w: 6, h: h - 2 };
        const grip = Math.max(10, Math.round((track.h * view.h) / total));
        const top = track.y + Math.round(((track.h - grip) * state.at) / most);
        ui.hot({
          id: `${id}:scroll`, ...track, label: 'scroll', focusable: false, sfx: null,
          slide: (_, my) => { state.at = Math.round((most * (my - track.y - grip / 2)) / (track.h - grip)); },
          draw(ctx, look) {
            rect(ctx, track.x, track.y, track.w, track.h, C.ink);
            rect(ctx, track.x + 1, top, 4, grip, look.hover || look.down ? C.edgeLit : C.edge);
            rect(ctx, track.x + 1, top, 4, 0.5, '#fff4c8');
          },
        });
      }
      return state;
    },

    slider({ id, x, y, w, value, onChange, label, steps = 20, tip }) {
      const h = 13;
      const set = (v) => {
        const next = Math.round(Math.max(0, Math.min(1, v)) * steps) / steps;
        if (next !== value) onChange(next);
      };
      ui.hot({
        id, x, y, w, h, label, tip, sfx: null,
        slide: (mx) => set((mx - x - 4) / (w - 8)),
        adjust: (direction) => set(value + direction / steps),
        draw(ctx, look) {
          rect(ctx, x, y + 4, w, 5, C.ink);
          rect(ctx, x + 1, y + 5, Math.round((w - 2) * value), 3, C.exp);
          const knob = x + Math.round((w - 7) * value);
          rect(ctx, knob, y, 7, h, C.ink);
          rect(ctx, knob + 1, y + 1, 5, h - 2, look.hover || look.focus ? C.gold : C.edgeLit);
          rect(ctx, knob + 3, y + 3, 1, h - 6, C.edgeDark);
        },
      });
    },
    toggle({ id, x, y, w, value, onChange, label, tip, disabled }) {
      const h = lineHeight('body') + 4;
      ui.hot({
        id, x, y, w, h, label, tip, disabled, onClick: () => onChange(!value),
        draw(ctx, look) {
          const boxY = y + Math.floor((h - 11) / 2);
          rect(ctx, x, boxY, 11, 11, C.ink);
          outline(ctx, x, boxY, 11, 11, look.hover ? C.gold : C.edge);
          if (value) for (const [i, j] of [[2, 5], [3, 6], [4, 7], [5, 6], [6, 5], [7, 4], [8, 3]]) rect(ctx, x + i, boxY + j - 1, 1, 2, C.gold);
          drawLine(ctx, label, x + 16, y + 3, { color: look.disabled ? C.faint : C.text, w: w - 16 });
        },
      });
      return h;
    },
    /** A row of mutually exclusive small buttons. */
    choice({ id, x, y, w, h = 16, options, value, onChange, font }) {
      const each = Math.floor(w / options.length);
      options.forEach((option, i) => ui.button({
        id: `${id}:${option.value}`, x: x + i * each, y, w: each - 1, h, label: option.label, font, tip: option.tip, disabled: option.disabled,
        key: option.key, active: option.value === value, style: 'plain', onClick: () => option.value !== value && onChange(option.value),
      }));
    },
    input({ id, x, y, w, value, onChange, max = 16, label, onEnter }) {
      const h = lineHeight('body') + 8;
      if (editing?.id === id) Object.assign(editing, { value, onChange, max, onEnter });
      ui.hot({
        id, x, y, w, h, label, sfx: null, text: true,
        onClick: () => { editing = { id, value, onChange, max, onEnter, all: editing?.id !== id && value !== '' }; }, // the first letter takes the place of what was there
        draw(ctx, look) {
          const on = editing?.id === id;
          well(ctx, x, y, w, h, C.ink);
          outline(ctx, x, y, w, h, on || look.hover ? C.gold : C.edge);
          const all = on && editing.all;
          if (all) rect(ctx, x + 5, y + 4, Math.min(w - 12, textWidth(value, 'body') + 2), h - 8, C.chosen);
          drawLine(ctx, value, x + 6, y + 5, { color: C.text, w: w - 14 });
          if (on && !all && Math.floor(time * 2) % 2 === 0) rect(ctx, x + 7 + textWidth(value, 'body'), y + 4, 1, h - 8, C.gold);
        },
      });
    },
    edit(id) {
      const item = byId(id);
      if (item) item.onClick();
    },

    // ---------------------------------------------------------------- frame

    /** What the mouse is asking about, for tests. */
    get tooltip() {
      const item = pointedAt();
      const tip = typeof item?.tip === 'function' ? item.tip() : item?.tip;
      return tip || item?.disabled ? item.id : null;
    },
    /** The scene has been hidden: what lies under the mouse now was not pointed at. */
    forgetHover() {
      hoverId = null;
      moved = false;
    },
    /** Rebuild from the scene's description. */
    rebuild(build) {
      items = [];
      layer = 0;
      clip = null;
      listId = null;
      build(ui);
      if (editing && !byId(editing.id)) editing = null;
      if (focusId !== null && !byId(focusId)) focusId = null;
      if (press && !byId(press.id)) press = null;
      const over = at(app.input.x, app.input.y);
      const { x, y } = app.input;
      under = over ? (over.ground ? 'ground' : 'widget') : items.some((item) => item.solid && inside(item, x, y)) ? 'window' : null;
      const id = over?.id ?? null;
      if (id !== hoverId) {
        hoverId = id;
        hoverFor = 0;
        hoverMeant = moved;
      } else if (moved) hoverMeant = true;
      moved = false;
    },
    update(dt) {
      time += dt;
      hoverFor += dt;
      if (drag) scrollWhileDragging(dt);
    },

    /**
     * Whether this press is the second of a double click whose first took away what it was on, such as a button that
     * closed its window. Nobody meant it for what has come to light underneath.
     */
    isStray({ type, button, x, y, time: when }) {
      const first = app.lastClick;
      if (type !== 'down' || button !== 0 || !first) return false;
      if (when - first.time > DOUBLE_CLICK || Math.hypot(x - first.x, y - first.y) > DRAG_DISTANCE) return false;
      return first.ui !== ui || at(x, y, (item) => !item.passive)?.id !== first.id;
    },
    /** Returns true when the event was used. @param {import('../core/types.js').InputEvent} event */
    handle(event) {
      switch (event.type) {
        case 'cancel':
          press = null;
          drag = null;
          return true;
        case 'move':
          keyboard = false;
          moved = true;
          if (drag) return true;
          if (press) {
            const item = byId(press.id);
            if (item?.slide) item.slide(event.x, event.y);
            else if (item?.drag && !item.disabled && Math.hypot(event.x - press.x, event.y - press.y) >= DRAG_DISTANCE) {
              const payload = item.drag();
              if (payload) {
                drag = { payload, ghost: item.ghost };
                playSfx(SFX.pick);
              }
            }
            return true;
          }
          return false;
        case 'down': {
          keyboard = false;
          if (event.button === 2) {
            if (drag || press) {
              drag = null;
              press = null;
              return true;
            }
            const item = at(event.x, event.y);
            if (item?.onRight) {
              item.onRight();
              return true;
            }
            return false;
          }
          if (event.button !== 0) return false;
          app.lastClick = null;
          const item = at(event.x, event.y, (i) => !i.passive);
          if (editing && item?.id !== editing.id) editing = null;
          if (!item) return Boolean(at(event.x, event.y));
          press = { id: item.id, x: event.x, y: event.y };
          focusId = item.focusable === false ? focusId : item.id;
          item.slide?.(event.x, event.y);
          return true;
        }
        case 'up': {
          if (event.button !== 0) return false;
          if (drag) {
            const { payload } = drag;
            drag = null;
            press = null;
            const target = at(event.x, event.y, (item) => item.drop && item.drop(payload) !== null);
            if (target) {
              const verdict = target.drop(payload);
              if (verdict === true) {
                playSfx(SFX.drop);
                target.onDrop(payload);
              } else {
                playSfx(SFX.deny);
                toast(verdict, 'bad');
              }
            }
            return true;
          }
          if (!press) return false;
          const item = at(event.x, event.y, (i) => !i.passive);
          const same = item && item.id === press.id;
          press = null;
          if (same) {
            app.lastClick = { ui, id: item.id, x: event.x, y: event.y, time: event.time };
            activate(item);
          }
          return true;
        }
        case 'wheel': {
          const under = at(event.x, event.y);
          for (const [id, state] of memory) {
            if (!id.startsWith('scroll:') || !state.box || !inside(state.box, event.x, event.y)) continue;
            if (!items.some((item) => item.listId && `scroll:${item.listId}` === id)) continue;
            state.at = Math.max(0, Math.min(state.most, state.at + Math.sign(event.dy) * 56));
            return true;
          }
          return Boolean(under);
        }
        case 'keydown':
          return keydown(event);
        default:
          return false;
      }
    },

    draw(ctx) {
      const pressed = press && !drag ? press.id : null;
      for (const item of items) {
        if (!item.draw) continue;
        if (item.clip) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(item.clip.x, item.clip.y, item.clip.w, item.clip.h);
          ctx.clip();
        }
        if (item.hot) {
          item.draw(ctx, {
            hover: item.id === hoverId && !drag,
            down: item.id === pressed && item.id === hoverId,
            focus: keyboard && item.id === focusId,
            disabled: Boolean(item.disabled),
            drop: drag && item.drop ? item.drop(drag.payload) : null,
          });
        } else item.draw(ctx);
        if (item.clip) ctx.restore();
      }
    },
    /** Focus ring, dragged thing and tooltip: above everything else, including toasts. */
    drawTop(ctx) {
      const focused = keyboard ? byId(focusId) : null;
      const seen = focused && visible(focused);
      if (seen) focusRing(ctx, seen.x, seen.y, seen.w, seen.h, time);
      if (drag) {
        drag.ghost?.(ctx, app.input.x, app.input.y);
        const target = at(app.input.x, app.input.y, (item) => item.drop && item.drop(drag.payload) !== null);
        const verdict = target?.drop(drag.payload);
        if (typeof verdict === 'string') drawTip(ctx, { lines: [{ text: verdict, color: C.bad }] }, app.input.x, app.input.y);
        return;
      }
      if (press) return;
      if (seen) drawItemTip(ctx, focused, seen.x + 4, seen.y + seen.h, seen);
      else {
        const item = pointedAt();
        if (item) drawItemTip(ctx, item, app.input.x, app.input.y);
      }
    },

    /** Whether a box leaves every control and window uncovered. Things standing on the map may be passed under. */
    isFree(box, { overWindows = false, overAll = false } = {}) {
      if (overAll) return true;
      return !items.some((item) => {
        if (item.solid) return !overWindows && box.x < item.x + item.w && item.x < box.x + box.w && box.y < item.y + item.h && item.y < box.y + box.h;
        if (!item.hot || item.passive || item.ground || item.w * item.h > 100000) return false;
        const seen = visible(item);
        return seen && box.x < seen.x + seen.w && seen.x < box.x + box.w && box.y < seen.y + seen.h && seen.y < box.y + box.h;
      });
    },

    targets() {
      const out = [];
      items.forEach((item, i) => {
        if (!live(item) || item.passive) return;
        const seen = visible(item);
        // What a window hides cannot be clicked.
        if (!seen || items.slice(i + 1).some((other) => other.solid && inside(other, seen.x + seen.w / 2, seen.y + seen.h / 2))) return;
        out.push({
          id: item.id, x: Math.round(seen.x), y: Math.round(seen.y), w: Math.round(seen.w), h: Math.round(seen.h),
          enabled: !item.disabled, label: item.label ?? '', focused: item.id === focusId, ...(item.disabled ? { reason: item.disabled } : {}),
        });
      });
      return out;
    },
  };

  // ---------------------------------------------------------------- keyboard

  function keydown(event) {
    if (editing) return typing(event);
    if (event.code === 'Escape' && (drag || press)) {
      drag = null;
      press = null;
      return true;
    }
    if (event.code === 'Tab') {
      moveFocus(event.shift ? -1 : 1);
      return true;
    }
    const focused = keyboard ? byId(focusId) : null;
    if (focused && (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Space')) {
      if (!event.repeat) activate(focused);
      return true;
    }
    if (focused && event.code.startsWith('Arrow')) {
      const direction = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.code];
      if (focused.adjust && direction[0]) focused.adjust(direction[0]);
      else steer(focused, direction);
      return true;
    }
    // Answers are reached by the arrows at once, without Tab.
    const eager = ['ArrowDown', 'ArrowUp'].includes(event.code) ? items.filter((i) => i.eager && live(i)) : [];
    if (eager.length) {
      setFocus(eager.at(event.code === 'ArrowDown' ? 0 : -1));
      return true;
    }
    if (event.ctrl || event.repeat) return false;
    const item = items.findLast((i) => live(i) && i.key && (Array.isArray(i.key) ? i.key.includes(event.code) : i.key === event.code));
    if (!item) return false;
    activate(item);
    return true;
  }

  function typing(event) {
    const { value, onChange, max, onEnter } = editing;
    if (event.code.endsWith('Enter') && !value.trim()) return true; // nothing to accept yet, so go on typing
    if (event.code === 'Enter' || event.code === 'NumpadEnter' || event.code === 'Escape' || event.code === 'Tab') {
      editing = null;
      if (event.code.endsWith('Enter')) onEnter?.();
      return event.code !== 'Escape'; // Escape leaves the window as well
    }
    const kept = editing.all ? '' : value;
    if (event.code === 'Backspace') {
      editing.all = false;
      onChange(event.ctrl ? '' : kept.slice(0, -1));
    } else if (event.key.length === 1 && !event.ctrl && kept.length < max && /[\p{L}\p{N} '.-]/u.test(event.key)) {
      // Letters the game's own font can draw, with or without accents.
      if (/^[A-Za-z0-9 '.-]/.test(event.key.normalize('NFD'))) {
        editing.all = false;
        onChange(kept + event.key);
      } else {
        playSfx(SFX.deny);
        toast('Only Latin letters can be written here.', 'bad');
      }
    }
    return true;
  }

  const focusable = () => items.filter((item) => live(item) && !item.passive && item.focusable !== false);

  function setFocus(item) {
    focusId = item.id;
    keyboard = true;
    // Keep the focused row of a list in view.
    if (item.clip && item.listId) {
      const state = recall(`scroll:${item.listId}`, { at: 0 });
      if (item.y < item.clip.y) state.at -= item.clip.y - item.y;
      if (item.y + item.h > item.clip.y + item.clip.h) state.at += item.y + item.h - item.clip.y - item.clip.h;
    }
    playSfx(SFX.move);
  }

  function moveFocus(direction) {
    const all = focusable().filter(visible);
    if (!all.length) return;
    const index = all.findIndex((item) => item.id === focusId);
    if (!keyboard && index >= 0) setFocus(all[index]);
    else setFocus(all[(index + direction + all.length) % all.length] ?? all[0]);
  }

  function steer(from, [dx, dy]) {
    const cx = from.x + from.w / 2;
    const cy = from.y + from.h / 2;
    let best = null;
    let bestCost = Infinity;
    for (const item of focusable()) {
      if (item.id === from.id || (!visible(item) && item.listId !== from.listId)) continue;
      // Gap between edges along the direction, plus a heavy price for being off to the side.
      const ix = item.x + item.w / 2;
      const iy = item.y + item.h / 2;
      if ((ix - cx) * dx + (iy - cy) * dy <= 1) continue;
      const along = Math.max(0, dx ? Math.abs(ix - cx) - (item.w + from.w) / 2 : Math.abs(iy - cy) - (item.h + from.h) / 2);
      const across = dx ? Math.max(0, Math.abs(iy - cy) - (item.h + from.h) / 2 + 2) : Math.max(0, Math.abs(ix - cx) - (item.w + from.w) / 2 + 2);
      const cost = along + across * 4 + (Math.abs(ix - cx) + Math.abs(iy - cy)) / 100;
      if (cost < bestCost) {
        bestCost = cost;
        best = item;
      }
    }
    if (best) setFocus(best);
  }

  // ---------------------------------------------------------------- tooltips

  /** The item whose tooltip the mouse calls up: one it was moved onto, and rested on or cannot use. */
  function pointedAt() {
    const item = hoverMeant ? byId(hoverId) : null;
    return item && (hoverFor >= TIP_DELAY || item.disabled) ? item : null;
  }

  function drawItemTip(ctx, item, x, y, avoid) {
    let tip = typeof item.tip === 'function' ? item.tip() : item.tip;
    if (typeof tip === 'string') tip = { text: tip };
    const lines = [];
    if (tip?.title) lines.push({ text: tip.title, color: C.gold });
    if (tip?.text) lines.push({ text: tip.text });
    if (tip?.lines) lines.push(...tip.lines.filter(Boolean));
    if (item.disabled) lines.push({ text: `Not now: ${item.disabled}`, color: C.bad });
    if (item.key && (tip || item.disabled)) lines.push({ text: `Shortcut: ${(Array.isArray(item.key) ? item.key : [item.key]).map(keyName).join(' or ')}`, color: C.faint });
    if (lines.length) drawTip(ctx, { lines }, x, y, avoid);
  }

  function drawTip(ctx, { lines }, x, y, avoid) {
    const font = 'small';
    const limit = 210;
    const w = Math.min(limit, Math.max(...lines.map((line) => Math.max(...String(line.text).split('\n').map((part) => textWidth(part, font)))))) + 1;
    const h = lines.reduce((sum, line) => sum + blockHeight(String(line.text), font, w) + 2, 0) + 6;
    const boxW = w + 12;
    let left = Math.min(x + 10, 640 - boxW - 2);
    let top = y + 14;
    if (top + h > 358) top = (avoid ? avoid.y : y) - h - 4;
    if (top < 2) {
      top = 2;
      if (left < x + 10) left = x - boxW - 6;
    }
    left = Math.max(2, left);
    rect(ctx, left + 2, top + 2, boxW, h, 'rgba(0,0,0,0.5)');
    rect(ctx, left, top, boxW, h, '#10172f');
    outline(ctx, left, top, boxW, h, C.edgeLit, 0.5);
    let row = top + 4;
    for (const line of lines) row += drawBlock(ctx, String(line.text), left + 6, row, w, { font, color: line.color ?? C.text }) + 2;
  }

  return ui;
}
