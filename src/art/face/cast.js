// The people of the story, one entry each, by figure id. `face` says how a head differs from FACE in head.js, `hair` and `beard` are
// [paint, cut], `body` and `top` what is worn (wear.js), `lines(pen, side)` scars and paint, `turn` and `nod` how the head is held.
// What is worn here must be what the figure in people.js wears. `team` and `trim` are the colours of the side.
import * as W from './wear.js';
import * as B from './beasts.js';
import { noise } from './relief.js';
import { eyeglass, fins, lady, leaves, puff, ram, range, scar, star, sweep, twin, wyrm } from './pieces.js';

export const STORY = {
  osmer: {
    room: 'wood', skin: 'sallow', iris: 'teal', turn: 0.42, nod: 0.14,
    face: { age: 1, hollow: 1, nose: 1.22, noseLong: 1.12, hook: 0.9, brow: 1.35, bag: 0.9, lid: 0.8, long: 1.04, cheek: 1.25, thick: 1.5, eye: 0.95, jaw: 0.94 },
    hair: ['silver', { line: 1, long: 1.5, out: 0.5, back: 0.5, r: 0.11, wave: 0.2, under: -0.2 }], beard: ['silver', { full: 0.75, long: 1.7, wave: 0.2, point: 0.5, droop: 0.7, n: 130 }],
    body: [W.neck('sallow', 0.9), W.coat('forest', { edge: 'gold' }), W.cloak('umber', { from: 0.6 })], top: [W.band('gold', { gem: 'teal', hi: 0.58, lo: 0.47 })],
  },
  aldous_fenn: {
    room: 'hearth', skin: 'weather', iris: 'forest', turn: -0.5, nod: 0.04,
    face: { age: 0.5, jaw: 1.14, chin: 1.12, brow: 1.25, stern: 0.45, nose: 1.05, bent: 1, noseW: 1.12, wide: 1.03, thick: 1.25 },
    hair: ['chestnut', { back: 1.1, out: 0.35, down: 0.1, long: 0.95, lift: 0.16, r: 0.11, wave: 0.16, part: 0.3 }], beard: ['chestnut', { full: 1, long: 0.24, r: 0.075, n: 130, wave: 0.2 }],
    lines: scar([[0.36, 0.3], [0.32, 0.12], [0.37, -0.12], [0.34, -0.34]], 'fair'),
    body: [W.neck('weather', 1.12), W.plate('steel', { over: 'forest', trim: null }), W.cloak('umber', { from: 0.95, wide: 0.16 })],
  },
  corvane: {
    room: 'blood', turn: 0.5, nod: 0.1, closed: true, size: 0.94, drop: 0.16,
    body: [W.plate('onyx', { spikes: 1.1, dents: true }), W.cloak('wine', { from: 1.0, wide: 0.05 })],
    top: [W.greatHelm('onyx', { beak: 0.1, slit: 0 }), (r) => {
      r.of('onyx', { kind: 'metal', bias: 0.05 }).lock([[0, 0.52, 0.72, 0.2], [0, 0.3, 0.98, 0.24], [0, 0.02, 1.3, 0.2], [0, -0.3, 1.5, 0.12], [0, -0.62, 1.5, 0.015]], { flat: 1 }).lock([[0, -0.32, 0.9, 0.2], [0, -0.45, 1.16, 0.12], [0, -0.58, 1.34, 0.02]], { flat: 1 });
      for (const d of [-1, 1]) { r.of('night', { kind: 'cloth', bias: -0.4 }).lock([[d * 0.16, 0.06, 0.92, 0.07], [d * 0.4, 0.12, 0.84, 0.1], [d * 0.66, 0.26, 0.6, 0.03]]).of('fire', { kind: 'glow', grain: 0 }).ball(d * 0.37, 0.11, 0.9, 0.075, 0.05, 0.06); r.of('onyx', { kind: 'metal', bias: 0.1 }).lock([[d * 0.1, 0.2, 0.98, 0.05], [d * 0.4, 0.27, 0.92, 0.07], [d * 0.8, 0.5, 0.5, 0.03]]); }
    }, W.wingsOn('onyx', { long: 1.25, y: 0.34, n: 6, back: 0.5 })],
  },
  ysolde: {
    room: 'chapel', skin: 'pale', iris: 'steel', lip: 'wine', turn: 0.36, nod: -0.06,
    face: { ...lady, age: 0.28, long: 1.05, hollow: 0.75, cheek: 1.35, nose: 0.98, noseLong: 1.06, thick: 0.7, arch: 1.3, stern: 0.35, lid: 1, eye: 1.05, slant: 0.7, lips: 1, jaw: 0.95, smile: -0.4 },
    hair: ['raven', { back: 1, out: 0.6, long: 2.2, part: 0, lift: 0.05, r: 0.12, wave: 0.06, streak: 'white', where: [-0.75, -0.3] }],
    body: [W.neck('pale', 0.82), W.coat('wine', { neckline: [0.75, 0.62], under: 'pale', edge: 'gold' }), W.ruffOf('night', { y: -1.3, wide: 0.74, long: 0.95, up: 1, feather: true, rows: 3, gap: 0.5, thick: 0.23, n: 22 }), W.beads('gold', { y: -1.36, drop: 0.24, pendant: 'scarlet', wide: 0.5 })],
    top: [W.crown('gold', { n: 11, high: 0.36, gem: 'scarlet', hi: 0.72, lo: 0.56 }), ...range(4).flatMap((i) => [-1, 1].map((d) => W.feather('night', { x: d * (0.42 + i * 0.1), y: 0.62 - i * 0.05, z: 0.1 - i * 0.12, d, long: 0.95 - i * 0.12, lean: 0.12 + i * 0.12 })))],
  },
  malvern: {
    room: 'cellar', skin: 'ashen', iris: 'glow', turn: -0.42, nod: 0.12,
    face: { age: 0.95, hollow: 1.5, cheek: 1.4, nose: 1.15, noseLong: 1.16, noseW: 0.82, brow: 1.25, wide: 0.92, long: 1.12, jaw: 0.88, stern: 0.7, lid: 0.5, eye: 0.95, lips: 0.7, thick: 0.9, forehead: 1.12 },
    glow: 'glow', hair: ['white', { line: 0.45, back: 0.9, out: 0.5, long: 2.4, part: 0, r: 0.09, wave: 0.03, lift: 0.02, n: 130 }], beard: ['white', { full: 0.25, long: 1.9, r: 0.06, point: 1, wave: 0.08, droop: 1.1, n: 70 }],
    body: [W.neck('ashen', 0.85), W.coat('linen', { edge: 'night', fold: 0.06, pattern: (a, t) => (t > 0.72 + 0.1 * Math.sin(a * 13) ? { ramp: 'night' } : null) }), W.collar('night', { high: 0.62, wide: 0.86, inside: 'linen' })],
  },
  tristam: {
    room: 'dawn', skin: 'fair', iris: 'azure', turn: 0.46, nod: -0.04,
    face: { fresh: 0.9, jaw: 0.94, chin: 0.96, nose: 0.9, noseW: 0.86, eye: 1.32, hollow: 0.1, brow: 0.75, arch: 0.55, thick: 1, lips: 1.25, long: 0.94 },
    hair: ['chestnut', { long: 0.62, curl: 0.8, wave: 0.35, r: 0.085, n: 230, lift: 0.08, fore: 0.3, out: 0.6, down: 0.2, back: 0.1, rough: 0.4, part: 0.25, fringe: 0.75, blunt: 0.3, flat: 0.5 }],
    body: [W.neck('fair', 0.98), W.mail('steel', { rim: 'gold' }), W.coat('forest', { neckline: [0.62, 0.5], under: 'steel', kind: 'cloth', edge: 'gold', wide: 0.04, up: -0.06 }), W.cloak('linen', { from: 0.85, clasp: 'gold' })], top: [W.band('gold', { hi: 0.54, lo: 0.47, off: 0.09 })],
  },
  rosalind_hask: {
    room: 'hearth', skin: 'fair', iris: 'forest', turn: -0.46, nod: 0,
    face: { ...lady, jaw: 1.04, chin: 1.1, nose: 0.92, snub: 0.7, stern: 0.55, freckles: 1, eye: 1.1, thick: 1.05, arch: 0.35, lips: 1.05 },
    hair: ['auburn', { back: 1.3, down: -0.1, out: 0.15, long: 0.85, part: 0, r: 0.1, lift: 0.04, wave: 0.05, grown: 0.1 }], tail: [[[0.1, 0.95, -0.7], [0.45, 1.25, -0.9], [0.95, 1.0, -0.85], [1.25, 0.1, -0.6], [1.2, -1.2, -0.3], [1.0, -1.9, -0.1]], { wide: 0.32 }],
    body: [W.neck('fair', 0.88), W.plate('steel', { trim: 'gold', pads: 1, lames: 2 }), W.cloak('linen', { from: 1.0 })], top: [W.band('gold', { hi: 0.62, lo: 0.52, gem: 'crimson', off: 0.08 }), W.wingsOn('white', { long: 0.62, y: 0.52, n: 4 })],
  },
  kestrin: {
    room: 'sky', skin: 'tan', iris: 'ochre', turn: 0.52, nod: 0.02,
    face: { nose: 1.28, noseLong: 1.1, hook: 1, noseW: 0.86, wide: 0.93, hollow: 1.1, cheek: 1.3, jaw: 1.0, stern: 0.5, brow: 1.2, stubble: 0.7, smile: 0.5, lid: 0.7, long: 1.03, slant: 0.5 },
    hair: ['raven', { back: 1.2, out: 0.2, down: 0.1, long: 0.95, r: 0.1, lift: 0.07, part: -0.2, wave: 0.12, streak: 'white', where: [-0.9, -0.5], rough: 0.35 }], tail: [[[-0.2, 0.6, -0.85], [-0.75, 0.5, -0.8], [-0.95, -0.3, -0.5], [-0.85, -1.3, -0.1]], { wide: 0.2, n: 9 }],
    body: [W.neck('tan', 1), W.coat('leather', { seam: true, n: 3 }), W.scarf('ochre'), W.wingsBack('night', { dark: 'raven', high: 1.0, y: -1.0, long: 1.7 })],
  },
  vesna: {
    room: 'chapel', skin: 'pale', iris: 'steel', turn: 0.34, nod: 0.14, tilt: 0.1,
    face: { ...lady, long: 1.04, wide: 0.95, stern: -0.75, smile: -0.7, eye: 1.16, slant: -0.9, lid: 1, bag: 0.35, nose: 0.86, noseLong: 1.03, cheek: 1.1, hollow: 0.4 },
    hair: ['silver', { back: 0.75, out: 0.9, down: 0.3, long: 2.7, part: 0, r: 0.1, wave: 0, lift: 0.03, rough: 0.05, n: 130 }],
    body: [W.neck('pale', 0.8), W.coat('wine', { edge: 'linen' }), W.cloak('linen', { from: 0.5 }), (r) => r.of('night', { kind: 'cloth' }).rings([[-1.08, 0.43, 0.32, -0.7], [-1.2, 0.44, 0.32, -0.7]], { across: 40, down: 4 })],
  },
  casimir_dray: {
    room: 'cellar', skin: 'fair', iris: 'dusk', turn: -0.44, nod: 0.02,
    face: { nose: 1.08, noseLong: 1.05, hollow: 0.8, cheek: 1.2, jaw: 1.06, chin: 1.12, stern: 0.4, lid: 0.7, thick: 1.15, wide: 0.96, long: 1.03 },
    hair: ['raven', { back: 0.9, out: 0.7, down: 0.2, long: 1.75, part: -0.4, r: 0.12, wave: 0.12, lift: 0.08, rough: 0.12 }], lines: scar([[-0.36, 0.42], [-0.3, 0.27], [-0.31, 0.12]], 'fair', 1.1),
    body: [W.neck('fair', 1.02), W.plate('blue', { trim: 'steel' }), W.cloak('linen', { from: 1.15, wide: 0.08 })],
  },
  morwen_thistle: {
    room: 'wood', skin: 'pale', iris: 'plum', lip: 'wine', turn: 0.44, nod: 0.08, tilt: -0.08, drop: 0.24, size: 0.95,
    face: { ...lady, wide: 0.95, chin: 0.9, nose: 0.92, snub: 0.9, smile: 1.3, slant: 1.3, arch: 1.2, lid: 0.9, cheek: 1.25, stern: 0.2, hollow: 0.35, gaze: -0.6 },
    hair: ['raven', { hat: 0.3, under: -0.4, out: 0.7, down: 0.5, back: 0.2, long: 2.1, part: 0.2, r: 0.13, wave: 0.35, curl: 0.35, lift: 0.1, rough: 0.35 }],
    body: [W.neck('pale', 0.8), W.coat('plum', { neckline: [0.95, 0.75], under: 'pale', edge: 'moor' })],
    top: [W.hat('plum', { brim: 1.55, high: 1.25, bend: 0.42, ribbon: 'moor', droop: 0.2, wave: 0.09 }), (r) => { r.of('forest', { kind: 'cloth' }).ball(-0.72, 0.78, 0.46, 0.13, 0.13, 0.13); r.of('plum', { kind: 'hair', massy: 0, bias: 0.25 }); for (const i of range(9)) r.lock([[-0.72, 0.84, 0.5, 0.04], [-0.72 + (i - 4) * 0.045, 1.1 + 0.02 * (i % 3), 0.56, 0.035]]); }],
  },
  halvard_brock: {
    room: 'hearth', skin: 'weather', iris: 'ochre', turn: 0.38, nod: 0.06, size: 1.1, drop: 0.02,
    face: { age: 0.75, wide: 1.12, jaw: 1.2, brow: 1.6, noseW: 1.42, nose: 1.02, bent: -1, stern: 0.7, cheek: 1.1, thick: 1.7, eye: 0.9, set: 0.96, fat: 0.15 },
    hair: ['auburn', { back: 1.0, out: 0.8, down: 0.1, long: 1.4, lift: 0.34, r: 0.14, wave: 0.35, curl: 0.4, rough: 0.6, part: 0, streak: 'silver', n: 130 }], beard: ['auburn', { full: 1.14, long: 1.0, fork: 0.8, wave: 0.35, r: 0.1, n: 140, streak: 'silver' }],
    body: [W.neck('weather', 1.3), W.coat('leather'), W.ruffOf('sand', { rows: 3, long: 0.62, wide: 0.8, thick: 0.16, y: -1.24 })],
  },

  // Others who join
  garrick_stroud: {
    room: 'cellar', skin: 'weather', iris: 'dusk', turn: -0.36, nod: 0.12,
    face: { age: 0.95, jaw: 1.2, chin: 1.15, wide: 1.06, brow: 1.45, nose: 1.0, noseW: 1.35, bent: 1, hollow: 0.7, bag: 1, stern: 0.3, eye: 0.95, thick: 1.5, smile: -0.4, lid: 1 },
    hair: ['silver', { long: 0.2, r: 0.07, n: 190, back: 0.4, lift: 0.01, line: 0.3, grown: 0.4 }], beard: ['silver', { chin: false, droop: 0.5, r: 0.12 }], lines: scar([[-0.5, -0.05], [-0.42, -0.3], [-0.46, -0.5]]),
    body: [W.neck('weather', 1.2), W.plate('iron', { ridge: false }), W.cloak('wine', { from: 1.1 })],
  },
  baruk: {
    room: 'hearth', skin: 'brown', iris: 'umber', turn: 0.5, nod: 0,
    face: { wide: 1.05, jaw: 1.1, noseW: 1.35, nose: 0.95, brow: 1.3, lips: 1.35, thick: 1.4, arch: 0.8, stern: 0.4, cheek: 1.2, smile: 0.3, forehead: 1.06, slant: 0.4 },
    brows: 'raven', beard: ['raven', { chin: false, droop: 1.2, r: 0.075 }], body: [W.neck('brown', 1.25), W.strap('scarlet', 1, { stud: 'gold' })],
    top: [(r) => { r.of('gold', { kind: 'metal' }); for (const d of [-1, 1]) r.lock(range(9).map((i) => { const a = (i / 8) * 6.283; return [d * 0.76, -0.42 + 0.13 * Math.cos(a), 0.02 + 0.13 * Math.sin(a), 0.028]; })); }],
  },
  ilse_faraday: {
    room: 'dawn', skin: 'fair', iris: 'azure', turn: 0.4, nod: 0.02,
    face: { ...lady, wide: 1.04, fat: 0.3, eye: 1.5, smile: 0.5, nose: 0.66, snub: 0.8, arch: 0.9, chin: 0.95, long: 0.9 },
    hair: ['blond', { hat: 0.66, back: 0.7, out: 0.6, long: 0.5, r: 0.09, part: 0, lift: 0.03, n: 80, wave: 0.05 }],
    body: [W.neck('fair', 0.82), W.coat('linen', { edge: 'teal' }), W.beads('steel', { drop: 0.5, k: 0.035, pendant: 'steel' })],
    top: [(r) => { r.of('blond', { kind: 'hair', massy: 0.3 }); for (const i of range(13)) { const a = -1.5 + i * 0.25, P = (q, w, k) => [Math.sin(q) * 0.8, 0.78 - 0.07 * q * q + w, Math.cos(q) * 0.82 - 0.05, k]; r.lock([P(a - 0.16, i % 2 ? 0.07 : -0.07, 0.05), P(a, 0, 0.11), P(a + 0.2, i % 2 ? -0.07 : 0.07, 0.05)]); } }, W.hood('linen', { face: 1.5, off: 0.06, wide: 0.7 })],
  },
  selwyn_marsh: {
    room: 'cellar', skin: 'sallow', iris: 'umber', turn: 0.36, nod: 0.18,
    face: { age: 0.8, hollow: 1.1, nose: 1.12, noseLong: 1.08, noseW: 0.95, bag: 1.2, lid: 1.3, wide: 0.94, long: 1.05, stern: -0.4, smile: -0.4, forehead: 1.1, eye: 1, slant: -0.6 },
    hair: ['chestnut', { line: 0.42, back: 0.9, out: 0.5, long: 0.8, r: 0.09, lift: 0.06, wave: 0.15, streak: 'silver', where: [-1.8, -0.7] }], beard: ['chestnut', { full: 0.12, long: 0.34, point: 1, r: 0.06, n: 60, streak: 'silver' }],
    body: [W.neck('sallow', 0.9), W.coat('dusk', { edge: 'ochre', pattern: (a, t) => (Math.abs(noise(a * 3, t * 7, 4) - 0.5) < 0.02 ? { ramp: 'stone', add: 0.16 } : null) }), W.collar('dusk', { high: 0.4, wide: 0.7, edge: 'ochre' })],
  },
  liriel: {
    room: 'dawn', skin: 'fair', iris: 'azure', turn: -0.36, nod: 0.1, size: 0.9, drop: 0.22,
    face: { ...lady, smile: 0.25, long: 0.95, nose: 0.8, slant: -0.2, lid: 0.8, eye: 1.4 },
    hair: ['blond', { long: 0.85, curl: 0.7, wave: 0.35, r: 0.12, out: 0.8, back: 0.3, part: 0.3, lift: 0.16, n: 120, blunt: 0.4 }], body: [W.neck('fair', 0.82), W.coat('linen', { edge: 'gold' }), W.plate('gold', { pads: 0, gorget: false }), W.wingsBack('white', { high: 1.5, y: -1.2, long: 1.6, far: 2.2 })], top: [W.halo('glow', { y: 1.42, wide: 0.7 })],
  },
  ser_ignace: {
    room: 'blood', skin: 'weather', iris: 'ochre', turn: 0.44, nod: -0.02, size: 0.92, drop: 0.16,
    face: { smile: 1.5, jaw: 1.12, chin: 1.2, cheek: 1.25, nose: 1.02, snub: 0.4, stern: 0.3, age: 0.25, arch: 0.7, thick: 1.2, slant: 0.4, wide: 1.02 },
    brows: 'auburn', beard: ['auburn', { full: 0.8, long: 0.16, r: 0.06, n: 130 }], body: [W.neck('weather', 1.1), W.plate('scarlet', { scales: true, trim: 'gold' })],
    top: [W.helm('scarlet', { rim: 'gold', cheeks: true, ridge: true }), wyrm('scarlet', 'bone', 'fire'), W.horns('bone', { long: 0.8, curl: 1, y: 0.75, thick: 0.13 })],
  },
  dame_halla: {
    room: 'sky', skin: 'pale', iris: 'steel', turn: -0.5, nod: -0.04, size: 0.94, drop: 0.12,
    face: { ...lady, stern: 0.9, jaw: 1.02, cheek: 1.4, hollow: 0.5, fat: 0, eye: 1.2, lid: 0.8, thick: 0.95, arch: 0.4, smile: -0.5, long: 0.98, nose: 0.88, age: 0.2 },
    hair: ['silver', { hat: 0.4, under: -0.3, long: 0.75, out: 0.6, down: 0.8, back: 0.2, r: 0.11, wave: 0.02, blunt: 0.8, low: -0.75, n: 120 }],
    body: [W.neck('pale', 0.88), W.plate('frostplate', { scales: true }), W.ruffOf('white', { rows: 2, long: 0.45, wide: 0.72, y: -1.18 })],
    top: [W.helm('frostplate', { rim: 'steel', cheeks: false }), fins('frostplate')],
  },
  ser_anselm: {
    room: 'wood', skin: 'weather', iris: 'forest', turn: 0.34, nod: 0.08, face: { age: 1, blind: -1, wide: 1.08, jaw: 1.15, brow: 1.4, nose: 1.1, noseW: 1.25, stern: 0.6, bag: 0.8, cheek: 1.2, thick: 1.7, smile: 0.2 },
    brows: 'white', beard: ['white', { full: 1, long: 0.62, r: 0.1, n: 150, wave: 0.25 }], lines: (pen) => { scar([[-0.42, 0.42], [-0.34, 0.2], [-0.3, 0], [-0.34, -0.24]], 'pale', 1.6)(pen); },
    body: [W.neck('weather', 1.25), W.plate('jade', { scales: true, spikes: 1 })],
  },
  azgarth: {
    room: 'chapel', skin: 'violet', iris: 'glow', glow: null, turn: -0.4, nod: 0.06, tilt: 0.07, size: 0.9, drop: 0.2,
    face: { nose: 1.05, noseLong: 1.06, noseW: 0.88, hollow: 0.9, cheek: 1.4, jaw: 1.05, chin: 1.15, slant: 1.2, arch: 1.4, thick: 0.95, smile: 1, stern: 0.5, lid: 0.9, lips: 1.2, pointed: 1, ears: 1.1 },
    hair: ['raven', { line: 0.2, back: 1.1, out: 0.4, long: 2.1, part: 0, r: 0.12, wave: 0.12, lift: 0.05 }], body: [W.neck('violet', 1.15), W.beads('gold', { k: 0.12, n: 15, y: -1.3, drop: 0.3, pendant: 'plum' }), B.bat('onyx', { torn: 0.28, y: -1.6, high: 1.7, far: 2 })],
    top: [sweep(1, 0.72), sweep(0.7, 0.42)],
  },
  // Those who stand in the way, and other people
  ysolt_marr: {
    room: 'blood', skin: 'weather', iris: 'steel', turn: -0.34, nod: 0.04, face: { ...lady, age: 0.6, jaw: 1.1, chin: 1.15, eye: 1.1, stern: 0.9, brow: 1, nose: 0.95, noseW: 0.9, hollow: 0.6, fat: 0, long: 1, lips: 0.9 },
    hair: ['silver', { back: 1.2, out: 0.2, long: 0.8, r: 0.1, part: 0, grown: 0.2 }], tail: [[[0.1, 0.9, -0.8], [0.7, 0.95, -0.9], [1.0, 0.3, -0.7], [0.95, -1.3, -0.3]], {}], lines: scar([[-0.4, 0.05], [-0.36, -0.2], [-0.3, -0.46]]), body: [W.neck('weather', 0.95), W.coat('wine', { edge: 'gold' }), W.ruffOf('umber', { y: -1.3 })],
  },
  rusk_tolland: {
    room: 'hearth', skin: 'tan', iris: 'umber', turn: -0.34, nod: 0.1, size: 1.04,
    face: { wide: 1.12, jaw: 1.32, chin: 1.2, fat: 0.35, brow: 1.7, noseW: 1.55, nose: 0.9, noseLong: 0.94, bent: -1.3, stern: 1, thick: 1.6, eye: 0.88, lips: 1.2, age: 0.35, smile: -0.5 },
    hair: ['raven', { shaved: 0.42, back: 0.9, out: 0.1, long: 0.5, r: 0.1, lift: 0.02, part: 0, grown: 0.1 }], bun: [0, 1.22, -0.2, 0.26], beard: ['raven', { full: 0.9, long: 0.42, r: 0.09, wave: 0.3, n: 130 }], lines: scar([[0.1, -0.28], [0.3, -0.34], [0.5, -0.28]], 'fair', 1.5),
    body: [W.neck('tan', 1.5), W.coat('crimson'), W.ruffOf('umber', { rows: 2, long: 0.5, wide: 0.85, y: -1.4 }), (r) => r.of('iron', { kind: 'metal', mark: (a, t) => (Math.abs(((a * 3) % 1) - 0.5) < 0.12 && Math.abs(t - 0.5) < 0.25 ? { add: 0.3 } : null) }).rings([[-1.02, 0.66, 0.5, -0.82], [-1.28, 0.68, 0.52, -0.84]], { across: 44, down: 6 })],
  },
  mordane: {
    room: 'chapel', skin: 'ashen', iris: 'violet', turn: 0.36, nod: 0.2, size: 0.86, drop: 0.42,
    face: { age: 1, hollow: 1.7, cheek: 1.6, nose: 1.2, noseLong: 1.1, hook: 0.6, noseW: 0.85, wide: 0.92, jaw: 0.86, chin: 0.9, long: 1.08, stern: 0.8, bag: 1.4, lid: 0.7, lips: 0.6, eye: 1.05, thick: 0.6 },
    hair: ['silver', { hat: 0.3, under: -0.35, line: 1, long: 2, down: 0.9, out: 0.4, back: 0, r: 0.07, wave: 0.08, n: 150 }], body: [W.neck('ashen', 0.75), W.coat('plum', { edge: 'night' }), W.beads('bone', { k: 0.085, drop: 0.5, kind: 'cloth', n: 15 })], top: [W.mitre('night', { high: 1.0, trim: 'bone', sign: false }), W.band('bronze', { hi: 0.55, lo: 0.44, off: 0.1 })],
  },
  lorcan_vale: {
    room: 'cellar', skin: 'weather', iris: 'glow', turn: -0.46, nod: 0.2, face: { brow: 1.5, stern: 0.7, hollow: 0.9, bag: 0.8, noseW: 1.1, nose: 1.05, jaw: 1.12, thick: 1.9, smile: -0.2, cheek: 1.2, lid: 0.4 },
    hair: ['auburn', { long: 0.95, back: 0.6, out: 0.7, down: -0.2, lift: 0.4, r: 0.12, rough: 0.8, wave: 0.3, part: 0.1, n: 120, grown: 0.5 }], beard: ['auburn', { sides: true, full: 1.05, long: 0.22, lip: false, r: 0.08, n: 170 }],
    body: [W.neck('weather', 1.05), W.coat('olive', { neckline: [0.5, 0.5], under: 'linen', seam: true }), W.ruffOf('ashen', { rows: 2, long: 0.45, wide: 0.78, gap: 0.3 })],
  },
  nerissa: {
    room: 'sky', skin: 'sea', iris: 'teal', turn: 0.42, nod: 0.04, size: 0.95, drop: 0.12, face: { ...lady, slant: 0.9, arch: 1.1, eye: 1.5, cheek: 1.4, stern: 0.5, nose: 0.8, pointed: 1.2, ears: 1.2, smile: -0.2, thick: 0.5 }, lip: 'wine',
    hair: ['teal', { long: 2.6, out: 0.7, down: 0.4, back: 0.4, wave: 0.5, curl: 0.5, r: 0.12, part: 0, n: 120, lift: 0.08 }], body: [W.neck('sea', 0.8), W.beads('white', { k: 0.075, n: 21, drop: 0.4, pendant: 'scarlet' }), W.beads('white', { k: 0.055, n: 21, drop: 0.7, y: -1.5, wide: 0.75 })],
    top: [(r) => { r.of('scarlet', { kind: 'cloth', gloss: 0.3, bias: 0.05 }); for (const i of range(9)) { const a = -1.4 + i * 0.35, S = Math.sin(a), Z = Math.cos(a), tall = 0.32 + 0.2 * Math.cos(a); r.lock([[S * 0.78, 0.62, Z * 0.8 - 0.06, 0.09], [S * 0.84, 0.85 + tall * 0.4, Z * 0.78 - 0.08, 0.055], [S * 0.8 + 0.08, 0.85 + tall, Z * 0.76 - 0.1, 0.025]]).lock([[S * 0.83, 0.84, Z * 0.78 - 0.06, 0.05], [S * 0.98, 0.88 + tall * 0.6, Z * 0.8 - 0.06, 0.02]]); } }],
  },
  osric_hale: {
    room: 'wood', skin: 'fair', iris: 'umber', turn: 0.38, nod: 0, face: { jaw: 1.35, chin: 1.35, wide: 1.04, age: 0.45, brow: 1.15, nose: 1.05, noseW: 1.15, stern: 0.35, thick: 1.4, lips: 0.8, hollow: 0.35, long: 1.02, smile: -0.4 },
    hair: ['chestnut', { long: 0.86, fringe: 0.62, fore: 1, back: -0.2, out: 0.25, down: 0.6, part: 0, r: 0.1, wave: 0, rough: 0.04, blunt: 0.9, lift: 0.07, low: 0.1, n: 170, under: 0.05 }], body: [W.neck('fair', 1.2), W.plate('bronze', { over: null }), W.cloak('forest', { from: 1, clasp: 'bronze' })],
  },
  skarn: {
    room: 'sky', skin: 'fair', iris: 'steel', turn: -0.52, nod: 0.06, size: 0.95, drop: 0.1, face: { nose: 1.2, hook: 0.6, noseW: 0.9, wide: 0.94, hollow: 1.3, cheek: 1.5, jaw: 1.08, stern: 1.2, brow: 1.4, age: 0.3, smile: -0.4, stubble: 0.5, eye: 1.05 }, brows: 'silver',
    paint: (x, y, l) => (y > -0.16 && y < 0.13 + noise(x * 6, 1, 3) * 0.1 && Math.abs(x) < 0.68 ? { ramp: 'crimson', add: -0.02 } : null),
    hair: ['silver', { shaved: 0.72, back: 1.2, out: 0, down: -0.7, long: 0.9, lift: 0.3, r: 0.12, part: 0, grown: 0, n: 130, cap: false }], body: [W.neck('fair', 1.05), W.plate('iron', { pads: 'right' }), W.wingsBack('dusk', { dark: 'night', high: 1.1, long: 1.8, y: -1.1 })],
  },
  silvane: {
    room: 'wood', skin: 'pale', iris: 'teal', turn: 0.42, nod: 0.1, size: 0.92, drop: 0.2, face: { ...lady, age: 0.7, wide: 0.9, long: 1.08, hollow: 0.8, fat: 0, nose: 1, noseLong: 1.1, noseW: 0.72, cheek: 1.4, arch: 1.3, eye: 1.15, lid: 1, jaw: 0.9, lips: 0.85, thick: 0.5, smile: 0.2 },
    hair: ['silver', { back: 1.2, out: 0.1, down: -0.3, long: 0.7, r: 0.085, part: 0, grown: 0, n: 140, wave: 0, rough: 0.03 }], bun: [0, 1.22, -0.35, 0.36], body: [W.neck('pale', 0.75), W.coat('umber', { edge: 'teal', seam: true }), W.collar('umber', { high: 0.35, wide: 0.66 })],
    lines: eyeglass(-1), top: [(r) => { r.of('bronze', { kind: 'metal' }); for (const d of [-1, 1]) r.lock([[d * 0.1, 1.2, -0.05, 0.03], [d * 0.62, 1.62, -0.1, 0.03]]).ball(d * 0.64, 1.64, -0.1, 0.06); }],
  },
  baron_loach: {
    room: 'blood', skin: 'fair', iris: 'dusk', turn: -0.32, nod: 0.02, size: 0.92, drop: 0.12, face: { fat: 1.25, wide: 1.14, jaw: 1.12, chin: 0.8, hollow: 0, nose: 0.78, snub: 0.9, noseW: 1.2, eye: 0.86, set: 0.92, lips: 1.3, mouth: 0.8, brow: 0.7, arch: 1.2, thick: 0.7, smile: 0.4, bag: 1.1, lid: 1.4, age: 0.3, long: 0.94 },
    hair: ['chestnut', { hat: 0.35, under: -0.4, long: 1.1, out: 0.8, down: 0.6, curl: 1.4, wave: 0.4, r: 0.12, lift: 0.14, blunt: 0.8, n: 110 }], beard: ['chestnut', { chin: false, r: 0.045, droop: -0.6 }], body: [W.coat('ochre', { pattern: (a) => (((a * 4 + 20) % 1) < 0.4 ? { ramp: 'wine' } : null) }), W.ruffle('linen', { wide: 1.15, y: -1.14 })], top: [W.beret('wine', { side: 1, edge: 'gold' }), W.feather('white', { x: 0.62, y: 0.72, z: 0.3, long: 0.8, lean: 0.55 })],
  },
  azhira: {
    room: 'chapel', skin: 'pale', iris: 'scarlet', turn: 0.38, nod: 0.18, size: 0.9, drop: 0.2, face: { ...lady, stern: 0.6, slant: 0.4, bag: 0.9, hollow: 0.7, fat: 0, cheek: 1.4, eye: 1.4, smile: -0.8, thick: 0.6, nose: 0.82, long: 0.98 }, lip: 'wine',
    lines: (pen) => { for (const d of [-1, 1]) pen.paintLine([[d * 0.18, -0.07], [d * 0.3, -0.09], [d * 0.42, -0.05]], 1.6, 'crimson', 0.38); }, hair: ['raven', { long: 2.6, out: 0.8, down: 0.3, back: 0.6, part: -0.15, r: 0.1, wave: 0.12, rough: 0.2, n: 130 }],
    body: [W.neck('pale', 0.8), W.coat('plum', { neckline: [0.8, 0.5], under: 'pale' }), W.wingsBack('ashen', { dark: 'night', high: 1.5, y: -1.2, long: 1.7, far: 2.2 })], top: [W.halo('glow', { y: 1.4, wide: 0.72, broken: true })],
  },
  malachar: { room: 'wood', turn: 0.42, nod: 0.16, size: 0.95, drop: 0.12, head: B.skull({ light: 'venom', jaw: 0.1 }), body: [W.coat('wine', { fold: 0.08, pattern: (a, t) => (noise(a * 4, t * 6, 3) > 0.62 ? { ramp: 'rot' } : null) }), W.collar('rot', { high: 0.55, inside: 'wine' }), W.beads('gold', { drop: 0.45 })], top: [W.crown('gold', { n: 9, high: 0.62, gem: 'venom', hi: 0.78, lo: 0.52, broken: 3 })] },
  bram: twin({ turn: 0.36, beardRamp: 'auburn', cloth: 'crimson', pad: 'right' }),
  bors: twin({ turn: -0.36, beardRamp: 'raven', cloth: 'dusk', pad: 'left', blind: 1 }),
  iwaro: {
    room: 'dawn', skin: 'tan', iris: 'umber', turn: 0.44, nod: 0.1, face: { stern: 1.1, brow: 1.3, age: 0.4, slant: 0.8, lid: 1.1, thick: 1.2, eye: 1 }, brows: 'raven', paint: (x, y) => (y > -0.1 && y < 0.1 && Math.abs(x) > 0.12 ? { ramp: 'night', add: 0.05 } : null),
    body: [W.coat('ochre', { n: 9 }), W.mail('iron'), W.scarf('sand', { y: -0.95, thick: 0.3 })], top: [W.mask('sand', { top: -0.22 }), W.turban('sand', { tailEnd: true })],
  },
  cardinal_voss: {
    room: 'blood', skin: 'sallow', iris: 'dusk', turn: 0.32, nod: 0.1, size: 0.86, drop: 0.44, face: { age: 0.95, hollow: 1.5, wide: 0.92, jaw: 0.84, chin: 0.8, nose: 1.15, noseW: 0.85, snub: 0.5, long: 1.04, stern: -0.8, bag: 1.3, lid: 0.8, eye: 1.2, lips: 0.6, thick: 0.6, smile: -0.7, set: 0.94, gaze: 0.8, ears: 1.25 }, brows: 'white',
    hair: ['white', { hat: 0.3, line: 0.9, long: 0.35, r: 0.07, down: 0.8, n: 100 }], body: [W.neck('sallow', 0.75), W.coat('linen'), W.cloak('crimson', { from: 0.42, edge: 'gold', clasp: 'gold' })], top: [W.mitre('crimson', { high: 1.0, trim: 'gold' })],
  },
  general_sabran: {
    room: 'hearth', skin: 'brown', iris: 'umber', turn: -0.42, nod: -0.04, face: { jaw: 1.18, chin: 1.2, noseW: 1.4, nose: 1, lips: 1.4, brow: 1.3, stern: 0.7, thick: 1.1, cheek: 1.4, hollow: 0.7, long: 1.04, forehead: 1.05, age: 0.25 }, brows: 'raven', beard: ['raven', { full: 0.8, long: 0.1, r: 0.05, n: 170, wave: 0.02 }],
    body: [W.neck('brown', 1.2), W.plate('scarlet', { trim: 'gold' }), W.cloak('ochre', { from: 1.05, clasp: 'gold' })],
  },
  general_thorold: {
    room: 'sky', skin: 'weather', iris: 'azure', turn: 0.34, nod: 0.02, size: 1.08, face: { age: 0.65, wide: 1.12, jaw: 1.3, chin: 1.15, brow: 1.5, noseW: 1.3, nose: 1.0, snub: 0.4, thick: 1.6, eye: 0.92, cheek: 1.3, stern: 0.2, fat: 0.2 },
    hair: ['blond', { back: 0.5, out: 0.9, down: 0.4, long: 0.75, part: 0, r: 0.11, streak: 'white', lift: 0.06, wave: 0.05 }], plaits: [[[-0.78, -0.3, 0.05], [-0.92, -2.2, 0.55], 0.17], [[0.78, -0.3, 0.05], [0.92, -2.2, 0.55], 0.17]], beard: ['blond', { chin: false, droop: 1.3, r: 0.11, streak: 'white' }],
    body: [W.neck('weather', 1.4), W.plate('blue', { pads: 0 }), W.ruffOf('white', { rows: 3, long: 0.55, wide: 0.85, y: -1.3, gap: 0.2 })],
  },
  edmund_hask: {
    room: 'dawn', skin: 'fair', iris: 'forest', turn: -0.4, nod: 0.04, face: { age: 0.75, jaw: 1.08, chin: 1.1, cheek: 1.2, nose: 1.1, noseLong: 1.05, brow: 1.2, bag: 0.8, lid: 0.9, hollow: 0.8, thick: 1.2, stern: 0.1, long: 1.03, forehead: 1.05 },
    hair: ['auburn', { line: 0.35, back: 1.2, out: 0.3, down: 0.1, long: 0.9, r: 0.1, lift: 0.08, part: 0, streak: 'silver', where: [-1.9, -0.75] }], beard: ['auburn', { full: 0.95, long: 0.2, r: 0.065, n: 160, streak: 'silver', wave: 0.05 }],
    body: [W.neck('fair', 1.05), W.plate('steel', { trim: 'gold' }), W.cloak('crimson', { from: 0.95, clasp: 'gold', edge: 'gold' })],
  },
  baalgrim: {
    room: 'blood', skin: 'demon', shade: () => -0.12, brows: null, glow: 'fire', turn: 0.2, nod: 0.1, size: 1.0, drop: 0.16, face: { wide: 1.12, jaw: 1.25, chin: 1.2, brow: 2.4, nose: 0.55, noseW: 1.5, stern: 1.6, hollow: 1.9, cheek: 1.8, eye: 1.1, lips: 0.4, age: 1, long: 1.08, ears: 0, slant: 1 },
    paint: (x, y, l) => { const e = Math.abs(x) / 0.13 + Math.abs(y - 0.48) / 0.3; if (e < 0.32) return { ramp: 'night', set: 0.03 }; if (e < 0.8) return { ramp: 'fire', set: 0.95 - e * 0.4 }; if (e < 1.12) return { ramp: 'night', set: 0.1 }; if (y < -0.59 && y > -0.69 && Math.abs(x) < 0.27) return { ramp: 'bone', set: Math.abs((((x + 9) * 13) % 1) - 0.5) > 0.3 ? 0.1 : 0.62 }; if (Math.abs(noise(x * 5 + y * 2, y * 9, 4) - 0.5) < 0.05) return { ramp: 'blood', set: 0.5 }; return noise(x * 4, y * 5, 2) > 0.76 ? { ramp: 'bone', add: -0.08 } : null; },
    body: [W.neck('demon', 1.5), W.beads('bone', { k: 0.13, n: 11, kind: 'cloth' })], top: [W.horns('horn', { long: 1.25, curl: 0.1, y: 0.66, thick: 0.24 }), sweep(0.8, 0.3), W.crown('gold', { n: 7, high: 0.42, gem: 'scarlet', hi: 0.98, lo: 0.8 })],
  },
  baalgrim_right: {
    room: 'hearth', skin: 'stone', brows: 'stone', glow: 'fire', turn: -0.44, nod: 0.12, size: 0.94, drop: 0.08, face: { wide: 1.08, jaw: 1.2, brow: 2, nose: 1.1, noseW: 1.5, stern: 1.3, age: 0.9, hollow: 0.9, thick: 1.8, ears: 0 }, paint: (x, y) => (Math.abs(noise(x * 3, y * 3, 6) - 0.5) < 0.018 ? { add: -0.28 } : null),
    hair: ['stone', { back: 1, long: 0.7, curl: 1, r: 0.12, n: 120 }], beard: ['stone', { full: 1, long: 1.1, curl: 1, r: 0.11, n: 130 }], body: [W.neck('stone', 1.3)], top: [ram('horn')],
  },
  baalgrim_left: {
    room: 'cellar', skin: 'marble', brows: null, iris: 'frost', lip: 'marble', turn: 0.4, nod: 0.18, face: { ...lady, stern: -0.9, open: 0.45, smile: -0.9, long: 1.02, nose: 0.9, ears: 0, slant: -1 }, paint: (x, y) => { const a = Math.abs(x); if (y < -0.08 && y > -0.95 && Math.abs(a - 0.3 + y * 0.03) < 0.022) return { ramp: 'frost', set: 0.72 }; return Math.abs(noise(x * 2.6 + 4, y * 2.6, 6) - 0.5) < 0.012 ? { add: -0.26 } : null; },
    body: [W.neck('scale', 1.2)], top: [W.hood('night', { face: 0.86, off: 0.1, bias: 0.05, long: -1.4 }), W.band('steel', { hi: 0.74, lo: 0.66, off: 0.16 })],
  },
  wrenna: {
    room: 'sky', skin: 'tan', iris: 'ochre', turn: -0.4, nod: 0.02, face: { ...lady, nose: 0.84, noseLong: 1, hook: 0.35, cheek: 1.15, wide: 0.97, fat: 0.05, eye: 1.5, thick: 1.1, arch: 0.5, stern: -0.2, smile: 0.35 },
    hair: ['raven', { long: 0.72, out: 0.5, down: 0.4, back: 0.2, lift: 0.14, r: 0.1, rough: 0.5, wave: 0.2, part: 0.4, streak: 'white', where: [0.35, 0.8], n: 130 }], body: [W.neck('tan', 0.84), W.coat('umber', { neckline: [0.5, 0.4], under: 'linen' }), W.scarf('ochre', { y: -1.2, thick: 0.25 }), W.wingsBack('night', { high: 0.5, y: -1.3, long: 1.1, far: 1.7 })],
  },
  nan_tilly: {
    room: 'hearth', skin: 'fair', iris: 'azure', turn: 0.36, nod: 0.12, face: { ...lady, age: 1.05, fat: 1, wide: 1.1, chin: 0.9, jaw: 1.05, nose: 0.8, snub: 0.9, noseW: 1.15, eye: 1.1, smile: 1.1, lid: 0.9, bag: 0.8, long: 0.9, lips: 0.8, thick: 0.6 }, paint: (x, y) => (Math.hypot(Math.abs(x) - 0.42, y + 0.28) < 0.13 ? { ramp: 'rose', add: 0.02 } : null), brows: 'silver',
    hair: ['silver', { hat: 0.55, long: 0.35, curl: 1.4, r: 0.1, out: 0.6, down: 0.2, lift: 0.1, under: 0.0, blunt: 0.9 }], body: [W.neck('fair', 1), W.coat('linen'), W.cloak('dusk', { from: 0.7 })], top: [puff('linen')],
  },
  pim: {
    room: 'wood', skin: 'fair', iris: 'azure', turn: -0.34, nod: 0.14, size: 0.98, drop: 0.22, lift: 0.52, face: { female: true, fresh: 1, eye: 1.75, set: 1.04, nose: 0.5, snub: 1, noseLong: 0.78, noseW: 0.9, long: 0.74, wide: 1.08, jaw: 0.95, chin: 0.85, fat: 0.7, hollow: 0, brow: 0.3, lips: 1.1, mouth: 0.8, stern: -1.1, smile: -1, thick: 0.6, forehead: 1.1, ears: 1.2, cheek: 0.7 }, lip: 'fair',
    paint: (x, y) => { const a = Math.abs(x); return y < -0.1 && y > -0.62 && Math.abs(a - 0.33 - 0.03 * Math.sin(y * 9)) < 0.028 ? { add: 0.17 } : noise(x * 5, y * 5, 7) > 0.7 && y < 0 ? { add: -0.09 } : null; }, hair: ['dirty', { long: 0.6, fringe: 0.8, fore: 0.3, out: 0.6, down: 0.3, lift: 0.1, rough: 0.7, r: 0.08, n: 220, wave: 0.2, back: 0, flat: 0.5 }], body: [W.neck('fair', 0.66), W.coat('umber', { neckline: [0.9, 0.36], under: 'fair', up: -0.12, wide: -0.2 })],
  },
  sage_bede: {
    room: 'wood', skin: 'sallow', iris: 'dusk', turn: 0.46, nod: 0.3, tilt: -0.06, face: { age: 1.3, hollow: 1.3, wide: 0.98, jaw: 0.9, nose: 1.2, noseW: 1.3, noseLong: 1.16, bag: 1.5, lid: 1.5, eye: 0.8, thick: 2.2, cheek: 1.4, smile: 0.5, ears: 1.35, open: 0.7, forehead: 1.08 }, brows: 'white', beard: ['white', { full: 1, long: 1.9, r: 0.1, n: 150, wave: 0.35, droop: 0.8 }], body: [W.neck('sallow', 0.8), W.coat('olive', { fold: 0.09 }), W.cloak('olive', { from: 0.7, fold: 0.1, bias: -0.08 })],
  },
  sage_ferran: { room: 'dawn', skin: 'brown', iris: 'umber', turn: -0.4, nod: 0.02, size: 0.96, face: { age: 0.7, nose: 1.15, hook: 0.5, noseW: 1.1, hollow: 0.8, cheek: 1.3, lid: 0.9, bag: 0.6, stern: -0.1, lips: 1.1, long: 1.03, thick: 1.2 }, brows: 'silver', beard: ['silver', { full: 0.9, long: 0.26, r: 0.065, n: 160, point: 0.8 }], body: [W.neck('brown'), W.coat('azure', { edge: 'ochre' }), W.scarf('linen', { y: -1.12, end: false })], top: [W.turban('linen', { gem: 'azure' })] },
  witch_quince: {
    room: 'hearth', skin: 'weather', iris: 'forest', turn: 0.44, nod: 0.02, size: 0.92, drop: 0.3, face: { ...lady, age: 0.95, smile: 1.5, warts: 1, nose: 1.15, noseLong: 1.05, noseW: 1, chin: 1.25, cheek: 1.4, eye: 1.15, fat: 0.3, long: 0.96, arch: 1.1, thick: 0.9 }, brows: 'silver',
    hair: ['silver', { hat: 0.3, long: 0.5, down: 0.7, r: 0.09, under: -0.2 }], plaits: [[[-0.74, -0.2, 0.2], [-0.95, -2, 0.6], 0.14], [[0.74, -0.2, 0.2], [0.95, -2, 0.6], 0.14]], body: [W.neck('weather', 0.85), W.coat('forest', { edge: 'ochre' })],
    top: [W.hat('ochre', { brim: 1.35, high: 1.05, bend: -0.35, ribbon: 'wine', wave: 0.08 }), (r) => { r.of('leather', { kind: 'cloth', gloss: 0.3 }).lock([[0.16, -0.64, 0.82, 0.03], [0.42, -0.72, 1.08, 0.035], [0.52, -0.74, 1.16, 0.09]]).lock([[0.52, -0.78, 1.16, 0.1], [0.53, -0.56, 1.18, 0.12]], { flat: 1 }); }],
  },
  witch_damson: { room: 'chapel', skin: 'fair', iris: 'umber', turn: -0.42, nod: 0.02, size: 0.92, drop: 0.3, face: { ...lady, fat: 0.95, wide: 1.1, chin: 0.95, eye: 1.3, smile: 0.7, nose: 0.76, snub: 0.7, age: 0.25, arch: 1.1, lips: 1.5, long: 0.92 }, lip: 'wine', hair: ['chestnut', { hat: 0.35, under: -0.4, long: 1.3, curl: 1.3, wave: 0.4, r: 0.13, out: 0.8, lift: 0.2, blunt: 0.6 }], body: [W.neck('fair', 1), W.coat('wine', { neckline: [0.9, 0.6], under: 'fair', edge: 'linen' })], top: [W.hat('wine', { brim: 1.45, high: 0.95, bend: 0.5, ribbon: 'gold' })] },
  witch_medlar: { room: 'wood', skin: 'sallow', iris: 'forest', turn: 0.5, nod: 0.22, face: { ...lady, age: 1.3, nose: 1.5, noseLong: 1.14, hook: 1.6, noseW: 1, chin: 1.35, hollow: 1.4, fat: 0, jaw: 0.9, cheek: 1.5, eye: 1, warts: 1, smile: 1, lips: 0.4, bag: 1.3, lid: 0.9, long: 0.98, thick: 1.1, gape: 0.4 }, brows: 'silver', hair: ['silver', { hat: 0.7, long: 1.2, down: 0.7, out: 0.4, r: 0.07, wave: 0.2, under: 0.1, n: 80 }], body: [W.neck('sallow', 0.75), W.coat('teal', { fold: 0.08 })], top: [W.hood('teal', { face: 0.86, point: 1, off: 0.16 })] },
  hedge_mage: {
    room: 'wood', skin: 'weather', iris: 'forest', turn: 0.38, nod: 0.08, size: 0.94, drop: 0.24, face: { age: 0.6, wide: 1.05, fat: 0.3, noseW: 1.4, nose: 1.0, snub: 0.8, eye: 1.05, smile: 0.7, thick: 1.6, stern: -0.4, cheek: 1.3, ears: 1.2 }, hair: ['dirty', { hat: 0.35, under: -0.2, long: 0.8, out: 0.7, rough: 0.8, r: 0.1, wave: 0.3 }], beard: ['dirty', { full: 1, long: 0.7, wave: 0.6, r: 0.09, streak: 'blond', n: 140 }],
    body: [W.neck('weather'), W.coat('moor', { pattern: (a, t) => { const q = Math.floor(a * 1.7 + 9) + Math.floor(t * 3.4) * 5, h = noise(q * 3.3, q, 2); return h > 0.62 ? { ramp: 'olive' } : h < 0.36 ? { ramp: 'umber' } : null; } })],
    top: [W.hat('leather', { brim: 1.25, high: 0.6, top: 0.4, bend: 0.1, droop: 0.24, wave: 0.1 }), leaves()],
  },
  tobit: { room: 'hearth', skin: 'weather', iris: 'umber', turn: -0.4, nod: 0, size: 0.96, drop: 0.16, face: { smile: 1.8, gape: 0.45, stubble: 1.1, age: 0.5, nose: 1.15, noseLong: 1.08, noseW: 1.25, wide: 0.98, hollow: 0.6, thick: 1.3, arch: 1.1, cheek: 1.4, ears: 1.35, eye: 1 }, hair: ['chestnut', { hat: 0.3, long: 0.5, r: 0.09, rough: 0.5, under: -0.2 }], body: [W.neck('weather', 0.95), W.coat('leather', { neckline: [0.5, 0.4], under: 'linen', seam: true }), W.scarf('crimson', { y: -1.06 }), W.strap('umber', -1), (r) => { r.of('moor', { kind: 'cloth' }).ball(0.2, -0.9, -1.4, 1.75, 1.1, 0.5); r.of('leather', { kind: 'cloth' }).lock([[-1.3, 0.05, -1.2, 0.16], [0.2, 0.3, -1.1, 0.2], [1.7, 0.02, -1.2, 0.16]]); }], top: [W.hat('umber', { brim: 1.35, high: 0.55, top: 0.52, bend: 0, ribbon: 'crimson', droop: 0.1, tilt: -0.1 })] },
  collector: { room: 'chapel', skin: 'pale', iris: 'dusk', turn: 0.4, nod: -0.06, face: { age: 0.6, wide: 0.95, hollow: 0.7, nose: 1.1, noseW: 0.9, noseLong: 1.06, arch: 1.4, stern: 0.3, lid: 1.3, thick: 0.8, smile: 0.5, long: 1.05, cheek: 1.2 }, hair: ['silver', { hat: 0.5, back: 0.8, long: 0.6, r: 0.09, out: 0.4 }], beard: ['silver', { full: 0.05, long: 0.5, point: 1, r: 0.055, n: 60 }], lines: eyeglass(-1), body: [W.neck('pale', 0.9), W.coat('wine', { edge: 'gold', seam: true }), W.ruffle('linen', { wide: 0.72 })], top: [W.beret('wine', { side: -1, edge: 'gold', big: 0.95 })] },
  aelune: {
    room: 'sky', skin: 'marble', iris: 'glow', brows: 'glow', lip: 'marble', turn: -0.3, nod: 0.1, face: { ...lady, open: 0.7, smile: 0.4, arch: 1, thick: 0.4, long: 0.98, nose: 0.82, lid: 0.8, eye: 1.5, ears: 0 }, hair: ['blond', { back: 0.6, out: 0.9, down: 0.2, long: 2.3, part: 0, r: 0.11, wave: 0.6, lift: 0.14, grown: 0.6, n: 130 }],
    body: [W.neck('marble', 0.78), W.coat('azure', { pattern: (a, t) => (noise(a * 13, t * 19, 3) > 0.86 ? { ramp: 'glow', set: 0.85 } : null) })], top: [W.band('steel', { hi: 0.62, lo: 0.56 }), (r) => r.of('glow', { kind: 'metal', bias: 0.2 }).lock(range(15).map((i) => { const a = 0.75 + (i / 14) * 4.78; return [Math.sin(a) * 0.36, 0.98 - Math.cos(a) * 0.36, 0.8, 0.02 + 0.09 * Math.sin((i / 14) * Math.PI)]; }))],
  },
  king_ghost: { room: 'sky', skin: 'spirit', glow: 'spirit', brows: 'spirit', turn: 0.36, nod: 0.12, face: { age: 1.1, hollow: 1.6, bag: 1.4, eye: 1.2, nose: 1.1, brow: 1.5, thick: 1.4, stern: -0.4, long: 1.05, cheek: 1.4 }, hair: ['spirit', { long: 1.9, out: 0.7, down: 0.2, back: 1, part: 0, r: 0.1, wave: 0.2 }], beard: ['spirit', { full: 0.9, long: 1.5, r: 0.09, wave: 0.25, n: 140 }], body: [W.neck('spirit', 0.9), W.coat('spirit', { edge: 'glow', bias: -0.1 })], top: [W.crown('spirit', { n: 9, high: 0.3, gem: 'glow', broken: 2 })] },
  ser_gawen: { room: 'dawn', skin: 'fair', iris: 'azure', turn: 0.4, nod: 0.06, face: { age: 0.9, jaw: 1.1, wide: 1.02, nose: 1.05, noseW: 1.1, bag: 0.7, lid: 0.7, smile: 0.7, stern: -0.4, cheek: 1.25, thick: 1.3, hollow: 0.5 }, hair: ['white', { long: 0.3, back: 0.6, r: 0.08, n: 170, lift: 0.03, line: 0.25, grown: 0.3 }], beard: ['white', { full: 0.95, long: 0.12, r: 0.06, n: 170 }], body: [W.neck('fair', 1.05), W.plate('steel', { over: 'linen', trim: null }), star('blue')] },
  old_woman: { room: 'sky', skin: 'tan', iris: 'dusk', turn: 0.36, nod: 0.18, face: { ...lady, age: 1.15, nose: 1.1, hook: 0.7, noseW: 0.95, hollow: 0.8, fat: 0, cheek: 1.4, eye: 1.05, long: 0.98, smile: 0.3, lips: 0.6 }, hair: ['silver', { back: 1.1, out: 0.2, long: 0.8, r: 0.085, part: 0, grown: 0.1 }], bun: [0.15, 1.05, -0.6, 0.32], body: [W.neck('tan', 0.8), W.coat('dusk'), W.scarf('wine', { y: -1.2, thick: 0.28, edge: 'ochre' })] },
};
