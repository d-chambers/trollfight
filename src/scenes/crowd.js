// Who is who, where many squads stand on one spot: the count beside them is a button, and it opens a short list.
import { getPortrait } from '../art/index.js';
import { VIEW } from './mapview.js';
import { drawLine } from '../ui/text.js';
import { frameIn, outline, rect, sideMark, windowFrame } from '../ui/paint.js';
import { SFX } from '../ui/sound.js';
import { C } from '../ui/theme.js';

/** Two can be told apart. From three on there is a button. */
export const CROWD = 3;
const COUNT = { w: 18, h: 11 };
const BOX = { w: 178, rowH: 22, head: 18, bottom: 288 };
/** How far the map may be moved, in pixels, before the list no longer belongs to anything in sight. */
const DRIFT = 48;

const crosses = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const holds = (box, { x, y }) => x >= box.x && y >= box.y && x < box.x + box.w && y < box.y + box.h;

/** Beside the squads, where the count hides nothing that can be clicked. Null when they are out of sight or behind a panel: nothing may lie over a siege's countdown. */
function countSpot(ui, spots, things) {
  const [left, right] = [Math.min(...spots.map(({ x }) => x)) - 14, Math.max(...spots.map(({ x }) => x)) + 12];
  const [top, foot] = [Math.min(...spots.map(({ y }) => y)) - 37, Math.max(...spots.map(({ y }) => y))];
  const tries = [];
  for (const y of [top, top + 12, top + 24, foot - 4, foot + 24, foot + 40, foot + 56, top - 14, top - 28, top - 42, top - 56]) {
    for (const x of [right, left - COUNT.w]) {
      if (x < VIEW.x + 1 || x + COUNT.w > VIEW.x + VIEW.w) continue;
      tries.push({ x, y: Math.max(VIEW.y + 1, Math.min(VIEW.y + VIEW.h - COUNT.h - 1, y)), ...COUNT });
    }
  }
  const open = tries.filter((box) => ui.isFree(box));
  return open.find((box) => !things.some((thing) => crosses(box, thing))) ?? open[0] ?? null;
}

/**
 * @param {Object} app
 * @param {{status: (entry: any, room: number) => string, face: (id: string) => any, tip: (entry: any) => any, pick: (entry: any) => boolean}} on
 *   pick does what a click on the squad's own figure does, and says whether it was done
 */
export function createCrowd(app, { status, face, tip, pick }) {
  const { ask, session } = app;
  /** The open list. Rows never move while it is open, so that a click always gets whom it was meant for. */
  let list = null;
  const close = () => { list = null; };

  /** Of all the groups, the one with the most of those last seen here. */
  function follow(groups) {
    const shared = (group) => group.filter((id) => list.here.includes(id)).length;
    const now = groups.reduce((best, group) => (shared(group) > shared(best) ? group : best), []);
    // One squad that marches off does not take the list along.
    list.here = now.length ? now : list.here.filter((id) => session.game.map.deployed[id]).slice(0, 1);
    for (const id of now) if (!list.rows.some((row) => row.id === id)) list.rows.push(about(id));
  }
  const about = (id) => ({ id, side: session.game.map.deployed[id].side, name: ask.squadData(id).name });

  function build(ui, { groups, tokenAt, things, cam, top, selected, blocked }) {
    const { deployed } = session.game.map;
    if (list && (blocked || Math.hypot(cam.x - list.cam.x, cam.y - list.cam.y) > DRIFT)) close();
    if (list) {
      follow(groups);
      list.count = null;
    }
    for (const group of groups) {
      if (group.length < CROWD) continue;
      const spots = group.map((id) => tokenAt(deployed[id]));
      // Out of the view, as the figures are.
      if (!spots.some(({ x, y }) => x > VIEW.x - 11 && x < VIEW.x + VIEW.w + 11 && y > VIEW.y - 6 && y < VIEW.y + VIEW.h + 28)) continue;
      const box = countSpot(ui, spots, things);
      if (!box) continue;
      const shown = Boolean(list) && group.some((id) => list.here.includes(id));
      if (shown) list.count = box;
      ui.hot({
        id: `crowd:${group[0]}`, ...box, label: `${group.length} squads here`, sfx: SFX.click, disabled: blocked ? 'Deal with the news first.' : false,
        tip: shown ? 'Close the list.' : { title: `${group.length} squads stand here`, text: 'Click to see who is who, and to choose one.' },
        onClick() {
          if (shown) return close();
          const rows = group.map(about);
          const h = Math.min(BOX.head + rows.length * BOX.rowH + 6, BOX.bottom - top);
          // Beside them and the count. It fits on one side or the other, wherever they are; if not, the roomier side has to do.
          const from = Math.min(box.x, ...spots.map((at) => at.x - 21)) - 3 - BOX.w;
          const to = Math.max(box.x + box.w, ...spots.map((at) => at.x + 13)) + 3;
          const last = VIEW.x + VIEW.w - BOX.w - 2;
          const x = to <= last ? to : from >= 2 ? from : last - to > from ? last : 2;
          // With room below for two who may join them.
          const y = Math.max(top, Math.min(BOX.bottom - h - 2 * BOX.rowH, spots[0].y - Math.round(h / 2)));
          list = { rows, here: group, x, y, cam: { x: cam.x, y: cam.y } };
          ui.forget('scroll:who');
          ui.focus(`who:${rows[0].id}`);
        },
        draw(ctx, { hover }) {
          rect(ctx, box.x, box.y, box.w, box.h, hover || shown ? C.panelLit : C.ink);
          outline(ctx, box.x, box.y, box.w, box.h, hover || shown ? C.gold : C.edgeLit);
          drawLine(ctx, `x${group.length}`, box.x + 9, box.y + 2, { font: 'small', color: hover || shown ? C.gold : C.text, align: 'center' });
        },
      });
    }
    if (list) window(ui, selected);
  }

  function window(ui, selected) {
    const { rows, here, x, y } = list;
    const { deployed } = session.game.map;
    const { w, rowH, head } = BOX;
    const h = Math.min(head + rows.length * rowH + 6, BOX.bottom - y);
    list.box = { x, y, w, h };
    ui.hot({ id: 'whoPanel', x, y, w, h, label: '', focusable: false, sfx: null, draw: (ctx) => windowFrame(ctx, x, y, w, h) });
    const present = here.filter((id) => deployed[id]);
    const own = present.filter((id) => deployed[id].side === 'player').length;
    ui.text(`Here: ${own} of yours, ${present.length - own} of the Parade`, x + 8, y + 6, { font: 'small', color: C.gold, w: w - 28 });
    ui.button({ id: 'whoClose', x: x + w - 17, y: y + 4, w: 12, h: 12, label: 'x', font: 'small', style: 'plain', tip: 'Close the list. Escape does it too.', onClick: close });
    ui.list({
      id: 'who', x: x + 4, y: y + head, w: w - 8, h: h - head - 4, rowH, count: rows.length,
      row(i, left, at, width) {
        const { id, side, name } = rows[i];
        const entry = deployed[id];
        const text = left + 35;
        const room = width - 38;
        ui.hot({
          id: `who:${id}`, x: left, y: at, w: width, h: rowH - 1, label: name, sfx: null, disabled: entry ? false : 'This squad is no longer on the map.',
          tip: () => entry && tip(entry),
          onClick: () => { if (pick(entry)) close(); },
          draw(ctx, { hover, disabled }) {
            rect(ctx, left, at, width, rowH - 1, selected === id ? '#53331a' : hover && !disabled ? C.panelLit : C.shade);
            sideMark(ctx, side, left + 23, at + 2);
            drawLine(ctx, name, text, at + 1, { font: 'small', color: disabled ? C.faint : selected === id ? C.gold : C.text, w: room });
            if (!entry) return drawLine(ctx, 'No longer on the map', text, at + 10, { font: 'small', color: C.faint, w: room });
            const leader = face(id);
            frameIn(ctx, getPortrait(ask.portraitId(leader), { palette: leader.palette }), left + 1, at + 1, 20, 19, { scale: 0.5 });
            const { now, max } = ask.health(id);
            const gone = here.includes(id) ? '' : 'Left. ';
            drawLine(ctx, `${gone}${status(entry, room - (gone ? 24 : 30))}`, text, at + 10, { font: 'small', color: C.dim, w: gone ? room : room - 29 });
            if (!gone) drawLine(ctx, `${Math.ceil((100 * now) / max)}%`, left + width - 3, at + 10, { font: 'small', color: now * 2 <= max ? C.hpMid : C.dim, align: 'right' });
            rect(ctx, text, at + 18, room, 2, C.ink);
            rect(ctx, text, at + 18, Math.round((room * now) / max), 2, now * 2 <= max ? C.hpMid : C.hp);
          },
        });
      },
    });
  }

  return {
    build,
    close,
    get open() {
      return list !== null;
    },
    /** Whether a point is on the list itself, or on the count that closes it. */
    covers: (point) => [list?.box, list?.count].some((box) => box && holds(box, point)),
  };
}
