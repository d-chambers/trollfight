// A made-up stage for judging the map art: a river valley between a snowy range and the sea.
const rows = [
  '^^^^^MMMM^^^^^^^^MMMhh..FFFF......hMMMM^^',
  '^^^^MMMhMMMM^^^MMMhhh...FFFFF....hhMMMMM^',
  '*_^^MMhhhhMMMMMMhhhh.....FFFF.....hhMMMMM',
  '**__hhh..hhhMMhhh...rr....FF.......hhMMMM',
  '**___h.....hhhh.....rr..............hhhMM',
  '***___..............rrr....FFFF......hhhh',
  '__*___...FFF.........rr...FFFFFF.........',
  '______..FFFFF........rrr...FFFF...........',
  '..__....FFFFFF........rr..................',
  '.........FFFF.........rrr.......hhh......',
  '......................rrrr.....hhhhh.....',
  '...hh..................rrrr.....hhh......',
  '..hhhh....sss...........rrr..............',
  '...hh....sssss.....FF....rrr......FFF....',
  '.........ssssss...FFFF....rrr....FFFFFF..',
  '..FF......ssss....FFFFF...rrrr...FFFFFFF.',
  '.FFFF.......s......FFF....rrrrr...FFFFF..',
  '.FFFFF...................rrwwrrr...FF....',
  '..FFF...............rrrrrwwwwwwrrr.......',
  '.................rrrwwwwwwwwwwwwwrrrr....',
  '...hh........rrrrwwwwwwwwwwwwwwwwwwwrrr..',
  '..hhhh....rrrwwwwwwwwwwwRwwwwwwwwwwwwwwrr',
  '...hhh..rrwwwwwwwwwwwwwRRRwwwwwwwwwwwwwww',
  '.....rrrwwwwwwwwwwwwwwwwRwwwwwwwwwwwwwwww',
  'rrrrrwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
  'wwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww',
];
const id = { '^': 'snow_peak', M: 'cliff', h: 'hill', F: 'forest', '.': 'plain', r: 'shallows', w: 'deep', R: 'reef', s: 'swamp', _: 'snow', '*': 'snow_forest', d: 'desert', x: 'waste' };
const width = 41, height = rows.length, roads = new Set();
const path = (...p) => { for (let i = 1; i < p.length; i++) { let [x, y] = p[i - 1]; const [X, Y] = p[i]; roads.add(`${x},${y}`); while (x !== X || y !== Y) { if (x !== X) x += Math.sign(X - x); if (y !== Y) y += Math.sign(Y - y); roads.add(`${x},${y}`); } } };
path([6, 18], [9, 17], [15, 11], [20, 9], [26, 10], [30, 6], [31, 3]); path([15, 11], [14, 6], [16, 5]); path([26, 10], [33, 11], [37, 9]); path([9, 17], [15, 18]);
const T = (x, y) => [x * 16 + 8, y * 16 + 9], at = (id, tx, ty, side) => { const [x, y] = T(tx, ty); return { id, x, y, side }; };
const sites = [at('camp', 6, 18, 'player'), at('town', 15, 11, 'player'), at('town', 26, 10, 'enemy'), at('temple', 16, 5, 'neutral'), at('keep', 31, 3, 'enemy'), at('city', 37, 10, 'enemy'), at('hidden', 15, 18, 'neutral')];
const near = (x, y) => sites.some((s) => Math.abs(s.x - 8 - x * 16) < 34 && Math.abs(s.y - 9 - y * 16) < 26);
export const SAMPLE = { width, height, seed: 3, idAt: (x, y) => id[rows[y]?.[x]], road: (x, y) => roads.has(`${x},${y}`), busy: (x, y) => roads.has(`${x},${y}`) || near(x, y), sites,
  squads: [{ id: 'knight', x: 290, y: 205, side: 'player', role: 'leader', facing: 'back' }, { id: 'wizard', x: 190, y: 265, side: 'player', facing: 'back' }, { id: 'amazon', x: 250, y: 245, side: 'player', facing: 'back' }, { id: 'fighter', x: 352, y: 150, side: 'enemy', facing: 'front' }, { id: 'cleric', x: 440, y: 150, side: 'enemy', facing: 'front' }, { id: 'knight', x: 470, y: 90, side: 'enemy', role: 'boss', facing: 'front' }] };
