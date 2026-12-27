// What people are made of and what they wear. Every function takes a figure: { s: Solid, j: joints, p: pose, b: build } and
// draws parts in space, so front and back need no separate drawing.
import { V } from './solid.js';

const TAU = Math.PI * 2,
  lerp = (a, b, t) => a + (b - a) * t;
const off = (a, b, t) => V.lerp(a, b, t);

/** Runs `fn` in the frame of the trunk: origin between the hips, y to the neck (1 unit is 1 pixel), z ahead. `twist` 0 hips, 1 chest. */
export function trunk(f, fn, twist = 1) {
  const { s, j, p } = f,
    up = V.norm(V.sub(j.neck, j.hips)),
    yaw = lerp(j.hipTurn, p.twist, twist),
    z = [Math.sin(yaw), 0, Math.cos(yaw)];
  let X = V.norm(V.cross(up, z));
  const Z = V.cross(X, up);
  s.push().frame(X, up, Z, j.hips);
  fn(s, V.len(V.sub(j.neck, j.hips)));
  s.pop();
}
/** Runs `fn` in the frame of the head: origin at its centre. */
export function headAt(f, fn) {
  const { s, j, b } = f;
  s.push()
    .move(...j.head)
    .rot('y', j.headYaw)
    .rot('x', j.headPitch)
    .rot('z', j.headRoll)
    .size(b.head);
  fn(s);
  s.pop();
}

export function legs(f, ramp, { boot = 'leather', high = 0.55, armor = null, bare = null, loose = 0 } = {}) {
  const { s, j, b } = f,
    k = b.bulk * (b.female ? 1.05 : 1);
  for (const [h, n, a] of [
    [j.hipR, j.kR, j.fR],
    [j.hipL, j.kL, j.fL],
  ]) {
    const ahead = V.norm([(n[0] - h[0]) * 0.2 + (h[0] < 0 ? -0.22 : 0.22), 0, 1]);
    s.part(bare && !armor ? bare : ramp)
      .limb(h, (2.5 + loose * 0.3) * k, n, (1.75 + loose) * k)
      .limb(n, (1.75 + loose) * k, a, (1.15 + loose * 0.4) * k);
    if (armor) {
      s.part(armor, { metal: true }).limb(off(h, n, 0.25), 2.75 * k, off(h, n, 0.85), 2.1 * k);
      s.part(armor, { metal: true }).limb(off(n, a, 0.12), 2.15 * k, off(n, a, 0.95), 1.6 * k);
      s.part(armor, { metal: true }).ball(n[0] + ahead[0], n[1], n[2] + 0.9, 1.7 * k);
    } else s.part(boot).limb(off(n, a, 1 - high), 2 * k, off(n, a, 0.9), 1.5 * k);
    const m = armor || boot,
      toe = V.add(a, V.add(V.mul(ahead, 2.6), [0, -0.5, 0]));
    if (f.p.lie) toe[1] = a[1] + 1.4;
    s.part(m, { metal: !!armor }).limb(V.add(a, [0, -0.1, -0.5]), 1.45, V.add(toe, [0, 0.2, 0]), 1.2);
    if (!armor && high > 0.3) {
      const c = off(n, a, 1 - high);
      s.part(boot, { bias: 0.12 }).limb(c, 2.15 * k, off(n, a, 1.1 - high), 2.15 * k);
    }
  }
}

/** Only the toes that show below a robe. */
export function shoes(f, ramp = 'leather') {
  const { s, j } = f;
  const c = V.lerp(j.fR, j.fL, 0.5);
  for (const a of [j.fR, j.fL]) {
    const q = [c[0] + (a[0] - c[0]) * 0.6, a[1] - 0.4, c[2] + (a[2] - c[2]) * 0.8];
    s.part(ramp).limb(q, 1.3, V.add(q, [q[0] < c[0] ? -0.5 : 0.5, -0.2, 2.8]), 1.1);
  }
}

/** The trunk. `metal` for a breastplate; `mail` for rings; `low` bares the shoulders in this skin ramp. */
export function torso(f, ramp, { metal = false, mail = false, puff = 0, low = null, belt = 'leather', waist = 0, center = null, bias = 0 } = {}) {
  const { b } = f,
    k = b.bulk,
    fem = b.female;
  trunk(f, (s, T) => {
    const t = T / 11,
      w = (fem ? 3.3 : 4) * (1 + waist) + puff;
    const rings = [
      { y: -1.6 * t, rx: 3.4 * k * (fem ? 1.22 : 1), rz: 2.7 * k * (fem ? 1.15 : 1) },
      { y: 0.4 * t, rx: 3.9 * k * (fem ? 1.14 : 1) + puff, rz: 2.9 * k + puff },
      { y: 3.6 * t, rx: w * (fem ? 0.83 : 1), rz: 2.7 * k + puff * 0.6 },
      { y: 6.6 * t, rx: b.sh * 0.88 + puff, rz: 3.2 * k + puff * 0.5, z: 0.3 },
      { y: 9.2 * t, rx: b.sh * 0.98 + puff * 0.6, rz: 3 * k, z: 0.1 },
      { y: 10.8 * t, rx: b.sh * 0.72, rz: 2.3 * k },
      { y: 11.6 * t, rx: 1.6, rz: 1.5 },
    ];
    const paint = low ? (i) => (i >= 4 ? low : null) : center ? (i, q) => (q === 0 || q === 19 || q === 1 || q === 18 ? center : null) : null;
    s.part(ramp, { metal, bias }).loft(rings, { paint, sq: 2.3 });
    if (fem)
      s.part(ramp, { metal, line: false, bias })
        .ball(-1.7, 7.3 * t, 2.2, 1.7, 1.55, 1.5)
        .ball(1.7, 7.3 * t, 2.2, 1.7, 1.55, 1.5);
    if (metal && !fem)
      s.stroke(
        [
          [0, 9.5 * t, 3.4],
          [0, 4 * t, 3.2],
        ],
        ramp,
        2,
        { over: 0.4 },
      );
    if (mail)
      for (let y = 1; y < 10; y += 1.1)
        for (let a = -8; a <= 8; a++) {
          const q = (a + (Math.round(y / 1.1) & 1) / 2) * 0.33;
          s.dot([Math.sin(q) * (b.sh * 0.95 + puff), y * t, Math.cos(q) * 3.3 * k], ramp, 2, { over: 0.5 });
        }
    if (belt) {
      const g = w * (fem ? 0.96 : 1.02);
      s.part(belt).loft(
        [
          { y: 2.1 * t, rx: g + 0.35, rz: 3.1 * k + puff },
          { y: 0.8 * t, rx: g + 0.55, rz: 3.2 * k + puff },
        ],
        { sq: 2.3 },
      );
      s.part('trim', { metal: true }).ball(0, 1.4 * t, 3.3 * k + puff, 0.9, 0.9, 0.4);
    }
  });
}
/**
 * Flat cloth in the side's colour down the front and back, over armour. The front is lifted a little toward the light, since the
 * enemy is always seen from there, and falls over the leg that is ahead. Leave the `back` out under a cape.
 */
export function tabard(f, ramp = 'team', { len = 8, wide = 2.6, edge = 'trim', sign = null, back = true, bias = 0.2 } = {}) {
  const { b, p } = f;
  trunk(f, (s, T) => {
    const over = legFront(f, 2.9 * b.bulk);
    for (const d of back ? [1, -1] : [1]) {
      const z = (3.75 * b.bulk + (b.female && d > 0 ? 0.9 : 0)) * d,
        sw = p.sway * 0.7;
      const at = (x, y) => {
        const low = Math.max(0, -y),
          hang = d > 0 ? (low * 0.12 + Math.min(1, low / 2) * 1.2) * (1 - Math.min(1, p.fall)) : -low * 0.14,
          q = [x * (1 + low * 0.03), y, z * (y > 9 ? 0.8 : 1) + hang + (d < 0 ? -sw : -sw * 0.3) * (low / 8)];
        if (d > 0 && low && !p.lie)
          q[2] = Math.max(q[2], over(q[0], y) + 0.5, f.apron ? f.apron(f.j.hips[0] + q[0], f.j.hips[1] + y) - f.j.hips[2] + 0.5 : -99);
        return q;
      };
      const rows = (w, end, out) =>
        [10.7, 7, 3.5, 0, -len * 0.3, -len * 0.65, -end].map((y) =>
          [-w, 0, w].map((x) => {
            const q = at(x, y * (y > 0 ? T / 11 : 1));
            q[2] += out * d;
            return q;
          }),
        );
      s.part(edge, { bias: d > 0 ? bias : 0 }).mesh(rows(wide + 0.6, len + 0.7, 0), { open: true });
      s.part(ramp, { line: false, bias: d > 0 ? bias : 0 }).mesh(rows(wide, len, 0.25), { open: true });
      if (sign) sign(s, d, T);
    }
  });
}
/** How far forward the legs reach at a point of the trunk's frame, for cloth that has to lie over them. */
function legFront(f, r) {
  const { j, p } = f,
    up = V.norm(V.sub(j.neck, j.hips)),
    z = [Math.sin(p.twist), 0, Math.cos(p.twist)],
    X = V.norm(V.cross(up, z)),
    Z = V.cross(X, up);
  const own = (q) => {
    const v = V.sub(q, j.hips);
    return [V.dot(v, X), V.dot(v, up), V.dot(v, Z)];
  };
  const bones = [
    [j.hipR, j.kR],
    [j.kR, j.fR],
    [j.hipL, j.kL],
    [j.kL, j.fL],
  ].map((q) => q.map(own));
  return (x, y) =>
    bones.reduce((best, [a, c]) => {
      const t = Math.max(0, Math.min(1, (y - a[1]) / (c[1] - a[1] || 1))),
        q = off(a, c, t);
      return Math.max(best, q[2] + r - Math.abs(x - q[0]) * 0.35 - Math.max(0, c[1] - y - 1));
    }, -99);
}
/** A band of cloth from the left shoulder to the right hip. */
export const sash = (f, ramp) =>
  trunk(f, (s, T) =>
    s.part(ramp).tube(
      [
        [4, T - 0.8, 1.4, 1],
        [0.4, T - 4.4, 3.8, 1.2, 0.5],
        [-3.4, 1.8, 2.8, 1.1, 0.6],
      ],
      { seg: 7 },
    ),
  );
/** A skirt, kilt, tunic hem or robe hanging from the waist to `len` below it, swinging behind the steps. */
export function skirt(
  f,
  ramp,
  { len = 7, flare = 1.5, folds = 9, deep = 0.09, hem = null, metal = false, from = 0, to = TAU, top = 2, puff = 0, over = null } = {},
) {
  const { s, j, b, p } = f,
    k = b.bulk * (b.female ? 1.12 : 1),
    y0 = j.hips[1] + top,
    x = j.hips[0],
    z = j.hips[2],
    low = Math.max(0.5 + (p.lift || 0), y0 - len - top);
  const mid = V.lerp(j.fR, j.fL, 0.5),
    drift = Math.min(1, len / 15),
    sway = -p.sway * 0.9 * drift,
    bx = lerp(x, mid[0], drift * 0.8),
    bz = lerp(z, mid[2], drift * 0.7) + sway;
  const spread = Math.abs(j.fR[2] - j.fL[2]) * 0.28 * drift,
    R0 = 3.7 * k + puff,
    R1 = R0 + flare,
    rings = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      e = t ** 0.8;
    rings.push({
      y: lerp(y0, low, t),
      x: lerp(x + f.p.lean * 0.3, bx, t * t),
      z: lerp(z + 0.2, bz, t * t),
      rx: lerp(R0, R1, e),
      rz: lerp(R0 * 0.82, R1 * 0.92 + spread, e),
      fold: t,
      m: hem && i >= 5 ? hem : over && i < 1 ? over : undefined,
    });
  }
  // How far forward it hangs at a height of the world, for a tabard that lies over it.
  f.apron = (x0, y) => {
    const t = Math.max(0, Math.min(1, (y0 - y) / (y0 - low))) * 6,
      i = Math.min(5, Math.floor(t)),
      a = rings[i],
      c = rings[i + 1],
      m = (k) => lerp(a[k], c[k], t - i);
    return y < low - 1 ? -99 : m('z') + m('rz') * (1 + deep * m('fold')) * Math.sqrt(Math.max(0, 1 - ((x0 - m('x')) / m('rx')) ** 2));
  };
  s.at(() => s.part(ramp, { metal }).loft(rings, { seg: 36, folds, deep, from, to, turn: p.sway * 0.4 + j.hipTurn }));
}
/** Neck to floor, in one garment. */
export function robe(
  f,
  ramp,
  { hem = null, flare = 2.8, folds = 8, deep = 0.09, belt = 'leather', len = 15.6, puff = 0.35, center = null, waist = 0 } = {},
) {
  skirt(f, ramp, { len, flare, folds, deep, hem, puff: puff * 0.7, top: 2.4 });
  torso(f, ramp, { puff, belt, center, waist });
}

export function arms(
  f,
  ramp,
  { sleeve = 0, cuff = null, glove = null, armor = null, pauldron = null, bare = null, short = false, wide = 1, big = 1 } = {},
) {
  const { s, j, b } = f,
    k = b.bulk * wide,
    skin = f.skin;
  for (const [sh, e, h, d] of [
    [j.shR, j.eR, j.hR, -1],
    [j.shL, j.eL, j.hL, 1],
  ]) {
    const up = bare || ramp;
    s.part(up).limb(sh, 2 * k, e, 1.45 * k);
    if (short) s.part(ramp).limb(sh, 2.35 * k, off(sh, e, 0.5), 2.1 * k);
    if (sleeve) {
      // A hanging sleeve, widest at the wrist.
      const w = off(e, h, 0.86);
      s.part(ramp)
        .limb(off(sh, e, 0.6), 1.6 * k, e, 1.7 * k)
        .push()
        .along(e, w, [0, 1, 0]);
      const L = V.len(V.sub(w, e)),
        ring = (y, r) =>
          Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * TAU,
              dn = Math.max(0, -Math.sin(a));
            return [Math.cos(a) * r * 0.8, y, Math.sin(a) * r * 0.8 - dn * r * 0.5];
          });
      s.mesh([ring(-1, 1.6), ring(L * 0.4, 1.6 + sleeve * 0.5), ring(L, 1.6 + sleeve)], { paint: cuff ? (i) => (i === 1 ? null : null) : null });
      s.pop();
      s.part(cuff || ramp, { bias: -0.12, line: false })
        .push()
        .along(e, w, [0, 1, 0])
        .mesh([ring(L, 1.65 + sleeve), ring(L + 0.7, 1.7 + sleeve)])
        .pop();
    } else s.part(armor || glove || bare || ramp, { metal: !!armor }).limb(e, 1.55 * k, off(e, h, 0.85), (glove || armor ? 1.5 : 1.15) * k);
    if (cuff && !sleeve) s.part(cuff).limb(off(e, h, 0.6), 1.6 * k, off(e, h, 0.8), 1.5 * k);
    s.part(armor || glove || skin, { metal: !!armor }).ball(...h, 1.55 * big * (b.female ? 0.9 : 1));
    if (pauldron) {
      const o = V.add(sh, [d * 0.5 * Math.cos(f.p.twist), 0.7, -d * 0.5 * Math.sin(f.p.twist)]);
      s.part(pauldron, { metal: true }).ball(...V.add(o, [d * 0.4, -1.2, 0]), 2.9 * k, 2.1, 2.8 * k);
      s.part(pauldron, { metal: true }).ball(...o, 3 * k, 2.3, 2.9 * k);
    }
  }
}
/** A cloak from the shoulders. `len` to the floor is 26. */
export function cape(f, ramp = 'team', { len = 24, wide = 1, lining = null, collar = null, clasp = 'trim', hem = null, arc = 1.9, rag = 0, bias = 0 } = {}) {
  const { s, j, b, p } = f,
    y0 = j.neck[1] - 0.2,
    sway = p.sway,
    rows = [],
    n = 7,
    seg = 18,
    lie = p.lie || 0,
    low = Math.max(1.1, y0 - len),
    tx = p.twist * 0.6;
  for (let i = 0; i <= n; i++) {
    const t = i / n,
      r = [],
      y = lerp(y0, low, t),
      R = lerp(2.6, (b.sh + 1.6) * wide, Math.min(1, t * 3.2)) + t * 1.8 * wide,
      cx = lerp(j.neck[0], j.hips[0], Math.min(1, t * 2)),
      cz = lerp(j.neck[2], j.hips[2] - 0.3, Math.min(1, t * 1.6)) - t * t * (1.6 + sway * 1.9) * (1 - lie * 0.7);
    for (let q = 0; q <= seg; q++) {
      const u = q / seg,
        a = Math.PI + (u - 0.5) * 2 * (arc - t * 0.45) + tx,
        w = 1 + 0.1 * t * Math.cos(u * 25 + sway);
      r.push([cx + Math.sin(a) * R * w, y - (rag && i === n ? Math.abs(Math.sin(u * 17)) * rag - rag : 0), cz + Math.cos(a) * R * 0.72 * w]);
    }
    rows.push(r);
  }
  s.part(ramp, { bias }).mesh(rows, { open: true, paint: (i) => (hem && i === n - 1 ? hem : null) });
  if (lining)
    s.part(lining, { line: false, bias: -0.1 }).mesh(
      rows.map((r) => r.map((q) => [q[0] * 0.985, q[1] - 0.05, q[2] + 0.28])),
      { open: true },
    );
  if (collar)
    trunk(f, (q, T) =>
      q.part(collar).loft(
        [
          { y: T + 0.4, rx: 3.6, rz: 3 },
          { y: T - 1.2, rx: b.sh + 0.7, rz: 3.7 * b.bulk },
          { y: T - 2.6, rx: b.sh + 0.9, rz: 3.9 * b.bulk },
        ],
        { folds: 0 },
      ),
    );
  if (clasp) trunk(f, (q, T) => q.part(clasp, { metal: true }).ball(0, T - 0.6, 2.9 * b.bulk + 0.4, 0.9));
}

// Heads
const SCLERA = ['fair', 5];
/** A bare head with a face. `look` is 'calm', 'grim' or 'fierce'; the `cut` of a beard is 'full', 'goat' or 'lip', which is a moustache with ends as `long` as asked. */
export function face(f, { look = 'calm', eye = 'ink', beard = null, cut = 'full', long = 0, old = false, paint = null } = {}) {
  const { b, p } = f,
    skin = f.skin;
  {
    const { s, j } = f;
    s.part(skin, { bias: -0.08 }).limb(
      V.add(j.neck, [0, -0.5, 0]),
      1.5 * (b.female ? 0.85 : 1),
      off(j.neck, j.head, 0.6),
      1.4 * (b.female ? 0.85 : 1),
    );
  }
  headAt(f, (s) => {
    s.part(skin, { line: true, bias: 0.2, min: 3 })
      .ball(0, 0.9, -0.2, 3.6, 3.7, 3.7)
      .ball(0, -1.5, 0.75, b.female ? 2.5 : 2.85, 2.7, 2.6)
      .ball(0, -0.4, 1, 3.05, 2.6, 2.7);
    s.ball(-3.5, -0.4, -0.2, 0.7, 1.1, 0.9).ball(3.5, -0.4, -0.2, 0.7, 1.1, 0.9);
    s.ball(0, -1, 3.75, 0.55, 0.9, 0.7);
    if (beard) {
      s.part(beard, { bias: 0.16, min: 2 });
      if (cut === 'full') s.ball(0, -3, 1.1, 2.6, 1.9, 2.3).ball(-2.3, -1.6, 0.7, 0.9, 1.7, 1.5).ball(2.3, -1.6, 0.7, 0.9, 1.7, 1.5);
      else if (cut === 'goat') s.limb([0, -3.2, 2.4], 1.25, [0, -5.4 - long, 3], 0.3); // a pointed tuft on the chin
      if (long && cut === 'full')
        s.tube([
          [0, -3.4, 2, 2.3, 1.7],
          [0, -5.5, 2.8, 2, 1.3],
          [0, -3.8 - long, 3, 1.1, 0.8],
          [0, -4.8 - long, 2.8, 0.2],
        ]);
      s.part(beard, { line: false, bias: 0.3 }).ball(-0.9, -1.95, 3.2, 1, 0.5, 0.6).ball(0.9, -1.95, 3.2, 1, 0.5, 0.6);
      if (cut === 'lip') for (const d of [-1, 1]) s.limb([d * 0.8, -1.9, 3.3], 0.75, [d * 2.4, -2.6 - long, 2.9], 0.35);
    }
    const fore = [0, 0, 1],
      open = p.eyes;
    if (!s.faces(fore, 0.1)) return;
    const lid = [skin, 0],
      brow = [f.hair || skin, look === 'fierce' ? 0 : 1],
      iris = [eye, eye === 'ink' ? 0 : 2],
      key = { k: lid, b: brow, i: iris, w: SCLERA, s: [skin, 2], d: [skin, 1], l: [skin, 5], m: ['blood', 2], n: [skin, 4] };
    // Two eyes, each two pixels tall; the farther one is narrower because the head is turned.
    const near = open ? ['kkk', 'wi.', 'wi.'] : ['...', 'kkk', '...'],
      far = open ? ['kk', 'iw', 'iw'] : ['..', 'kk', '..'];
    s.stamp([-1.5, -0.1, 3.2], near, key, { dx: -1, dy: -1 }).stamp([1.65, -0.1, 3.1], far, key, { dx: -1, dy: -1 });
    if (look !== 'calm')
      s.stamp([-1.5, 0.9, 3.2], look === 'fierce' ? ['bb..', '..bb'] : ['bbb'], key, { dx: -1, dy: -1 }).stamp(
        [1.6, 0.9, 3.1],
        look === 'fierce' ? ['.b', 'b.'] : ['bb'],
        key,
        { dx: -1, dy: -1 },
      );
    if (old) s.stamp([-1.7, -1.4, 3], ['s', '.s'], key, { dx: -1 });
    s.stamp([0, -1.7, 4.1], ['dd'], key, { dx: 0, dy: 0 });
    if (!beard) s.stamp([0, -2.9, 3.1], p.cry ? ['dmd', '.m.'] : b.female ? ['mm'] : ['dd'], key, { dx: -1, dy: 0 });
    if (paint) paint(s);
  });
}
const HAIR = {
  short: (s) => {
    s.ball(0, 1.5, -0.7, 4, 3.7, 3.9).ball(0, -0.4, -1.8, 3.8, 3.2, 2.7);
    fringe(s, 6, 0.9);
  },
  crop: (s) => {
    s.ball(0, 1.6, -0.6, 3.85, 3.4, 3.8).ball(0, 0, -1.7, 3.6, 2.8, 2.6);
  },
  /** Combed back from the brow. */
  swept: (s) => {
    s.ball(0, 1.7, -0.7, 3.95, 3.6, 3.9).ball(0, -0.4, -1.9, 3.7, 3.2, 2.6);
    for (let i = 0; i < 6; i++) {
      const u = (i / 5 - 0.5) * 2;
      s.limb([u * 2.7, 3.7 - Math.abs(u) * 0.9, 2.1 - Math.abs(u) * 0.8], 1, [u * 3, 4.5 - Math.abs(u), -2.6], 0.7);
    }
  },
  /** Bald on top, long at the sides and back. */
  thin: (s) => {
    s.ball(0, -0.6, -1.9, 3.9, 3.1, 2.6);
    for (const d of [-1, 1]) s.limb([d * 3.3, 1, -0.4], 1.1, [d * 3.6, -3.2, 0.4], 0.7).limb([d * 3.2, 1.2, -1.6], 1.2, [d * 3.8, -4, -1.2], 0.6);
  },
  wild: (s) => {
    s.ball(0, 1.7, -0.7, 4.1, 3.8, 4);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.4;
      s.limb(
        [Math.sin(a) * 2.6, 2 + Math.cos(a * 2) * 0.6, -1 + Math.cos(a) * 2.4],
        1.5,
        [Math.sin(a) * 5, 3 + (i % 3) - (Math.cos(a) > 0 ? -0.6 : 2.4), -1.6 + Math.cos(a) * 3.8],
        0.3,
      );
    }
    fringe(s, 5, 1);
  },
  bob: (s) => {
    s.ball(0, 1.5, -0.7, 4.1, 3.8, 4)
      .ball(0, -1.5, -1.6, 4.1, 3.4, 2.9)
      .limb([-3.5, 0.5, 0.8], 1.2, [-3.4, -3.2, 1], 0.8)
      .limb([3.5, 0.5, 0.8], 1.2, [3.4, -3.2, 1], 0.8);
    fringe(s, 6, 1.1);
  },
  long: (s, k = 1) => {
    s.ball(0, 1.6, -0.7, 4.1, 3.8, 4).limb([-3.4, 1, 0.8], 1.2, [-3.6, -5, 0.6], 0.7).limb([3.4, 1, 0.8], 1.2, [3.6, -5, 0.6], 0.7);
    s.tube([
      [0, 1, -2, 3.9, 2.4],
      [0, -3, -2.8, 4, 1.9],
      [0, -7 * k, -3.6, 3.6, 1.5],
      [0, -11 * k, -3.9, 2.2, 1],
      [0, -13 * k, -3.8, 0.4],
    ]);
    fringe(s, 6, 1);
  },
  tail: (s) => {
    s.ball(0, 1.5, -0.7, 3.95, 3.6, 3.9);
    s.tube([
      [0, 2.6, -4, 1.3],
      [0, 2.2, -6, 1.7],
      [0.4, -1.5, -7.4, 1.8],
      [0.4, -6, -7, 1.2],
      [0.2, -9, -6, 0.2],
    ]);
    fringe(s, 5, 0.9);
  },
  bun: (s) => {
    s.ball(0, 1.5, -0.7, 3.95, 3.6, 3.9).ball(0, 2.6, -4.2, 2, 2, 1.8);
    fringe(s, 5, 0.8);
  },
  /** Close curls all over. */
  curls: (s) => {
    s.ball(0, 1.5, -0.8, 3.8, 3.5, 3.7);
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        u = 1 - (i / 26) * 1.25,
        q = Math.sqrt(Math.max(0, 1 - u * u)),
        z = Math.cos(a) * q * 3.9 - 0.8;
      if (z > 1.6 && u < 0.4) continue;
      s.ball(Math.sin(a) * q * 4, 1.5 + u * 3.7, z, 1.25, 1.2, 1.25, 6);
    }
  },
  /** Two plaits that hang before the shoulders. */
  plaits: (s, k = 1) => {
    s.ball(0, 1.5, -0.7, 4, 3.7, 3.9).ball(0, -0.6, -1.7, 3.8, 3, 2.6);
    for (const d of [-1, 1])
      for (let i = 0; i < 6; i++) s.ball(d * (3.9 + i * 0.12), -0.8 - i * 1.7 * k, 0.6 + i * 0.42, 1.25 - i * 0.1, 1.15, 1.2 - i * 0.1, 7);
    fringe(s, 5, 0.9);
  },
  /** Plaits pinned round the head. */
  pinned: (s) => {
    s.ball(0, 1.5, -0.7, 3.9, 3.6, 3.9);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * TAU;
      s.ball(Math.sin(a) * 3.7, 3.1 + (Math.cos(a) < 0 ? 0.5 : 0), Math.cos(a) * 3.6 - 0.6, 1.2, 1.1, 1.2, 6);
    }
    fringe(s, 5, 0.8);
  },
  /** Shaved at the sides, with a stiff crest from brow to nape. */
  crest: (s) => {
    for (let i = 0; i < 7; i++) {
      const a = 0.75 - i * 0.42,
        y = 1 + Math.cos(a - 0.2) * 3.4,
        z = Math.sin(a) * 3.8 - 0.4;
      s.limb([0, y, z], 1.3, [0, y + 2.9 * Math.cos(a), z + Math.sin(a) * 2.6 - 1.2], 0.3, { flat: 1.4 });
    }
  },
  /** Drawn up into a knot. */
  topknot: (s) => {
    s.ball(0, 1.5, -0.8, 3.8, 3.5, 3.8)
      .limb([0, 4.6, -1.4], 1, [0, 6.6, -2.2], 1.5)
      .limb([0, 6.6, -2.2], 1.4, [0.6, 5.2, -5], 0.3);
  },
  // Under a helm, hood or mitre: only what comes out below its rim.
  helm_short: (s) => {
    for (const d of [-1, 1]) s.limb([d * 3.1, 0.4, 1.5], 0.7, [d * 3, -1.8, 1.5], 0.35);
    s.ball(0, -2, -1.6, 3.4, 2.2, 2.4);
  },
  helm_long: (s, k = 1) => {
    for (const d of [-1, 1]) s.limb([d * 3.2, 0.2, 1.3], 0.9, [d * 3.6, -5.4, 1], 0.5);
    s.tube([
      [0, -1, -1.8, 3.3, 2],
      [0, -4, -2.6, 3.8, 1.9],
      [0, -7 * k, -3.6, 3.6, 1.5],
      [0, -11 * k, -3.9, 2.2, 1],
      [0, -13 * k, -3.8, 0.4],
    ]);
  },
};
/** Locks over the brow, swept to one side. */
function fringe(s, n, r) {
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1) - 0.5) * 2;
    s.limb([u * 2.4, 3.9 - Math.abs(u) * 0.8, 2], r, [u * 3.5 - 0.5, 1.5 - Math.abs(u) * 1.4, 3.1 - Math.abs(u) * 1.6], 0.4);
  }
}
export function hair(f, ramp, style = 'short', k) {
  headAt(f, (s) => {
    s.part(ramp);
    HAIR[style](s, k);
  });
}
export const HAIR_STYLES = Object.keys(HAIR);

/** An open helm over a face, or closed when `visor`. */
export function helm(
  f,
  ramp,
  { visor = false, plume = null, crest = null, wings = null, horns = null, nasal = false, cheeks = true, brim = null, gorget = true, peak = 0 } = {},
) {
  if (gorget)
    trunk(f, (s, T) =>
      s.part(ramp, { metal: true }).loft(
        [
          { y: T + 1.7, rx: 2.4, rz: 2.4 },
          { y: T - 0.4, rx: 3.4, rz: 3 },
        ],
        {},
      ),
    );
  headAt(f, (s) => {
    s.part(ramp, { metal: true });
    if (visor) {
      s.loft(
        [
          { y: -4.6, z: 0.4, rx: 2.4, rz: 2.8 },
          { y: -2.4, z: 0.6, rx: 3.6, rz: 4 },
          { y: 0.6, z: 0.3, rx: 4.1, rz: 4.5 },
          { y: 3, rx: 3.9, rz: 4.2 },
          { y: 4.8, rx: 2.6, rz: 2.8 },
          { y: 5.6 + peak, rx: 0.2 },
        ],
        { seg: 24 },
      );
      s.part(ramp, { metal: true, bias: 0.06 }).loft(
        [
          { y: 0.9, z: 0.8, rx: 4.05, rz: 4.5 },
          { y: -1.2, z: 1.7, rx: 3.6, rz: 4.5 },
          { y: -4, z: 1, rx: 2.4, rz: 3.2 },
        ],
        { from: -1.4, to: 1.4, seg: 12 },
      );
      if (s.faces([0, 0, 1], 0.1))
        s.stroke(
          [
            [-3, 0.9, 4],
            [0, 0.8, 5.6],
            [3, 0.9, 4],
          ],
          'ink',
          0,
          { over: 1.6 },
        )
          .stroke(
            [
              [-3, 0.45, 4],
              [0, 0.35, 5.7],
              [3, 0.45, 4],
            ],
            'ink',
            0,
            { over: 1.6 },
          )
          .stroke(
            [
              [0, -0.8, 6.2],
              [0, -3.4, 4.6],
            ],
            ramp,
            1,
            { over: 1 },
          );
    } else {
      s.loft(
        [
          { y: -0.4, z: -0.5, rx: 4.05, rz: 4.2 },
          { y: 1.6, z: -0.2, rx: 4.15, rz: 4.35 },
          { y: 3.6, z: -0.1, rx: 3.6, rz: 3.8 },
          { y: 5, rx: 2.2, rz: 2.4 },
          { y: 5.6 + peak, rx: 0.2 },
        ],
        { from: 0, seg: 24, paint: null },
      );
      s.part(ramp, { metal: true }).loft(
        [
          { y: 0.6, z: -0.5, rx: 4.1, rz: 4.2 },
          { y: -2, z: -0.7, rx: 4, rz: 4 },
          { y: -4, z: -1, rx: 4.2, rz: 4.2 },
        ],
        { from: cheeks ? 0.95 : 1.5, to: TAU - (cheeks ? 0.95 : 1.5), seg: 18 },
      );
      s.part(brim || ramp, { metal: true, bias: 0.1 }).loft(
        [
          { y: 2, z: -0.1, rx: 4.45, rz: 4.7 },
          { y: 1, z: -0.1, rx: 4.45, rz: 4.7 },
        ],
        { seg: 24 },
      );
      if (nasal) s.part(ramp, { metal: true }).limb([0, 1.4, 4.5], 0.6, [0, -1.4, 4.6], 0.45);
    }
    if (plume) {
      const w = f.p.sway * 0.5;
      s.part(plume).tube([
        [0, 5, 0.5, 0.7],
        [0, 7.2, -0.6, 1.5, 1.9],
        [0, 7.2, -3.6, 1.6, 2],
        [0, 4.6, -6 - w, 1.5, 1.9],
        [0, 0.6, -7 - w * 1.6, 1.1, 1.4],
        [0, -2.4, -6.6 - w * 2, 0.2],
      ]);
    }
    if (crest)
      s.part(crest).plate(
        [
          [0, 4.8],
          [4.4, 1.6],
          [5.6, 4.4],
          [3.6, 7.4],
          [0, 8.4],
          [-3, 7.4],
          [-4.6, 5],
          [-3.6, 2.6],
        ].map(([z, y]) => [z, y]),
        { thick: 0.1 },
      ); // laid flat below by callers that turn it
    if (wings)
      for (const d of [-1, 1])
        s.at(() =>
          s
            .move(d * 4, 2, -0.6)
            .rot('y', d * 1.1)
            .rot('z', -d * 0.25)
            .part(wings)
            .plate(
              [
                [0, -1.4],
                [d * 1.6, 1],
                [d * 3, 5.4],
                [d * 1.2, 4],
                [d * 0.8, 6.4],
                [-d * 0.4, 4],
                [-d * 1, 1],
              ],
              { thick: 0.7 },
            ),
        );
    if (horns)
      for (const d of [-1, 1])
        s.part(horns).tube([
          [d * 3.4, 2.4, 0, 1.3],
          [d * 5.6, 3.2, 0.4, 1.1],
          [d * 6.9, 5.4, 0.9, 0.8],
          [d * 6.6, 8, 1.4, 0.15],
        ]);
  });
}
export function hood(f, ramp, { deep = 0, point = 0, mantle = true } = {}) {
  headAt(f, (s) => {
    s.part(ramp).loft(
      [
        { y: 5.6 + point * 0.5, z: -1 - point, rx: 0.4 },
        { y: 4.8, z: -0.6, rx: 3, rz: 3.4 },
        { y: 2.4, z: -0.2, rx: 4.5, rz: 4.6 + deep },
        { y: -0.6, z: -0.4, rx: 4.6, rz: 4.6 + deep * 0.8 },
        { y: -3.4, z: -0.6, rx: 4.3, rz: 4.2 },
        { y: -5, z: -0.6, rx: 4.6, rz: 4.2 },
      ],
      { from: 0.62, to: TAU - 0.62, seg: 22 },
    );
    s.loft(
      [
        { y: 5.4, z: -0.6, rx: 0.4 },
        { y: 4.7, z: -0.4, rx: 3.1, rz: 3.6 + deep },
        { y: 2.9, z: 0, rx: 4.4, rz: 4.7 + deep },
      ],
      { seg: 22 },
    );
  });
  if (mantle)
    trunk(f, (s, T) =>
      s.part(ramp).loft(
        [
          { y: T + 1, rx: 3, rz: 2.8 },
          { y: T - 1.4, rx: f.b.sh + 0.8, rz: 3.8 * f.b.bulk },
          { y: T - 3.2, rx: f.b.sh + 1.5, rz: 4.4 * f.b.bulk },
        ],
        { folds: 9, deep: 0.05, seg: 27 },
      ),
    );
}
/** A tall soft hat with a wide brim, its point falling back. */
export function pointedHat(f, ramp, { brim = 6.4, tall = 9, band = 'trim', bend = 1 } = {}) {
  headAt(f, (s) => {
    s.push()
      .move(0, 0.7, -0.2)
      .rot('x', -0.2)
      .part(ramp)
      .loft(
        [
          { y: 2.6, rx: 3.9, rz: 4 },
          { y: 1.9, rx: brim * 0.8, rz: brim * 0.8 },
          { y: 1.3, rx: brim, rz: brim },
          { y: 1.6, rx: brim * 0.7 },
          { y: 2, rx: 3.6 },
        ],
        { folds: 3, deep: 0.05, seg: 30 },
      );
    s.part(ramp).tube([
      [0, 1.6, -0.2, 4.1, 4.2],
      [0, 4.4, -0.4, 3.5, 3.6],
      [0, 1.6 + tall * 0.62, -1.4 * bend, 2.2],
      [0.3 * bend, 1.6 + tall * 0.9, -3.4 * bend, 1.2],
      [0.8 * bend, 1.2 + tall * 0.94, -5.8 * bend, 0.2],
    ]);
    if (band)
      s.part(band, { line: false }).loft(
        [
          { y: 3.8, z: -0.3, rx: 3.95, rz: 4.05 },
          { y: 2.6, z: -0.2, rx: 4.2, rz: 4.3 },
        ],
        { seg: 22 },
      );
    s.pop();
  });
}
export function circlet(f, ramp = 'trim', gem = 'azure', tall = 0, { k = 1 } = {}) {
  headAt(f, (s) => {
    const R = 4.15 * k,
      D = 4.3 * k;
    s.part(ramp, { metal: true }).loft(
      [
        { y: 2.9, z: -0.2, rx: R, rz: D },
        { y: 1.9, z: -0.2, rx: R, rz: D },
      ],
      { seg: 24 },
    );
    if (tall)
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * TAU,
          h = tall * (i === 0 ? 1.35 : 1);
        s.part(ramp, { metal: true }).limb(
          [Math.sin(a) * (R - 0.05), 2.8, Math.cos(a) * (D - 0.1) - 0.2],
          0.55,
          [Math.sin(a) * (R + 0.35), 3.2 + h, Math.cos(a) * (D + 0.3) - 0.2],
          0.15,
        );
      }
    if (gem) s.part(gem, { bias: 0.2 }).ball(0, 2.5, D - 0.1, 0.8);
  });
}

// What they hold. Weapons are drawn along y from the hand.
const inHand = (f, side, fn, edge) => {
  if (f.close) return; // a close-up is about the face
  const { s, j } = f,
    w = side === 'L' ? j.wl : j.w,
    h = side === 'L' ? j.hL : j.hR;
  if (!w) return;
  s.push().along(h, V.add(h, w), edge || j.dir([side === 'L' ? 1 : -1, 0, 0.4]));
  fn(s);
  s.pop();
};
export { inHand };
export function sword(f, { len = 14, wide = 1.15, ramp = 'steel', hilt = 'trim', side = 'R', guard = 2.6, curve = 0, grip = 1.6 } = {}) {
  inHand(f, side, (s) => {
    s.part('leather').limb([0, -grip, 0], 0.65, [0, 1.2, 0], 0.65);
    s.part(hilt, { metal: true }).ball(0, -grip - 0.9, 0, 0.95);
    s.part(hilt, { metal: true }).limb([-guard, 1.7, 0], 0.65, [guard, 1.7, 0], 0.65);
    const c = (y) => curve * ((y - 2) / len) ** 2,
      pts = [
        [-wide, 2],
        [-wide * 0.95 + c(len * 0.5 + 2), 2 + len * 0.5],
        [-wide * 0.8 + c(len * 0.84 + 2), 2 + len * 0.84],
        [c(len + 2), 2 + len],
        [wide * 0.8 + c(len * 0.84 + 2), 2 + len * 0.84],
        [wide * 0.95 + c(len * 0.5 + 2), 2 + len * 0.5],
        [wide, 2],
      ];
    s.part(ramp, { bias: 0.1, min: 3 });
    const L = pts.slice(0, 4),
      Rr = pts.slice(3).reverse();
    for (const z of [0.35, -0.35])
      for (let i = 0; i < 3; i++) {
        const m0 = [(L[i][0] + Rr[i][0]) / 2, L[i][1], z],
          m1 = i === 2 ? [L[3][0], L[3][1], 0] : [(L[i + 1][0] + Rr[i + 1][0]) / 2, L[i + 1][1], z];
        s.use(ramp)
          .fan([[...L[i], 0], [...L[i + 1], 0], m1, m0])
          .fan([m0, m1, [...Rr[i + 1], 0], [...Rr[i], 0]]);
      }
    s.stroke(
      [
        [c(3), 3, 0.3],
        [c(len * 0.7), 2 + len * 0.7, 0.3],
      ],
      ramp,
      5,
      { over: 1 },
    );
  });
}
export function spear(
  f,
  { len = 20, back = 11, ramp = 'steel', shaft = 'wood', tip = 5, flag = null, wide = 1.4, side = 'R', prongs = false, fly = 1 } = {},
) {
  inHand(f, side, (s) => {
    s.part(shaft).limb([0, -back, 0], 0.62, [0, len, 0], 0.62);
    s.part('trim', { metal: true }).limb([0, len - 0.6, 0], 0.95, [0, len + 0.6, 0], 0.95);
    s.part(ramp, { bias: 0.12, min: 3 }).plate(
      [
        [0, len],
        [-wide, len + tip * 0.35],
        [0, len + tip],
        [wide, len + tip * 0.35],
      ],
      { thick: 0.2, ridge: 0.4 },
    );
    if (prongs)
      for (const d of [-1, 1])
        s.part(ramp, { metal: true }).tube([
          [0, len, 0, 0.6],
          [d * 2.4, len + 0.6, 0, 0.6],
          [d * 2.7, len + tip * 0.8, 0, 0.15],
        ]);
    if (flag) {
      const w = f.p.sway;
      s.part(flag).mesh(
        [0, 1, 2, 3, 4].map((i) => [
          [fly * (0.4 + i * 1.7), len - 0.6 - i * 0.55, -i * 0.3 + Math.sin(i + w) * 0.6],
          [fly * (0.4 + i * 1.7), len - 5 + i * 0.35, -i * 0.3 + Math.sin(i + w) * 0.6],
        ]),
        { open: true },
      );
    }
  });
}
export function axe(f, { len = 9, back = 5, ramp = 'steel', double = false, big = 1 } = {}) {
  inHand(f, 'R', (s) => {
    s.part('wood').limb([0, -back, 0], 0.7, [0, len + 1.4, 0], 0.7);
    for (const d of double ? [1, -1] : [1])
      s.part(ramp, { metal: true }).plate(
        [
          [0, len - 1.4 * big],
          [d * 2.4 * big, len - 3.2 * big],
          [d * 4.6 * big, len - 2.2 * big],
          [d * 5 * big, len + 0.6 * big],
          [d * 4 * big, len + 3 * big],
          [d * 2 * big, len + 2 * big],
          [0, len + 1.2 * big],
        ],
        { thick: 0.5, ridge: 0.35 },
      );
  });
}
export function hammer(f, { len = 11, back = 6, ramp = 'iron', k = 1 } = {}) {
  inHand(f, 'R', (s) => {
    s.part('wood').limb([0, -back, 0], 0.75, [0, len, 0], 0.75);
    s.part(ramp, { metal: true }).limb([-2.6 * k, len + 1, 0], 2 * k, [2.6 * k, len + 1, 0], 2 * k);
    s.part('trim', { metal: true }).limb([-0.6, len + 1, 0], 2.3 * k, [0.6, len + 1, 0], 2.3 * k);
  });
}
export function mace(f, { len = 8, ramp = 'trim' } = {}) {
  inHand(f, 'R', (s) => {
    s.part('wood').limb([0, -3, 0], 0.65, [0, len, 0], 0.65);
    s.part(ramp, { metal: true }).ball(0, len + 1.4, 0, 1.9, 2.2);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU;
      s.part(ramp, { metal: true }).limb(
        [Math.cos(a) * 1.4, len + 0.4, Math.sin(a) * 1.4],
        0.5,
        [Math.cos(a) * 2.4, len + 1.8, Math.sin(a) * 2.4],
        0.4,
      );
    }
  });
}
/** A staff; `head` draws its end in the staff's own frame. */
export function staff(f, { len = 13, back = 11, ramp = 'wood', head = null, thick = 0.75 } = {}) {
  inHand(f, 'R', (s) => {
    s.part(ramp).tube(
      [
        [0, -back, 0, thick * 0.8],
        [0.2, -back / 2, 0.1, thick],
        [0, 0, 0, thick],
        [0.15, len * 0.6, 0, thick],
        [0, len, 0, thick * 1.15],
      ],
      { seg: 8 },
    );
    head?.(s, len);
  });
  const c = f.p.charge;
  if (c && f.j.w) {
    const q = V.add(f.j.hR, V.mul(f.j.w, len + 2));
    f.s.part('light', { glow: 0.7, soft: true }).ball(...q, 1.2 + c * 0.6);
    f.s.part('light', { glow: 1, soft: true, line: false }).ball(...V.add(q, [0, 0, 2]), 0.4 + c * 0.45);
    for (let i = 0; i < 4 + c * 2; i++) {
      const a = i * 2.4 + c,
        r = 2.6 + c * 0.8 + (i % 3) * 0.7;
      f.s.stroke([V.add(q, [Math.cos(a) * r, Math.sin(a) * r, 0]), V.add(q, [Math.cos(a) * (r + 0.7), Math.sin(a) * (r + 0.7), 0])], 'light', 4, {
        soft: true,
        over: 6,
      });
    }
  }
}
export function bow(f, { ramp = 'wood', tall = 9.6, arrow = true } = {}) {
  if (f.close) return;
  const { s, j, p } = f;
  inHand(
    f,
    'L',
    () => {
      s.part(ramp);
      const pull = p.nock ? 1 : 0,
        z = (t) => 1.3 - (1 - Math.cos(t * 1.35)) * (3.4 + pull);
      const pts = [];
      for (let i = -6; i <= 6; i++) {
        const t = i / 6;
        pts.push([0, t * tall, z(t), 0.8 - Math.abs(t) * 0.35]);
      }
      s.tube(pts, { seg: 8, face: [1, 0, 0] });
      s.part('leather').limb([0, -1.2, 1.3], 1, [0, 1.2, 1.3], 1);
    },
    j.dir([0.15, 0, 1]),
  );
  // The string runs through the drawing hand while the arrow is on it.
  const F = V.norm(V.cross(V.cross(j.wl, j.dir([0.15, 0, 1])), j.wl)),
    end = (d) => V.add(j.hL, V.add(V.mul(j.wl, d * tall), V.mul(F, 1.3 - (1 - Math.cos(1.35)) * (3.4 + (p.nock ? 1 : 0)))));
  s.stroke(p.nock ? [end(1), j.hR, end(-1)] : [end(1), end(-1)], 'cream', 5, { over: 0.5 });
  if (arrow && p.nock) {
    const d = V.norm(V.sub(V.add(j.hL, V.mul(F, 1.2)), j.hR)),
      tip = V.add(j.hR, V.mul(d, 15));
    s.part('wood', { bias: 0.15 }).limb(j.hR, 0.4, tip, 0.4);
    s.part('steel', { metal: true }).limb(tip, 0.95, V.add(tip, V.mul(d, 1.7)), 0.1);
  }
}
export function quiver(f, ramp = 'leather') {
  trunk(f, (s, T) => {
    s.part(ramp).limb([2.6, T - 8, -3.9], 1.5, [-2.4, T - 0.5, -4.5], 1.7);
    for (const [x, z] of [
      [-3, -4.2],
      [-2.2, -5.2],
      [-3.4, -5.2],
    ])
      s.part('team2').limb([x, T + 1.6, z], 0.75, [x - 1.1, T + 3.6, z], 0.55);
    s.part('leather', { line: false }).limb([-4, T - 0.6, 1.6], 0.55, [3, T - 7, 3.4], 0.55);
  });
}
export function shield(f, ramp = 'team', { shape = 'heater', edge = 'trim', k = 1, sign = null, bias = 0 } = {}) {
  if (f.close) return;
  const { s, j } = f,
    h = j.hL,
    out = V.norm(j.dir([0.62, 0.05, 0.8]));
  s.push()
    .frame(V.norm(V.cross([0, 1, 0], out)), V.norm(V.cross(out, V.cross([0, 1, 0], out))), out, V.add(h, V.mul(out, 1.3)))
    .size(k);
  const P = {
    heater: [
      [-4, 5],
      [0, 5.7],
      [4, 5],
      [4.1, 0],
      [2.7, -4],
      [0, -7],
      [-2.7, -4],
      [-4.1, 0],
    ],
    round: Array.from({ length: 14 }, (_, i) => [Math.sin((i / 14) * TAU) * 4.7, Math.cos((i / 14) * TAU) * 4.7]),
    kite: [
      [-3.6, 6],
      [0, 7],
      [3.6, 6],
      [4, 2.6],
      [2.4, -4],
      [0, -9.4],
      [-2.4, -4],
      [-4, 2.6],
    ],
    tower: [
      [-4, 7],
      [0, 8],
      [4, 7],
      [4, -6],
      [0, -7.4],
      [-4, -6],
    ],
  }[shape];
  s.part(edge, { metal: true }).plate(P, { thick: 1, ridge: 0.4 });
  s.part(ramp, { line: false, bias }).plate(
    P.map(([x, y]) => [x * 0.8, y * 0.82]),
    { thick: 1.5, ridge: 0.9 },
  );
  if (sign) sign(s);
  else s.part(edge, { metal: true }).ball(0, 0.4, 1.4, 1.3, 1.3, 0.8);
  s.pop();
}
export function whip(f, ramp = 'leather') {
  if (f.close) return;
  const { s, j, p } = f;
  inHand(f, 'R', () => {
    s.part('wood').limb([0, -1.6, 0], 0.7, [0, 2.4, 0], 0.7);
  });
  const a = V.add(j.hR, V.mul(j.w || [0, 0, 1], 2.6)),
    q = (x, y, z) => V.add(a, j.dir([x, y, z]));
  const path = [
    [
      [0, 0, 0],
      [1, -2, 2],
      [0, -6, 2],
      [-2, -8, 0],
      [-1, -6, -2],
      [1, -7, 1],
    ],
    [
      [0, 0, 0],
      [0, 3, -4],
      [-1, 3, -9],
      [0, -1, -12],
      [1, -5, -11],
      [1, -7, -8],
    ],
    [
      [0, 0, 0],
      [0, 4, 2],
      [1, 7, 7],
      [2, 6, 13],
      [2, 2, 16],
      [2, 0, 15],
    ],
    [
      [0, 0, 0],
      [1, 1, 5],
      [2, 1.6, 10],
      [3, 0.6, 15],
      [4, -1.4, 20],
      [4.6, -1, 23],
    ],
  ][p.lash || 0];
  s.part(ramp).tube(
    path.map((v, i) => [...q(...v), 0.75 - i * 0.09]),
    { seg: 6 },
  );
}
/**
 * How far to sweep a wing back so that it still reads as a wing: the one that would be seen edge-on is opened toward the viewer.
 * Call it in the frame the wing hangs in. `d` is 1 for the figure's left, `base` the sweep it would like, in radians.
 */
export function sweepFor(s, d, base, least = 0.72) {
  const o = s.pt([0, 0, 0]),
    wide = (t) => {
      const q = s.pt([d * Math.cos(t), 0, -Math.sin(t)]),
        u = s.pt([0, 1, 0]);
      return Math.abs(q[0] - o[0]) / Math.hypot(u[0] - o[0], u[1] - o[1], (u[2] - o[2]) * s.k);
    };
  let t = base;
  while (t > -0.5 && wide(t) < least) t -= 0.05;
  return t;
}
/**
 * One feathered wing in its own plane: x outward times `d`, y up, from the shoulder at the origin. Broad feathers overlap like
 * shingles over a solid under-surface. `rise` is the height of the wrist, `fan` the angle of the outermost feather.
 */
export function plumage(s, { d, span, ramp, tips = null, rise, fan = 0.2, n = 10, drop = 1, thick = span * 0.075 }) {
  const lead = (t) => [d * (0.6 + t * span * 0.54), Math.sin(t * 2.1) * rise, 0];
  const feather = (r, t, len, wide, z, tip) => {
    const o = lead(t),
      a = lerp(-1.75, fan, t ** 1.15),
      A = [d * Math.cos(a), Math.sin(a)],
      S = [-A[1], A[0]],
      put = (l, w, q) => [o[0] + A[0] * len * l + S[0] * w * wide, o[1] + A[1] * len * l + S[1] * w * wide, z + q - len * l * 0.1];
    const row = (l, w) => [put(l, -w, -0.3), put(l, 0, 0.1), put(l, w, 0.3)];
    s.part(ramp, { bias: r * 0.07 - 0.05 }).mesh([row(0, 0.7), row(0.45, 1), row(0.8, 0.95), row(0.93, 0.66), row(1, 0.08)], {
      open: true,
      paint: (i) => (tip && i > 1 ? tip : null),
    });
    return put(0.72, 0, 0);
  };
  const long = (t) => span * lerp(0.44, 0.6, t) * drop,
    pts = [];
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1);
    pts.push(feather(0, t, long(t), span * 0.085, 0, tips));
  }
  s.part(ramp, { bias: -0.14, line: false });
  for (let i = 1; i < n; i++) s.fan([lead((i - 1) / (n - 1)), pts[i - 1], pts[i], lead(i / (n - 1))]);
  for (const z of [0.55, -0.55])
    for (let i = 0; i < n - 2; i++) {
      const t = (i + 0.3) / (n - 2);
      feather(1, t, long(t) * 0.52, span * 0.075, z + 0.2 * Math.sign(z), null);
    }
  s.part(ramp, { bias: 0.1 }).tube(
    [0, 0.2, 0.4, 0.62, 0.84, 1].map((t, i) => [...lead(t), thick * [0.8, 1.1, 1.15, 1, 0.75, 0.4][i]]),
    { seg: 8 },
  );
}
/** Bird or angel wings on the back, or a bat's. `open` 0 folded to 1 spread. */
export function wings(f, ramp, { span = 17, open = 0.7, tips = null, bat = false, high = 3 } = {}) {
  const flap = f.p.sway * 0.05 + (f.p.anim === 'walk' ? 0.18 * Math.sin(f.p.stride) : 0);
  trunk(f, (s, T) => {
    for (const d of [-1, 1]) {
      s.push().move(d * 1.6, T - 2, -2.8 * f.b.bulk);
      s.rot('y', d * sweepFor(s, d, 0.95 - open * 0.55)).rot('z', d * (0.3 * open - 0.1 + flap));
      if (bat) leather(s, { d, span, high, ramp, bone: tips || ramp });
      else plumage(s, { d, span, ramp, tips, rise: 1 + high * 1.5, fan: 0.05 + open * 0.2, drop: 0.72 + 0.28 * open });
      s.pop();
    }
  });
}
/** A bat's wing in its own plane: skin between fingers that all start at the wrist. */
function leather(s, { d, span, high, ramp, bone }) {
  const X = (x, y, z = 0) => [d * x, y, z - Math.abs(x) * 0.12],
    hub = [span * 0.38, high + 7],
    ends = [
      [span, high + 4],
      [span * 0.92, -5],
      [span * 0.62, -9],
      [span * 0.26, -9],
    ];
  s.part(ramp);
  for (let i = 0; i < 3; i++) {
    const a = ends[i],
      b = ends[i + 1],
      m = [((a[0] + b[0]) / 2) * 0.86, (a[1] + b[1]) / 2 + 2.4];
    s.fan([X(...hub, 0.2 * (i % 2)), X(...a), X(...m, 0.8), X(...b)]);
  }
  s.fan([X(...hub), X(...ends[3]), X(0.4, -4), X(0, 0)]);
  s.part(bone).limb(X(0, 0), 1, X(...hub), 0.8);
  for (const e of ends) s.limb(X(...hub), 0.7, X(...e), 0.3);
}
