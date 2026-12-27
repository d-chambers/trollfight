// Master palette. Every colour is a six-step ramp: 0 is the line colour, 1 deep shade, 2 shade, 3 base, 4 light, 5 highlight.
// Shadows lean blue-violet and lights lean warm, so that every picture sits in the same air.
const R = {
  ink: '0d0a14 14101c 1d1826 2a2434 3a3346 50485c',
  // People
  fair: '3a1a1c 7a4038 b4705a dc9f7c f3c8a2 fde6cc',
  tan: '30161a 663430 98583f c08258 dfac7c f5d3a8',
  brown: '20101a 47262a 6c3f34 935e44 b98560 dcb088',
  ashen: '26222e 4a4858 747482 a0a0a4 c9c8c2 ecebdc',
  blond: '33201c 6b4424 a0702e cc9f48 ebca74 fcefb4',
  chestnut: '1c1016 3d2020 633226 8a4d30 b3754a d9a878',
  raven: '0b0a14 171624 262840 3c4262 5f6a8c 97a5bc',
  auburn: '260d12 551a1a 8a3020 b9512c dd7f48 f6b784',
  silver: '24263a 4c5068 7c8398 abb2bc d5d9d6 f8f7ea',
  // Cloth
  azure: '0e1230 1c2a5e 2c4b92 4676bd 74a4d8 b4d4ec',
  crimson: '22081a 521226 861f2c b63a35 da6a4c f2a880',
  wine: '1a0a1c 3c1634 602348 86375c b05e78 d99aa0',
  violet: '180e2c 332052 523a7c 7558a4 a083c4 d0b8de',
  forest: '0e1c1e 1b3a33 2f5c40 508149 82a85c bccd84',
  olive: '1a1a14 38391f 5b5c2c 83823e adab5c d8d38e',
  teal: '0c1c28 163c48 245f68 3e878a 70b0a4 b0d8c4',
  ochre: '26140f 57301a 8c5624 bb8234 deb256 f6df94',
  cream: '30262a 665348 9a8468 c8b28c e8d9b2 fbf4da',
  white: '2c2e44 5c607c 9196a8 c4c6c8 e8e6da fefcf0',
  slate: '12141f 262b3e 3f475e 616b80 8d98a4 c0c6c2',
  umber: '1a1114 3a2624 5c3f32 826045 ab8860 d4b78c',
  charcoal: '08070d 14121e 221f30 353246 504d62 7a788a',
  // Matter
  leather: '1e1214 3d2420 63402c 8b6039 b48a52 dab87c',
  wood: '1f1513 40291f 684529 946838 bd9250 dfbf7c',
  steel: '12142a 2c3450 4f6080 8298ae bed0d6 fbfdf4',
  iron: '0e0f1a 20242f 383f4e 5a6470 8c979c d0d6cc',
  gold: '2c1410 603416 9c6424 d29a38 f2d068 fff6bc',
  bronze: '20100f 47251a 744322 a06c30 cb9e50 f0d490',
  bone: '2a2430 5a4c52 8f7c70 c0ab8c e4d5b0 fbf5dc',
  stone: '1b1a24 35343f 54525b 7a7672 a39d8c cdc6a9',
  marble: '2a2c42 565a72 8a8e9a b9bab4 ddd9c6 f8f3dc',
  // Beasts
  scarlet: '22070f 5a1018 93201d c9432a ea7c40 fbc37c',
  jade: '0c1a1c 16382e 28603a 4a8c3e 86b84e cfe088',
  cobalt: '0c1030 1a2862 2a4c98 4680be 7fb4d6 c8e8ee',
  onyx: '07060e 12111d 211f33 363452 575a7c 8f9ab2',
  sulphur: '2a1a10 62401a 9c6e22 cda038 ecd062 fcf3ae',
  rot: '15180f 2f3520 505834 77804a a2a66a cfcb98',
  tawny: '22130f 4c2c1a 7c4e28 ab7a3c d3aa62 f2d99c',
  coral: '2a0c1c 64203a 9c3a4c cb6660 e99c80 fbd4b0',
  fur: '181216 382a2a 5b4740 82695a ab927a d4c0a0',
  // Light and magic
  fire: '3a0f14 8c1f1a d2451e f58a2a fdc850 fff6c0',
  frost: '12244a 24508c 3f86c0 74bbe0 b2e2f0 f2fdff',
  storm: '2a1a52 50349a 7f62d8 b49cf2 e2d6ff ffffff',
  light: '5a4420 a07c30 dcb44c f8dd80 fff3bc ffffff',
  shadow: '0c0716 211136 40205e 6c388c a062b4 dba6da',
  venom: '16220c 2f4d12 5c8418 95ba2a cce254 f6fbb0',
  spirit: '14243a 28506a 4a8a98 86bcb8 c0e2d4 f4fff0',
  water: '0c1a30 14304c 1f4c6c 35708a 6aa2a8 c0e0d0',
  blood: '1c0a10 3e101a 6c1a22 9c2c2a c84c38 ea8a5c',
  // Land
  grass: '16221e 26382a 3c5532 5a7540 829652 b2b872',
  moor: '1e1e1c 38362a 585338 7d754a a49a62 cdc188',
  earth: '1c1416 3a2a26 5c4434 826448 aa8a62 d2b488',
  sand: '34261e 6c5238 a08054 cba974 e8d09c faeccb',
  snow: '2e3a5c 5a6e94 8ea2be bccad6 e2e8e6 fdfdf4',
  rock: '16161f 2f2e3a 4c4a54 706c70 999388 c6bea6',
  ember: '1a0c10 3a1a1c 5c2c26 86443a b06a50 dc9c74',
  leaf: '0c1a1c 18332c 284c34 3f6a3a 648a48 98ad62',
};
export const RAMP_NAMES = Object.keys(R);
export const RAMPS = Object.fromEntries(RAMP_NAMES.map((k) => [k, R[k].split(' ')]));
export const MAT = Object.fromEntries(RAMP_NAMES.map((k, i) => [k, i + 1]));
/** '#rrggbb' for a ramp step. */
export const hex = (ramp, step) => '#' + RAMPS[ramp][step];
/** Packs a colour as little-endian RGBA, the layout ImageData uses. */
export const pack = (h, a = 255) => {
  const n = parseInt(h.replace('#', ''), 16);
  return ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
};
export const PACKED = [null, ...RAMP_NAMES.map((k) => RAMPS[k].map((c) => pack(c)))];
export const INK = pack('0d0a14');

/** What each side wears. A figure names `team`, `team2` and `trim`; the side decides the ramp. */
export const SIDES = {
  player: { team: 'azure', team2: 'cream', trim: 'gold' },
  enemy: { team: 'crimson', team2: 'slate', trim: 'steel' },
  neutral: { team: 'olive', team2: 'cream', trim: 'bronze' },
};
export const sideOf = (name) => (SIDES[name] ? name : name === 'parade' ? 'enemy' : 'player');
