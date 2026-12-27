// Everything that is not a person in clothes: winged folk, shape changers, giants, golems, hounds, birds, dragons.
// Folk on two legs use the human skeleton; the rest have small skeletons of their own here.
import * as w from './wardrobe.js';
import { V } from './solid.js';

const TAU = Math.PI * 2, sin = Math.sin, cos = Math.cos;

// --- On two legs ----------------------------------------------------------------------------------------------------
const wing = (f, ramp, o) => w.wings(f, ramp, o);
const beastHead = (f, ramp, { snout = 3.4, ears = 'up', muzzle = ramp, mane = null, eye = 'gold', tusk = false, horns = null, beak = null, crest = null, stripes = false } = {}) => {
  const { s, j, p } = f; s.part(ramp).limb(V.add(j.neck, [0, -1, 0]), 2.6, j.head, 2.6);
  w.headAt(f, (q) => {
    q.part(ramp).ball(0, 0.8, -0.3, 3.7, 3.6, 3.9);
    if (beak) { q.part(beak).tube([[0, 0, 2.6, 2, 1.8], [0, -0.2, 4.8, 1.5, 1.3], [0, -1, 6.4, 0.9, 0.8], [0, -2.5, 6.9, 0.15]], { seg: 9 }); if (p.cry) q.part(beak, { bias: -0.15 }).tube([[0, -1.6, 2.4, 1.2, 0.6], [0, -3, 4.8, 0.7, 0.4], [0, -3.3, 5.6, 0.1]], { seg: 7 }); }
    else { q.part(muzzle, { bias: 0.08 }).tube([[0, -0.4, 2, 2.5, 2.2], [0, -0.9, 2 + snout * 0.6, 1.8, 1.4], [0, -0.8, 2.6 + snout, 1.2, 1]], { seg: 10 }).ball(0, -0.7, 2.6 + snout, 1.2, 1, 0.7); q.part('ink').ball(0, 0, 3.1 + snout, 0.8, 0.6, 0.5); q.part(muzzle, { bias: -0.12 }).tube([[0, -2, 1.6, 1.9, 1], [0, p.cry ? -3.8 : -2.3, 1.6 + snout, 1, 0.6]], { seg: 8 }); if (q.faces([0, 0, 1], 0.05)) for (const d of [-1, 1]) q.part('bone', { line: false }).limb([d * 1, -1.6, 2 + snout], 0.4, [d * 1, -2.8, 2 + snout], 0.1); }
    if (ears === 'up') for (const d of [-1, 1]) q.part(ramp).limb([d * 2.4, 3, -0.6], 1.3, [d * 3.6, 7.2, -1.2], 0.2, { flat: 0.6 }); if (ears === 'round') for (const d of [-1, 1]) q.part(ramp).ball(d * 3, 3.7, -0.4, 1.3, 1.5, 0.7);
    if (mane) { q.part(mane); for (let i = 0; i < 11; i++) { const a = (i / 11) * TAU; q.limb([sin(a) * 2.6, 0.6 + cos(a) * 2.4, -1.8], 1.7, [sin(a) * 5, -0.4 + cos(a) * 4.4, -3.6], 0.4); } }
    if (crest) { q.part(crest); for (let i = 0; i < 4; i++) q.limb([0, 3.4 - i * 0.6, 0.6 - i * 1.4], 1.1, [0, 7 - i * 1.4, -2.6 - i * 1.9], 0.2, { flat: 0.7 }); }
    if (horns) for (const d of [-1, 1]) q.part(horns).tube([[d * 2.6, 3, 0, 1.2], [d * 4.6, 5, -0.6, 1], [d * 5.4, 7.6, 0.4, 0.7], [d * 4.8, 10, 1.8, 0.1]], { seg: 7 });
    if (stripes) for (const [a, y] of [[-0.9, 3.6], [0, 4.2], [0.9, 3.6]]) q.stroke([[a * 2, y, 1.8], [a * 1.6, y - 1.6, 2.8]], 'ink', 1, { over: 1 });
    if (tusk) for (const d of [-1, 1]) q.part('bone').limb([d * 1.6, -2, 3.6], 0.6, [d * 2, 0.4, 4.4], 0.1);
    if (q.faces([0, 0, 1], 0.08)) for (const [x, r] of [[-1.7, p.eyes ? ['kkk', 'kee'] : ['...', 'kkk']], [1.8, p.eyes ? ['kk', 'ee'] : ['..', 'kk']]]) q.stamp([x, 1.3, 2.9], r, { k: ['ink', 0], e: [eye, 5] }, { dx: -1, dy: -1 });
  });
};
const tail = (f, pts, ramp) => { const { s, j, p } = f, q = p.sway; s.part(ramp).tube(pts.map(([x, y, z, r], i) => [j.hips[0] + x + q * i * 0.4, Math.max(1.4, j.hips[1] + y), j.hips[2] + z, r]), { seg: 8 }); };
const claws = (f, ramp = 'bone') => { const { s, j } = f; for (const h of [j.hR, j.hL]) for (const d of [-0.9, 0, 0.9]) s.part(ramp, { line: false }).limb(V.add(h, [d, -0.5, 1]), 0.5, V.add(h, [d * 1.5, -1.8, 2.6]), 0.1); };
const hide = (f, ramp, { belly = null, legRamp = ramp } = {}) => { w.legs(f, legRamp, { boot: legRamp, high: 0.2, loose: 0.2 }); w.torso(f, ramp, { belt: null, puff: 0.35, center: belly }); w.arms(f, ramp, { bare: ramp, glove: ramp, big: 1.35, wide: 1.1 }); };
const talons = (f) => { const { s, j } = f; for (const [k, a] of [[j.kR, j.fR], [j.kL, j.fL]]) { s.part('ochre').limb(V.lerp(k, a, 0.4), 1.1, a, 0.8); for (const d of [-1, 0, 1]) s.limb(a, 0.7, V.add(a, [d * 1.5, -0.9, 2.6]), 0.4); } };
const birdman = (main, tip, { head = main, hood = null, armor = null, weapon, crest = null } = {}) => ({ kin: 'flier', style: 'spear', skin: 'tan', floats: 3.4, dress(f) { w.legs(f, main, { boot: main, high: 0.3, loose: 0.5 }); talons(f); w.torso(f, main, { belt: 'leather', puff: 0.2 }); if (armor) { w.torso(f, armor, { metal: true }); } w.skirt(f, 'team', { len: 6, flare: 1.2, hem: 'trim' }); w.arms(f, 'tan', { bare: 'tan', cuff: 'leather', pauldron: armor }); wing(f, main, { span: 19, open: 0.75, tips: tip }); beastHead(f, head, { beak: 'sulphur', ears: null, crest: crest || head }); void hood; weapon(f); } });
const angelic = ({ robe = 'white', female = true, hair = 'blond', wingRamp = 'white', tips = null, pairs = 1, armor = null, weapon, build, crown = 0, len = 15 }) => ({ kin: 'flier', style: 'staff', female, skin: 'fair', hair, floats: 4, build, dress(f) {
  w.shoes(f, 'gold'); w.robe(f, robe, { hem: 'team', belt: 'gold', flare: 2.6, len }); if (armor) w.torso(f, armor, { metal: true }); w.arms(f, 'fair', { bare: armor ? 'white' : 'fair', cuff: 'gold', armor: armor || null, pauldron: armor }); w.face(f); w.hair(f, hair, 'long', 0.8);
  wing(f, wingRamp, { span: 18, open: 0.85, tips }); if (pairs > 1) wing(f, wingRamp, { span: 13, open: 0.25, tips, high: -1 }); if (pairs > 2) wing(f, wingRamp, { span: 14, open: 1, tips, high: 6 }); if (crown) w.circlet(f, 'gold', 'light', crown);
  w.headAt(f, (s) => s.part('light', { glow: 0.8, soft: true, line: false }).tube(Array.from({ length: 17 }, (_, i) => [sin((i / 16) * TAU) * 3.4, 7.6, cos((i / 16) * TAU) * 3.4 - 0.6, 0.4]), { seg: 5 })); weapon(f);
} });
const fiend = (ramp, { big = 1, hornRamp = 'bone', wingRamp = ramp, small = false, weapon = null, cloth = 'team', eye = 'gold', plateRamp = null } = {}) => ({ kin: 'flier', style: weapon ? 'spear' : 'hands', skin: ramp, floats: small ? 5 : 2, build: small ? { hip: 9.5, torso: 7.5, sh: 4, up: 4.6, fore: 4.4, thigh: 5, shin: 5, bulk: 0.78, head: 1.12, neck: 1.2 } : { bulk: 1.12 * big, sh: 5.8 * big }, dress(f) {
  hide(f, ramp); claws(f, 'iron'); w.skirt(f, cloth, { len: small ? 3.4 : 6.4, flare: 1.2, folds: 7, deep: 0.16 }); tail(f, [[0, -1, -2, 1.3], [0, -6, -6, 1], [1, -9, -10, 0.8], [2, -6, -14, 0.6], [2, -3, -15.5, 0.1]], ramp); if (plateRamp) { w.torso(f, plateRamp, { metal: true }); w.arms(f, ramp, { bare: ramp, armor: plateRamp, pauldron: plateRamp, big: 1.3 }); }
  wing(f, wingRamp, { bat: true, span: small ? 12 : 20 * big, high: small ? 1 : 4, tips: ramp }); beastHead(f, ramp, { snout: small ? 1.4 : 2, ears: small ? 'up' : null, horns: hornRamp, eye, tusk: !small }); weapon?.(f);
} });
const sprite = ({ ramp, hair, wingRamp, tips, size = 1, style = 'long', wand = 'light', cloth = ramp }) => ({ kin: 'flier', style: 'hands', female: true, skin: 'fair', hair, floats: 11, build: { hip: 9.6 * size, torso: 6.6 * size, sh: 3 * size, up: 4 * size, fore: 3.8 * size, thigh: 5 * size, shin: 4.8 * size, bulk: 0.62, head: 0.8, neck: 1.5, hipW: 1.7 }, dress(f) {
  w.legs(f, 'fair', { bare: 'fair', boot: ramp, high: 0.35 }); w.torso(f, cloth, { low: 'fair', belt: null }); w.skirt(f, cloth, { len: 5, flare: 2, folds: 6, deep: 0.22, top: 1.4 }); w.arms(f, 'fair', { bare: 'fair', cuff: 'trim' }); w.face(f); w.hair(f, hair, style, 0.7);
  const { p } = f, flap = p.anim === 'idle' ? [0, 0.3, 0, -0.3][p.key] : p.sway * 0.2;
  w.trunk(f, (s, T) => { for (const d of [-1, 1]) { s.push().move(d * 0.8, T - 1.4, -2).rot('y', d * (0.5 + flap)); for (const [a, L, W, m] of [[0.75, 12 * size, 3, wingRamp], [-0.35, 8 * size, 2.4, tips || wingRamp]]) { const pts = Array.from({ length: 10 }, (_, i) => { const t = (i / 9) * TAU, u = (1 - cos(t)) / 2 * L, v = sin(t) * W * (0.5 + u / L); return [d * (u * cos(a) - v * sin(a)), u * sin(a) + v * cos(a)]; }); s.part(m, { bias: 0.16 }).plate(pts, { thick: 0.2 }); } s.pop(); } });
  const { s, j } = f, q = V.add(j.hR, j.dir([0, 1.4, 1.4])); s.part(wand, { glow: 0.9, soft: true }).ball(...q, 1.1);
} });
/** A fish from the waist down, with the tail curling on the ground. */
const merfolk = ({ scale, hair, cloth, crown, weapon }) => ({ kin: 'water', style: 'spear', female: true, skin: 'fair', hair, dress(f) {
  const { s, j, p } = f, h = j.hips, q = p.sway; s.part(scale).tube([[h[0], h[1] + 3, h[2], 3.4, 2.8], [h[0], h[1] - 1, h[2], 4.2, 3.7], [h[0] + 0.4, 9, h[2] - 0.6, 3.9, 3.5], [h[0] + 1, 4, h[2] - 1.6, 3.2, 3], [h[0] + 0.6, 2.4, h[2] - 6, 2.6, 2.3], [h[0] - 1.4, 3, h[2] - 10.5, 1.8], [h[0] - 1 + q, 6.4, h[2] - 13.4, 1.1]], { seg: 14 });
  const e = [h[0] - 1 + q, 6.4, h[2] - 13.4]; for (const d of [-1, 1]) s.part(scale, { bias: 0.12 }).fan([e, V.add(e, [d * 3, 2.4, -1]), V.add(e, [d * 6, 6.6, -2.6]), V.add(e, [d * 1.4, 5, -1.8])]);
  for (let i = 0; i < 14; i++) s.dot([h[0] + sin(i * 2.1) * 3.2, 4 + ((i * 5) % 12), h[2] + 3], scale, i % 2 ? 5 : 2, { over: 2 });
  w.torso(f, 'fair', { belt: 'gold', low: null }); w.torso(f, cloth, { low: 'fair', belt: null, puff: 0.05 }); w.arms(f, 'fair', { bare: 'fair', cuff: 'gold' }); w.face(f); w.hair(f, hair, 'long', 1.1); if (crown) w.circlet(f, 'gold', 'coral', crown); else w.circlet(f, 'team', null); weapon(f);
} });
/** A lantern-headed scarecrow; the carved gourd is lit from inside. */
const gourd = (ramp, glow, { k = 1, cloak = 'umber' } = {}) => ({ kin: 'undead', style: 'hands', skin: ramp, floats: 0, build: { hip: 12, thigh: 6.2, shin: 6, torso: 9, bulk: 0.8, sh: 4.4, head: 1.45 * k, neck: 0.6 }, dress(f) {
  w.legs(f, 'umber', { boot: 'umber' }); w.robe(f, cloak, { flare: 2, len: 10, belt: 'leather', deep: 0.16 }); w.arms(f, cloak, { sleeve: 1.4 }); w.cape(f, 'team', { len: 17, rag: 3 }); for (const h of [f.j.hR, f.j.hL]) for (const d of [-1, 0, 1]) f.s.part('tawny', { line: false }).limb(h, 0.5, V.add(h, [d * 1.4, -2.4, 1.4]), 0.15);
  w.headAt(f, (s) => { s.part(ramp); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; s.ball(sin(a) * 2.4, 0, cos(a) * 2.4, 2.3, 3.7, 2.3); } s.part('olive').tube([[0, 3, 0, 1], [0.4, 5.2, -0.4, 0.8], [1.8, 6.4, -0.6, 0.5]], { seg: 6 }); s.part('forest').ball(-1.6, 3.6, 0.4, 2, 0.5, 1.4); if (s.faces([0, 0, 1], 0.05)) { const key = { k: ['ink', 1], g: [glow, 4], y: [glow, 5] }; s.stamp([-2.4, 0.9, 3.6], ['g....', 'gg...', 'gyyg.', 'gyyyg', 'ggggg'], key, { dx: -2, dy: -3, over: 3 }).stamp([1.6, 0.9, 4], ['....g', '..gg', '.gyyg', 'gyyyg', 'ggggg'], key, { dx: -2, dy: -3, over: 3 }).stamp([-0.3, -1.8, 4.2], ['g...g...g', 'gyg.g.gyg', 'ggyygyygg', '.gggyggg.', '...ggg...'], key, { dx: -4, dy: -1, over: 3 }); } });
} });
// The big people stand on the same skeleton, thicker and drawn larger.
const giantBuild = { bulk: 1.5, sh: 7.4, up: 7, fore: 6.8, torso: 12, hip: 15.5, thigh: 7.8, shin: 7.6, head: 0.92, neck: 1.6, hipW: 3.4 };
const giantKind = ({ skin, hair, cloth, fur = 'fur', weapon, armor = null, beard = true, aura = null, crown = 0 }) => ({ kin: 'giant', large: true, scale: 2.05, style: 'great', skin, hair, build: giantBuild, dress(f) {
  w.legs(f, skin, { bare: armor ? null : skin, boot: fur, high: 0.55, armor }); w.torso(f, skin, { belt: 'umber' }); if (armor) w.torso(f, armor, { metal: true, belt: 'gold' }); w.skirt(f, cloth, { len: 7, flare: 1.8, folds: 7, deep: 0.16, puff: 0.8 }); w.arms(f, skin, { bare: skin, armor: armor || null, cuff: armor ? null : 'leather', pauldron: armor, big: 1.3 });
  if (!armor) w.trunk(f, (s, T) => s.part(fur).tube([[6.4, T - 0.4, 0, 1.8], [2, T - 4, 4.6, 2, 0.8], [-4.6, 1.8, 4, 1.8, 0.8]], { seg: 8 })); else w.cape(f, 'team', { len: 22, hem: 'gold' });
  w.face(f, { look: 'fierce', beard: beard ? hair : null, long: beard ? 1.6 : 0, eye: aura || 'ink' }); w.hair(f, hair, 'wild'); if (crown) w.circlet(f, 'gold', 'fire', crown); if (aura) for (const [x, y, z] of [[-5, 1, 0], [5, 0, -1], [0, 4, -4]]) w.trunk(f, (s, T) => s.part(aura, { line: false, bias: 0.2 }).limb([x, T + y - 2, z], 1.7, [x * 1.3, T + y + 3, z - 1], 0.2)); weapon(f);
} });
const club = (f) => w.inHand(f, 'R', (s) => { s.part('wood').tube([[0, -5, 0, 1], [0, 2, 0, 1.1], [0.3, 9, 0, 2], [0, 15, 0, 2.7], [0, 17.4, 0, 1.6]], { seg: 9 }); for (const [a, y] of [[0, 11], [2, 13], [4, 12], [1, 15.4], [3.4, 15]]) s.part('iron', { metal: true }).limb([sin(a) * 2, y, cos(a) * 2], 0.7, [sin(a) * 4, y + 0.6, cos(a) * 4], 0.1); });
/** A figure of blocks, with light in the joints. */
const golem = (ramp, { metal = false, eye = 'fire', moss = null, rivets = false } = {}) => ({ kin: 'giant', large: true, scale: 2.05, style: 'fist', skin: ramp, build: { ...giantBuild, sh: 7.8, hip: 13.5, thigh: 7, shin: 6.6, up: 7.4, fore: 7.4, torso: 12.5 }, dress(f) {
  const { s, j } = f, o = { metal }, slab = (a, b, r0, r1, face) => { s.push().along(a, b, face || [0, 0, 1]); const L = V.len(V.sub(b, a)), sq = (y, r) => [[-r, y, r * 0.9], [0, y, r * 1.08], [r, y, r * 0.9], [r, y, -r * 0.9], [0, y, -r], [-r, y, -r * 0.9]]; s.part(ramp, o).mesh([sq(-0.5, 0.1), sq(-0.5, r0 * 0.85), sq(L * 0.2, r0), sq(L * 0.8, r1), sq(L + 0.4, r1 * 0.85), sq(L + 0.4, 0.1)], { flat: true }); s.pop(); };
  for (const [h, k, a] of [[j.hipR, j.kR, j.fR], [j.hipL, j.kL, j.fL]]) { s.part(eye, { line: false, bias: 0.1 }).ball(...k, 1.8); slab(V.lerp(h, k, -0.1), V.lerp(h, k, 0.8), 3.2, 2.9); slab(V.lerp(k, a, 0.15), V.lerp(k, a, 0.95), 2.8, 3.5); s.part(ramp, o).limb(V.add(a, [0, 0, -1]), 2.6, V.add(a, [0, -0.2, 3]), 2.2); }
  w.trunk(f, (q, T) => { q.part(ramp, o).loft([{ y: T + 1.6, rx: 0.2 }, { y: T + 1.4, rx: 5, rz: 4 }, { y: T - 2, rx: 9, rz: 5.6 }, { y: T * 0.5, rx: 7.6, rz: 5.4 }], { sq: 5, seg: 16, flat: true }); q.part(ramp, { ...o, bias: -0.06 }).loft([{ y: T * 0.5, rx: 5.4, rz: 4.2 }, { y: 0, rx: 5.6, rz: 4.4 }, { y: -2, rx: 4, rz: 3.4 }], { sq: 5, seg: 16, flat: true }); q.part('team', { bias: 0.12, line: false }).plate([[-2, T - 3], [0, T - 1.4], [2, T - 3], [0, T - 7.4]], { thick: 12.4 }); q.part(eye, { glow: 0.72, line: false }).plate([[-0.8, T - 3.4], [0, T - 2.6], [0.8, T - 3.4], [0, T - 5.4]], { thick: 13 }); if (moss) for (const [x, z] of [[-6, 1], [5, -2], [-2, -4]]) q.part(moss, { line: false }).ball(x, T - 0.6, z, 2.6, 0.9, 2); if (rivets) for (const x of [-6, -3, 3, 6]) q.part('trim', { metal: true }).ball(x, T - 2.4, 5.5, 0.6); });
  for (const [a, e, h] of [[j.shR, j.eR, j.hR], [j.shL, j.eL, j.hL]]) { s.part(eye, { line: false, bias: 0.1 }).ball(...e, 1.7); s.part(ramp, o).ball(...V.add(a, [0, 0.4, 0]), 3.7, 3.3, 3.5, 7); slab(V.lerp(a, e, 0.2), V.lerp(a, e, 0.9), 2.5, 2.3); slab(V.lerp(e, h, 0.1), V.lerp(e, h, 0.8), 2.6, 3.2); s.part(ramp, { ...o, bias: 0.05 }).ball(...h, 3.3, 3, 3.3, 7); }
  w.headAt(f, (q) => { q.part(ramp, { ...o, bias: 0.05 }).loft([{ y: 3.6, rx: 0.2 }, { y: 3.4, rx: 2.8, rz: 3 }, { y: 1, rx: 3.7, rz: 3.8 }, { y: -3.4, rx: 3, rz: 3.4 }], { sq: 5, seg: 16, flat: true }); if (q.faces([0, 0, 1], 0.05) && f.p.eyes) q.stamp([-1.4, 0.2, 3.7], ['kkkk', 'keek'], { k: ['ink', 0], e: [eye, 5] }, { dx: -2, dy: -1 }).stamp([1.6, 0.2, 3.6], ['kkk', 'eek'], { k: ['ink', 0], e: [eye, 5] }, { dx: -1, dy: -1 }); });
} });
const changer = (ramp, belly, o) => ({ style: 'fist', kin: 'tamer', skin: ramp, build: { bulk: 1.18, sh: 6.2, torso: 11.6, up: 6.8, fore: 6.8 }, dress(f) { hide(f, ramp, { belly }); claws(f); w.skirt(f, 'team', { len: 5.6, flare: 1, folds: 7, deep: 0.18 }); beastHead(f, ramp, { muzzle: belly, ...o }); tail(f, [[0, -1, -3, 1.4], [0, -5, -7, 1.7], [1, -9, -9, 1.4], [2, -11, -12, 0.3]], ramp); if (o.stripes) w.trunk(f, (s, T) => { for (let i = 0; i < 5; i++) for (const d of [-1, 1]) s.stroke([[d * 6, 2 + i * 2, 0.4], [d * 4.6, 2.8 + i * 2, d * 1 - 3.4]], 'ink', 1, { over: 1 }); }); } });

export const FOLK = {
  hawkman: birdman('tawny', 'umber', { head: 'cream', crest: 'tawny', weapon: (f) => w.spear(f, { len: 16 }) }),
  eagleman: birdman('white', 'ochre', { head: 'white', armor: 'gold', weapon: (f) => w.spear(f, { len: 19, tip: 6, wide: 1.9, ramp: 'gold', flag: 'team' }) }),
  crowman: birdman('charcoal', 'raven', { head: 'charcoal', armor: 'iron', weapon: (f) => w.spear(f, { len: 18, prongs: true, ramp: 'iron' }) }),
  angel: angelic({ weapon: (f) => w.staff(f, { len: 9, ramp: 'gold', thick: 0.5, head: (s, y) => s.part('light', { bias: 0.2 }).ball(0, y + 1.2, 0, 1.3) }) }),
  cherub: angelic({ robe: 'cream', hair: 'auburn', tips: 'azure', armor: 'steel', weapon: (f) => w.sword(f, { len: 13, ramp: 'light', hilt: 'gold' }) }),
  seraph: angelic({ robe: 'white', hair: 'silver', wingRamp: 'white', tips: 'gold', pairs: 3, armor: 'gold', crown: 2, weapon: (f) => w.sword(f, { len: 17, wide: 1.4, ramp: 'fire', hilt: 'gold' }) }),
  imp: fiend('wine', { small: true, hornRamp: 'charcoal', cloth: 'umber', weapon: (f) => w.spear(f, { len: 10, back: 6, prongs: true, tip: 3 }) }),
  demon: fiend('crimson', { wingRamp: 'wine', weapon: (f) => w.spear(f, { len: 17, prongs: true, ramp: 'iron' }), eye: 'sulphur' }),
  devil: fiend('slate', { wingRamp: 'charcoal', big: 1.1, hornRamp: 'gold', plateRamp: 'iron', eye: 'fire', weapon: (f) => scythe(f) }),
  fairy: sprite({ ramp: 'forest', cloth: 'forest', hair: 'blond', wingRamp: 'spirit', size: 0.92 }), pixie: sprite({ ramp: 'coral', cloth: 'coral', hair: 'auburn', wingRamp: 'light', tips: 'coral', size: 1.04, style: 'tail', wand: 'fire' }), sylph: sprite({ ramp: 'azure', cloth: 'white', hair: 'silver', wingRamp: 'frost', tips: 'violet', size: 1.18, wand: 'storm' }),
  mermaid: merfolk({ scale: 'teal', hair: 'forest', cloth: 'coral', weapon: (f) => w.spear(f, { len: 15 }) }), nixie: merfolk({ scale: 'violet', hair: 'azure', cloth: 'gold', crown: 2.2, weapon: (f) => w.spear(f, { len: 18, prongs: true, ramp: 'gold' }) }),
  squash_head: gourd('fire', 'light', {}), great_squash_head: gourd('venom', 'fire', { k: 1.16, cloak: 'charcoal' }),
  werewolf: changer('slate', 'white', { snout: 4, mane: 'slate', eye: 'gold' }), weretiger: changer('ochre', 'cream', { snout: 2.6, ears: 'round', eye: 'venom', stripes: true }),
  giant: giantKind({ skin: 'tan', hair: 'chestnut', cloth: 'team', weapon: club }), fire_giant: giantKind({ skin: 'scarlet', hair: 'fire', cloth: 'charcoal', aura: 'fire', weapon: (f) => w.axe(f, { len: 13, ramp: 'bronze', double: true, big: 1.2 }) }), ice_giant: giantKind({ skin: 'cobalt', hair: 'white', cloth: 'white', fur: 'white', aura: 'frost', weapon: (f) => w.hammer(f, { len: 13, ramp: 'frost', k: 1.4 }) }), titan: giantKind({ skin: 'ashen', hair: 'silver', cloth: 'team', armor: 'gold', crown: 2.4, weapon: (f) => w.sword(f, { len: 20, wide: 2.2, hilt: 'gold', guard: 4, grip: 4 }) }),
  golem: golem('ember', { eye: 'light', moss: 'forest' }), rock_golem: golem('rock', { eye: 'frost', moss: 'leaf' }), iron_golem: golem('iron', { metal: true, eye: 'fire', rivets: true }),
};
function scythe(f) { w.inHand(f, 'R', (s) => { s.part('umber').limb([0, -9, 0], 0.7, [0, 16, 0], 0.7); s.part('steel', { bias: 0.1, min: 3 }).tube([[0, 15.4, 0, 1.2, 0.3], [4, 16.6, 0, 1.6, 0.3], [8, 15.4, 0, 1.4, 0.3], [11.4, 11.4, 0, 0.1]], { seg: 6 }); }); }

// --- On four legs, or none --------------------------------------------------------------------------------------------
/** What a beast's body does: moved ahead, lifted, reared, neck out, jaw open, wings up. */
function move(anim, key) {
  const b = { z: 0, y: 0, rear: 0, neck: 0, jaw: 0, flap: 0, legs: null, sway: 0, roll: 0, fall: 0, eyes: 1, breath: 0 };
  if (anim === 'idle') return { ...b, breath: [0, 0.4, 0.8, 0.4][key], sway: [-0.6, 0, 0.6, 0][key], flap: [0, 0.12, 0.2, 0.1][key] };
  if (anim === 'walk') { const a = (key / 6) * TAU; return { ...b, legs: a, y: Math.abs(sin(a)) * 0.8, sway: sin(a), flap: 0.2 * sin(a) }; }
  if (anim === 'attack') return { ...b, ...[{ z: -1, neck: -0.2, y: -0.6 }, { z: -3, neck: -0.7, rear: -0.14, flap: 0.6, y: 0.4 }, { z: -4, neck: -1, rear: -0.24, flap: 1, jaw: 0.4, y: 1 }, { z: 4, neck: 0.7, rear: 0.06, jaw: 1, flap: -0.2 }, { z: 9, neck: 1, rear: 0.12, jaw: 0.6, flap: -0.6 }, { z: 8.5, neck: 0.9, rear: 0.12, jaw: 0.1, flap: -0.5 }, { z: 4, neck: 0.3, flap: -0.1 }, { z: 1 }][key], sway: [0, -1, -1.4, 1, 1.6, 1, 0.4, 0][key] };
  if (anim === 'cast') return { ...b, ...[{ neck: -0.2 }, { neck: -0.6, rear: -0.1, flap: 0.5, jaw: 0.2 }, { neck: -1, rear: -0.2, flap: 1, jaw: 0.5 }, { neck: 0.8, jaw: 1.2, z: 2, flap: 0.3, blow: 1 }, { neck: 0.2 }][key] };
  if (anim === 'hurt') return { ...b, ...[{ z: -4, rear: -0.16, neck: -0.8, jaw: 0.8, roll: 0.1 }, { z: -3, neck: -0.5, roll: 0.05, jaw: 0.3 }, { z: -1, neck: -0.1 }][key], eyes: key > 1 ? 1 : 0 };
  return { ...b, eyes: 0, ...[{ y: -3, neck: 0.4, jaw: 0.5 }, { y: -6, neck: 0.8, roll: 0.35, jaw: 0.3 }, { fall: 0.7, neck: 1, flap: -0.9, jaw: 0.3 }, { fall: 1, neck: 1.1, flap: -1.35, jaw: 0.1 }][key] };
}
const foot = (p, i) => { if (p.legs === null) return [p.fall * (i < 2 ? 5 : -2), p.fall * (p.drop || 9)]; const a = p.legs + [0, Math.PI, Math.PI, 0][i]; return [sin(a) * 4, Math.max(0, cos(a)) * 2.6]; };
function leg(s, ramp, hip, ft, r, back, paw = ramp, claw = 'bone') {
  const mid = V.add(V.lerp(hip, ft, 0.48), [0, 1, back ? 2.4 : -1.6]), low = V.add(V.lerp(mid, ft, 0.62), [0, 0.4, back ? -1.9 : 0.4]);
  s.part(ramp).limb(hip, r * 1.35, mid, r * 0.85); s.part(ramp).limb(mid, r * 0.85, low, r * 0.58).limb(low, r * 0.6, V.add(ft, [0, 1, 0]), r * 0.62); s.part(paw).limb(V.add(ft, [0, 0.9, -0.3]), r * 0.72, V.add(ft, [0, 0.7, 2.2]), r * 0.62); if (claw) for (const d of [-1, 0, 1]) s.part(claw, { line: false }).limb(V.add(ft, [d * r * 0.42, 0.7, 2.6]), 0.55, V.add(ft, [d * r * 0.5, 0.1, 4.2]), 0.12);
}
/** A leather wing from a shoulder. `up` 1 raised, -1 drooping. */
function batWing(s, root, d, span, ramp, bone, up, torn = false) {
  const a = 0.55 + up * 0.5, X = (x, y, z) => V.add(root, [d * (x * cos(a * 0.4)), y, z]), elbow = X(span * 0.34, span * (0.3 + up * 0.22), -2), hand = X(span * 0.52, span * (0.62 + up * 0.36), -3), tips = [[1.06, 0.42 + up * 0.5, -6], [1.02, 0.02 + up * 0.36, -8], [0.76, -0.2 + up * 0.18, -9], [0.4, -0.24, -9]].map(([x, y, z]) => X(span * x, span * y, z));
  for (let i = 0; i < 3; i++) { const m = V.lerp(V.lerp(tips[i], tips[i + 1], 0.5), hand, torn ? 0.42 : 0.2); s.part(ramp, { bias: 0.06 - i * 0.05, line: i === 0 }).fan([hand, tips[i], m, tips[i + 1]]); }
  s.part(ramp, { bias: -0.1, line: false }).fan([hand, tips[3], V.lerp(root, tips[3], 0.4), root, elbow]); s.part(bone).limb(root, 1.7, elbow, 1.3).limb(elbow, 1.3, hand, 1).limb(hand, 0.8, V.add(hand, [d * 0.6, 2.8, 0.6]), 0.1); for (const t of tips) s.part(bone).limb(hand, 0.75, t, 0.25);
}
function featherWing(s, root, d, span, ramp, tips, up) {
  const a0 = 0.5 + up * 0.7; for (let r = 0; r < 3; r++) { const n = 9 - r * 2; for (let i = 0; i < n; i++) { const t = i / (n - 1), q = V.add(root, [d * t * span * 0.5, sin(a0) * t * span * 0.5 + (2 - r) * 0.3, -1 - t * 2 + r * 0.7]), a = -1.7 + (1.5 + up * 0.7) * t ** 1.2, L = span * (0.42 + 0.32 * t) * [1, 0.72, 0.46][r]; s.part(r === 0 && tips ? tips : ramp, { bias: r * 0.06 }).limb(q, 1.7, V.add(q, [d * cos(a) * L, sin(a) * L, -L * 0.3]), 0.6, { flat: 0.4, seg: 7 }); } }
  s.part(ramp, { bias: 0.1 }).tube([[...root, 2.2], [...V.add(root, [d * span * 0.25, sin(a0) * span * 0.27, -1]), 2], [...V.add(root, [d * span * 0.52, sin(a0) * span * 0.54, -3]), 1.2]], { seg: 8 });
}
/** A dying beast sinks where it stands: the body comes down by `h` and the legs fold under it. */
const lay = (s, p, h) => { p.drop = h; if (p.fall) s.move(0, -h * p.fall, 0).rot('z', 0.16 * p.fall); };
/** Eyes of a beast's head frame. */
const eyes = (s, p, x, y, z, eye, big = 1) => { for (const d of [-1, 1]) if (s.faces([d * 0.9, 0.2, 0.6], 0.12)) s.stamp([d * x, y, z], p.eyes ? (big > 1 ? ['kkkk', 'kee.', '.kk.'] : ['kkk', 'kek']) : ['...', 'kkk'], { k: ['ink', 0], e: [eye, 5] }, { dx: -1, dy: -1, over: 1.6 }); };
const breathe = (s, from, dir, ramp, k) => { for (let i = 0; i < 34; i++) { const t = i / 33, a = i * 2.4, q = V.add(from, V.mul(dir, 1 + t * 20)), w = (0.4 + t * 3.6) * k; s.part(ramp, { glow: t < 0.35 ? 0.99 : (i % 3 ? 0.8 : t < 0.7 ? 0.95 : 0.6), soft: true, line: false }).ball(q[0] + cos(a) * w * ((i * 7) % 5) / 5, q[1] + sin(a) * w * ((i * 7) % 5) / 5, q[2], (0.5 + (1 - Math.abs(t - 0.55)) * 1.3 * ((i % 4) + 2) / 5) * k, undefined, undefined, 7); } };

function dragon(o) {
  const { ramp, belly = 'cream', horn = 'bone', wingRamp = ramp, eye = 'gold', k = 1, spikes = horn, horns = 1, breath = 'fire', bones = false, frill = null, bulk = 1 } = o;
  return { kin: 'dragon', large: true, scale: 1.8 * k, draw(s, p) {
    s.move(0, p.y, p.z); lay(s, p, 8.6); s.move(0, 17, 0).rot('x', p.rear).move(0, -17, 0).rot('z', p.roll);
    const br = 1 + p.breath * 0.03, B = bulk; s.part(ramp).tube([[1 + p.sway * 3, 3.4, -36, 0.4], [3 + p.sway * 2, 2.8, -30, 1.4], [3.6 + p.sway, 4, -23, 2.5], [1.6, 8, -17, 3.9], [0, 13, -11, 6.2 * B, 6.4 * B], [0, 14.4, -3, 7.2 * B * br, 7 * B * br], [0, 16.4, 5, 6.6 * B * br, 6.6 * B], [0, 19, 10.4, 4.8 * B, 5]], { seg: 16, face: [1, 0, 0], paint: (i, j) => (j >= 10 && j <= 13 && i > 2 ? belly : null) });
    for (const [i, x] of [[0, -1], [1, 1]]) { const f = foot(p, i), h = foot(p, i + 2); leg(s, ramp, [x * 5 * B, 13, -9], [x * 7.4, h[1], -8 + h[0]], 3.3, true); leg(s, ramp, [x * 5 * B, 14.6, 6], [x * 6.4, f[1], 8.4 + f[0]], 2.7, false); }
    for (const d of [-1, 1]) batWing(s, [d * 3.6, 21, 2], d, 27, wingRamp, bones ? 'bone' : ramp, 0.15 + p.flap * 0.8, bones);
    // The neck is an S that straightens when it strikes.
    const n = p.neck, hd = [p.sway * 0.8, 36 - Math.max(0, n) * 11 + Math.min(0, n) * -2 - p.fall * 11, 14 + n * 9], neck = [[0, 18.4, 9.4, 4.8 * B], [0, 23.4, 13.8 + n * 2, 3.8], [p.sway * 0.4, 29.4 - Math.max(0, n) * 5 - p.fall * 8, 13 + n * 5, 3.1], [hd[0], hd[1] - 1.4, hd[2] - 1.6, 2.8]];
    s.part(ramp).tube(neck, { seg: 14, face: [1, 0, 0], paint: (i, j) => (j >= 9 && j <= 12 ? belly : null) });
    const back = [[0, 5.6, -26], [0, 9.6, -20], [0, 15.6, -15], [0, 20.4, -8], [0, 21.4, -1], [0, 24, 6], [0, 27.4, 10.4 + n * 2], [0, 32 - Math.max(0, n) * 5, 9.8 + n * 5]]; if (spikes) back.forEach((q, i) => s.part(spikes).limb(q, 1.1, V.add(q, [0, 3 + (i > 3 ? 1 : 0), -2]), 0.1, { flat: 0.6 }));
    if (bones) for (let i = 0; i < 5; i++) for (const d of [-1, 1]) s.part('bone').tube([[d * 2, 21 - i * 0.6, 3 - i * 3, 0.8], [d * 7.6, 16.4, 3 - i * 3, 0.9], [d * 5, 9.4, 4 - i * 3, 0.5]], { seg: 6 });
    s.push().move(...hd).rot('x', 0.34 + n * 0.12).rot('y', p.sway * 0.12);
    s.part(ramp).ball(0, 0.6, 0, 3.7, 3.4, 4).tube([[0, 0.2, 1.4, 3.1, 2.4], [0, -0.4, 5, 2.4, 1.7], [0, -0.7, 8.6, 1.8, 1.3], [0, -0.8, 9.8, 0.4]], { seg: 12 }).ball(-1, 0.4, 8.6, 0.8).ball(1, 0.4, 8.6, 0.8).ball(-2.2, 2.2, 2, 1.3, 1, 1.7).ball(2.2, 2.2, 2, 1.3, 1, 1.7);
    s.part(belly === 'cream' ? ramp : belly, { bias: -0.05 }).push().move(0, -1.6, 0).rot('x', 0.1 + p.jaw * 0.5).tube([[0, -0.4, 0, 2.4, 1.3], [0, -0.6, 4.6, 1.8, 0.9], [0, -0.4, 8.2, 1, 0.6], [0, -0.3, 8.8, 0.2]], { seg: 10 }).pop(); if (p.jaw > 0.3) s.part('blood', { line: false }).tube([[0, -1.8, 1, 1.6, 0.6], [0, -2 - p.jaw * 1.4, 6, 0.9, 0.4]], { seg: 6 });
    for (const d of [-1, 1]) { for (const z of [4.4, 6.2, 8]) s.part('bone', { line: false }).limb([d * 1.7, -1.4, z], 0.5, [d * 1.7, -2.7, z], 0.1); for (let i = 0; i < horns; i++) s.part(horn).tube([[d * (2 + i * 0.7), 2.8 - i * 1.6, -1.6, 1.3 - i * 0.2], [d * (3.4 + i), 5 - i * 2, -5, 1], [d * (3.6 + i * 1.3), 7.6 - i * 2.4, -8.6 + i, 0.15]], { seg: 8 }); if (frill) s.part(frill).fan([[d * 3, 1, -1], [d * 6.4, 4.6, -4], [d * 7, 0.6, -5], [d * 5, -3.4, -4]]); }
    eyes(s, p, 2.9, 1.7, 3, eye, 2); if (p.blow) breathe(s, [0, -2, 9], [0, -0.24, 1], breath, 1); s.pop();
  } };
}
/** Two legs and wings: `head` 'drake' or 'cock'. */
function wyvernKind({ ramp, belly, wingRamp = ramp, k = 1, cock = false, horn = 'bone', tailEnd = 'spade', breath = 'venom', eye = 'gold' }) {
  return { kin: 'dragon', large: true, scale: 1.72 * k, floats: cock ? 0 : 5, draw(s, p) {
    s.move(0, p.y, p.z); lay(s, p, 8); s.move(0, 14, 0).rot('x', p.rear - 0.12).move(0, -14, 0);
    const q = p.sway; s.part(cock ? 'jade' : ramp).tube([[q * 3, 9, -33, 0.5], [2 + q * 2, 4.6, -27, 1.4], [2.4 + q, 4.4, -20, 2.2], [1, 8.4, -13, 3.4], [0, 13, -6.6, 5.2]], { seg: 12, face: [1, 0, 0] }); if (tailEnd === 'spade') s.part(horn).fan([[q * 3, 9, -32], [q * 3 - 3, 12, -35], [q * 3, 14, -40], [q * 3 + 3, 12, -35]]);
    s.part(ramp).tube([[0, 11.6, -8.4, 4.6], [0, 14, -3, 6.8, 7], [0, 18, 3, 6.2, 6.4], [0, 22, 6.4, 4]], { seg: 16, face: [1, 0, 0], paint: (i, j) => (j >= 9 && j <= 14 ? belly : null) });
    for (const [i, x] of [[0, -1], [1, 1]]) { const f = foot(p, i); leg(s, cock ? 'ochre' : ramp, [x * 4.4, 11, -1], [x * 5.2, f[1], 1 + f[0]], cock ? 2 : 2.7, true, cock ? 'ochre' : ramp, cock ? 'umber' : 'bone'); if (cock) s.part(ramp).ball(x * 4.4, 10.6, 0, 3, 4, 3.4); }
    for (const d of [-1, 1]) (cock ? featherWing(s, [d * 4.6, 21, 0], d, 24, wingRamp, 'jade', p.flap * 0.6 + 0.1) : batWing(s, [d * 3.6, 21.6, 2], d, 31, wingRamp, ramp, 0.3 + p.flap * 0.8));
    const n = p.neck, hd = [q * 0.6, 34 - Math.max(0, n) * 11 - p.fall * 10, 10 + n * 9]; s.part(ramp).tube([[0, 20, 5, 4.6], [0, 26, 9 + n * 3, 3.2], [hd[0], hd[1] - 1.4, hd[2] - 1.4, 2.6]], { seg: 12, face: [1, 0, 0], paint: (i, j) => (j >= 8 && j <= 11 ? belly : null) });
    if (cock) for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; s.part(ramp, { bias: 0.05 }).limb([sin(a) * 2.4, 27 - Math.max(0, n) * 4, 9 + n * 4 + cos(a) * 2], 1.6, [sin(a) * 4.8, 21.6, 7 + n * 2 + cos(a) * 4.6], 0.3); }
    s.push().move(...hd).rot('x', 0.26 + n * 0.12);
    if (cock) { s.part(ramp).ball(0, 0.6, 0, 3.4, 3.4, 3.7); s.part('sulphur').tube([[0, 0.4, 2, 1.9, 1.7], [0, 0, 5, 1.4, 1.1], [0, -1.6, 7.6, 0.2]], { seg: 9 }).push().move(0, -1.2, 0).rot('x', 0.1 + p.jaw * 0.5).tube([[0, 0, 1.6, 1.4, 0.7], [0, 0, 5.6, 0.2]], { seg: 7 }).pop(); s.part('scarlet'); for (let i = 0; i < 5; i++) s.ball(0, 4 + sin(i * 0.8 + 0.4) * 1.2, 3 - i * 1.7, 0.7, 1.9, 1.2); for (const d of [-1, 1]) s.ball(d * 0.9, -3, 2.8, 0.7, 1.7, 0.8); eyes(s, p, 2.7, 1.3, 2, 'fire', 2); }
    else { s.part(ramp).ball(0, 0.4, 0, 3.1, 2.9, 3.6).tube([[0, 0.2, 1, 2.7, 2.1], [0, -0.6, 5, 1.8, 1.3], [0, -1, 9, 0.9, 0.8], [0, -1.2, 10, 0.1]], { seg: 11 }); s.push().move(0, -1.4, 0).rot('x', 0.12 + p.jaw * 0.5).part(ramp, { bias: -0.08 }).tube([[0, 0, 0, 2, 1.1], [0, -0.3, 5, 1.3, 0.7], [0, 0, 8.4, 0.2]], { seg: 9 }).pop(); for (const d of [-1, 1]) s.part(horn).tube([[d * 1.8, 2.2, -1.4, 1.1], [d * 2.8, 4, -5.4, 0.8], [d * 2.6, 4.6, -9.4, 0.1]], { seg: 7 }); eyes(s, p, 2.5, 1.2, 2.6, eye, 2); }
    if (p.blow) breathe(s, [0, -1.6, 9], [0, -0.26, 1], breath, 0.9); s.pop();
  } };
}
function hound({ ramp, belly = ramp, heads = 1, mane, eye = 'fire', k = 1, collar = 'trim' }) {
  return { kin: 'beast', large: true, scale: 1.75 * k, draw(s, p) {
    s.move(0, p.y, p.z * 1.2); lay(s, p, 8.4); s.move(0, 14, -6).rot('x', p.rear).move(0, -14, 6).rot('z', p.roll);
    s.part(ramp).tube([[p.sway * 3, 19, -25, 0.3], [p.sway * 2, 20.4, -20, 1.7], [p.sway, 18.6, -15, 1.7], [0, 16, -11.4, 1.8]], { seg: 9, face: [1, 0, 0] }); s.part(ramp).tube([[0, 14.4, -12.4, 2.4], [0, 15, -9, 5, 5.2], [0, 14.4, -2, 4.6, 4.8], [0, 15.6, 4.6, 6, 6.6], [0, 17, 9, 4.6, 5]], { seg: 14, face: [1, 0, 0], paint: (i, j) => (j >= 9 && j <= 11 ? belly : null) });
    for (const [i, x] of [[0, -1], [1, 1]]) { const f = foot(p, i), h = foot(p, i + 2); leg(s, ramp, [x * 3.6, 13.6, -9], [x * 4.6, h[1], -9.6 + h[0]], 2.7, true); leg(s, ramp, [x * 4.2, 14, 5.4], [x * 4.6, f[1], 7 + f[0]], 2.4, false); }
    s.part(mane); for (let i = 0; i < 15; i++) { const a = -1.9 + (i / 14) * 3.8, r = i % 2; s.limb([sin(a) * 3.4, 19 + cos(a) * 3, 7 - r * 3], 2.2, [sin(a) * 6, 19 + cos(a) * 7.6, 3 - r * 4], 0.3); }
    const spread = heads > 1 ? [[-7, -2, -0.5], [7, -2, 0.5], [0, 0, 0]] : [[0, 0, 0]];
    for (const [hx, hy, turn] of spread) { const n = p.neck, H = [hx, 22.6 + hy - Math.max(0, n) * 5 - Math.min(0, n) * 2 - p.fall * 6, 15 + n * 6 + (hx ? -3 : 0)]; s.part(ramp).limb([hx * 0.3, 17.4, 7], 4.4, V.add(H, [0, -1, -2]), 3.4); if (collar) s.part(collar, { metal: true }).limb(V.lerp([hx * 0.3, 17.4, 7], H, 0.45), 4.3, V.lerp([hx * 0.3, 17.4, 7], H, 0.58), 4.1);
      s.push().move(...H).rot('y', turn).rot('x', 0.2 + n * 0.1); s.part(ramp).ball(0, 0.4, 0, 3.7, 3.4, 3.8).tube([[0, 0, 1.6, 2.7, 2.2], [0, -0.6, 5, 1.9, 1.5], [0, -0.5, 7.6, 1.4, 1.1]], { seg: 10 }).ball(0, -0.4, 7.6, 1.4, 1.1, 0.8); s.part('ink').ball(0, 0.3, 8.3, 0.9, 0.7, 0.5); s.push().move(0, -1.8, 0.6).rot('x', 0.16 + p.jaw * 0.55).part(ramp, { bias: -0.1 }).tube([[0, 0, 0, 2.2, 1], [0, -0.1, 6, 1.2, 0.7]], { seg: 8 }).pop(); for (const d of [-1, 1]) { s.part(ramp).limb([d * 2.2, 2.4, -1], 1.4, [d * 3.6, 6.6, -2.4], 0.2, { flat: 0.6 }); for (const z of [5, 7]) s.part('bone', { line: false }).limb([d * 1.2, -1.2, z], 0.5, [d * 1.2, -2.8, z], 0.1); }
      eyes(s, p, 2.4, 1.2, 2.8, eye); if (p.blow) breathe(s, [0, -1.6, 7], [0, -0.16, 1], 'fire', 0.7); s.pop(); }
  } };
}
const griffin = { kin: 'flier', large: true, scale: 1.72, floats: 2, draw(s, p) {
  s.move(0, p.y, p.z); lay(s, p, 8.6); s.move(0, 15, -4).rot('x', p.rear - 0.1).move(0, -15, 4).rot('z', p.roll);
  s.part('tawny').tube([[p.sway * 4, 11, -29, 1.7], [p.sway * 3, 9.6, -26, 1.9], [p.sway * 2, 9, -22, 0.8], [0, 12, -15, 1.2], [0, 15, -11, 1.8]], { seg: 9, face: [1, 0, 0] }); s.part('tawny').tube([[0, 14.6, -12.6, 2.6], [0, 15.4, -9, 5.4], [0, 15, -2, 5.4], [0, 17, 4, 6]], { seg: 14, face: [1, 0, 0] }); s.part('umber').tube([[0, 16, 1, 5.8], [0, 19, 6, 6.3, 7], [0, 25, 9.4 + p.neck * 2, 4.6]], { seg: 14, face: [1, 0, 0], paint: (i, j) => (j >= 8 && j <= 12 ? 'cream' : null) });
  for (const [i, x] of [[0, -1], [1, 1]]) { const f = foot(p, i), h = foot(p, i + 2); leg(s, 'tawny', [x * 4, 14, -9], [x * 5, h[1], -9 + h[0]], 3, true); leg(s, 'umber', [x * 4.4, 15, 6], [x * 5, f[1], 8.6 + f[0]], 2.3, false, 'ochre', 'ink'); }
  for (const d of [-1, 1]) featherWing(s, [d * 4.4, 22, 2], d, 33, 'umber', 'cream', 0.25 + p.flap * 0.7);
  const n = p.neck, H = [0, 31 - Math.max(0, n) * 8 - p.fall * 10, 12 + n * 7]; s.part('cream'); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; s.limb([sin(a) * 2.6, H[1] - 1.4, H[2] - 1.6 + cos(a) * 2], 2, [sin(a) * 5.2, H[1] - 8, H[2] - 3 + cos(a) * 4.4], 0.3); }
  s.push().move(...H).rot('x', 0.2 + n * 0.12); s.part('cream').ball(0, 0.6, 0, 3.8, 3.7, 4.2); s.part('sulphur').tube([[0, 0.2, 2.6, 2.3, 2.1], [0, 0, 5.4, 1.8, 1.6], [0, -1.6, 7.8, 0.9], [0, -3.6, 8, 0.1]], { seg: 10 }).push().move(0, -1.6, 1).rot('x', 0.12 + p.jaw * 0.5).tube([[0, 0, 1.4, 1.6, 0.8], [0, -0.2, 5.6, 0.2]], { seg: 7 }).pop(); for (const d of [-1, 1]) s.part('cream').limb([d * 2.2, 3, -1.4], 1.3, [d * 3.6, 7.4, -3.6], 0.2, { flat: 0.6 }); eyes(s, p, 2.9, 1.5, 2.6, 'gold', 2); s.pop();
} };
function squid({ ramp, belly, k = 1, crown = false }) {
  return { kin: 'water', large: true, scale: 1.7 * k, draw(s, p) {
    s.move(0, p.y * 0.6, p.z * 0.6); if (p.fall) s.move(0, -4 * p.fall, 0);
    const lift = p.neck, flat = 1 - p.fall * 0.4;
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.35, fwd = Math.max(0, cos(a)), q = p.sway * 0.8 + i * 1.9, wave = sin(q + (p.legs ?? 0)) * 2, up = lift < 0 ? -lift * 13 * (0.4 + fwd) : 0, out = lift > 0 ? lift * 9 * fwd : 0, S = sin(a), C = cos(a); s.part(ramp).tube([[S * 5, 8 * flat, C * 5, 3.3], [S * 10.4, 4 + up * 0.3, C * 10.4 + out * 0.5, 2.7], [S * 15 + wave, 2.6 + up * 0.8, C * 15 + out, 2.1], [S * 19 + wave * 0.4, 3.2 + up * 1.2, C * 18 + out * 1.4, 1.5], [S * 20 - wave, 7.4 + up * 1.4, C * 19 + out * 1.6, 0.8], [S * 18 - wave, 9.6 + up * 1.4, C * 17.4 + out * 1.6, 0.2]], { seg: 9, paint: (m, j) => (j >= 6 && j <= 7 ? belly : null) }); }
    s.move(0, 0, lift * 2 - 1).rot('x', p.rear + lift * 0.12 + (p.fall ? 0.5 * p.fall : 0)); s.part(ramp).tube([[0, 4 * flat, 0, 5.4], [0, 9 * flat, 0.6, 7.4, 7], [0, 15 * flat, -0.6, 6.6, 6.4], [0, 22 * flat, -3, 9.4, 8.4], [0, 30 * flat, -6, 9.6, 8.6], [0, 37 * flat, -9.4, 6, 5.6], [0, 40 * flat, -11, 0.4]], { seg: 18 });
    for (const [x, y, z, r] of [[-5, 31, 1.4, 1.5], [3, 34, -1, 1.2], [5.4, 27, 2, 1.7], [-1, 28, 3, 1.1], [-7, 25, 1, 1.2]]) s.part(belly, { line: false }).ball(x, y * flat, z, r, r, 0.8, 7);
    for (const d of [-1, 1]) { s.part(ramp, { bias: 0.1 }).ball(d * 4.6, 13.4 * flat, 5.4, 2.7, 2.6, 2.2); if (s.faces([d * 0.4, 0, 1], 0.05)) s.stamp([d * 4.6, 13.4 * flat, 7.6], p.eyes ? ['.eeee.', 'eekkee', 'eekkee', '.eeee.'] : ['......', 'kkkkkk'], { e: ['sulphur', 4], k: ['ink', 0] }, { dx: -3, dy: -2 }); }
    if (crown) for (let i = 0; i < 7; i++) { const a = (i / 7) * TAU; s.part('bone').limb([sin(a) * 6, 34 * flat, -8 + cos(a) * 5], 1.3, [sin(a) * 9.4, 41 * flat, -10 + cos(a) * 7], 0.1); } if (p.blow) breathe(s, [0, 9, 7], [0, 0.1, 1], 'water', 1);
  } };
}

export const BEASTS = {
  hellhound: hound({ ramp: 'onyx', belly: 'ember', mane: 'fire' }), cerberus: hound({ ramp: 'ember', belly: 'tawny', mane: 'charcoal', heads: 3, k: 1.08, collar: 'gold' }),
  griffin, cockatrice: wyvernKind({ ramp: 'cream', belly: 'ochre', wingRamp: 'umber', cock: true, breath: 'shadow' }), wyrm: wyvernKind({ ramp: 'jade', belly: 'sulphur', wingRamp: 'forest' }), wyvern: wyvernKind({ ramp: 'violet', belly: 'coral', wingRamp: 'wine', k: 1.1, horn: 'gold', breath: 'storm' }),
  octopus: squid({ ramp: 'coral', belly: 'cream' }), kraken: squid({ ramp: 'cobalt', belly: 'spirit', k: 1.14, crown: true }),
  dragon: dragon({ ramp: 'jade', belly: 'sulphur' }), red_dragon: dragon({ ramp: 'scarlet', belly: 'sulphur', horns: 1, k: 1.02 }), fire_drake: dragon({ ramp: 'scarlet', belly: 'ochre', wingRamp: 'fire', horns: 2, k: 1.06, frill: 'fire' }), great_red: dragon({ ramp: 'crimson', belly: 'gold', wingRamp: 'scarlet', horn: 'gold', spikes: 'gold', horns: 3, k: 1.12, frill: 'scarlet', bulk: 1.08 }),
  silver_dragon: dragon({ ramp: 'steel', belly: 'white', breath: 'frost', eye: 'frost', k: 1.02 }), ice_drake: dragon({ ramp: 'cobalt', belly: 'white', wingRamp: 'frost', horn: 'frost', spikes: 'frost', horns: 2, breath: 'frost', k: 1.06, frill: 'frost', eye: 'light' }), great_silver: dragon({ ramp: 'white', belly: 'frost', wingRamp: 'steel', horn: 'cobalt', spikes: 'cobalt', horns: 3, breath: 'frost', k: 1.12, frill: 'cobalt', eye: 'frost', bulk: 1.08 }),
  black_dragon: dragon({ ramp: 'onyx', belly: 'slate', wingRamp: 'charcoal', breath: 'shadow', eye: 'fire', k: 1.04, horns: 2 }), dark_drake: dragon({ ramp: 'charcoal', belly: 'wine', wingRamp: 'violet', breath: 'shadow', eye: 'fire', horns: 3, horn: 'violet', spikes: 'violet', k: 1.12, frill: 'violet', bulk: 1.08 }), zombie_dragon: dragon({ ramp: 'rot', belly: 'bone', wingRamp: 'umber', breath: 'venom', eye: 'venom', bones: true, k: 1.04 }),
};
export const beastPose = move;
