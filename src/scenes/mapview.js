// The tilted land: camera, painted ground, what stands on it, light, and the small overview. Knows places only by what it is given.
import { clampCamera, drawLand, getLand, getMarker, getStanding, getStandingPlan, lightAt, makeCamera, prepare, project, TILE, unproject, townOf } from '../art/index.js';
import { blit, DETAIL, drawFrame } from '../core/draw.js';
import { outline, rect } from '../ui/paint.js';
import { C } from '../ui/theme.js';

const NEAR = 1.6;
const MIDDLE = 178;
const LABEL = 24; // the room for a name under a place
const STEP = 1 / 8; // pictures are drawn for every eighth of a size
const LIGHT_STEP = 0.2; // hours between two shades of the sky
const PAST = { left: 130, right: 140, top: 130, bottom: 110 }; // pixels to scroll past the edge, out from under the windows
const PANEL = { x: 516, y: 122, side: 34, above: 34 }; // that panel, and the room a place needs beside and above its foot

/** What lies over the land at all times, and to which side a place gets clear of it: the clock, the news, the small land and the commands. */
const WINDOWS = [
  { x: PANEL.x, y: 0, right: 640, bottom: PANEL.y, toLeft: true, down: true }, { x: 0, y: 0, right: 360, bottom: 38, down: true },
  { x: 0, y: 274, right: 116, bottom: 360 }, { x: 350, y: 316, right: 640, bottom: 360 },
];
const landOf = new WeakMap();
const towns = new Map(); // the picture of each open town of the stage being shown, by its id
let townsOf = null;
/** The ground most of the squares round a place have: over a hidden one it closes, so that nothing gives the place away. */
function around(idAt, { x, y }) {
  const ids = [-1, 0, 1].flatMap((dy) => [-1, 0, 1].filter((dx) => dx || dy).map((dx) => idAt(x + dx, y + dy))).filter(Boolean);
  return ids.reduce((best, id) => (ids.filter((one) => one === id).length > ids.filter((one) => one === best).length ? id : best), ids[0]);
}
/** A stage as the art wants it, with walls standing or broken, and without the places that nobody has found. */
export function artMap(content, map) {
  const def = content.maps[map.id];
  const open = def.sites.filter(({ id }) => map.sites[id].found);
  const secret = def.sites.filter(({ id }) => !map.sites[id].found);
  const key = [map.wallsBroken ? 'broken' : 'whole', ...secret.map(({ id }) => id)].join(':');
  if (!landOf.has(def)) landOf.set(def, {});
  const known = landOf.get(def);
  if (known[key] && townsOf === def) return known[key];
  const byChar = Object.fromEntries(Object.values(content.terrain).map((terrain) => [terrain.char, terrain.id]));
  const idAt = (x, y) => {
    const id = byChar[def.terrain[y]?.[x]];
    return id === 'wall' && map.wallsBroken ? 'waste' : id;
  };
  if (townsOf !== def) {
    townsOf = def;
    towns.clear();
    for (const site of def.sites) towns.set(site.id, townOf(site, idAt));
  }
  if (known[key]) return known[key];
  const road = (x, y) => def.overlay[y]?.[x] === '#';
  const covers = new Map(secret.map((site) => [`${site.x},${site.y}`, around(idAt, site)]));
  // Nothing may grow on roads and places.
  const busy = (x, y) => road(x, y) || open.some((site) => Math.abs(site.x - x) <= 1 && Math.abs(site.y - y) <= 1);
  known[key] = {
    id: `${def.id}:${key}`, width: def.width, height: def.height, idAt: (x, y) => covers.get(`${x},${y}`) ?? idAt(x, y), road, busy, seed: def.width * 7 + def.height,
    // Firm ground is laid under places on a coast or a cliff, but not under one that nobody has found.
    sites: def.sites.map(({ id, x, y, type, walled }) => ({ x, y, type, walled, hidden: !map.sites[id].found })),
  };
  return known[key];
}

/** The picture for a place, the map's own choice first: a camp is where the player lands, a keep where the enemy sits. */
export const siteLook = (site) => site.look ?? (site.type === 'base' ? (site.owner === 'player' ? 'camp' : 'keep') : site.type === 'temple' ? 'temple' : site.type === 'gate' ? 'stones' : towns.get(site.id) ?? (site.walled ? 'city' : 'town'));

export function createMapView(app) {
  const { content, session } = app;
  const map = () => artMap(content, session.game.map);
  const size = () => ({ w: map().width * TILE, h: map().height * TILE });
  let camera = makeCamera({ zoom: NEAR });
  let goal = null; // where the camera glides to
  let marked = []; // the places to keep clear of the clock panel in the view of the whole land
  let picked = NEAR;
  let home = null; // where the player's army stands at first
  let before = null; // where the near view was, for coming back from the whole land
  let zooms = [NEAR];

  const canvas = document.createElement('canvas');
  canvas.width = 640 * DETAIL;
  canvas.height = 360 * DETAIL;
  const ground = canvas.getContext('2d', { alpha: false });
  ground.imageSmoothingEnabled = false;
  ground.scale(DETAIL, DETAIL);
  let painted = '';
  let paintedPlace = '';
  let coarse = false;
  let waiting = false; // a picture of another size stood in for one that is not drawn yet
  let land = null;
  let landId = null; // of the map it shows
  let coming = null; // of the one being painted
  let overview = null;

  /** Keeps the view on the land; when all of it fits, it lies in the middle of the screen. */
  function frame(cam, w, h) {
    const next = clampCamera(cam, w, h);
    for (let i = 0; i < 4; i++) {
      const [top, low] = [project(next, 0, 0).y, project(next, 0, h).y];
      if (top < 0 || low > 360) break;
      next.y -= (MIDDLE - (top + low) / 2) / next.zoom / 0.72;
    }
    return next;
  }

  /** The same, but the view may be a little past the edge. */
  function loose(cam, w, h) {
    const { x, y } = frame(cam, w, h);
    const [kx, ky] = [1 / cam.zoom, 1 / cam.zoom / 0.72];
    return { ...cam, x: Math.max(x - PAST.left * kx, Math.min(x + PAST.right * kx, cam.x)), y: Math.max(y - PAST.top * ky, Math.min(y + PAST.bottom * ky, cam.y)) };
  }
  /** Looks at a point, and moves aside as far as it must so that no place asked for is behind the clock panel, and the main one behind no window. */
  function aim(cam, places, main) {
    const { w, h } = size();
    let next = frame(cam, w, h);
    for (const place of [...places, ...(main ? [main] : [])]) {
      const p = project(next, place.x * TILE, place.y * TILE);
      if (p.x > 700 || p.x < -60 || p.y < -60 || p.y > 420) continue;
      const [left, right, top, low] = [p.x - PANEL.side, p.x + PANEL.side, p.y - PANEL.above, p.y + LABEL];
      for (const { x, y, right: end, bottom, toLeft, down } of place === main ? WINDOWS : WINDOWS.slice(0, 1)) {
        if (right <= x || left >= end || low <= y || top >= bottom) continue;
        const [aside, away] = [toLeft ? right - x : left - end, down ? top - bottom : low - y];
        next = loose(Math.abs(aside) < Math.abs(away) ? { ...next, x: next.x + aside / p.scale } : { ...next, y: next.y + away / next.zoom / 0.72 }, w, h);
        break;
      }
    }
    return next;
  }

  /** The scale at which the whole land can be seen. */
  function farthest() {
    const { w, h } = size();
    for (let zoom = NEAR; zoom > 0.3; zoom -= 0.02) {
      const cam = frame(makeCamera({ x: w / 2, y: h / 2, zoom }), w, h);
      const [a, b] = [project(cam, 0, 0), project(cam, w, h)];
      if (b.y - a.y <= 316 && project(cam, 0, h).x >= -30) return zoom;
    }
    return 0.3;
  }

  // ---------------------------------------------------------------- pictures drawn ahead of need

  /** Sizes at hand of each standing picture. */
  const have = new Map();
  let allowance = 0;
  function standing(id, side, scale, lit = false) {
    const key = `${id}:${side}:${lit}`;
    if (!have.has(key)) have.set(key, []);
    const sizes = have.get(key);
    const wanted = Math.max(0.5, Math.round(scale / STEP) * STEP);
    if (!sizes.includes(wanted)) {
      if (allowance > 0 || sizes.length === 0) {
        allowance--;
        sizes.push(wanted);
      } else {
        waiting = true;
        const near = sizes.reduce((best, one) => (Math.abs(one - wanted) < Math.abs(best - wanted) ? one : best));
        return { frame: getStanding(id, { side, scale: near, lit }), scale: wanted / near };
      }
    }
    return { frame: getStanding(id, { side, scale: wanted, lit }), scale: 1 };
  }

  /** A place was found, or a wall fell: the land is painted anew elsewhere, and changes when it is ready. */
  function keepUp() {
    const wanted = map();
    if (wanted.id === (coming ?? landId)) return;
    coming = wanted.id;
    prepare({ maps: [wanted] }).then(() => {
      if (coming !== wanted.id) return;
      coming = null;
      land = getLand(wanted);
      landId = wanted.id;
    });
  }

  const view = {
    get camera() {
      return camera;
    },
    get moving() {
      return goal !== null || coarse;
    },
    get isFar() {
      return picked === zooms[0] && zooms.length > 1;
    },
    project: (point) => project(camera, point.x * TILE, point.y * TILE),
    /** The tile position under a place on the screen, or null off the map. */
    at(x, y) {
      const p = unproject(camera, x, y);
      const point = { x: p.x / TILE, y: p.y / TILE };
      return point.x >= 0 && point.y >= 0 && point.x < map().width && point.y < map().height ? point : null;
    },
    /** Asks for the land's picture; queues what stands on it. Resolves when the land is there. */
    async load() {
      const { w, h } = size();
      zooms = [farthest(), 1.05, NEAR, 2.2].sort((a, b) => a - b);
      camera = frame({ ...camera, x: w / 2, y: h / 2 }, w, h);
      const plan = getStandingPlan(map());
      const kinds = new Set(plan.map(({ id }) => id));
      for (const zoom of [NEAR, zooms[0]]) {
        const cam = frame(makeCamera({ x: w / 2, y: h / 2, zoom }), w, h);
        const [least, most] = [project(cam, 0, unproject(cam, 320, 0).y).scale, project(cam, 0, Math.min(h, unproject(cam, 320, 360).y)).scale];
        for (let scale = Math.max(0.5, Math.round(least / STEP) * STEP); scale <= most + STEP; scale += STEP) {
          for (const id of kinds) app.warmer.add(`stand:${id}:${scale}`, () => {
            allowance = 1;
            standing(id, 'neutral', scale);
          });
        }
      }
      const first = map();
      await prepare({ maps: [first] });
      land = getLand(first);
      landId = first.id;
    },
    look(point) {
      goal = null;
      camera = aim({ ...camera, x: point.x * TILE, y: point.y * TILE, zoom: picked }, [], point);
    },
    /** The first look: at `point`, or at the whole land when one of the places would lie half behind the clock panel. */
    begin(point, places) {
      marked = places;
      picked = NEAR;
      home = point;
      before = point;
      view.look(point);
      const isHidden = places.some((place) => {
        const p = view.project(place);
        return p.x > PANEL.x - PANEL.side && p.x < 700 && p.y > 0 && p.y < PANEL.y + PANEL.above;
      });
      if (!isHidden) return;
      const { width, height } = map();
      [picked] = zooms;
      camera = aim({ ...camera, x: (width / 2) * TILE, y: (height / 2) * TILE, zoom: picked }, places, point);
    },
    /** Glides to a place on the map. */
    glide(point, zoom = picked) {
      picked = zoom;
      const { x, y } = aim({ ...camera, x: point.x * TILE, y: point.y * TILE, zoom }, view.isFar ? marked : [], view.isFar ? home : point);
      goal = { x, y, zoom };
    },
    /** Moves by screen pixels. */
    pan(dx, dy) {
      goal = null;
      const { w, h } = size();
      camera = loose({ ...camera, x: camera.x + dx / camera.zoom, y: camera.y + dy / camera.zoom / 0.72 }, w, h);
    },
    /** One step nearer or farther, keeping hold of the land under the mouse. */
    zoomBy(direction, x = 320, y = 214) {
      const next = zooms[Math.max(0, Math.min(zooms.length - 1, zooms.indexOf(picked) + direction))];
      if (next === picked) return;
      const under = unproject(camera, x, y);
      const { w, h } = size();
      picked = next;
      const then = { ...camera, zoom: next };
      const now = unproject(then, x, y);
      const { x: gx, y: gy } = loose({ ...then, x: camera.x + under.x - now.x, y: camera.y + under.y - now.y }, w, h);
      goal = { x: gx, y: gy, zoom: next };
    },
    /** The whole land, or back to the near view. */
    toggleFar(point) {
      if (view.isFar) return view.glide(point ?? before ?? { x: camera.x / TILE, y: camera.y / TILE }, NEAR);
      before = { x: camera.x / TILE, y: camera.y / TILE };
      return view.glide({ x: map().width / 2, y: map().height / 2 }, zooms[0]);
    },
    update(dt) {
      if (!goal) return;
      const k = 1 - Math.exp(-dt * 9);
      const { w, h } = size();
      const next = { ...camera, x: camera.x + (goal.x - camera.x) * k, y: camera.y + (goal.y - camera.y) * k, zoom: camera.zoom + (goal.zoom - camera.zoom) * k };
      if (Math.hypot(goal.x - camera.x, goal.y - camera.y) < 0.6 && Math.abs(goal.zoom - camera.zoom) < 0.01) {
        camera = loose({ ...camera, ...goal }, w, h);
        goal = null;
      } else camera = loose(next, w, h);
    },

    /**
     * Land, places and light. Kept until the view, the hour or a place changes.
     * @param {{hour: number, night: boolean, sites: any[], found: any[], pace?: ((x: number, y: number) => number)|null, paceKey?: string}} scene
     */
    draw(ctx, { hour, night, sites, found, pace = null, paceKey = '' }) {
      keepUp();
      const shade = Math.round(hour / LIGHT_STEP);
      const place = [camera.x.toFixed(2), camera.y.toFixed(2), camera.zoom.toFixed(3)].join('|');
      // While the view moves, the land is drawn with half the rows, which nobody can see and which halves the work.
      const moves = place !== paintedPlace;
      const key = [place, shade, night, map().id, landId, paceKey, found.length, ...sites.map(({ id, now }) => `${id}${now.owner}`)].join('|');
      if (key !== painted || coarse || (waiting && !goal && !moves)) {
        painted = key;
        paintedPlace = place;
        coarse = moves;
        waiting = false;
        allowance = goal || moves ? 0 : 1;
        paint({ hour: shade * LIGHT_STEP, night, sites, found, pace });
      }
      ctx.drawImage(canvas, 0, 0, 640, 360);
    },
    /** The land from straight above, small. @returns {{w: number, h: number}} */
    overviewSize() {
      const { width, height } = map();
      const k = Math.min(104 / width, 76 / height);
      return { w: Math.round(width * k), h: Math.round(height * k) };
    },
    drawOverview(ctx, x, y) {
      const { w, h } = view.overviewSize();
      if (overview?.id !== landId) {
        const small = document.createElement('canvas');
        small.width = w * DETAIL;
        small.height = h * DETAIL;
        const pen = small.getContext('2d');
        pen.imageSmoothingQuality = 'high';
        pen.drawImage(land.image, 0, 0, small.width, small.height);
        overview = { id: landId, image: small };
      }
      ctx.drawImage(overview.image, x, y, w, h);
      // What is in view.
      const { width, height } = map();
      const corner = (sx, sy) => {
        const p = unproject(camera, sx, sy);
        return [x + Math.max(0, Math.min(w, (p.x / TILE / width) * w)), y + Math.max(0, Math.min(h, (p.y / TILE / height) * h))];
      };
      ctx.beginPath();
      [corner(0, 0), corner(640, 0), corner(640, 360), corner(0, 360)].forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py)));
      ctx.closePath();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 0.75;
      ctx.stroke();
      outline(ctx, x - 2, y - 2, w + 4, h + 4, C.edgeLit, 1);
      outline(ctx, x - 1, y - 1, w + 2, h + 2, C.ink, 1);
    },
  };

  function paint({ hour, night, sites, found, pace }) {
    ground.save();
    ground.globalCompositeOperation = 'source-over';
    drawLand(ground, land, camera, { density: coarse ? 1 : DETAIL });
    ground.restore();
    if (pace) paintPace(pace);
    const things = [
      ...getStandingPlan(map()).map(({ id, x, y }) => ({ id, side: 'neutral', x, y })),
      ...sites.map((site) => ({ id: siteLook(site), side: site.now.owner, x: site.x * TILE, y: site.y * TILE + 3, site })),
      ...found.map(({ x, y }) => ({ id: 'chest', side: 'neutral', x: (x + 0.5) * TILE, y: (y + 0.5) * TILE })),
    ].sort((a, b) => a.y - b.y);
    const lit = [];
    const low = lowSun(hour);
    for (const { id, side, x, y, site } of things) {
      const p = project(camera, x, y);
      if (p.x < -70 || p.x > 710 || p.y < -6 || p.y > 440) continue;
      if (low && !id.startsWith('snowgrove')) longShadow(p, site ? 62 : 26, low);
      const { frame, scale } = standing(id, side, p.scale);
      drawFrame(ground, frame, p.x, p.y, { scale });
      if (site) lit.push({ id, side, p });
    }
    ground.globalCompositeOperation = 'multiply';
    ground.fillStyle = lightAt(hour);
    ground.fillRect(0, 0, 640, 360);
    ground.globalCompositeOperation = 'source-over';
    if (low) { // the last gold comes in from one side
      const gold = ground.createLinearGradient(low > 0 ? 0 : 640, 0, low > 0 ? 560 : 80, 200);
      gold.addColorStop(0, `rgba(120,66,12,${0.42 * Math.abs(low)})`);
      gold.addColorStop(1, 'rgba(120,66,12,0)');
      ground.globalCompositeOperation = 'lighter';
      ground.fillStyle = gold;
      ground.fillRect(0, 0, 640, 360);
      ground.globalCompositeOperation = 'source-over';
    }
    // Far land goes pale, as through a summer haze.
    const haze = ground.createLinearGradient(0, 0, 0, 96);
    haze.addColorStop(0, night ? 'rgba(46,44,104,0.5)' : 'rgba(150,164,160,0.36)');
    haze.addColorStop(1, night ? 'rgba(46,44,104,0)' : 'rgba(150,164,160,0)');
    ground.fillStyle = haze;
    ground.fillRect(0, 0, 640, 96);
    if (!night) return;
    ground.fillStyle = 'rgba(34,30,104,0.14)'; // the violet of the night, over everything but the lights
    ground.fillRect(0, 0, 640, 360);
    ground.globalCompositeOperation = 'lighter';
    for (const [x, y, r] of land.glows ?? []) {
      const p = project(camera, x, y);
      if (p.x < -40 || p.x > 680 || p.y < -40 || p.y > 400) continue;
      const light = ground.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * p.scale);
      light.addColorStop(0, 'rgba(150,54,10,0.3)');
      light.addColorStop(1, 'rgba(150,54,10,0)');
      ground.fillStyle = light;
      ground.fillRect(p.x - r * p.scale, p.y - r * p.scale, r * 2 * p.scale, r * 2 * p.scale);
    }
    ground.globalCompositeOperation = 'source-over';
    for (const { id, side, p } of lit) {
      const { frame, scale } = standing(id, side, p.scale, true);
      drawFrame(ground, frame, p.x, p.y, { scale });
    }
  }

  /** How low the sun stands: above 0 in the evening, below 0 in the morning, 0 by day and night. */
  function lowSun(hour) {
    const [evening, morning] = [1 - Math.abs(hour - 18) / 1.8, 1 - Math.abs(hour - 6.6) / 1.6];
    return evening > 0 ? evening : morning > 0 ? -morning : 0;
  }
  function longShadow(p, length, low) {
    const far = length * p.scale * Math.sign(low);
    const dark = ground.createLinearGradient(p.x, 0, p.x + far, 0);
    dark.addColorStop(0, `rgba(24,14,34,${0.46 * Math.abs(low)})`);
    dark.addColorStop(1, 'rgba(24,14,34,0)');
    ground.fillStyle = dark;
    const half = length * 0.2 * p.scale;
    ground.beginPath();
    ground.moveTo(p.x, p.y - half);
    ground.lineTo(p.x + far, p.y - half * 0.2);
    ground.lineTo(p.x + far, p.y + half * 0.9);
    ground.lineTo(p.x, p.y + half);
    ground.fill();
  }

  /** Colours each tile by how quickly it is crossed. */
  function paintPace(pace) {
    const { width, height } = map();
    for (let y = 0; y < height; y++) {
      const [top, low] = [project(camera, 0, y * TILE), project(camera, 0, (y + 1) * TILE)];
      if (low.y < 0 || top.y > 360) continue;
      const right = [project(camera, width * TILE, y * TILE).x, project(camera, width * TILE, (y + 1) * TILE).x];
      for (let x = 0; x < width; x++) {
        const n = pace(x, y);
        ground.fillStyle = n === 0 ? 'rgba(10,8,20,0.6)' : n <= 1 ? 'rgba(230,50,40,0.5)' : n <= 3 ? 'rgba(245,150,40,0.45)' : n <= 4 ? 'rgba(250,230,80,0.4)' : 'rgba(80,235,110,0.4)';
        const at = (row, i) => (row ? low.x + ((right[1] - low.x) * i) / width : top.x + ((right[0] - top.x) * i) / width);
        ground.beginPath();
        ground.moveTo(at(0, x) + 0.5, top.y + 0.5);
        ground.lineTo(at(0, x + 1) - 0.5, top.y + 0.5);
        ground.lineTo(at(1, x + 1) - 0.5, low.y - 0.5);
        ground.lineTo(at(1, x) + 0.5, low.y - 0.5);
        ground.fill();
      }
    }
  }
  return view;
}

/** Sun and moon turning once a day: the sun is at the top at noon. */
export function drawDial(ctx, x, y, r, hour) {
  const angle = ((hour - 12) / 24) * Math.PI * 2;
  ctx.save();
  ctx.translate(x, y);
  const disc = (radius, color) => {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  disc(r + 1.5, C.ink);
  disc(r + 0.5, C.edge);
  disc(r - 0.5, C.edgeLit);
  disc(r - 2, C.edgeDark);
  ctx.beginPath();
  ctx.arc(0, 0, r - 2.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.rotate(angle);
  const sky = ctx.createLinearGradient(0, -r, 0, r);
  for (const [stop, color] of [[0, '#8fd0f4'], [0.42, '#6aa6e6'], [0.5, '#e8925c'], [0.58, '#3a3478'], [1, '#141a44']]) sky.addColorStop(stop, color);
  ctx.fillStyle = sky;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  for (const [sx, sy] of [[-12, 9], [-7, 17], [9, 8], [13, 14], [3, 21], [-15, 15]]) rect(ctx, (sx * r) / 28, (sy * r) / 28, 1, 1, '#dfe6ff');
  ctx.restore();
  const put = (a) => [x + Math.sin(a) * (r - 11), y - Math.cos(a) * (r - 11)];
  const spot = (cx, cy, radius, color) => {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  };
  const [sx, sy] = put(angle);
  ctx.beginPath();
  for (let i = 0; i < 16; i++) {
    const far = i % 2 ? 5.5 : 9;
    ctx.lineTo(sx + Math.sin((i * Math.PI) / 8) * far, sy + Math.cos((i * Math.PI) / 8) * far);
  }
  ctx.fillStyle = '#f0a030';
  ctx.fill();
  spot(sx, sy, 5.5, '#b86a18');
  spot(sx, sy, 5, '#ffe070');
  spot(sx - 1, sy - 1, 2.5, '#fff6c0');
  const [mx, my] = put(angle + Math.PI);
  spot(mx, my, 6.5, '#2a2c58');
  spot(mx, my, 6, '#eef0ff');
  spot(mx + 2.5, my - 1.5, 5, '#2c3068');
}

/** Smoke over a place that is on no map. @param {{x: number, y: number, scale: number}} at */
export function drawSmoke(ctx, { x, y, scale: size }, time) {
  const scale = Math.max(1.15, size * 1.2); // to be seen from afar
  const PUFFS = 14;
  ctx.save();
  for (let i = 0; i < PUFFS; i++) {
    const t = (time * 0.09 + i / PUFFS) % 1;
    const r = (3 + t * 8) * scale;
    const [px, py] = [x + (t * t * 22 + Math.sin(t * 7 + i) * 2) * scale, y - (12 + t * 52) * scale];
    const puff = ctx.createRadialGradient(px - r * 0.3, py - r * 0.3, 0, px, py, r);
    const alpha = Math.min(1, t * 8) * (1 - t) * 0.95;
    puff.addColorStop(0, `rgba(236,232,224,${alpha})`);
    puff.addColorStop(0.6, `rgba(168,164,166,${alpha * 0.8})`);
    puff.addColorStop(1, 'rgba(120,116,124,0)');
    ctx.fillStyle = puff;
    ctx.fillRect(px - r, py - r, r * 2, r * 2);
  }
  ctx.restore();
}

/** A dotted way over the land. `points` are tiles. */
export function drawRoute(ctx, view, points, color, time) {
  let left = 4 - ((time * 9) % 9);
  let from = view.project(points[0]);
  for (const point of points.slice(1)) {
    const to = view.project(point);
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    for (; left < length; left += 9) {
      const x = from.x + ((to.x - from.x) * left) / length;
      const y = from.y + ((to.y - from.y) * left) / length;
      if (x < 0 || y < 0 || x > 640 || y > 360) continue;
      rect(ctx, x - 2, y - 1.5, 4.5, 3.5, C.ink);
      rect(ctx, x - 1.5, y - 1, 3.5, 2.5, color);
    }
    left -= length;
    from = to;
  }
}

const rims = new WeakMap();
/** The same picture with a light line round it, which parts a squad from tents and roofs of its own colour. */
function rimmed(frame) {
  if (rims.has(frame)) return rims.get(frame);
  const shape = document.createElement('canvas');
  shape.width = (frame.w + 2) * DETAIL;
  shape.height = (frame.h + 2) * DETAIL;
  const pen = shape.getContext('2d');
  pen.scale(DETAIL, DETAIL);
  blit(pen, frame, 1, 1);
  pen.globalCompositeOperation = 'source-in';
  rect(pen, 0, 0, frame.w + 2, frame.h + 2, '#f4ecd0');
  const image = document.createElement('canvas');
  image.width = shape.width;
  image.height = shape.height;
  const out = image.getContext('2d');
  for (const [x, y] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) out.drawImage(shape, x, y);
  out.scale(DETAIL, DETAIL);
  blit(out, frame, 1, 1);
  rims.set(frame, image);
  return image;
}

/** A squad on the map. `getMarker` pictures never shrink: they stand out more the farther away they are. */
export function drawMarker(ctx, look, x, y, { side, role, moving, time }) {
  const frame = getMarker(look, { side, role, facing: side === 'player' && moving === 'up' ? 'back' : 'front', frame: moving ? Math.floor(time * 6) : Math.floor(time * 1.5) % 2 });
  ctx.drawImage(rimmed(frame), Math.round(x) - frame.ax - 1, Math.round(y) - frame.ay - 1, frame.w + 2, frame.h + 2);
}
