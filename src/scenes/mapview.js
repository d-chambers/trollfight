// Draws the ground, the sites and the squads of a map. Reads state, changes nothing.
import { getIcon, getScenery, getTile, skyTint, tileEdges } from '../art/index.js';
import { blit, DETAIL } from '../core/draw.js';
import { bar, rect, sideMark } from '../ui/paint.js';
import { drawUnit } from '../ui/parts.js';
import { drawLine, textWidth } from '../ui/text.js';
import { C, hpColor } from '../ui/theme.js';

export const TILE = 16;
export const VIEW = { x: 0, y: 24, w: 506, h: 336 };
const GROUND_FRAMES = 4;

const scramble = (x, y) => ((x * 73856093) ^ (y * 19349663) ^ ((x + y) * 83492791)) >>> 3;

export function createGround(content, def) {
  const byChar = Object.fromEntries(Object.values(content.terrain).map((t) => [t.char, t]));
  const at = (x, y) => def.terrain[y]?.[x];
  const over = (x, y) => def.overlay[y]?.[x] ?? '.';
  const layers = [];
  const width = def.width * TILE;
  const height = def.height * TILE;
  const siteTiles = new Set(def.sites.map((site) => `${site.x},${site.y}`));

  function paint(frame) {
    const canvas = document.createElement('canvas');
    canvas.width = width * DETAIL;
    canvas.height = height * DETAIL;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.scale(DETAIL, DETAIL);
    const put = (id, x, y, edges) => {
      const tile = getTile(id, { theme: def.theme, variant: scramble(x, y) % 48, frame, ...edges });
      blit(ctx, tile, x * TILE - tile.ax, y * TILE - tile.ay);
    };
    for (let y = 0; y < def.height; y++) {
      for (let x = 0; x < def.width; x++) {
        const { id } = byChar[at(x, y)];
        put(id, x, y, tileEdges(id, (dx, dy) => byChar[at(x + dx, y + dy)]?.id));
      }
    }
    for (let y = 0; y < def.height; y++) {
      for (let x = 0; x < def.width; x++) {
        const char = over(x, y);
        if (char === '.') continue;
        const near = (i, j) => over(i, j) !== '.' || siteTiles.has(`${i},${j}`);
        const mask = (near(x, y - 1) ? 1 : 0) + (near(x + 1, y) ? 2 : 0) + (near(x, y + 1) ? 4 : 0) + (near(x - 1, y) ? 8 : 0);
        put(char === '=' ? 'bridge' : 'road', x, y, { mask });
      }
    }
    // Trees and landmarks keep clear of roads and places.
    const busy = (x, y) => over(x, y) !== '.' || [-1, 0, 1].some((step) => siteTiles.has(`${x},${y + step}`));
    for (const { frame: image, x, y } of getScenery({ theme: def.theme, width: def.width, height: def.height, idAt: (i, j) => byChar[at(i, j)]?.id, busy })) {
      blit(ctx, image, x - image.ax, y - image.ay);
    }
    return canvas;
  }

  let small = null;
  return {
    width,
    height,
    layer: (frame) => (layers[frame % GROUND_FRAMES] ??= paint(frame % GROUND_FRAMES)),
    terrainAt(x, y) {
      const char = over(Math.floor(x), Math.floor(y));
      if (char === '=') return content.terrain.bridge;
      const ground = byChar[at(Math.floor(x), Math.floor(y))] ?? null;
      // A road is quicker, but whoever stands on it still has the cover beside it.
      return char === '#' ? { ...content.terrain.road, defence: ground.defence, beneath: ground.name } : ground;
    },
    /** The whole map shrunk to fit a box. */
    shrunk(w, h) {
      if (!small) {
        small = document.createElement('canvas');
        small.width = w * DETAIL;
        small.height = h * DETAIL;
        const ctx = small.getContext('2d');
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(this.layer(0), 0, 0, small.width, small.height);
      }
      return small;
    },
  };
}

/** 0 in full day, 1 in full night. */
export function darkness({ hour, minute }, { dawnHour, duskHour }) {
  const time = hour + minute / 60;
  const ramp = (from, to) => Math.max(0, Math.min(1, (time - from) / (to - from)));
  return Math.max(1 - ramp(dawnHour - 1, dawnHour + 1), ramp(duskHour - 1, duskHour + 1));
}

/** Colours the ground for the time of day. */
export function drawSky(ctx, { hour, minute }) {
  ctx.save();
  ctx.globalCompositeOperation = 'multiply';
  rect(ctx, VIEW.x, VIEW.y, VIEW.w, VIEW.h, skyTint(hour + minute / 60));
  ctx.restore();
}

export function drawGlow(ctx, x, y, radius, strength) {
  const glow = ctx.createRadialGradient(x, y, 1, x, y, radius);
  glow.addColorStop(0, `rgba(253,200,80,${0.5 * strength})`);
  glow.addColorStop(1, 'rgba(245,138,42,0)');
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  ctx.fillStyle = glow;
  ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
}

export function drawSite(ctx, def, state, x, y, { selected, night, time }) {
  if (selected) {
    const out = Math.floor(time * 3) % 2;
    for (const dx of [-1, 1]) {
      for (const dy of [-1, 1]) {
        const cx = x + dx * (19 + out);
        const cy = y - 6 + dy * (18 + out);
        rect(ctx, dx > 0 ? cx - 4 : cx, cy, 5, 1, C.gold);
        rect(ctx, cx, dy > 0 ? cy - 4 : cy, 1, 5, C.gold);
      }
    }
  }
  const frame = getIcon(`site_${def.look ?? def.type}_${state.owner}${night ? '_night' : ''}`);
  blit(ctx, frame, Math.round(x - frame.w / 2), Math.round(y + 10 - frame.h), frame.w, frame.h);
  sideMark(ctx, state.owner, x + 13, y - 24 + (Math.floor(time * 3 + def.x) % 2));
}

/** The middle and the width of a place's name. At the edge of the view the whole name is still shown. */
export function siteNameSpot(def, centre) {
  const w = textWidth(def.name, 'small') + 6;
  return { x: Math.max(VIEW.x + w / 2 + 1, Math.min(VIEW.x + VIEW.w - w / 2 - 1, centre)), w };
}

export function drawSiteName(ctx, def, centre, y, lit) {
  const { x, w } = siteNameSpot(def, centre);
  rect(ctx, Math.round(x - w / 2), y + 11, w, 10, lit ? 'rgba(83,51,26,0.95)' : 'rgba(13,10,20,0.72)');
  drawLine(ctx, def.name, x, y + 13, { font: 'small', color: lit ? C.gold : C.text, align: 'center' });
}

/** A squad's token: its leader, a side badge, health and what it is up to. */
export function drawSquad(ctx, { leader, entry, health, resting, boss }, x, y, { time, moving, selected, hover, hunted }) {
  if (selected || hover) {
    ctx.save();
    ctx.strokeStyle = selected ? C.gold : C.text;
    ctx.lineWidth = selected ? 2 : 1;
    ctx.beginPath();
    ctx.ellipse(x, y, 14 + (selected ? Math.sin(time * 5) : 0), 7, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (hunted) drawReticle(ctx, x, y - 8, time);
  const hop = entry.state === 'pushed' ? Math.abs(Math.sin(time * 14)) * 3 : 0;
  drawUnit(ctx, leader, x, y - hop, { size: 'map', anim: moving ? 'walk' : 'idle', time: time + x, facing: entry.facing });
  bar(ctx, x - 11, y + 5, 22, 5, health.now, health.max, hpColor(health.now, health.max));
  sideMark(ctx, entry.side, x - 21, y + 3);
  if (boss) ['#...#', '#.#.#', '#####'].forEach((line, j) => [...line].forEach((c, i) => c === '#' && rect(ctx, x - 5 + i * 2, y - 42 + j * 2, 2, 2, C.gold)));
  if (resting) {
    const lift = Math.floor(time * 2) % 3;
    drawLine(ctx, 'z', x + 9, y - 24 - lift, { font: 'small', color: C.info, shadow: true });
    drawLine(ctx, 'z', x + 14, y - 30 - lift, { font: 'small', color: C.info, shadow: true });
  }
}

/** Four closing corners around a squad that is being, or would be, pursued. */
function drawReticle(ctx, x, y, time) {
  const r = 19 + (Math.floor(time * 4) % 2) * 2;
  for (const dx of [-1, 1]) for (const dy of [-1, 1]) for (const [grow, color] of [[1, C.ink], [0, C.bad]]) {
    const cx = x + dx * r;
    const cy = y + dy * r;
    rect(ctx, (dx > 0 ? cx - 7 : cx) - grow, cy - grow, 8 + grow * 2, 2 + grow * 2, color);
    rect(ctx, cx - (dx > 0 ? 1 : 0) - grow, (dy > 0 ? cy - 7 : cy) - grow, 2 + grow * 2, 8 + grow * 2, color);
  }
}

/** Red arrowheads running along the way to a squad being pursued. */
export function drawChase(ctx, points, toScreen, time) {
  let next = (time * 16) % 14;
  for (let i = 1; i < points.length; i++) {
    const a = toScreen(points[i - 1]);
    const b = toScreen(points[i]);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    if (!length) continue;
    const [ux, uy] = [(b.x - a.x) / length, (b.y - a.y) / length];
    for (; next < length; next += 14) {
      const x = a.x + ux * next;
      const y = a.y + uy * next;
      for (const [grow, color] of [[1, C.ink], [0, C.bad]]) {
        for (let s = 0; s < 5; s++) for (const side of s ? [-1, 1] : [1]) rect(ctx, Math.round(x - ux * s - uy * s * side) - 1 - grow, Math.round(y - uy * s + ux * s * side) - 1 - grow, 2 + grow * 2, 2 + grow * 2, color);
      }
    }
    next -= length;
  }
}

/** Marching dots along a route, with a flag at the end. */
export function drawPath(ctx, points, toScreen, { color, time, flag = true }) {
  let next = (time * 10) % 8;
  for (let i = 1; i < points.length; i++) {
    const a = toScreen(points[i - 1]);
    const b = toScreen(points[i]);
    const length = Math.hypot(b.x - a.x, b.y - a.y);
    for (; next < length; next += 8) {
      const x = a.x + ((b.x - a.x) * next) / length;
      const y = a.y + ((b.y - a.y) * next) / length;
      rect(ctx, x - 2, y - 2, 4, 4, C.ink);
      rect(ctx, x - 1, y - 1, 2, 2, color);
    }
    next -= length;
  }
  if (!flag || points.length < 2) return;
  const end = toScreen(points.at(-1));
  rect(ctx, end.x - 1, end.y - 12, 2, 13, C.ink);
  for (let j = 0; j < 7; j++) rect(ctx, end.x + 1, end.y - 12 + j, 8 - Math.abs(3 - j) * 2, 1, color);
}
