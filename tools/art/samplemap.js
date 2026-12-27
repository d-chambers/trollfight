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

// Every ground there is, in one country: for judging how well they are told apart.
const lands = [
  'wwwwwwwssssPPPP__________TTTT___PPPPPPssswwwwwww',
  'wwwwwsss__PPPPPP____HHH__TTTTT___PPPPPP_sssswwww',
  'wwwwss__TT_PPPPPP_HHHHH___TTTT_____PPPPPP__sswww',
  'wwwss__TTTT__PPPP__HHHH______________PPPPP__ssww',
  'wwss.___TT____PPPCC______..__________CCPP____sww',
  'wss..........CCCCCC...........FFF.....CCCC....sw',
  'ws....FFF.....CCCCCC.........FFFFFF....CCCCC..sw',
  'ws...FFFFFF.....CCCCC....hh...FFFFFF.....CCCC.sw',
  'ws..FFFFFFF.......CCCC..hhhh...FFFF.......CCC.sw',
  'ws...FFFFF..........CC.hhhhhh...FF.............s',
  'ws....FFF.....hh.......hhhhh..............hhh..s',
  'wss..........hhhh.......hh......ss.......hhhhh.s',
  'wwss........hhhhhh.............ssss......hhhh..s',
  'wwwss........hhh.......mmmm...sswws...........ss',
  'wwwws..FF.............mmmmmm..swwwws.........ssw',
  'wwwws.FFFF...........mmmmmmm.sswwwss........sswe',
  'wwwss..FFF............mmmmm..sswwss....FF...swww',
  'wwss....................m.....ssss....FFFF.sswww',
  'wws....,,,,......................s...FFFF..swwww',
  'wss..,,,,,,,......dddddd..........s........swwww',
  'ws..,,,,,,,,,...dddddddddd........ss......sswwww',
  'ws..,,,CC,,,,..dddddddddddd........s.....sswwwww',
  'ws...,,,CCC,,.ddddddddddddd...WWWWWWW...ssrrwwww',
  'wss....,CC,,...dddddddddddd...W.....W..ssrrrrwww',
  'wwss.....VVVV...ddddddddd.....W.....W.sswwrrwwww',
  'wwwss...VVVVVV.....ddd........WW...WW.swwwwwoooo',
  'wwwwss.VVVVVVV....................,..sswwwwooooo',
  'wwwwwss.VVVVV..,,...hhhh............sswwwooooooo',
  'wwwwwwss.VV..,,,,..hhhhhh...FFFF...sswwwoooo..oo',
  'wwwwwwwsss....,,....hhh....FFFFF..sswwwoooo....o',
  'wwwwwwwwwssss...............FF..ssswwwwooo.FF..o',
  'wwwwwwwwwwwwsssssssssssssssssssswwwwwwwoooo...oo',
];
const long = { ...id, w: 'deep', s: 'shallows', P: 'snow_peak', C: 'cliff', H: 'snow_hill', T: 'snow_forest', m: 'swamp', ',': 'waste', V: 'volcano', W: 'wall', o: 'sky', r: 'reef', e: 'deep' };
const ways = new Set();
for (const [x, y, X, Y] of [[5, 13, 22, 10], [22, 10, 38, 11], [22, 10, 21, 3], [22, 10, 14, 17], [14, 17, 33, 24], [33, 26, 33, 24], [21, 3, 32, 3]]) { let [a, b] = [x, y]; ways.add(`${a},${b}`); while (a !== X || b !== Y) { if (Math.abs(X - a) > Math.abs(Y - b)) a += Math.sign(X - a); else b += Math.sign(Y - b); ways.add(`${a},${b}`); } }
const spots = [at('camp', 5, 13, 'player'), at('town', 22, 10, 'enemy'), at('temple', 38, 11, 'neutral'), at('keep', 33, 24, 'enemy'), at('city', 21, 3, 'enemy'), at('hidden', 14, 17, 'neutral'), at('stones', 7, 7, 'neutral'), at('ruin', 45, 30, 'neutral'), at('tower', 32, 3, 'enemy')];
const taken = (x, y) => spots.some((s) => Math.abs(s.x - 8 - x * 16) < 24 && Math.abs(s.y - 9 - y * 16) < 24);
export const GROUNDS = { width: 48, height: lands.length, seed: 5, idAt: (x, y) => long[lands[y]?.[x]], road: (x, y) => ways.has(`${x},${y}`), busy: (x, y) => ways.has(`${x},${y}`) || taken(x, y), sites: spots, squads: [] };
