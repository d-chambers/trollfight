// Terrain lookup and pathfinding. Grids are derived from content only and cached, so they are not state.

const SQRT2 = Math.sqrt(2);
const NEIGHBOURS = [
  [1, 0, 1], [0, 1, 1], [-1, 0, 1], [0, -1, 1],
  [1, 1, SQRT2], [-1, 1, SQRT2], [-1, -1, SQRT2], [1, -1, SQRT2],
];

/** @type {WeakMap<object, Object>} */
const cache = new WeakMap();

/** Per-map lookup tables: terrain ids per tile, and percent speed per tile for each movement type. */
function gridOf(content, mapId) {
  const def = content.maps[mapId];
  let grid = cache.get(def);
  if (grid && grid.source === content.terrain) return grid;
  const byChar = {};
  for (const terrain of Object.values(content.terrain)) byChar[terrain.char] = terrain;
  const ground = [];
  const travel = [];
  for (let y = 0; y < def.height; y++) {
    for (let x = 0; x < def.width; x++) {
      const terrain = byChar[def.terrain[y][x]];
      const over = def.overlay[y][x];
      ground.push(over === '=' ? content.terrain.bridge : terrain);
      travel.push(over === '=' ? content.terrain.bridge : over === '#' ? content.terrain.road : terrain);
    }
  }
  grid = { source: content.terrain, width: def.width, height: def.height, ground, travel, speeds: {}, fields: {} };
  cache.set(def, grid);
  return grid;
}

/** `stuck` above 0 lets a squad cross forbidden ground at that percent. */
function speedsOf(grid, move, stuck = 0) {
  const key = `${move}${stuck}`;
  grid.speeds[key] ??= grid.travel.map((terrain) => terrain.speed[move] || stuck);
  return grid.speeds[key];
}

const inside = (grid, x, y) => x >= 0 && y >= 0 && x < grid.width && y < grid.height;

/**
 * Points straight away from `away`, stopping before `range` tiles where the ground cannot be entered.
 * @returns {{x: number, y: number}[]} empty when there is no room at all
 */
export function pushPath(content, mapId, move, from, away, range) {
  let dx = from.x - away.x;
  let dy = from.y - away.y;
  const length = Math.sqrt(dx * dx + dy * dy);
  // Exactly on top of each other: any direction will do.
  [dx, dy] = length > 0 ? [dx / length, dy / length] : [1, 0];
  let end = null;
  for (let gone = 0.25; gone <= range + 1e-9; gone += 0.25) {
    const next = { x: from.x + dx * gone, y: from.y + dy * gone };
    if (speedAt(content, mapId, move, next) === 0) break;
    end = next;
  }
  return end ? [end] : [];
}

/** The terrain under a point, for defence and the battle backdrop. */
export function terrainAt(content, mapId, point) {
  const grid = gridOf(content, mapId);
  return grid.ground[Math.floor(point.y) * grid.width + Math.floor(point.x)];
}

/** Percent of normal speed at a point; 0 when impassable or off the map. */
export function speedAt(content, mapId, move, point) {
  const grid = gridOf(content, mapId);
  const x = Math.floor(point.x);
  const y = Math.floor(point.y);
  return inside(grid, x, y) ? speedsOf(grid, move)[y * grid.width + x] : 0;
}

/** True when a diagonal step would brush past a blocked corner. */
function cutsCorner(speeds, width, x, y, dx, dy) {
  return dx !== 0 && dy !== 0 && (speeds[y * width + x + dx] === 0 || speeds[(y + dy) * width + x] === 0);
}

/** A* from a tile to a goal tile, or to every tile when `goal` is null. Costs are time in units of one tile at 100 percent speed. */
function search(grid, speeds, startX, startY, goal) {
  const { width, height } = grid;
  const best = new Float64Array(width * height).fill(Infinity);
  const from = new Int32Array(width * height).fill(-1);
  const done = new Uint8Array(width * height);
  let fastest = 1;
  for (const speed of speeds) if (speed > fastest) fastest = speed;
  const guess = (x, y) => {
    if (!goal) return 0;
    const dx = Math.abs(goal.x - x);
    const dy = Math.abs(goal.y - y);
    return ((Math.max(dx, dy) + (SQRT2 - 1) * Math.min(dx, dy)) * 100) / fastest;
  };
  // Binary heap of [priority, serial, index]; the serial makes ties deterministic.
  const heap = [];
  let serial = 0;
  const less = (a, b) => a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]);
  const push = (priority, index) => {
    let i = heap.push([priority, serial++, index]) - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (!less(heap[i], heap[parent])) break;
      [heap[i], heap[parent]] = [heap[parent], heap[i]];
      i = parent;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length > 0) {
      heap[0] = last;
      for (let i = 0; ; ) {
        const left = 2 * i + 1;
        let small = i;
        if (left < heap.length && less(heap[left], heap[small])) small = left;
        if (left + 1 < heap.length && less(heap[left + 1], heap[small])) small = left + 1;
        if (small === i) break;
        [heap[i], heap[small]] = [heap[small], heap[i]];
        i = small;
      }
    }
    return top;
  };
  const start = startY * width + startX;
  best[start] = 0;
  push(guess(startX, startY), start);
  while (heap.length > 0) {
    const index = pop()[2];
    if (done[index]) continue;
    done[index] = 1;
    const x = index % width;
    const y = (index - x) / width;
    if (goal && x === goal.x && y === goal.y) break;
    for (const [dx, dy, length] of NEIGHBOURS) {
      const nx = x + dx;
      const ny = y + dy;
      if (!inside(grid, nx, ny)) continue;
      const next = ny * width + nx;
      if (done[next] || speeds[next] === 0 || cutsCorner(speeds, width, x, y, dx, dy)) continue;
      // Half the step is on each tile. A squad standing on blocked ground may still leave it.
      const cost = best[index] + length * 50 * (1 / (speeds[index] || speeds[next]) + 1 / speeds[next]);
      if (cost < best[next]) {
        best[next] = cost;
        from[next] = index;
        push(cost + guess(nx, ny), next);
      }
    }
  }
  return { best, from };
}

/** Points from the search start to a tile, without the start itself and with straight runs merged. */
function trace(grid, from, index) {
  const tiles = [];
  for (let at = index; at !== -1; at = from[at]) tiles.push(at);
  tiles.reverse();
  const xy = (i) => [i % grid.width, Math.floor(i / grid.width)];
  const points = [];
  for (let i = 1; i < tiles.length; i++) {
    const [x, y] = xy(tiles[i]);
    if (i + 1 < tiles.length) {
      const [px, py] = xy(tiles[i - 1]);
      const [nx, ny] = xy(tiles[i + 1]);
      if (nx - x === x - px && ny - y === y - py) continue;
    }
    points.push({ x: x + 0.5, y: y + 0.5 });
  }
  return points;
}

/**
 * Fastest route between two points for a movement type, or null.
 * `cost` is time in units of one tile at 100 percent speed. A squad already on forbidden ground, or one with
 * `anywhere`, may cross forbidden tiles slowly, so that nobody is ever stranded.
 * @returns {{path: {x: number, y: number}[], cost: number}|null}
 */
export function findPath(content, mapId, move, from, to, anywhere = false) {
  const grid = gridOf(content, mapId);
  const goal = { x: Math.floor(to.x), y: Math.floor(to.y) };
  if (!inside(grid, goal.x, goal.y)) return null;
  const stranded = anywhere || speedAt(content, mapId, move, from) === 0;
  const speeds = speedsOf(grid, move, stranded ? content.rules.map.stuckSpeed : 0);
  const goalIndex = goal.y * grid.width + goal.x;
  if (speeds[goalIndex] === 0) return null;
  const startX = Math.floor(from.x);
  const startY = Math.floor(from.y);
  const found = search(grid, speeds, startX, startY, goal);
  if (found.best[goalIndex] === Infinity) return null;
  const path = trace(grid, found.from, goalIndex);
  // End on the exact point asked for rather than the centre of its tile.
  if (path.length > 0) path[path.length - 1] = { x: to.x, y: to.y };
  else path.push({ x: to.x, y: to.y });
  return { path, cost: pathCost(content, mapId, move, from, path) };
}

/** Time between the tiles of two points, crossing forbidden ground slowly. Cheap: each `to` is searched from once. */
export function travelTime(content, mapId, move, from, to) {
  const grid = gridOf(content, mapId);
  const tileOf = ({ x, y }) => Math.floor(y) * grid.width + Math.floor(x);
  const key = `${move} ${tileOf(to)}`;
  grid.fields[key] ??= search(grid, speedsOf(grid, move, content.rules.map.stuckSpeed), Math.floor(to.x), Math.floor(to.y), null).best;
  return grid.fields[key][tileOf(from)];
}

/** True when a squad can walk a whole path without entering a closed tile or brushing past a blocked corner. */
export function isPassable(content, mapId, move, from, path) {
  const grid = gridOf(content, mapId);
  const { width } = grid;
  const speeds = speedsOf(grid, move);
  let x = Math.floor(from.x);
  let y = Math.floor(from.y);
  if (speeds[y * width + x] === 0) return false;
  let at = from;
  for (const point of path) {
    const goalX = Math.floor(point.x);
    const goalY = Math.floor(point.y);
    // How far along the line the next tile begins, sideways and up or down. Both at once is a diagonal step.
    const reach = (tile, goal, start, end) => (tile === goal ? Infinity : (tile + (end > start ? 1 : 0) - start) / (end - start));
    while (x !== goalX || y !== goalY) {
      const across = reach(x, goalX, at.x, point.x);
      const along = reach(y, goalY, at.y, point.y);
      const dx = across <= along + 1e-9 ? Math.sign(point.x - at.x) : 0;
      const dy = along <= across + 1e-9 ? Math.sign(point.y - at.y) : 0;
      if (speeds[(y + dy) * width + x + dx] === 0 || cutsCorner(speeds, width, x, y, dx, dy)) return false;
      x += dx;
      y += dy;
    }
    at = point;
  }
  return true;
}

/** Time to walk a path, in units of one tile at 100 percent speed, sampled the way squads move. */
export function pathCost(content, mapId, move, from, path) {
  let cost = 0;
  let at = from;
  for (const point of path) {
    const length = distance(at, point);
    const samples = Math.max(1, Math.ceil(length * 4));
    for (let i = 0; i < samples; i++) {
      const t = (i + 0.5) / samples;
      const here = { x: at.x + (point.x - at.x) * t, y: at.y + (point.y - at.y) * t };
      cost += ((length / samples) * 100) / (speedAt(content, mapId, move, here) || content.rules.map.stuckSpeed);
    }
    at = point;
  }
  return cost;
}

export function distance(a, b) {
  const dx = a.x - b.x;
  const dy = a.y - b.y;
  return Math.sqrt(dx * dx + dy * dy);
}
