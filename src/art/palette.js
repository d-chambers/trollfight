// Master palette. Every colour is a six-step ramp: 0 is the line colour, 1 deep shade, 2 shade, 3 base, 4 light, 5 highlight.
// Shadows lean blue-violet and lights lean warm. Parade ramps are desaturated and their lights lean to bone.
const R = {
  ink: '0d0a14 14101c 1d1826 2a2434 3a3346 50485c',
  // Hearthfolk skins
  moss: '182019 2c4030 48653a 73893f a2ab4f d6d284',
  clay: '27161a 4d2a28 7c472f aa6c3d d19b5a eec98b',
  slate: '161d2c 2a3a50 456078 6b8791 9ab0aa cfd9bf',
  plum: '22162a 412a4c 694266 956480 bf9197 e4c4b6',
  bark: '1c1416 38262a 583c36 7d5a45 a5805c cfb084',
  // Parade skins and cloth
  pale: '20202f 41435a 6d7089 9c9eae cbc8c6 f4eeda',
  corpse: '1c2229 36444c 5b6e70 899a90 b6bfa8 e4e4c8',
  bone: '2a2430 5a4c52 8f7c70 c0ab8c e4d5b0 fbf5dc',
  ash: '14141d 262733 3d3f4d 5c5e6b 85868c b4b1ae',
  shroud: '2b2a40 5c5a70 9593a2 c6c1bb e8e2cf fffbe9',
  gold: '2c1a14 5c3818 96662a cf9c3c f0cf6c fdf3b8',
  wax: '3a2a26 75604c ab946e d8c79a f3e8c2 fffbe6',
  // Hearth cloth
  russet: '240f14 4d1d20 7f3026 b14e2e d67c45 efb475',
  mustard: '2a1a12 5a3a1a 8d6222 bf8e30 e3ba52 f7e291',
  forest: '101c1b 1d3630 30553c 4f7748 7d9c55 b7c47d',
  indigo: '12122a 23254c 384377 556a9f 8198bd b8ccd4',
  turnip: '210f28 471f48 763463 a75380 d080a0 f0bcc2',
  teal: '0e1c26 17383f 27595a 43807a 73a994 b2d2b2',
  linen: '2b2222 584a42 887862 b8a684 dccfa8 f5eed0',
  wool: '1f1b22 3d363c 625759 8a7c74 b3a592 d9ceb4',
  // Matter
  leather: '1e1214 3d2420 63402c 8b6039 b48a52 dab87c',
  wood: '1f1513 40291f 684529 946838 bd9250 dfbf7c',
  iron: '15161f 2b303e 4a5464 758290 a8b3b6 e2e8dc',
  steel: '171a28 333c54 566681 8597aa bccad0 f6faf0',
  brass: '26160f 53331a 875a22 b9862f dfb554 f8e69c',
  stone: '1b1a24 35343f 54525b 7a7672 a39d8c cdc6a9',
  mosstuft: '14200f 283f1a 456426 6b8c30 9cb445 d4dc7c',
  mushroom: '2a1016 5e1c22 98302a cc5236 ea8a54 fbd29c',
  hair: '17101a 2f2028 50343a 7a5046 a6785a d2ac80',
  dark: '08070d 100d18 1a1626 272038 3a2f52 574772',
  blood: '1c0a10 3e101a 6c1a22 9c2c2a c84c38 ea8a5c',
  // Light and magic
  fire: '3a0f14 8c1f1a d2451e f58a2a fdc850 fff6c0',
  frost: '12244a 24508c 3f86c0 74bbe0 b2e2f0 f2fdff',
  storm: '2a1a52 50349a 7f62d8 b49cf2 e2d6ff ffffff',
  earth: '20180f 45331a 725428 a07c3a c8a95a ead9a0',
  light: '5a4420 a07c30 dcb44c f8dd80 fff3bc ffffff',
  shadow: '0c0716 211136 40205e 6c388c a062b4 dba6da',
  water: '0f1c30 183450 265470 3f7c8c 72aca6 bfdcc4',
  sap: '16220c 2f4d12 5c8418 95ba2a cce254 f6fbb0',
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

// Hearthfolk to Parade: skins lose blood, cloth becomes shroud and ash, metal becomes candle gold.
export const PALE_SWAP = {
  moss: 'pale', clay: 'pale', slate: 'pale', plum: 'pale', bark: 'pale',
  russet: 'shroud', mustard: 'wax', forest: 'ash', indigo: 'ash', turnip: 'shroud', teal: 'ash',
  linen: 'shroud', wool: 'ash', leather: 'ash', wood: 'bone', brass: 'gold', stone: 'bone',
  mosstuft: 'wax', mushroom: 'wax', hair: 'shroud', iron: 'steel', earth: 'bone',
};
