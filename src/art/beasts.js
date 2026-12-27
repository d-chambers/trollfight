// Everything that is not a person in clothes: winged folk, shape changers, giants, golems, hounds, birds, dragons.
// Folk on two legs use the human skeleton; the rest have small skeletons of their own here.
import * as w from './wardrobe.js';
import { V, under } from './solid.js';

const TAU = Math.PI * 2,
  sin = Math.sin,
  cos = Math.cos;

/**
 * Bands of dark fur round a limb or trunk from `a` to `b`, broken so that they taper out. Drawn as lines, so they lie on any
 * shape about as thick as `ra` and `rb`.
 */
const stripes = (s, a, ra, b, rb, n, { ramp = 'ink', flat = 1, face = [0, 0, 1] } = {}) => {
  s.push().along(a, b, face);
  const L = V.len(V.sub(b, a));
  for (let i = 0; i < n; i++)
    for (const side of [0, Math.PI]) {
      const t = (i + 0.5) / n,
        y = L * t,
        r = (ra + (rb - ra) * t) * 1.03,
        c = side + (i % 2 ? 0.35 : -0.35),
        pts = [];
      for (let q = -4; q <= 4; q++) {
        const u = c + q * 0.27;
        pts.push([cos(u) * r, y - (Math.abs(q) * 0.1 * L) / n, sin(u) * r * flat]);
      }
      s.stroke(pts, ramp, 1, { over: 0.7 }).stroke(pts.slice(2, 7), ramp, 1, { over: 0.7, wide: 2 });
    }
  s.pop();
};
/** Where a band is measured along its width: a narrow edge, the cloth, a narrow edge. */
const STEPS = [0, 0.16, 0.38, 0.62, 0.84, 1];
/** A band or a cloth round part of a body that is a tube through `pts`: from `t0` to `t1` along it, `spread` to each side of the top. */
const wrap = (s, pts, t0, t1, { ramp = 'team', edge = 'trim', spread = Math.PI, grow = 0.45, face = [1, 0, 0], bias = 0.04 } = {}) => {
  const at = (t) => {
    const i = Math.min(pts.length - 2, Math.floor(t)),
      u = t - i,
      [a, b] = [pts[i], pts[i + 1]],
      m = (k, q) => (a[k] ?? a[q]) + ((b[k] ?? b[q]) - (a[k] ?? a[q])) * u;
    return [m(0), m(1), m(2), m(3), m(4, 3)];
  };
  const whole = spread >= Math.PI,
    seg = whole ? 16 : 12,
    rows = [];
  for (const u of STEPS) {
    const t = t0 + (t1 - t0) * u,
      p = at(t),
      T = V.norm(V.sub(at(Math.min(pts.length - 1.01, t + 0.05)), at(Math.max(0, t - 0.05))).slice(0, 3)),
      X = V.norm(V.cross(T, face)),
      Y = V.cross(X, T),
      row = [];
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * 2 * spread - spread,
        u = cos(a) * (p[3] + grow),
        v = sin(a) * (p[4] + grow);
      row.push([p[0] + X[0] * u + Y[0] * v, p[1] + X[1] * u + Y[1] * v, p[2] + X[2] * u + Y[2] * v]);
    }
    rows.push(row);
  }
  s.part(ramp, { bias }).mesh(rows, {
    open: true,
    paint: (i, j) => (i === 0 || i === STEPS.length - 2 || (!whole && (j === 0 || j === seg - 1)) ? edge : null),
  });
};
const beastHead = (
  f,
  ramp,
  {
    snout = 3.4,
    ears = 'up',
    muzzle = ramp,
    mane = null,
    eye = 'gold',
    tusk = false,
    horns = null,
    beak = null,
    crest = null,
    cheeks = null,
    nose = 'ink',
    tiger = false,
  } = {},
) => {
  const { s, j, p } = f;
  s.part(ramp).limb(V.add(j.neck, [0, -1, 0]), 2.6, j.head, 2.6);
  w.headAt(f, (q) => {
    q.part(ramp).ball(0, 0.8, -0.3, 3.7, 3.6, 3.9);
    if (beak) {
      q.part(beak).tube(
        [
          [0, 0, 2.6, 2, 1.8],
          [0, -0.2, 4.8, 1.5, 1.3],
          [0, -1, 6.4, 0.9, 0.8],
          [0, -2.5, 6.9, 0.15],
        ],
        { seg: 9 },
      );
      if (p.cry)
        q.part(beak, { bias: -0.15 }).tube(
          [
            [0, -1.6, 2.4, 1.2, 0.6],
            [0, -3, 4.8, 0.7, 0.4],
            [0, -3.3, 5.6, 0.1],
          ],
          { seg: 7 },
        );
    } else {
      if (cheeks)
        for (const d of [-1, 1])
          q.part(cheeks, { bias: 0.1 })
            .ball(d * 2.4, -1.1, 1.2, 1.7, 1.9, 1.9)
            .limb([d * 3, -1.2, 0.4], 1.3, [d * 4.4, -3, -0.8], 0.2);
      q.part(muzzle, { bias: 0.08 })
        .tube(
          [
            [0, -0.4, 2, 2.5, 2.2],
            [0, -0.9, 2 + snout * 0.6, 1.8, 1.4],
            [0, -0.8, 2.6 + snout, 1.2, 1],
          ],
          { seg: 10 },
        )
        .ball(0, -0.7, 2.6 + snout, 1.2, 1, 0.7);
      q.part(nose).ball(0, 0, 3.1 + snout, 0.8, 0.6, 0.5);
      q.part(muzzle, { bias: -0.12 }).tube(
        [
          [0, -2, 1.6, 1.9, 1],
          [0, p.cry ? -3.8 : -2.3, 1.6 + snout, 1, 0.6],
        ],
        { seg: 8 },
      );
      if (q.faces([0, 0, 1], 0.05))
        for (const d of [-1, 1]) q.part('bone', { line: false }).limb([d * 1, -1.6, 2 + snout], 0.4, [d * 1, -2.8, 2 + snout], 0.1);
    }
    if (ears === 'up') for (const d of [-1, 1]) q.part(ramp).limb([d * 2.4, 3, -0.6], 1.3, [d * 3.6, 7.2, -1.2], 0.2, { flat: 0.6 });
    if (ears === 'round')
      for (const d of [-1, 1]) {
        q.part(tiger ? 'ink' : ramp).ball(d * 2.9, 3.9, -0.6, 1.5, 1.7, 0.7);
        q.part(cheeks || ramp, { line: false }).ball(d * 2.9, 3.8, -0.1, 0.9, 1.1, 0.5);
      }
    if (mane) {
      q.part(mane);
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        q.limb([sin(a) * 2.6, 0.6 + cos(a) * 2.4, -1.8], 1.7, [sin(a) * 5, -0.4 + cos(a) * 4.4, -3.6], 0.4);
      }
    }
    if (crest) {
      q.part(crest);
      for (let i = 0; i < 4; i++) q.limb([0, 3.4 - i * 0.6, 0.6 - i * 1.4], 1.1, [0, 7 - i * 1.4, -2.6 - i * 1.9], 0.2, { flat: 0.7 });
    }
    if (horns)
      for (const d of [-1, 1])
        q.part(horns).tube(
          [
            [d * 2.6, 3, 0, 1.2],
            [d * 4.6, 5, -0.6, 1],
            [d * 5.4, 7.6, 0.4, 0.7],
            [d * 4.8, 10, 1.8, 0.1],
          ],
          { seg: 7 },
        );
    if (tiger) {
      for (const [x, y] of [
        [-1.5, 3.1],
        [0, 3.6],
        [1.5, 3.1],
      ])
        q.stroke(
          [
            [x * 1.5, y + 0.9, 0.8],
            [x, y - 0.8, 2.6],
          ],
          'ink',
          1,
          { over: 1, wide: 2 },
        );
      for (const d of [-1, 1])
        for (const y of [1.8, 0.2])
          q.stroke(
            [
              [d * 3.8, y + 0.8, -1.4],
              [d * 3.4, y, 1.2],
            ],
            'ink',
            1,
            { over: 1, wide: 2 },
          );
      for (const y of [3, 1, -1])
        q.stroke(
          [
            [-2.4, y, -3.2],
            [0, y + 0.7, -4.2],
            [2.4, y, -3.2],
          ],
          'ink',
          1,
          { over: 1, wide: 2 },
        );
    }
    if (tusk) for (const d of [-1, 1]) q.part('bone').limb([d * 1.6, -2, 3.6], 0.6, [d * 2, 0.4, 4.4], 0.1);
    if (q.faces([0, 0, 1], 0.08))
      for (const [x, r] of [
        [-1.7, p.eyes ? ['kkk', 'kee'] : ['...', 'kkk']],
        [1.8, p.eyes ? ['kk', 'ee'] : ['..', 'kk']],
      ])
        q.stamp([x, 1.3, 2.9], r, { k: ['ink', 0], e: [eye, 5] }, { dx: -1, dy: -1 });
  });
};
const tail = (f, pts, ramp, { rings = null } = {}) => {
  const { s, j, p } = f,
    q = p.sway,
    path = pts.map(([x, y, z, r], i) => [j.hips[0] + x + q * i * 0.4, Math.max(1.4, j.hips[1] + y), j.hips[2] + z, r]);
  s.part(ramp).tube(path, { seg: 8 });
  if (rings)
    for (let i = 1; i < path.length; i++) stripes(s, path[i - 1].slice(0, 3), path[i - 1][3], path[i].slice(0, 3), path[i][3], 2, { ramp: rings });
};
const claws = (f, ramp = 'bone') => {
  const { s, j } = f;
  for (const h of [j.hR, j.hL])
    for (const d of [-0.9, 0, 0.9]) s.part(ramp, { line: false }).limb(V.add(h, [d, -0.5, 1]), 0.5, V.add(h, [d * 1.5, -1.8, 2.6]), 0.1);
};
const hide = (f, ramp, { belly = null, legRamp = ramp } = {}) => {
  w.legs(f, legRamp, { boot: legRamp, high: 0.2, loose: 0.2 });
  w.torso(f, ramp, { belt: null, puff: 0.35, center: belly });
  w.arms(f, ramp, { bare: ramp, glove: ramp, big: 1.35, wide: 1.1 });
};
const talons = (f) => {
  const { s, j } = f;
  for (const [k, a] of [
    [j.kR, j.fR],
    [j.kL, j.fL],
  ]) {
    s.part('ochre').limb(V.lerp(k, a, 0.4), 1.1, a, 0.8);
    for (const d of [-1, 0, 1]) s.limb(a, 0.7, V.add(a, [d * 1.5, -0.9, 2.6]), 0.4);
  }
};
/** Feathers from the small of the back, `len` long and spread `wide`. */
const tailFan = (f, ramp, tip, { len = 9, wide = 1, n = 5 } = {}) => {
  const { s, j, p } = f,
    h = j.hips;
  for (let i = 0; i < n; i++) {
    const u = (i / (n - 1)) * 2 - 1,
      k = len * (1 - Math.abs(u) * 0.2),
      at = (t, side) => [h[0] + u * wide * 3.4 * t + side, h[1] - 0.5 - k * t * 0.82, h[2] - 2.6 - k * t * 0.6 - p.sway * t + (side > 0 ? 0.3 : 0)];
    s.part(ramp, { bias: 0.04 }).mesh(
      [
        [at(0, -0.9), at(0, 0.9)],
        [at(0.6, -1.5), at(0.6, 1.5)],
        [at(0.85, -1.4), at(0.85, 1.4)],
        [at(1, -0.5), at(1, 0.5)],
      ],
      { open: true, paint: (r) => (r > 0 ? tip : null) },
    );
  }
};
/** Winged folk with the head of a bird. `wingspan`, `droop` and `fan` give each kind an outline of its own. */
const birdman = (main, tip, { head = main, armor = null, weapon, crest = null, span = 19, open = 0.75, high = 3, fan = {}, ruff = null } = {}) => ({
  kin: 'flier',
  style: 'spear',
  skin: 'tan',
  floats: 3.4,
  dress(f) {
    w.legs(f, main, { boot: main, high: 0.3, loose: 0.5 });
    talons(f);
    tailFan(f, main, tip, fan);
    w.torso(f, main, { belt: 'leather', puff: 0.2 });
    if (armor) w.torso(f, armor, { metal: true, puff: 0.5 });
    w.skirt(f, 'team', { len: 6, flare: 1.2, hem: 'trim' });
    w.arms(f, 'tan', { bare: 'tan', cuff: 'leather', pauldron: armor });
    w.wings(f, main, { span, open, high, tips: tip });
    if (ruff) hackles(f, ruff);
    w.sash(f, 'team');
    beastHead(f, head, { beak: 'sulphur', ears: null, crest });
    weapon(f);
  },
});
/** Long shaggy feathers round the neck and shoulders. */
const hackles = (f, ramp) =>
  w.trunk(f, (s, T) => {
    for (let i = 0; i < 13; i++) {
      const a = (i / 13) * TAU,
        long = i % 2 ? 4.4 : 6;
      s.part(ramp, { bias: 0.06 }).limb([sin(a) * 2.6, T + 1.6, cos(a) * 2.4], 1.7, [sin(a) * (f.b.sh + 1.4), T + 1.6 - long, cos(a) * 4.6], 0.2, {
        flat: 0.7,
        seg: 7,
      });
    }
  });
const angelic = ({
  robe = 'white',
  hair = 'blond',
  style = 'long',
  wingRamp = 'white',
  tips = null,
  pairs = 1,
  armor = null,
  helm = null,
  shield = null,
  weapon,
  build,
  crown = 0,
  len = 15,
}) => ({
  kin: 'flier',
  style: 'staff',
  female: true,
  skin: 'fair',
  hair,
  floats: 4,
  build,
  dress(f) {
    w.shoes(f, 'gold');
    w.robe(f, robe, { hem: 'team', belt: 'gold', flare: 2.6, len });
    if (armor) w.torso(f, armor, { metal: true, puff: 0.6 });
    w.arms(f, 'fair', { bare: armor ? 'white' : 'fair', cuff: 'gold', armor, pauldron: armor });
    w.tabard(f, 'team', { len: 10, wide: 1.3, edge: 'gold', back: false });
    w.face(f);
    w.hair(f, hair, style, 0.8);
    if (helm) w.helm(f, helm, { cheeks: false, gorget: false, plume: 'team', brim: 'gold' });
    w.wings(f, wingRamp, { span: 18, open: 0.85, tips });
    if (pairs > 1) w.wings(f, wingRamp, { span: 13, open: 0.25, tips, high: -1 });
    if (pairs > 2) w.wings(f, wingRamp, { span: 14, open: 1, tips, high: 6 });
    if (crown) w.circlet(f, 'gold', 'light', crown);
    w.headAt(f, (s) =>
      s.part('light', { glow: 0.8, soft: true, line: false }).tube(
        Array.from({ length: 17 }, (_, i) => [sin((i / 16) * TAU) * 3.4, helm ? 9.6 : 7.6, cos((i / 16) * TAU) * 3.4 - 0.6, 0.4]),
        { seg: 5 },
      ),
    );
    if (shield) w.shield(f, 'team', { shape: 'round', edge: shield, k: 0.9 });
    weapon(f);
  },
});
const SMALL_FIEND = { hip: 9.5, torso: 7.5, sh: 4, up: 4.6, fore: 4.4, thigh: 5, shin: 5, bulk: 0.78, head: 1.12, neck: 1.2 };
const fiend = (
  ramp,
  { big = 1, hornRamp = 'bone', wingRamp = ramp, small = false, weapon = null, cloth = 'team', eye = 'gold', plateRamp = null } = {},
) => ({
  kin: 'flier',
  style: weapon ? 'spear' : 'hands',
  skin: ramp,
  floats: small ? 5 : 2,
  build: small ? SMALL_FIEND : { bulk: 1.12 * big, sh: 5.8 * big },
  dress(f) {
    hide(f, ramp);
    claws(f, 'iron');
    w.skirt(f, cloth, { len: small ? 3.4 : 6.4, flare: 1.2, folds: 7, deep: 0.16 });
    tail(
      f,
      [
        [0, -1, -2, 1.3],
        [0, -6, -6, 1],
        [1, -9, -10, 0.8],
        [2, -6, -14, 0.6],
        [2, -3, -15.5, 0.1],
      ],
      ramp,
    );
    if (plateRamp) {
      w.torso(f, plateRamp, { metal: true, puff: 0.7 });
      w.arms(f, ramp, { bare: ramp, armor: plateRamp, pauldron: plateRamp, big: 1.3 });
    }
    if (!plateRamp) w.sash(f, 'team');
    w.wings(f, wingRamp, { bat: true, span: small ? 12 : 20 * big, high: small ? 1 : 4, tips: ramp });
    beastHead(f, ramp, { snout: small ? 0.8 : 1, nose: ramp, ears: small ? 'up' : null, horns: hornRamp, eye, tusk: !small });
    weapon?.(f);
  },
});
/**
 * A wing like a mayfly's: clear skin between veins, cupped, notched along its edge and darker at the rim. `a` is the angle it
 * stands at, `z` how far behind the other pair it lies.
 */
const insectWing = (s, { d, a, long, wide, ramp, z }) => {
  const at = (t, v) => {
    const half = wide * sin(Math.min(1, t * 1.06) * Math.PI * 0.86) ** 0.7 * (0.45 + t * 0.75) + 0.25,
      u = t * long * (1 - 0.1 * Math.abs(v)),
      y = v * half;
    return [d * (u * cos(a) - y * sin(a)), u * sin(a) + y * cos(a), z - t * t * 2.4 + v * v * 1.3];
  };
  const V9 = [-1, -0.72, -0.36, 0, 0.36, 0.72, 1],
    T = [0, 0.18, 0.36, 0.54, 0.72, 0.88, 1];
  s.part(ramp, { bias: 0.1 }).mesh(
    T.map((t, i) => V9.map((v, j) => at(t - (i > 3 && j % 2 && Math.abs(v) < 1 ? 0.05 : 0), v))),
    { open: true },
  );
  // Light comes through near the root; the veins and the rim stay dark.
  s.part(ramp, { bias: 0.3, line: false }).mesh([0.08, 0.3, 0.52].map((t) => [-0.4, 0, 0.4].map((v) => V.add(at(t, v), [0, 0, 0.15]))), { open: true });
  for (const v of [-0.66, -0.22, 0.22, 0.66]) s.stroke([0.05, 0.3, 0.6, 0.94].map((t) => at(t, v * Math.min(1, t * 2))), ramp, 2, { over: 0.5 });
  for (const v of [-1, 1]) s.stroke(T.map((t) => at(t, v)), ramp, 1, { over: 0.4 });
  for (const t of [0.45, 0.72]) s.stroke([at(t, -0.7), at(t + 0.05, 0), at(t, 0.7)], ramp, 2, { over: 0.5 });
  s.dot(at(0.8, 0.35), ramp, 5, { over: 0.8, wide: 2 });
};
const sprite = ({ ramp, hair, wingRamp, tips, size = 1, style = 'long', wand = 'light', cloth = ramp }) => ({
  kin: 'flier',
  style: 'hands',
  female: true,
  skin: 'fair',
  hair,
  floats: 11,
  build: {
    hip: 9.6 * size,
    torso: 6.6 * size,
    sh: 3 * size,
    up: 4 * size,
    fore: 3.8 * size,
    thigh: 5 * size,
    shin: 4.8 * size,
    bulk: 0.62,
    head: 0.8,
    neck: 1.5,
    hipW: 1.7,
  },
  dress(f) {
    w.legs(f, 'fair', { bare: 'fair', boot: ramp, high: 0.35 });
    w.torso(f, cloth, { low: 'fair', belt: 'team' });
    w.skirt(f, cloth, { len: 5, flare: 2, folds: 6, deep: 0.22, top: 1.4 });
    w.arms(f, 'fair', { bare: 'fair', cuff: 'trim' });
    w.face(f);
    w.hair(f, hair, style, 0.7);
    const { p } = f,
      flap = p.anim === 'idle' ? [0, 0.3, 0, -0.3][p.key] : p.sway * 0.2;
    w.trunk(f, (s, T) => {
      for (const d of [-1, 1]) {
        s.push()
          .move(d * 0.8, T - 1.4, -2)
          .rot('y', d * (w.sweepFor(s, d, 0.5, 0.55) + flap));
        for (const [a, L, W, m, z] of [
          [0.8, 13.4 * size, 3.9, wingRamp, 0],
          [-0.3, 9 * size, 3.2, tips || wingRamp, -0.5],
        ])
          insectWing(s, { d, a, long: L, wide: W, ramp: m, z });
        s.pop();
      }
    });
    const { s, j } = f,
      q = V.add(j.hR, j.dir([0, 1.4, 1.4]));
    s.part(wand, { glow: 0.9, soft: true }).ball(...q, 1.1);
  },
});
/** A fish from the waist down, with the tail curling on the ground. */
const merfolk = ({ scale, hair, cloth, crown, weapon, skin = 'fair' }) => ({
  kin: 'water',
  style: 'spear',
  female: true,
  skin,
  hair,
  dress(f) {
    const { s, j, p } = f,
      h = j.hips,
      q = p.sway;
    s.part(scale).tube(
      [
        [h[0], h[1] + 3, h[2], 3.4, 2.8],
        [h[0], h[1] - 1, h[2], 4.2, 3.7],
        [h[0] + 0.4, 9, h[2] - 0.6, 3.9, 3.5],
        [h[0] + 1, 4, h[2] - 1.6, 3.2, 3],
        [h[0] + 0.6, 2.4, h[2] - 6, 2.6, 2.3],
        [h[0] - 1.4, 3, h[2] - 10.5, 1.8],
        [h[0] - 1 + q, 6.4, h[2] - 13.4, 1.1],
      ],
      { seg: 14 },
    );
    const e = [h[0] - 1 + q, 6.4, h[2] - 13.4];
    for (const d of [-1, 1])
      s.part(scale, { bias: 0.12 }).fan([e, V.add(e, [d * 3, 2.4, -1]), V.add(e, [d * 6, 6.6, -2.6]), V.add(e, [d * 1.4, 5, -1.8])]);
    for (let i = 0; i < 14; i++) s.dot([h[0] + sin(i * 2.1) * 3.2, 4 + ((i * 5) % 12), h[2] + 3], scale, i % 2 ? 5 : 2, { over: 2 });
    w.torso(f, skin, { belt: 'gold', low: null });
    w.torso(f, cloth, { low: skin, belt: null, puff: 0.05 });
    w.arms(f, skin, { bare: skin, cuff: 'gold' });
    w.face(f);
    w.hair(f, hair, 'long', 1.1);
    if (crown) w.circlet(f, 'gold', 'coral', crown);
    else w.circlet(f, 'team', null);
    weapon(f);
  },
});
/** A lantern-headed scarecrow; the carved gourd is lit from inside. */
const gourd = (ramp, glow, { k = 1, cloak = 'umber', room } = {}) => ({
  room,
  lantern: true,
  kin: 'undead',
  style: 'hands',
  skin: ramp,
  floats: 0,
  build: { hip: 12, thigh: 6.2, shin: 6, torso: 9, bulk: 0.8, sh: 4.4, head: 1.45 * k, neck: 0.6 },
  dress(f) {
    w.legs(f, 'umber', { boot: 'umber' });
    w.robe(f, cloak, { flare: 2, len: 10, belt: 'leather', deep: 0.16 });
    w.arms(f, cloak, { sleeve: 1.4 });
    w.cape(f, 'team', { len: 17, rag: 3 });
    for (const h of [f.j.hR, f.j.hL])
      for (const d of [-1, 0, 1]) f.s.part('tawny', { line: false }).limb(h, 0.5, V.add(h, [d * 1.4, -2.4, 1.4]), 0.15);
    w.headAt(f, (s) => {
      s.part(ramp);
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU;
        s.ball(sin(a) * 2.4, 0, cos(a) * 2.4, 2.3, 3.7, 2.3);
      }
      s.part('olive').tube(
        [
          [0, 3, 0, 1],
          [0.4, 5.2, -0.4, 0.8],
          [1.8, 6.4, -0.6, 0.5],
        ],
        { seg: 6 },
      );
      s.part('forest').ball(-1.6, 3.6, 0.4, 2, 0.5, 1.4);
      if (s.faces([0, 0, 1], 0.05)) {
        const key = { k: ['ink', 1], g: [glow, 4], y: [glow, 5] };
        s.stamp([-2.4, 0.9, 3.6], ['g....', 'gg...', 'gyyg.', 'gyyyg', 'ggggg'], key, { dx: -2, dy: -3, over: 3 })
          .stamp([1.6, 0.9, 4], ['....g', '..gg', '.gyyg', 'gyyyg', 'ggggg'], key, { dx: -2, dy: -3, over: 3 })
          .stamp([-0.3, -1.8, 4.2], ['g...g...g', 'gyg.g.gyg', 'ggyygyygg', '.gggyggg.', '...ggg...'], key, { dx: -4, dy: -1, over: 3 });
      }
    });
  },
});
// The big people stand on the same skeleton, thicker and drawn larger.
const giantBuild = { bulk: 1.5, sh: 7.4, up: 7, fore: 6.8, torso: 12, hip: 15.5, thigh: 7.8, shin: 7.6, head: 0.92, neck: 1.6, hipW: 3.4 };
/** Held out to the side, away from the face, with the other fist at the hip. */
const SHOULDERED = { R: [-9.4, -7.4, 4], w: [-0.42, 0.88, 0.16], grip: 0, L: [8.4, -8.6, 3] };
const giantKind = ({
  skin,
  hair,
  style = 'wild',
  cloth,
  fur = 'fur',
  weapon,
  armor = null,
  pads = null,
  beard = 1.6,
  aura = null,
  crown = 0,
  spines = null,
}) => ({
  kin: 'giant',
  large: true,
  scale: 2.05,
  style: 'great',
  skin,
  hair,
  hold: SHOULDERED,
  build: giantBuild,
  dress(f) {
    w.legs(f, skin, { bare: armor ? null : skin, boot: fur, high: 0.55, armor });
    w.torso(f, armor || skin, { metal: !!armor, belt: armor ? 'gold' : 'umber' });
    w.skirt(f, cloth, { len: 7, flare: 1.8, folds: 7, deep: 0.16, puff: 0.8 });
    w.arms(f, skin, { bare: skin, armor, cuff: armor ? null : 'leather', pauldron: armor || pads, big: 1.3 });
    if (armor) w.cape(f, 'team', { len: 22, hem: 'gold' });
    else
      w.trunk(f, (s, T) =>
        s.part(pads ? 'team' : fur).tube(
          [
            [6.4, T - 0.4, 0, 1.8],
            [2, T - 4, 4.6, 2, 0.8],
            [-4.6, 1.8, 4, 1.8, 0.8],
          ],
          { seg: 8 },
        ),
      );
    if (cloth !== 'team') w.tabard(f, 'team', { len: 7, wide: 2.2 });
    w.face(f, { look: 'fierce', beard: beard ? hair : null, long: beard, eye: aura || 'ink' });
    w.hair(f, hair, style, 0.9);
    if (crown) w.circlet(f, 'gold', 'fire', crown);
    if (aura)
      for (const [x, y, z] of [
        [-5, 1, 0],
        [5, 0, -1],
        [0, 4, -4],
      ])
        w.trunk(f, (s, T) => s.part(aura, { line: false, bias: 0.2 }).limb([x, T + y - 2, z], 1.7, [x * 1.3, T + y + 3, z - 1], 0.2));
    // Spines of ice down the shoulders and back.
    if (spines)
      w.trunk(f, (s, T) => {
        for (const [x, y, z, L] of [
          [-7.4, 0, -1, 6],
          [7.4, 0, -1, 6],
          [-3.6, 0.4, -3.6, 7.6],
          [3.6, 0.4, -3.6, 7.6],
          [0, -3, -4.6, 7],
        ])
          s.part(spines, { bias: 0.1 }).limb([x, T + y - 1, z], 1.9, [x * 1.35, T + y + L - 1, z - 3.4], 0.1, { flat: 0.7, seg: 5 });
      });
    weapon(f);
  },
});
const club = (f) =>
  w.inHand(f, 'R', (s) => {
    s.part('wood').tube(
      [
        [0, -5, 0, 1],
        [0, 2, 0, 1.1],
        [0.3, 9, 0, 2],
        [0, 15, 0, 2.7],
        [0, 17.4, 0, 1.6],
      ],
      { seg: 9 },
    );
    for (const [a, y] of [
      [0, 11],
      [2, 13],
      [4, 12],
      [1, 15.4],
      [3.4, 15],
    ])
      s.part('iron', { metal: true }).limb([sin(a) * 2, y, cos(a) * 2], 0.7, [sin(a) * 4, y + 0.6, cos(a) * 4], 0.1);
  });
/** Six-sided block from `a` to `b`. */
const slab = (s, a, b, r0, r1) => {
  s.push().along(a, b, [0, 0, 1]);
  const L = V.len(V.sub(b, a)),
    sq = (y, r) => [
      [-r, y, r * 0.9],
      [0, y, r * 1.08],
      [r, y, r * 0.9],
      [r, y, -r * 0.9],
      [0, y, -r],
      [-r, y, -r * 0.9],
    ];
  s.mesh([sq(-0.5, 0.1), sq(-0.5, r0 * 0.85), sq(L * 0.2, r0), sq(L * 0.8, r1), sq(L + 0.4, r1 * 0.85), sq(L + 0.4, 0.1)], { flat: true }).pop();
};
/** A rough stone: a ball whose corners are knocked in and out, the same way every time for one `seed`. */
const boulder = (s, [x, y, z], rx, ry, rz, seed) => {
  const rows = [],
    N = 7;
  for (let i = 0; i <= 5; i++) {
    const a = (i / 5) * Math.PI,
      r = [];
    for (let j = 0; j < N; j++) {
      const b = (j / N) * TAU + seed,
        k = 1 + 0.17 * sin(seed * 7.1 + i * 3.7 + j * 5.3),
        S = Math.max(0.01, sin(a));
      r.push([x + rx * S * cos(b) * k, y + ry * cos(a) * k, z + rz * S * sin(b) * k]);
    }
    rows.push(r);
  }
  return s.mesh(rows, { flat: true });
};
/** Figures with light in the joints. `make` is 'clay' for smooth blocks, 'rock' for piled boulders, 'iron' for riveted plate. */
const golem = (ramp, { make = 'clay', eye = 'fire', moss = null, room } = {}) => ({
  kin: 'giant',
  large: true,
  scale: 2.05,
  style: 'fist',
  skin: ramp,
  room,
  close: [2.6, 32, 104],
  build: { ...giantBuild, sh: 7.8, hip: 13.5, thigh: 7, shin: 6.6, up: 7.4, fore: 7.4, torso: 12.5 },
  dress(f) {
    const { s, j } = f,
      metal = make === 'iron',
      rock = make === 'rock',
      o = { metal };
    const block = (a, b, r0, r1, seed) => {
      s.part(ramp, o);
      if (!rock) return slab(s, a, b, r0, r1);
      const L = V.len(V.sub(b, a));
      boulder(s, V.lerp(a, b, 0.28), r0 * 1.12, L * 0.36 + 0.6, r0 * 1.1, seed);
      s.part(ramp, { bias: 0.05 });
      return boulder(s, V.lerp(a, b, 0.8), r1 * 1.16, L * 0.34 + 0.6, r1 * 1.14, seed + 2);
    };
    for (const [h, k, a, n] of [
      [j.hipR, j.kR, j.fR, 1],
      [j.hipL, j.kL, j.fL, 2],
    ]) {
      s.part(eye, { line: false, bias: 0.1 }).ball(...k, 1.8);
      block(V.lerp(h, k, -0.1), V.lerp(h, k, 0.8), 3.2, 2.9, n);
      block(V.lerp(k, a, 0.15), V.lerp(k, a, 0.95), 2.8, 3.5, n + 3);
      if (rock) {
        s.part(ramp);
        boulder(s, V.add(a, [0, 0.4, 1.4]), 3.4, 2, 4.2, n + 5);
      } else s.part(ramp, o).limb(V.add(a, [0, 0, -1]), 2.6, V.add(a, [0, -0.2, 3]), 2.2);
    }
    w.trunk(f, (q, T) => {
      if (rock) {
        q.part(ramp, { bias: -0.05 });
        boulder(q, [0, T * 0.2, 0], 5.8, 5, 4.8, 3);
        for (const [x, y, z, r, n] of [
          [-4.6, T * 0.72, 0.6, 5.2, 1],
          [4.6, T * 0.74, 0.2, 5.3, 2.2],
          [0, T * 0.62, 1.4, 5, 4.1],
        ]) {
          q.part(ramp);
          boulder(q, [x, y, z], r, r, r * 0.96, n);
        }
        for (const [x, y, z, L] of [
          [-6.4, T + 1, -2, 6],
          [-2, T + 1.4, -4, 7.6],
          [4, T + 1.2, -3.4, 5.4],
          [7.6, T, -1, 4.6],
        ])
          q.part(ramp, { bias: 0.06 }).limb([x, y - 2, z], 2.6, [x * 1.2, y + L, z - 2], 0.5, { seg: 5 });
      } else {
        q.part(ramp, o).loft(
          [
            { y: T + 1.6, rx: 0.2 },
            { y: T + 1.4, rx: 5, rz: 4 },
            { y: T - 2, rx: 9, rz: 5.6 },
            { y: T * 0.5, rx: 7.6, rz: 5.4 },
          ],
          { sq: 5, seg: 16, flat: true },
        );
        q.part(ramp, { ...o, bias: -0.06 }).loft(
          [
            { y: T * 0.5, rx: 5.4, rz: 4.2 },
            { y: 0, rx: 5.6, rz: 4.4 },
            { y: -2, rx: 4, rz: 3.4 },
          ],
          { sq: 5, seg: 16, flat: true },
        );
      }
      q.part('team', { bias: 0.16 }).plate(
        [
          [-2.8, T - 2.4],
          [0, T - 0.6],
          [2.8, T - 2.4],
          [0, T - 8.4],
        ],
        { thick: rock ? 13.6 : 12.4 },
      );
      // Its maker's colours: a cloth knotted round the waist, one end hanging before and one behind.
      const R = rock ? 6.6 : 6.1;
      q.part('team', { bias: 0.08 }).loft([{ y: 2.6, rx: R, rz: R * 0.86, m: 'trim' }, { y: 1.8, rx: R + 0.4, rz: R * 0.9 }, { y: -1.6, rx: R + 0.6, rz: R * 0.92 }], { seg: 24, folds: 9, deep: 0.03, sq: 3 });
      for (const d of [-1, 1])
        q.part('team', { bias: d > 0 ? 0.14 : 0.06 }).mesh(
          [0.6, -3, -6.4, -9.4].map((y, i) => [-1, 0, 1].map((x) => [x * (3 + i * 0.2), y - (i === 3 && !x ? -1.4 : 0), d * (R * 0.98 + i * 0.7) + f.p.sway * i * 0.2])),
          { open: true, paint: (i) => (i === 2 ? 'trim' : null) },
        );
      q.part(eye, { glow: 0.72, line: false }).plate(
        [
          [-0.9, T - 3.2],
          [0, T - 2.2],
          [0.9, T - 3.2],
          [0, T - 5.6],
        ],
        { thick: rock ? 14.2 : 13 },
      );
      if (moss)
        for (const [x, z] of [
          [-6, 1],
          [5, -2],
          [-2, -4],
        ])
          q.part(moss, { line: false }).ball(x, T - 0.6, z, 2.6, 0.9, 2);
      if (metal) {
        for (const d of [-1, 1])
          for (const x of [6.8, 4.6])
            for (const y of [2.6, 5])
              q.part('trim', { metal: true })
                .ball(d * x, T - y, 5.4, 0.62)
                .ball(d * x, T - y, -5.4, 0.62);
        // The furnace breathes through a chimney behind the shoulder.
        q.part('iron', { metal: true }).loft(
          [
            { y: T + 9.4, x: -4.4, z: -4.6, rx: 2.5 },
            { y: T + 8, x: -4.4, z: -4.6, rx: 2.5 },
            { y: T + 8, x: -4.4, z: -4.6, rx: 1.9 },
            { y: T - 2, x: -4.4, z: -4.6, rx: 2.1 },
          ],
          { seg: 12 },
        );
        q.part(eye, { glow: 0.7, line: false }).ball(-4.4, T + 9.4, -4.6, 1.9, 0.5, 1.9);
        [
          [0, 11.4, 1.5],
          [-0.8, 13.6, 1.9],
          [-2, 16, 1.4],
        ].forEach(([x, y, r], i) =>
          q.part('slate', { soft: true, line: false, bias: 0.1 + i * 0.06 }).ball(-4.4 + x - f.p.sway * i * 0.5, T + y, -4.6, r),
        );
      }
    });
    for (const [a, e, h, n] of [
      [j.shR, j.eR, j.hR, 1],
      [j.shL, j.eL, j.hL, 2],
    ]) {
      s.part(eye, { line: false, bias: 0.1 }).ball(...e, 1.7);
      s.part(ramp, o);
      if (rock) boulder(s, V.add(a, [0, 0.6, 0]), 4.4, 4, 4.2, n + 6);
      else if (metal) {
        const d = Math.sign(n - 1.5);
        s.loft(
          [
            { y: a[1] + 3.6, x: a[0], z: a[2], rx: 0.2 },
            { y: a[1] + 3.4, x: a[0], z: a[2], rx: 3.4 },
            { y: a[1] - 1.8, x: a[0] + d * 0.5, z: a[2], rx: 4.4 },
            { y: a[1] - 2.6, x: a[0] + d * 0.5, z: a[2], rx: 4.2 },
          ],
          { sq: 5, seg: 16, flat: true },
        );
      } else s.ball(...V.add(a, [0, 0.4, 0]), 3.7, 3.3, 3.5, 7);
      block(V.lerp(a, e, 0.2), V.lerp(a, e, 0.9), 2.5, 2.3, n + 1);
      block(V.lerp(e, h, 0.1), V.lerp(e, h, 0.8), 2.6, 3.2, n + 4);
      s.part(ramp, { ...o, bias: 0.05 });
      if (rock) boulder(s, h, 3.7, 3.3, 3.6, n + 8);
      else s.ball(...h, 3.3, 3, 3.3, 7);
    }
    w.headAt(f, (q) => {
      q.part(ramp, { ...o, bias: 0.05 });
      if (rock) boulder(q, [0, 0.2, 0], 4.2, 3.8, 4, 9.4);
      else if (metal)
        q.loft(
          [
            { y: 4.4, rx: 0.2 },
            { y: 4, rx: 3.6, rz: 3.8 },
            { y: -3.6, rx: 3.6, rz: 3.8 },
          ],
          { sq: 3, seg: 16, flat: true },
        ).loft(
          [
            { y: 1.9, rx: 3.9, rz: 4.1 },
            { y: 1.1, rx: 3.9, rz: 4.1 },
          ],
          { sq: 3, seg: 16 },
        );
      else
        q.loft(
          [
            { y: 3.6, rx: 0.2 },
            { y: 3.4, rx: 2.8, rz: 3 },
            { y: 1, rx: 3.7, rz: 3.8 },
            { y: -3.4, rx: 3, rz: 3.4 },
          ],
          { sq: 5, seg: 16, flat: true },
        );
      if (q.faces([0, 0, 1], 0.05) && f.p.eyes)
        q.stamp([-1.4, 0.2, 3.7], ['kkkk', 'keek'], { k: ['ink', 0], e: [eye, 5] }, { dx: -2, dy: -1, over: 2.4 }).stamp(
          [1.6, 0.2, 3.6],
          ['kkk', 'eek'],
          { k: ['ink', 0], e: [eye, 5] },
          { dx: -1, dy: -1, over: 2.4 },
        );
    });
  },
});
const changer = (ramp, belly, { tiger = false, coat = null, tailPts, ...head }) => ({
  style: 'fist',
  kin: 'tamer',
  skin: ramp,
  build: { bulk: 1.18, sh: 6.2, torso: 11.6, up: 6.8, fore: 6.8 },
  dress(f) {
    const { s, j } = f;
    hide(f, ramp, { belly });
    if (coat) {
      // What the change has left of a gentleman's coat.
      w.trunk(f, (q, T) => q.part(coat).loft([{ y: T - 1, rx: 6.6, rz: 4.6 }, { y: T - 6, rx: 6.4, rz: 5 }, { y: 1, rx: 5.4, rz: 4.6 }], { from: 0.8, to: 5.4, folds: 8, deep: 0.05, seg: 24 }));
      w.skirt(f, coat, { len: 9, flare: 2.4, folds: 9, deep: 0.22, from: 0.7, to: 5.5 });
    }
    claws(f);
    w.skirt(f, 'team', { len: 5.6, flare: 1, folds: 7, deep: 0.18 });
    if (tiger) {
      for (const [a, b, c] of [
        [j.shR, j.eR, j.hR],
        [j.shL, j.eL, j.hL],
      ]) {
        stripes(s, a, 2.6, b, 1.9, 3);
        stripes(s, b, 1.9, c, 1.5, 3);
      }
      for (const [a, b, c] of [
        [j.hipR, j.kR, j.fR],
        [j.hipL, j.kL, j.fL],
      ]) {
        stripes(s, V.lerp(a, b, 0.3), 3, b, 2.2, 2);
        stripes(s, b, 2.2, c, 1.6, 3);
      }
      w.trunk(f, (q, T) => {
        for (let i = 0; i < 5; i++) {
          const y = T - 1.6 - i * 2.1,
            R = f.b.sh * (1.02 - i * 0.04) + 0.4;
          for (const d of [-1, 1]) {
            const arc = (from, to) =>
              Array.from({ length: 6 }, (_, k) => {
                const a = from + ((to - from) * k) / 5;
                return [d * sin(a) * R, y + (k - 2) * 0.35, cos(a) * 4.2];
              });
            q.stroke(arc(0.75, 1.7), 'ink', 1, { over: 0.9, wide: 2 }).stroke(arc(3, 2), 'ink', 1, { over: 0.9, wide: 2 });
          }
        }
      });
    }
    beastHead(f, ramp, { muzzle: belly, tiger, ...head });
    tail(f, tailPts, ramp, { rings: tiger ? 'ink' : null });
  },
});

/** A person with wings and a bird's temper: the winged folk who have names. */
const winged = ({ wingRamp, tips, span = 19, open = 0.7, high = 3.4, dress, ...rest }) => ({
  kin: 'flier',
  style: 'spear',
  skin: 'tan',
  hair: 'raven',
  floats: 3.4,
  ...rest,
  dress(f) {
    dress(f);
    w.wings(f, wingRamp, { span, open, high, tips });
  },
});
/** A single lock of white from the brow back. */
const whiteLock = (f) => w.headAt(f, (s) => s.part('white', { line: false }).limb([-1.6, 4.2, 2.6], 0.8, [-3.6, 2, 2], 0.7).limb([-3.6, 2, 2], 0.6, [-3.9, -1.6, 1], 0.3));
/** The lord below: a handsome man with four horns, and wings that have seen use. */
const archfiend = {
  kin: 'flier',
  style: 'spear',
  role: 'boss',
  skin: 'ashen',
  hair: 'raven',
  floats: 2.4,
  build: { bulk: 1.18, sh: 6.4, hip: 18.4, torso: 12, thigh: 9.2, shin: 9 },
  dress(f) {
    w.legs(f, 'onyx', { boot: 'onyx', high: 0.4 });
    w.torso(f, 'ashen', { belt: 'gold' });
    w.skirt(f, 'wine', { len: 13, flare: 2.4, folds: 7, deep: 0.16, hem: 'gold', from: 0.5, to: 5.78 });
    w.tabard(f, 'team', { len: 12, wide: 1.8, edge: 'gold' });
    w.arms(f, 'ashen', { bare: 'ashen', cuff: 'gold', big: 1.15 });
    claws(f, 'ink');
    w.wings(f, 'onyx', { bat: true, span: 23, high: 6, tips: 'wine' });
    w.trunk(f, (s, T) => s.part('gold', { metal: true }).loft([{ y: T + 1, rx: 3 }, { y: T - 1.4, rx: 6, rz: 4 }, { y: T - 3, rx: 6.6, rz: 4.6 }], { seg: 24, folds: 8, deep: 0.06 }));
    w.face(f, { look: 'grim', eye: 'fire' });
    w.hair(f, 'raven', 'long', 1);
    w.headAt(f, (s) => {
      for (const d of [-1, 1]) {
        s.part('bone').tube([[d * 2.4, 3.4, 0.8, 1.2], [d * 4.6, 5.4, -1, 1.1], [d * 5.4, 8.4, -4, 0.8], [d * 4.4, 11, -6, 0.1]], { seg: 8 });
        s.part('bone').tube([[d * 3.4, 1.6, -0.6, 1], [d * 6, 1.6, -2.4, 0.9], [d * 7.6, 3.4, -5, 0.6], [d * 7.4, 5.6, -7, 0.1]], { seg: 8 });
      }
    });
    w.spear(f, { len: 18, prongs: true, ramp: 'gold', shaft: 'umber', wide: 1.8, tip: 6 });
  },
};
/** Six wings. White and gold for the one who stayed; black at the ends, with a broken ring, for the one who fell. */
const sixWings = (fallen) => ({
  kin: 'flier',
  style: 'spear',
  role: 'boss',
  female: true,
  skin: 'fair',
  hair: fallen ? 'raven' : 'blond',
  floats: 4.4,
  build: { bulk: 0.86, hip: 18, torso: 10.8 },
  dress(f) {
    const cloth = fallen ? 'shadow' : 'cream',
      metal = fallen ? 'iron' : 'gold';
    w.shoes(f, metal);
    w.robe(f, cloth, { hem: 'team', belt: metal, flare: 3, len: 17, deep: fallen ? 0.18 : 0.1 });
    w.torso(f, metal, { metal: true, puff: 0.5, belt: null });
    w.arms(f, 'fair', { bare: 'fair', cuff: metal, pauldron: metal });
    w.tabard(f, 'team', { len: 13, wide: 1.4, edge: metal, back: false });
    w.face(f, { look: fallen ? 'fierce' : 'calm', eye: fallen ? 'fire' : 'ink' });
    w.hair(f, f.hair, fallen ? 'long' : 'bob', 1.3);
    const ramp = fallen ? 'slate' : 'white',
      tips = fallen ? 'onyx' : 'gold';
    w.wings(f, ramp, { span: 21, open: 1, tips, high: 6.4 });
    w.wings(f, ramp, { span: 19, open: 0.72, tips, high: 2 });
    w.wings(f, ramp, { span: 14, open: 0.18, tips, high: -1.4 });
    // An open ring of light; the fallen one's has broken in two and gone out.
    w.headAt(f, (s) => {
      const arc = (from, to, tilt) => Array.from({ length: 13 }, (_, i) => { const a = from + ((to - from) * i) / 12; return [sin(a) * 4.4, 8.4 + sin(a) * tilt, cos(a) * 4.4 - 0.8, 0.55]; });
      if (fallen) for (const [a, b, t] of [[0.5, 2.6, 0.5], [3.4, 5.5, -0.4]]) s.part('iron', { metal: true }).tube(arc(a, b, t), { seg: 6 });
      else s.part('light', { glow: 0.8, soft: true, line: false }).tube(arc(0.5, 5.78, 0), { seg: 6 });
    });
    if (fallen) w.sword(f, { len: 18, wide: 1.5, ramp: 'shadow', hilt: 'iron', guard: 3 });
    else w.spear(f, { len: 18, tip: 9, wide: 1.5, ramp: 'light', shaft: 'gold' });
  },
});
/** One of two brothers. They wear their armour on opposite shoulders and share one face, not counting the eye. */
const twin = ({ hand, beard, cloth, eye = false }) => ({
  kin: 'giant',
  role: 'boss',
  large: true,
  scale: 2.12,
  style: 'great',
  skin: 'tan',
  hair: beard,
  hold: SHOULDERED,
  build: { ...giantBuild, bulk: 1.62, hip: 16, torso: 12.8 },
  dress(f) {
    const { s, j } = f,
      d = hand === 'R' ? -1 : 1,
      q = d < 0 ? j.shR : j.shL;
    w.legs(f, 'tan', { bare: 'tan', boot: 'fur', high: 0.6 });
    w.torso(f, 'tan', { belt: 'iron' });
    w.skirt(f, cloth, { len: 9, flare: 2, folds: 8, deep: 0.14, puff: 0.8, hem: 'trim' });
    w.tabard(f, 'team', { len: 9, wide: 2.4 });
    w.arms(f, 'tan', { bare: 'tan', cuff: 'iron', big: 1.35 });
    s.part('steel', { metal: true }).ball(...V.add(q, [d * 0.8, -1, 0]), 5, 3.8, 5);
    s.part('steel', { metal: true }).ball(...V.add(q, [d * 0.4, 1.2, 0]), 4.4, 3.2, 4.4);
    for (const [x, y, z] of [[5.4, 5, 0], [3, 7, 0], [6.6, 1.4, 0]]) s.part('iron', { metal: true }).limb(V.add(q, [d * x * 0.5, y * 0.4, 0]), 1.2, V.add(q, [d * x, y, z]), 0.1);
    // Straps cross the chest from the plate.
    w.trunk(f, (t, T) => t.part('leather').tube([[d * 6, T - 0.4, 1, 1.4], [d * 2, T - 4, 5.6, 1.5, 0.6], [-d * 5, 2, 5, 1.4, 0.6]], { seg: 8 }));
    w.face(f, { look: 'fierce', beard, long: 5 });
    w.headAt(f, (t) => {
      for (let i = 0; i < 4; i++) t.part(beard, { bias: 0.1 }).ball(0, -5.4 - i * 1.6, 3.4 - i * 0.1, 1.7 - i * 0.22, 1.1, 1.2);
      t.part('trim', { metal: true }).ball(0, -11.6, 3, 1, 0.8, 1);
      if (eye) {
        t.part('ink').ball(1.8, 0.3, 3, 1.5, 1.4, 0.8);
        t.stroke([[-3.4, 2.8, 2.2], [1.8, 1.2, 3.8], [3.8, 0.2, 0.6]], 'ink', 1, { over: 1, wide: 2 });
      } else for (const x of [-1.2, 0, 1.2]) t.stroke([[x, 4.4, 1.6], [x, 3, 3.2]], 'crimson', 3, { over: 1.2, wide: 2 });
    });
    if (eye) w.axe(f, { len: 14, double: true, big: 1.25 });
    else w.hammer(f, { len: 14, k: 1.7 });
  },
});
/** Thick folds of flesh along a trunk of it: rings of muscle that catch the light. */
const sinew = (s, pts, ramp, { seg = 14, n = 5 } = {}) => {
  s.part(ramp).tube(pts, { seg });
  for (let i = 1; i < pts.length - 1; i++)
    for (let k = 0; k < n; k++) {
      const a = (k / n) * TAU + i, [x, y, z, R] = pts[i], [x2, y2, z2, R2] = pts[i + 1];
      s.stroke([[x + sin(a) * R, y, z + cos(a) * R], [x2 + sin(a + 0.3) * R2, y2, z2 + cos(a + 0.3) * R2]], ramp, k % 2 ? 1 : 4, { over: 1.4 });
    }
};
/**
 * The god below comes up in three parts, each a fighter of its own: the trunk in the back row, and two heads on serpent necks over
 * the ends of the front row. The necks grow out of the shoulders of the trunk, so that the three close into one. `NECK` is where the
 * trunk stands, seen from a head, in model units at that head's scale: see `fieldSpot` in fields.js.
 */
const GOD = 2.1,
  TRUNK = 2.02;
const NECK = { side: 74 / GOD, back: 84 / GOD };
/** Points along a smooth curve through `pts` [x, y, z, r], `n` to each piece. */
const curve = (pts, n) => {
  const o = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [a, b, c, d] = [pts[Math.max(0, i - 1)], pts[i], pts[i + 1], pts[Math.min(pts.length - 1, i + 2)]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      o.push(b.map((v, q) => 0.5 * (2 * v + (c[q] - a[q]) * t + (2 * a[q] - 5 * v + 4 * c[q] - d[q]) * t * t + (3 * v - a[q] - 3 * c[q] + d[q]) * t ** 3)));
    }
  }
  return [...o, pts.at(-1)];
};
/** Smoke as black as the god itself, torn below: [x, y, z, size] places, and the heights between which it thins out. */
const gloom = (s, p, puffs, fade) => {
  puffs.forEach(([x, y, z, r], i) => {
    const drift = p.sway * (i % 3) * 0.7;
    s.part('ink', { soft: true, line: false, bias: (i % 3) * 0.07 - 0.1, fade }).ball(x + drift, y + p.breath * (i % 2), z, r * 1.25, r * 0.62, r, 12);
  });
};
const neckOf = (s, p, d) => {
  // d is 1 for the head to the god's left. It strikes with the neck, and falls with it.
  const low = p.fall * 22,
    hit = Math.max(0, p.neck),
    // The right one swings out, or it would lie on the trunk behind it.
    out = d < 0 ? 12 : 0,
    hd = [p.sway * 1.6 - out, 35 + out * 0.4 - low - hit * 6 + p.breath, 4 + p.neck * 6];
  const from = [-d * NECK.side + (d * (d > 0 ? 32 : 24) * TRUNK) / GOD, 41 - p.fall * 12, -NECK.back],
    path = curve(
      [
        [...from, 6],
        [from[0] + d * 8, 47 - low * 0.8, from[2] + 4, 5.6],
        [from[0] * 0.62 + d * 11 - out * 0.7, 47 - low, from[2] * 0.66, 4.8],
        [from[0] * 0.4 + d * 6 - out, 33 - low * 0.9, from[2] * 0.38, 4.3],
        [from[0] * 0.16 - out, 29 - low * 0.8 + p.sway, from[2] * 0.2, 3.9],
        [hd[0] - d * 0.6, hd[1] - 2.6, hd[2] - 6.4, 3.7],
        [hd[0], hd[1], hd[2] - 1, 3.4],
      ],
      6,
    );
  // The hide below, and over it plates like a snake's, each lying on the next.
  s.part('ink', { bias: 0.12 }).tube(path, { seg: 12 });
  for (let i = 0; i + 1 < path.length; i++) {
    const a = path[i],
      b = path[i + 1],
      T = V.norm(V.sub(b.slice(0, 3), a.slice(0, 3))),
      side = V.norm(V.cross(T, [0, 1, 0])),
      up = V.cross(side, T),
      R = a[3],
      place = (q, r, lift = 0) => [0, 1, 2].map((k) => a[k] + T[k] * lift + (side[k] * sin(q) + up[k] * cos(q)) * r);
    for (const e of [-1, 1]) for (let k = 0; k < 3; k++) {
      const q = e * (0.52 + k * 0.72) + (i % 2) * e * 0.3;
      s.part(k === 2 ? 'slate' : (i + k) % 3 ? 'onyx' : 'charcoal', { bias: (i % 2) * 0.05 - 0.02 - k * 0.04 }).fan([place(q - 0.42, R * 1.02, -0.2), place(q, R * 1.24, -1.6), place(q + 0.42, R * 1.02, -0.2), place(q + 0.3, R * 1.04, 1.7), place(q - 0.3, R * 1.04, 1.7)]);
    }
    // The spine shows: a knuckle of bone to every plate, and a thorn on every second one.
    s.part('bone', { bias: -0.1 }).ball(...place(0, R * 1.05, 0.6), R * 0.3, R * 0.26, R * 0.34, 7);
    if (i % 2) s.part('bone', { bias: -0.04 }).tube([[...place(0, R), R * 0.3], [...place(0, R * 1.7, -0.8), R * 0.2], [...place(0, R * 2.3, -2.6), 0.08]], { seg: 6 });
  }
  // A collar of broken plates where it leaves the shoulder; it closes the end when the trunk has fallen.
  const T0 = V.norm(V.sub(path[2].slice(0, 3), path[0].slice(0, 3))),
    ring = (t, R) => [...V.add(from, V.mul(T0, t)), R];
  s.part('ink', { bias: 0.02 }).tube([ring(-6, 0.2), ring(-4.6, 4.4), ring(0, 6)], { seg: 12 });
  for (const [t, R, k] of [[-1.5, 6.8, 0], [1.6, 6.5, 0.05]]) s.part('onyx', { bias: k }).tube([ring(t - 2.4, R * 0.92), ring(t, R * 1.08), ring(t + 0.8, R * 0.9)], { seg: 9 });
  s.push().move(...hd).rot('x', 0.12 + p.neck * 0.16 + p.fall * 0.5).rot('z', d * 0.4 * p.fall).rot('y', -d * 0.22);
};
const godHead = (draw, close) => ({ kin: 'god', role: 'boss', huge: true, scale: GOD, room: 'shadow', close, draw });
/** A long skull with a jaw that opens; `ramp` its hide, `tooth` its teeth. Returns how far the jaw hangs. */
const serpentSkull = (s, p, ramp, tooth, { bias = 0 } = {}) => {
  const open = 0.16 + Math.max(0, p.jaw) * 0.62;
  s.part(ramp, { bias }).loft([{ y: 5.4, z: -1, rx: 2.2, rz: 3 }, { y: 4, z: -1, rx: 5.2, rz: 5.4 }, { y: 0.4, z: -1, rx: 6, rz: 6 }, { y: -2.6, z: -1, rx: 4.4, rz: 5 }], { seg: 18 });
  s.part(ramp, { bias: bias + 0.04 }).tube([[0, 2.4, 2, 5.2, 3.6], [0, 1.6, 8, 3.9, 2.7], [0, 0.9, 13.6, 3, 2.2], [0, 0.4, 16.4, 1.8, 1.4], [0, 0.2, 17.2, 0.2, 0.2]], { seg: 14, face: [0, 1, 0] });
  for (const d of [-1, 1]) {
    s.part(ramp, { bias: bias + 0.08 }).limb([d * 4.6, 3.6, 0.6], 1.6, [d * 2.2, 3.5, 7.6], 1);
    s.part('ink', { line: false }).ball(d * 1.2, 1.8, 16, 0.6, 0.5, 0.6, 6);
  }
  // The gape, then the lower jaw on its hinge.
  s.part('ink', { line: false }).tube([[0, -1.4, 2, 4, 1.6], [0, -1.6, 9, 3, 1.4], [0, -1.2, 14.6, 2, 0.9]], { seg: 8, face: [0, 1, 0] });
  s.push().move(0, -1.6, 0).rot('x', open);
  s.part(ramp, { bias: bias - 0.05 }).tube([[0, -1.6, -1, 4.6, 2], [0, -1.6, 5, 3.6, 1.6], [0, -1.2, 11, 2.7, 1.3], [0, -0.8, 14.6, 0.3, 0.3]], { seg: 12, face: [0, 1, 0] });
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) s.part(tooth, { bias: 0.1, line: false }).limb([d * (3.1 - i * 0.32), -0.6, 4 + i * 1.8], 0.7, [d * (3.3 - i * 0.32), 2.2 + (i === 4 ? 1.6 : 0), 4.6 + i * 1.8], 0.08, { seg: 5 });
  s.pop();
  for (let i = 0; i < 6; i++) for (const d of [-1, 1]) s.part(tooth, { bias: 0.14, line: false }).limb([d * (3.5 - i * 0.34), -0.2, 5 + i * 2], 0.8, [d * (3.6 - i * 0.34), -3 - (i === 4 ? 2 : 0), 5.4 + i * 2], 0.08, { seg: 5 });
  return open;
};
/** To the right, a horned beast that burns from within. */
const godRight = godHead((s, p) => {
  neckOf(s, p, -1);
  // A mane of low fire, which the horns stand in.
  for (let i = 0; i < 9; i++) {
    const a = -1.9 + (i / 8) * 3.8,
      L = 8 + (i % 3) * 3 + p.breath * 2;
    s.part('fire', { glow: i % 2 ? 0.44 : 0.6, line: false, soft: true }).tube([[sin(a) * 4, 1 + cos(a) * 4, -3, 2.3], [sin(a) * 7, 2 + cos(a) * 7.4, -6, 1.9], [sin(a) * 9 + p.sway, 3 + cos(a) * (6 + L * 0.6), -8 - (i % 2) * 2, 0.1]], { seg: 7 });
  }
  serpentSkull(s, p, 'onyx', 'bone');
  for (const d of [-1, 1]) {
    s.part('bone', { bias: -0.06 }).tube([[d * 4.4, 4.6, -1, 2.7], [d * 9.4, 8, -4, 2.5], [d * 13.6, 6, -4.6, 2.1], [d * 15.4, 0.6, -1, 1.6], [d * 13.4, -3.4, 4, 1], [d * 11, -2, 8, 0.1]], { seg: 9 });
    for (let i = 0; i < 6; i++) s.stroke([[d * (6 + i * 1.7), 9.4 - Math.abs(i - 2) * 0.6, -2 - i * 0.4], [d * (5.8 + i * 1.5), 5 - Math.abs(i - 2) * 0.5, -0.6 - i * 0.2]], 'bone', 1, { over: 2 });
    s.part('bone', { bias: -0.04 }).tube([[d * 3, 5, 2, 1.4], [d * 4.4, 9.4, 1, 1.1], [d * 3.8, 14, 3, 0.1]], { seg: 7 });
    s.part('onyx', { bias: 0.08 }).limb([d * 5, -2, 0], 1.3, [d * 9, -5, -3], 0.1);
  }
  s.part('bone').limb([0, 3, 12], 1.1, [0, 7.6, 14], 0.08);
  // Cracks in the hide, with the fire behind them.
  for (const d of [-1, 1]) for (const path of [[[d * 1, 5, 4], [d * 2, 3.8, 8], [d * 1.4, 3.4, 12]], [[d * 5.4, 2, 1], [d * 4.6, 0.6, 5], [d * 3.6, 0.6, 9]]]) { s.stroke(path, 'fire', 2, { over: 1.4, wide: 2 }); s.stroke(path, 'fire', 4, { over: 1.5 }); }
  if (p.eyes) for (const d of [-1, 1]) s.stamp([d * 4.2, 2.6, 5.2], ['.kkkkk.', 'kgyyyyk', 'kkgyygk', '..kkkk.'], { k: ['ink', 0], g: ['fire', 3], y: ['fire', 5] }, { dx: -3, dy: -2, over: 1.6 });
  s.part('fire', { glow: 0.62, line: false }).ball(0, -1.8, 7, 2, 0.8, 4);
  if (p.blow) breathe(s, [0, -2, 15], [0, -0.42, 1], 'fire', 1.5);
  s.pop();
}, [1.9, 42, 106]);
/** To the left, a pale one without eyes: ice has closed over the place where they were. */
const godLeft = godHead((s, p) => {
  neckOf(s, p, 1);
  serpentSkull(s, p, 'marble', 'frost', { bias: -0.08 });
  s.part('frost', { bias: -0.1 }).loft([{ y: 6.6, z: 1, rx: 2, rz: 2.6 }, { y: 4.6, z: 3, rx: 4.9, rz: 6 }, { y: 2.6, z: 4, rx: 5.4, rz: 6 }], { seg: 7, flat: true });
  // A crown of icicles, swept back, and a beard of them under the jaw.
  for (let i = 0; i < 9; i++) {
    const a = -1.7 + (i / 8) * 3.4,
      L = 9 + (i % 2 ? 0 : 5) - Math.abs(i - 4) * 0.5;
    s.part('frost', { bias: i % 2 ? -0.1 : 0 }).limb([sin(a) * 4.6, 1 + cos(a) * 3.6, -2], 1.7, [sin(a) * (5 + L * 0.7), 2 + cos(a) * (4 + L * 0.6), -4 - L * 0.7], 0.1, { seg: 5 });
  }
  const jaw = Math.max(0, p.jaw) * 5;
  for (const [x, z, L] of [[-3, 3, 7], [3, 3, 6], [-1.6, 6.6, 8], [1.8, 7, 6], [0, 10, 5]]) s.part('frost', { bias: -0.04 }).limb([x, -4 - jaw * z * 0.08, z], 1.1, [x * 1.1, -4 - L - jaw * z * 0.08, z - 1], 0.08, { seg: 5 });
  for (const d of [-1, 1]) {
    s.stroke([[d * 5, 0.6, 2], [d * 4, -0.4, 6], [d * 3.4, 0, 10]], 'slate', 1, { over: 1.4 });
    s.stroke([[d * 1, 4.6, 7], [d * 2, 3.4, 10], [d * 1.4, 2.6, 13]], 'slate', 1, { over: 1.4 });
  }
  if (p.blow) breathe(s, [0, -2, 15], [0, -0.42, 1], 'frost', 1.5);
  s.pop();
}, [1.9, 29, 100]);
/** Eyes sunk in bone, with a light in them. */
const burning = (s, p, x, y, z, ramp, shut = 2) => {
  if (!s.faces([0, 0, 1], 0.05)) return;
  for (const d of [-1, 1]) s.stamp([d * x, y, z], p.eyes ? ['kkkkkkk', 'kkggggk', 'kgyyygk', '.kggyg.', '..kkk..'] : ['.......', 'kkkkkkk', '.kkkkk.'], { k: ['ink', 0], g: [ramp, 3], y: [ramp, 5] }, { dx: -3, dy: -2, over: shut });
};
/** The trunk: ribs with a fire behind them, two great arms, and a crowned face with an eye set upright in its brow. */
const godBody = {
  ...godHead((s, p) => {
    const b = p.breath * 0.5;
    s.move(0, -11 - p.fall * 14, 0).rot('x', p.rear * 0.4 + p.fall * 0.3);
    // Below the ribs there is nothing to be seen but smoke.
    const mist = [];
    for (let i = 0; i < 22; i++) { const a = i * 2.4, R = 14 + (i / 22) * 20; mist.push([sin(a) * R, 17 - (i / 22) * 4 + (i % 4) + p.fall * 12, cos(a) * R * 0.8, 8.6 - (i / 22) * 5]); }
    gloom(s, p, mist, [16, 3]);
    s.part('ink', { soft: true, line: false, fade: [16, 1] }).loft([{ y: 26, rx: 15, rz: 12 }, { y: 16, rx: 26, rz: 21 }, { y: 4, rx: 38, rz: 32 }], { seg: 40, folds: 9, deep: 0.16, turn: p.sway });
    s.part('ink', { bias: 0.1 }).loft([{ y: 57 + b, rx: 5, z: -3 }, { y: 53 + b, rx: 19, rz: 12, z: -2 }, { y: 45 + b, rx: 22, rz: 14.6 }, { y: 32, rx: 16, rz: 12.4 }, { y: 20, rx: 17, rz: 14 }], { seg: 26, folds: 9, deep: 0.05 });
    s.part('shadow', { bias: -0.1 }).loft([{ y: 50 + b, rx: 13, rz: 12.6, z: 2 }, { y: 40, rx: 14, rz: 13.6, z: 1.6 }, { y: 24, rx: 10, rz: 12.6, z: 1.4 }, { y: 14, rx: 12, rz: 14, z: 1.4 }], { from: -1.15, to: 1.15, seg: 16, folds: 11, deep: 0.05 });
    // Something burns in there, and the ribs stand black and white before it.
    s.part('fire', { glow: 0.42 + p.breath * 0.14, line: false }).ball(0, 34, 12.4, 7, 9, 3, 16);
    s.part('fire', { glow: 0.76 + p.breath * 0.2, line: false }).ball(0, 34, 13.6, 3.6, 5.4, 2.6, 12);
    for (let i = 0; i < 6; i++) for (const d of [-1, 1]) {
      const y = 48 - i * 4.4 + b, R = 16 - i * 0.9;
      s.part('bone', { bias: -0.12 }).tube([[d * 1.6, y - 2.4, 17 - i * 0.3, 1.3], [d * R * 0.62, y - 1, 15.4 - i * 0.4, 1.4], [d * R * 1.12, y + 1.6, 8.4, 1.5], [d * R * 1.26, y + 3, 1, 0.6]], { seg: 7 });
    }
    s.part('bone', { bias: -0.08 }).tube([[0, 48 + b, 17, 1.9], [0, 36, 16.4, 1.7], [0, 24, 15, 0.5]], { seg: 7 });
    for (const d of [-1, 1]) {
      const up = p.flap * 6 + p.fall * 6, reach = Math.max(0, p.neck) * 9;
      const sh = [d * 21, 48 + b, -1], el = [d * 35, 39 + up, 1 + reach * 0.4], hn = [d * 36, 25 + up * 1.6, 13 + reach];
      // The shoulder is a heap of plates, out of which the serpents grow.
      for (const [y, r, k] of [[4, 6, 0.06], [0.4, 8, 0.02], [-3.4, 8.6, -0.03]]) s.part('onyx', { bias: k }).loft([{ y: sh[1] + y + 5.6, x: sh[0], z: sh[2], rx: 0.1 }, { y: sh[1] + y + 4.6, x: sh[0], z: sh[2], rx: r * 0.5 }, { y: sh[1] + y + 1.6, x: sh[0], z: sh[2], rx: r }, { y: sh[1] + y - 1.6, x: sh[0], z: sh[2], rx: r + 1 }], { seg: 12, folds: 6, deep: 0.08 });
      for (const [x, y, z, L] of [[7, 0, 3, 8], [8, -3, -4, 9]]) s.part('bone', { bias: -0.08 }).limb(V.add(sh, [d * x, y, z]), 1.7, V.add(sh, [d * (x + 6), y + L, z - 2]), 0.1);
      s.part('ink', { bias: 0.14 }).limb(sh, 5.4, el, 4);
      s.part('onyx', { bias: 0.02 }).limb(el, 4.4, hn, 3.2);
      for (let k = 0; k < 4; k++) { const q = V.lerp(el, hn, 0.1 + k * 0.24); s.part(k % 2 ? 'charcoal' : 'onyx', { bias: 0.05 }).fan([V.add(q, [d * 1, 4.4, 2]), V.add(q, [d * 5, 1, 1]), V.add(q, [d * 3.6, -3.4, 2.6]), V.add(q, [-d * 1, -1.6, 4.4])]); }
      s.part('ink', { bias: 0.16 }).ball(...hn, 3.8);
      for (const c of [-3, -1, 1, 3]) s.part('bone', { bias: -0.04 }).tube([[...V.add(hn, [c, -1, 1]), 1.3], [...V.add(hn, [c * 1.7, -4, 6]), 1], [...V.add(hn, [c * 1.8, -9, 7]), 0.1]], { seg: 6 });
    }
    // The face. The neck is drawn in, so that it glowers out from between the shoulders.
    s.push().move(p.sway * 0.6 - 4, 64 + b - Math.max(0, p.neck) * 4 - p.fall * 5, 8 + Math.max(0, p.neck) * 4).rot('x', 0.2 + p.neck * 0.08 + p.fall * 0.4);
    s.part('ink', { bias: 0.12 }).limb([0, -14, -7], 10, [0, -2, -2], 7.4);
    s.part('bone', { bias: -0.05 }).ball(0, 3, -1, 8.6, 8.4, 8.4).ball(0, -2.4, 3, 6.4, 4.4, 5.4);
    s.part('ink').ball(0, -1, 3.4, 5.4, 3, 5.6);
    for (const d of [-1, 1]) {
      s.part('bone', { bias: 0 }).limb([d * 6, 2.4, 5.4], 1.8, [d * 1.4, 0.8, 8], 1.6).ball(d * 5.4, -2, 5.4, 2, 1.7, 2);
      // Horns that spread like a bull's, wider than its shoulders.
      s.part('onyx', { bias: 0.06 }).tube([[d * 6, 7, -2, 3.6], [d * 14, 9, -5, 3.4], [d * 22, 10, -5, 2.8], [d * 28, 15, -3, 1.9], [d * 28.6, 23, -1, 0.1]], { seg: 11 });
      for (let i = 0; i < 6; i++) s.stroke([[d * (10 + i * 2.6), 12.4 + i * 0.2, -3.6], [d * (9.4 + i * 2.6), 6.4 + i * 0.3, -2]], 'ink', 0, { over: 2.4 });
      s.part('onyx', { bias: 0.04 }).tube([[d * 7.4, 3, -1, 2.4], [d * 13, 1, 1, 2], [d * 15, -4, 5, 1.4], [d * 12.6, -8.6, 8.6, 0.1]], { seg: 9 });
    }
    const jaw = 1 + Math.max(0, p.jaw) * 5;
    s.part('ink', { line: false }).ball(0, -4.6 - jaw * 0.5, 5.4, 4.6, 1 + jaw * 0.6, 3);
    s.part('bone', { bias: -0.08 }).tube([[-5.4, -4 - jaw * 0.6, 2, 1.8], [-3.6, -7 - jaw, 6.4, 1.9], [0, -8 - jaw, 8, 2.1], [3.6, -7 - jaw, 6.4, 1.9], [5.4, -4 - jaw * 0.6, 2, 1.8]], { seg: 8, face: [0, 1, 0] });
    for (const x of [-3.8, -2.3, -0.8, 0.8, 2.3, 3.8]) {
      const z = 8.6 - Math.abs(x) * 0.5;
      s.part('bone', { line: false, bias: 0.06 }).limb([x, -3.2, z], 0.8, [x, -5.8, z], 0.15).limb([x + 0.6, -6.4 - jaw, z], 0.7, [x + 0.6, -4.2 - jaw, z], 0.15);
    }
    s.part('gold', { metal: true, bias: -0.08 }).loft([{ y: 10, z: -1, rx: 7.4, rz: 7.4 }, { y: 7.6, z: -1, rx: 8.8, rz: 8.6 }], { seg: 24 });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU; s.part('gold', { metal: true, bias: -0.08 }).limb([sin(a) * 7.6, 9.6, cos(a) * 7.4 - 1], 1.2, [sin(a) * 9, 14 + (i % 2 ? 0 : 3.4), cos(a) * 8.6 - 1], 0.1); }
    burning(s, p, 3.2, 1.2, 7.8, 'fire', 3);
    if (s.faces([0, 0, 1], 0.05)) s.stamp([0, 5.4, 7.6], p.eyes ? ['....k....', '...kkk...', '..kgggk..', '..kgygk..', '.kgyyygk.', '.kgykygk.', 'kggykyggk', 'kggykyggk', '.kgykygk.', '.kgyyygk.', '..kgygk..', '..kgggk..', '...kkk...', '....k....'] : Array(12).fill('....k....'), { k: ['ink', 0], g: ['fire', 2], y: ['light', 4] }, { dx: -4, dy: -7, over: 3 });
    if (p.blow) breathe(s, [0, -6, 9], [0, -0.3, 1], 'shadow', 1.8);
    s.pop();
  }),
  scale: TRUNK,
  close: [1.5, 33, 114],
};

export const FOLK = {
  // Those with names, or a class to themselves
  kestrin: winged({
    wingRamp: 'charcoal',
    tips: 'raven',
    span: 21,
    role: 'boss',
    dress(f) {
      w.legs(f, 'umber', { boot: 'leather', high: 0.6 });
      w.torso(f, 'leather', { belt: 'team', puff: 0.1 });
      w.skirt(f, 'team', { len: 6, flare: 1.4, hem: 'trim' });
      w.arms(f, 'tan', { bare: 'tan', cuff: 'leather' });
      w.sash(f, 'team');
      tailFan(f, 'charcoal', 'raven', { len: 10, wide: 0.8 });
      w.trunk(f, (s, T) => s.part('ochre').loft([{ y: T + 2, rx: 2.8 }, { y: T - 0.6, rx: 4.6, rz: 3.8 }, { y: T - 2, rx: 3.6, rz: 3.4 }], { folds: 5, deep: 0.08 }));
      w.face(f, { look: 'grim' });
      w.hair(f, 'raven', 'tail');
      whiteLock(f);
      w.inHand(f, 'R', (s) => {
        s.part('wood').limb([0, -11, 0], 0.65, [0, 15, 0], 0.65);
        s.part('steel', { bias: 0.1, min: 3 }).plate([[-0.7, 14.6], [-1.4, 19], [0.6, 25], [2.6, 20.4], [1.8, 16], [0.8, 14.6]], { thick: 0.3, ridge: 0.4 });
        s.part('charcoal').fan([[0, 14, 0], [2.6, 11, 0], [2, 8, -0.4], [0.4, 11, 0]]);
      });
    },
  }),
  wrenna: winged({
    wingRamp: 'charcoal',
    tips: 'raven',
    span: 14,
    open: 0.35,
    female: true,
    style: 'hands',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'umber', { hem: 'ochre', belt: 'leather', len: 14 });
      w.arms(f, 'cream', { cuff: 'umber' });
      w.tabard(f, 'cream', { len: 9, wide: 2.2, edge: 'cream', back: false, bias: 0.02 });
      w.trunk(f, (s, T) => s.part('ochre').loft([{ y: T + 1, rx: 2.8 }, { y: T - 1.4, rx: 5.4, rz: 3.8 }, { y: T - 5, rx: 6, rz: 4.6 }], { folds: 7, deep: 0.07 }));
      w.face(f);
      w.hair(f, 'raven', 'bob');
      whiteLock(f);
    },
  }),
  skarn: winged({
    wingRamp: 'slate',
    tips: 'charcoal',
    span: 23,
    open: 0.5,
    high: 5,
    role: 'boss',
    skin: 'fair',
    hair: 'silver',
    build: { bulk: 1.1, sh: 5.8 },
    dress(f) {
      w.legs(f, 'charcoal', { armor: 'iron' });
      w.torso(f, 'iron', { metal: true, belt: 'team' });
      w.skirt(f, 'charcoal', { len: 8, flare: 1.4, folds: 7, deep: 0.2 });
      w.tabard(f, 'team', { len: 8, wide: 2 });
      w.arms(f, 'fair', { bare: 'fair', armor: 'iron', pauldron: null });
      f.s.part('iron', { metal: true }).ball(...V.add(f.j.shR, [-0.6, 0.4, 0]), 3.6, 3, 3.4);
      tailFan(f, 'slate', 'charcoal', { len: 13, wide: 0.7 });
      hackles(f, 'charcoal');
      w.face(f, { look: 'fierce', paint: (s) => s.stamp([0, 0, 3.4], ['ww....w', 'wwwwwww'], { w: ['crimson', 2] }, { dx: -3, dy: 1, over: 1 }) });
      w.hair(f, 'silver', 'crest');
      w.inHand(f, 'R', (s) => {
        s.part('umber').limb([0, -11, 0], 0.65, [0, 17, 0], 0.65);
        s.part('iron', { bias: 0.1, min: 2 }).tube([[0, 16, 0, 1.1, 0.3], [0, 21, 0, 1.3, 0.3], [2.6, 23.6, 0, 1.1, 0.3], [5, 21.6, 0, 0.7, 0.3], [5, 18.6, 0, 0.1]], { seg: 6 });
        s.part('iron', { metal: true }).limb([0, 17, 0], 0.8, [-3.4, 19.4, 0], 0.1);
      });
    },
  }),
  throne: sixWings(false),
  liriel: sixWings(false),
  fallen_seraph: sixWings(true),
  azhira: sixWings(true),
  archfiend,
  azgarth: archfiend,
  nerissa: {
    ...merfolk({
      scale: 'water',
      hair: 'teal',
      cloth: 'coral',
      crown: 0,
      skin: 'spirit',
      weapon: (f) => {
        w.headAt(f, (s) => {
          for (let i = 0; i < 9; i++) {
            const a = (i / 9) * TAU, x = sin(a) * 4, z = cos(a) * 4, h = i % 2 ? 3 : 5;
            s.part('coral', { bias: 0.05 }).limb([x, 2.4, z], 0.8, [x * 1.3, 2.6 + h, z * 1.3], 0.35).limb([x * 1.14, 4, z * 1.14], 0.5, [x * 1.7, 5 + (i % 3), z * 1.3], 0.2);
          }
        });
        w.trunk(f, (s, T) => {
          for (const r of [0, 1]) for (let i = -4; i <= 4; i++) s.part('white', { line: false, bias: 0.12 }).ball(i * 0.95, T - 3 - r * 2.4 + i * i * (0.12 + r * 0.05), 3.8 - Math.abs(i) * 0.3, 0.6);
        });
        w.sash(f, 'team');
        // A cloak of net with weed in it.
        w.cape(f, 'team', { len: 15, rag: 4, clasp: 'bronze' });
        w.spear(f, { len: 18, prongs: true, ramp: 'bronze', tip: 6 });
      },
    }),
    role: 'boss',
  },
  lorcan_vale_werewolf: changer('auburn', 'tawny', {
    coat: 'olive',
    snout: 4.4,
    mane: 'auburn',
    eye: 'gold',
    tailPts: [
      [0, -1, -3, 1.4],
      [0, -5, -7, 1.9],
      [1, -9, -9, 1.6],
      [2, -11, -12, 0.3],
    ],
  }),
  gemini: twin({ hand: 'R', beard: 'auburn', cloth: 'crimson' }),
  bram: twin({ hand: 'R', beard: 'auburn', cloth: 'crimson' }),
  bors: twin({ hand: 'L', beard: 'raven', cloth: 'slate', eye: true }),
  dark_god: godBody,
  dark_god_right: godRight,
  dark_god_left: godLeft,
  baalgrim: godBody,
  baalgrim_right: godRight,
  baalgrim_left: godLeft,
  // The kinds
  hawkman: birdman('tawny', 'umber', {
    head: 'cream',
    crest: 'tawny',
    fan: { len: 8, wide: 1.5 },
    weapon: (f) => w.spear(f, { len: 16 }),
  }),
  eagleman: birdman('white', 'ochre', {
    armor: 'gold',
    crest: 'white',
    fan: { len: 9, wide: 1.7 },
    weapon: (f) => w.spear(f, { len: 19, tip: 6, wide: 1.9, ramp: 'gold', flag: 'team', fly: -1 }),
  }),
  crowman: birdman('charcoal', 'raven', {
    armor: 'iron',
    ruff: 'raven',
    span: 21,
    open: 0.45,
    high: 4.4,
    fan: { len: 13, wide: 0.7 },
    weapon: (f) => w.spear(f, { len: 18, prongs: true, ramp: 'iron' }),
  }),
  angel: angelic({
    weapon: (f) => w.staff(f, { len: 9, ramp: 'gold', thick: 0.5, head: (s, y) => s.part('light', { bias: 0.2 }).ball(0, y + 1.2, 0, 1.3) }),
  }),
  cherub: angelic({
    robe: 'cream',
    hair: 'auburn',
    style: 'helm_short',
    tips: 'azure',
    armor: 'steel',
    helm: 'steel',
    shield: 'gold',
    len: 12,
    weapon: (f) => w.sword(f, { len: 13, ramp: 'light', hilt: 'gold' }),
  }),
  seraph: angelic({
    hair: 'silver',
    tips: 'gold',
    pairs: 3,
    armor: 'gold',
    crown: 2,
    weapon: (f) => w.sword(f, { len: 17, wide: 1.4, ramp: 'fire', hilt: 'gold' }),
  }),
  imp: fiend('wine', {
    small: true,
    hornRamp: 'charcoal',
    weapon: (f) => w.spear(f, { len: 10, back: 6, prongs: true, tip: 3 }),
  }),
  demon: fiend('crimson', {
    wingRamp: 'wine',
    eye: 'sulphur',
    weapon: (f) => w.spear(f, { len: 17, prongs: true, ramp: 'iron' }),
  }),
  devil: fiend('slate', {
    wingRamp: 'charcoal',
    big: 1.1,
    hornRamp: 'gold',
    plateRamp: 'iron',
    eye: 'fire',
    weapon: scythe,
  }),
  fairy: sprite({ ramp: 'forest', hair: 'blond', style: 'bob', wingRamp: 'spirit', size: 0.92 }),
  pixie: sprite({ ramp: 'coral', hair: 'auburn', style: 'tail', wingRamp: 'light', tips: 'coral', size: 1.04, wand: 'fire' }),
  sylph: sprite({ ramp: 'azure', cloth: 'white', hair: 'silver', wingRamp: 'frost', tips: 'violet', size: 1.18, wand: 'storm' }),
  mermaid: merfolk({
    scale: 'teal',
    hair: 'forest',
    cloth: 'coral',
    weapon: (f) => w.spear(f, { len: 15 }),
  }),
  nixie: merfolk({
    scale: 'violet',
    hair: 'azure',
    cloth: 'gold',
    crown: 2.2,
    weapon: (f) => w.spear(f, { len: 18, prongs: true, ramp: 'gold' }),
  }),
  squash_head: gourd('fire', 'light', { room: 'violet' }),
  great_squash_head: gourd('venom', 'fire', { k: 1.16, cloak: 'charcoal', room: 'forest' }),
  werewolf: changer('slate', 'white', {
    snout: 4,
    mane: 'slate',
    tailPts: [
      [0, -1, -3, 1.4],
      [0, -5, -7, 1.7],
      [1, -9, -9, 1.4],
      [2, -11, -12, 0.3],
    ],
  }),
  weretiger: changer('auburn', 'cream', {
    tiger: true,
    snout: 1.5,
    ears: 'round',
    cheeks: 'white',
    eye: 'venom',
    tailPts: [
      [0, -1, -3, 1.2],
      [0, -7, -7, 1.1],
      [1.6, -11, -11, 1.1],
      [3, -8, -15, 1.1],
      [3, -3.6, -15.6, 0.8],
    ],
  }),
  giant: giantKind({ skin: 'tan', hair: 'chestnut', cloth: 'team', weapon: club }),
  fire_giant: giantKind({
    skin: 'scarlet',
    hair: 'fire',
    cloth: 'charcoal',
    pads: 'bronze',
    aura: 'fire',
    weapon: (f) => w.axe(f, { len: 13, ramp: 'bronze', double: true, big: 1.2 }),
  }),
  ice_giant: giantKind({
    skin: 'cobalt',
    hair: 'white',
    cloth: 'white',
    fur: 'white',
    beard: 3.4,
    spines: 'frost',
    weapon: (f) => w.hammer(f, { len: 13, ramp: 'frost', k: 1.4 }),
  }),
  titan: giantKind({
    skin: 'ashen',
    hair: 'silver',
    style: 'long',
    cloth: 'team',
    armor: 'gold',
    beard: 2.6,
    crown: 2.4,
    weapon: (f) => w.sword(f, { len: 20, wide: 2.2, hilt: 'gold', guard: 4, grip: 4 }),
  }),
  golem: golem('ember', { eye: 'light', moss: 'forest', room: 'umber' }),
  rock_golem: golem('rock', { make: 'rock', eye: 'frost', moss: 'leaf', room: 'slate' }),
  iron_golem: golem('iron', { make: 'iron', eye: 'fire', room: 'fire' }),
};
/** At rest the blade is turned out, away from the face. */
function scythe(f) {
  const swing = f.p.anim === 'attack' && f.p.key > 1 && f.p.key < 6;
  w.inHand(
    f,
    'R',
    (s) => {
      s.part('umber').limb([0, -9, 0], 0.7, [0, 16, 0], 0.7);
      s.part('steel', { bias: 0.1, min: 3 }).tube(
        [
          [0, 15.4, 0, 1.2, 0.3],
          [4, 16.6, 0, 1.6, 0.3],
          [8, 15.4, 0, 1.4, 0.3],
          [11.4, 11.4, 0, 0.1],
        ],
        { seg: 6 },
      );
    },
    swing ? undefined : f.j.dir([-0.3, 0, -1]),
  );
}

// --- On four legs, or none --------------------------------------------------------------------------------------------
/** What a beast's body does: moved ahead, lifted, reared, neck out, jaw open, wings up. */
function move(anim, key) {
  const b = { z: 0, y: 0, rear: 0, neck: 0, jaw: 0, flap: 0, legs: null, sway: 0, roll: 0, fall: 0, eyes: 1, breath: 0 };
  if (anim === 'idle') return { ...b, breath: [0, 0.4, 0.8, 0.4][key], sway: [-0.6, 0, 0.6, 0][key], flap: [0, 0.12, 0.2, 0.1][key] };
  if (anim === 'walk') {
    const a = (key / 6) * TAU;
    return { ...b, legs: a, y: Math.abs(sin(a)) * 0.8, sway: sin(a), flap: 0.2 * sin(a) };
  }
  if (anim === 'attack')
    return {
      ...b,
      ...[
        { z: -1, neck: -0.2, y: -0.6 },
        { z: -3, neck: -0.7, rear: -0.14, flap: 0.6, y: 0.4 },
        { z: -4, neck: -1, rear: -0.24, flap: 1, jaw: 0.4, y: 1 },
        { z: 4, neck: 0.7, rear: 0.06, jaw: 1, flap: -0.2 },
        { z: 9, neck: 1, rear: 0.12, jaw: 0.6, flap: -0.6 },
        { z: 8.5, neck: 0.9, rear: 0.12, jaw: 0.1, flap: -0.5 },
        { z: 4, neck: 0.3, flap: -0.1 },
        { z: 1 },
      ][key],
      sway: [0, -1, -1.4, 1, 1.6, 1, 0.4, 0][key],
    };
  if (anim === 'cast')
    return {
      ...b,
      ...[
        { neck: -0.2 },
        { neck: -0.6, rear: -0.1, flap: 0.5, jaw: 0.2 },
        { neck: -1, rear: -0.2, flap: 1, jaw: 0.5 },
        { neck: 0.8, jaw: 1.2, z: 2, flap: 0.3, blow: 1 },
        { neck: 0.2 },
      ][key],
    };
  if (anim === 'hurt')
    return {
      ...b,
      ...[
        { z: -4, rear: -0.16, neck: -0.8, jaw: 0.8, roll: 0.1 },
        { z: -3, neck: -0.5, roll: 0.05, jaw: 0.3 },
        { z: -1, neck: -0.1 },
      ][key],
      eyes: key > 1 ? 1 : 0,
    };
  return {
    ...b,
    eyes: 0,
    ...[
      { y: -3, neck: 0.4, jaw: 0.5 },
      { y: -6, neck: 0.8, roll: 0.35, jaw: 0.3 },
      { fall: 0.7, neck: 1, flap: -0.9, jaw: 0.3 },
      { fall: 1, neck: 1.1, flap: -1.35, jaw: 0.1 },
    ][key],
  };
}
const foot = (p, i) => {
  if (p.legs === null) return [p.fall * (i < 2 ? 5 : -2), p.fall * (p.drop || 9)];
  const a = p.legs + [0, Math.PI, Math.PI, 0][i];
  return [sin(a) * 4, Math.max(0, cos(a)) * 2.6];
};
function leg(s, ramp, hip, ft, r, back, paw = ramp, claw = 'bone') {
  const mid = V.add(V.lerp(hip, ft, 0.48), [0, 1, back ? 2.4 : -1.6]),
    low = V.add(V.lerp(mid, ft, 0.62), [0, 0.4, back ? -1.9 : 0.4]);
  s.part(ramp).limb(hip, r * 1.35, mid, r * 0.85);
  s.part(ramp)
    .limb(mid, r * 0.85, low, r * 0.58)
    .limb(low, r * 0.6, V.add(ft, [0, 1, 0]), r * 0.62);
  s.part(paw).limb(V.add(ft, [0, 0.9, -0.3]), r * 0.72, V.add(ft, [0, 0.7, 2.2]), r * 0.62);
  if (claw)
    for (const d of [-1, 0, 1])
      s.part(claw, { line: false }).limb(V.add(ft, [d * r * 0.42, 0.7, 2.6]), 0.55, V.add(ft, [d * r * 0.5, 0.1, 4.2]), 0.12);
}
/** A leather wing from a shoulder. `up` 1 raised, -1 drooping. */
function batWing(s, root, d, span, ramp, bone, up, torn = false) {
  const a = 0.55 + up * 0.5,
    X = (x, y, z) => V.add(root, [d * (x * cos(a * 0.4)), y, z]),
    elbow = X(span * 0.34, span * (0.3 + up * 0.22), -2),
    hand = X(span * 0.52, span * (0.62 + up * 0.36), -3),
    tips = [
      [1.06, 0.42 + up * 0.5, -6],
      [1.02, 0.02 + up * 0.36, -8],
      [0.76, -0.2 + up * 0.18, -9],
      [0.4, -0.24, -9],
    ].map(([x, y, z]) => X(span * x, span * y, z));
  for (let i = 0; i < 3; i++) {
    const m = V.lerp(V.lerp(tips[i], tips[i + 1], 0.5), hand, torn ? 0.42 : 0.2);
    s.part(ramp, { bias: 0.06 - i * 0.05, line: i === 0 }).fan([hand, tips[i], m, tips[i + 1]]);
  }
  s.part(ramp, { bias: -0.1, line: false }).fan([hand, tips[3], V.lerp(root, tips[3], 0.4), root, elbow]);
  s.part(bone)
    .limb(root, 1.7, elbow, 1.3)
    .limb(elbow, 1.3, hand, 1)
    .limb(hand, 0.8, V.add(hand, [d * 0.6, 2.8, 0.6]), 0.1);
  for (const t of tips) s.part(bone).limb(hand, 0.75, t, 0.25);
}
const featherWing = (s, root, d, span, ramp, tips, up) => {
  s.push().move(...root);
  s.rot('y', d * w.sweepFor(s, d, 0.3, 0.6));
  w.plumage(s, { d, span, ramp, tips, rise: sin(0.5 + up * 0.7) * span * 0.45, fan: -0.2 + up * 0.7, n: 11, thick: 2 });
  s.pop();
};
/** A dying beast sinks where it stands: the body comes down by `h` and the legs fold under it. */
const lay = (s, p, h) => {
  p.drop = h;
  if (p.fall) s.move(0, -h * p.fall, 0).rot('z', 0.16 * p.fall);
};
/** Eyes of a beast's head frame. */
const eyes = (s, p, x, y, z, eye, big = 1) => {
  for (const d of [-1, 1])
    if (s.faces([d * 0.9, 0.2, 0.6], 0.12))
      s.stamp(
        [d * x, y, z],
        p.eyes ? (big > 1 ? ['kkkk', 'kee.', '.kk.'] : ['kkk', 'kek']) : ['...', 'kkk'],
        { k: ['ink', 0], e: [eye, 5] },
        { dx: -1, dy: -1, over: 1.6 },
      );
};
const breathe = (s, from, dir, ramp, k) => {
  for (let i = 0; i < 34; i++) {
    const t = i / 33,
      a = i * 2.4,
      q = V.add(from, V.mul(dir, 1 + t * 20)),
      w = (0.4 + t * 3.6) * k;
    s.part(ramp, { glow: t < 0.35 ? 0.99 : i % 3 ? 0.8 : t < 0.7 ? 0.95 : 0.6, soft: true, line: false }).ball(
      q[0] + (cos(a) * w * ((i * 7) % 5)) / 5,
      q[1] + (sin(a) * w * ((i * 7) % 5)) / 5,
      q[2],
      (0.5 + ((1 - Math.abs(t - 0.55)) * 1.3 * ((i % 4) + 2)) / 5) * k,
      undefined,
      undefined,
      7,
    );
  }
};

/** Horns in the frame of the head: `n` pairs of one shape. */
const HORNS = {
  swept: (s, d, i) => [
    [2 + i * 0.7, 2.8 - i * 1.6, -1.6, 1.3 - i * 0.2],
    [3.4 + i, 5 - i * 2, -5, 1],
    [3.6 + i * 1.3, 7.6 - i * 2.4, -8.6 + i, 0.15],
  ],
  ram: (s, d, i) =>
    i
      ? HORNS.swept(s, d, i)
      : [
          [2, 3, -1, 1.7],
          [4, 5.4, -4, 1.6],
          [6.2, 4, -6.4, 1.4],
          [6.8, 0.6, -5.6, 1.2],
          [6.6, -1.6, -2.6, 0.9],
          [6.6, -0.8, 0.2, 0.15],
        ],
  bull: (s, d, i) =>
    i
      ? HORNS.swept(s, d, i)
      : [
          [2.2, 2.8, -1, 1.5],
          [5.4, 4, -2, 1.3],
          [7, 6.6, 0.4, 0.9],
          [6.4, 9, 4, 0.1],
        ],
  crystal: (s, d, i) => [
    [1.8 + i * 0.9, 3 - i * 1.4, -1.4, 1.5],
    [2.8 + i * 1.7, 7 - i * 2, -4.4, 1.2],
    [3.4 + i * 2.2, 10.6 - i * 2.6, -7, 0.1],
  ],
  antler: (s, d, i) =>
    i > 1
      ? HORNS.swept(s, d, i)
      : [
          [
            [1.8, 3, -1, 1.2],
            [3.4, 6.4, -4.6, 1],
            [5, 11, -7, 0.7],
            [4.4, 15, -7.4, 0.1],
          ],
          [
            [3.8, 7.4, -5.2, 0.8],
            [6.8, 9.4, -3.6, 0.6],
            [7.8, 12, -2, 0.1],
          ],
        ][i],
};
/** What stands along the spine at the points `back`, by kind; `ramp` its colour, `web` that of a sail. */
function ridge(s, kind, back, ramp, web) {
  const tall = { spikes: 3, flames: 4.6, shards: 4.4, sail: 5.4, plates: 3.4 }[kind],
    tips = back.map((q, i) => V.add(q, [0, tall + (i > 3 ? 1 : 0), -2]));
  if (kind === 'sail')
    for (let i = 1; i < back.length; i++)
      s.part(web, { bias: 0.05 }).fan([back[i - 1], tips[i - 1], V.lerp(V.lerp(tips[i - 1], tips[i], 0.5), back[i], 0.3), tips[i], back[i]]);
  back.forEach((q, i) => {
    if (kind === 'plates')
      s.part(ramp, { bias: 0.05 }).fan([V.add(q, [0, -1, 2.4]), V.add(q, [0, tall * 0.8, 1.6]), tips[i], V.add(q, [0, -1, -2.6])]);
    else if (kind === 'flames')
      s.part(ramp, { bias: 0.08 }).tube(
        [
          [...q, 1.5, 0.8],
          [q[0], q[1] + tall * 0.5, q[2] - 0.4, 1.2, 0.7],
          [q[0], q[1] + tall * 0.8, q[2] - 2.6, 0.8, 0.5],
          [q[0], q[1] + tall * 1.3, q[2] - 3, 0.1],
        ],
        { seg: 6 },
      );
    else if (kind === 'shards')
      for (const d of [-1, 1]) s.part(ramp, { bias: 0.06 }).limb(q, 1.3, V.add(q, [d * 1.8, tall * (d > 0 ? 1 : 0.7), -1.4]), 0.15, { seg: 5 });
    else s.part(ramp).limb(q, 1.1, tips[i], 0.1, { flat: 0.6 });
  });
}
/** The end of a tail whose last points run from `b` out to `a`. */
function tailEnd(s, kind, a, b, ramp) {
  const T = V.norm(V.sub(a, b)),
    at = (l, x, y) => V.add(V.add(a, V.mul(T, l)), [x, y, 0]);
  if (kind === 'spade') s.part(ramp).fan([at(-2, 0, 0), at(1, -3.4, 1), at(7, 0, 1.4), at(1, 3.4, 1)]);
  if (kind === 'flame')
    for (const [x, y, l, r] of [
      [0, 3.4, 7, 1.8],
      [-2.4, 1.6, 4.6, 1.3],
      [2.6, 2, 5, 1.3],
      [0.6, 5.4, 2.4, 1.1],
    ])
      s.part(ramp, { bias: 0.12 }).tube(
        [
          [...at(-2, 0, 0), 0.8],
          [...at(l * 0.3, x * 0.8, y * 0.3), r],
          [...at(l * 0.7, x, y * 0.6), r * 0.7],
          [...at(l, x * 0.7, y), 0.1],
        ],
        { seg: 6 },
      );
  if (kind === 'club') {
    s.part(ramp).ball(...at(0.6, 0, 0.4), 2.7);
    for (let i = 0; i < 8; i++) {
      const q = (i / 8) * TAU,
        u = i % 2 ? 0.7 : -0.5;
      s.part(ramp, { bias: 0.08 }).limb(at(0.6, 0, 0.4), 1.4, V.add(at(0.6 + u * 3, 0, 0.4), [cos(q) * 4.8, sin(q) * 4.8, 0]), 0.1, { seg: 5 });
    }
  }
  if (kind === 'fin')
    for (const d of [-1, 1])
      s.part(ramp, { bias: 0.06 }).fan([at(-4, 0, 0), at(1, d * 3, d > 0 ? 5 : -0.5), at(7, d * 5, d > 0 ? 7 : 1), at(3, 0, 1.4)]);
  if (kind === 'barb') {
    for (const [l, k] of [
      [-5, 0.8],
      [-1, 1],
    ])
      for (const d of [-1, 1]) s.part(ramp).limb(at(l, 0, 0), 0.9, at(l - 1.6, d * 3.4 * k, 1.8), 0.1);
    s.part(ramp).limb(at(-1, 0, 0), 1, at(5.4, 0, 2.6), 0.1);
  }
}
/**
 * A dragon. Colours are ramps. Each line has a shape of its own: `hornShape` from HORNS with `horns` pairs, `back` from ridge,
 * `end` from tailEnd, `nose` a horn on the snout, `frill` behind the jaw. `breath` is the ramp of what it breathes out,
 * `room` that of the wall behind its portrait and `close` how near the portrait goes: [scale, x, y].
 */
function dragon({
  ramp,
  belly = 'cream',
  horn = 'bone',
  wingRamp = ramp,
  eye = 'gold',
  k = 1,
  spikes = horn,
  horns = 1,
  hornShape = 'swept',
  back = 'spikes',
  end = null,
  nose = false,
  breath = 'fire',
  bones = false,
  frill = null,
  bulk = 1,
  room = 'ember',
  close = [2.5, 18, 108],
}) {
  return {
    kin: 'dragon',
    large: true,
    scale: 1.8 * k,
    room,
    close,
    draw(s, p) {
      s.move(0, p.y, p.z);
      lay(s, p, 8.6);
      s.move(0, 17, 0).rot('x', p.rear).move(0, -17, 0).rot('z', p.roll);
      const br = 1 + p.breath * 0.03,
        B = bulk,
        body = [
          [1 + p.sway * 3, 3.4, -36, 0.4],
          [3 + p.sway * 2, 2.8, -30, 1.4],
          [3.6 + p.sway, 4, -23, 2.5],
          [1.6, 8, -17, 3.9],
          [0, 13, -11, 6.2 * B, 6.4 * B],
          [0, 14.4, -3, 7.2 * B * br, 7 * B * br],
          [0, 16.4, 5, 6.6 * B * br, 6.6 * B],
          [0, 19, 10.4, 4.8 * B, 5],
          [0, 20.4, 12, 0.4],
        ];
      s.part(ramp).tube(body, { seg: 16, face: [1, 0, 0], paint: under(belly, 16, 3, 3) });
      if (end) tailEnd(s, end, body[0].slice(0, 3), body[1].slice(0, 3), end === 'flame' ? 'fire' : spikes);
      for (const [i, x] of [
        [0, -1],
        [1, 1],
      ]) {
        const f = foot(p, i),
          h = foot(p, i + 2);
        leg(s, ramp, [x * 5 * B, 13, -9], [x * 7.4, h[1], -8 + h[0]], 3.3, true);
        leg(s, ramp, [x * 5 * B, 14.6, 6], [x * 6.4, f[1], 8.4 + f[0]], 2.7, false);
      }
      for (const d of [-1, 1]) batWing(s, [d * 3.6, 21, 2], d, 27, wingRamp, bones ? 'bone' : ramp, 0.15 + p.flap * 0.8 - p.fall * 0.6, bones);
      // The neck is an S that straightens when it strikes.
      const n = p.neck,
        hd = [p.sway * 0.8 + p.fall * 4, 36 - Math.max(0, n) * 11 + Math.min(0, n) * -2 - p.fall * 11, 14 + n * 9];
      const neck = [
        [0, 18.4, 9.4, 4.8 * B],
        [0, 23.4, 13.8 + n * 2, 3.8],
        [p.sway * 0.4 + p.fall * 2, 29.4 - Math.max(0, n) * 5 - p.fall * 8, 13 + n * 5, 3.1],
        [hd[0], hd[1] - 1.4, hd[2] - 1.6, 2.8],
      ];
      s.part(ramp).tube(neck, { seg: 14, face: [1, 0, 0], paint: under(belly, 14, 2) });
      // Whose dragon it is: a cloth behind the wings and a collar with a shield on it.
      wrap(s, body, 4.2, 5.6, { spread: 1.75 });
      wrap(s, neck, 0.2, 0.95, { grow: 0.6 });
      ridge(
        s,
        back,
        [
          [0, 5.6, -26],
          [0, 9.6, -20],
          [0, 15.6, -15],
          [0, 20.4, -8],
          [0, 21.4, -1],
          [0, 24, 6],
          [0, 27.4, 10.4 + n * 2],
          [0, 32 - Math.max(0, n) * 5 - p.fall * 8, 9.8 + n * 5],
        ],
        spikes,
        wingRamp,
      );
      if (bones)
        for (let i = 0; i < 5; i++)
          for (const d of [-1, 1])
            s.part('bone').tube(
              [
                [d * 2, 21 - i * 0.6, 3 - i * 3, 0.8],
                [d * 7.6, 16.4, 3 - i * 3, 0.9],
                [d * 5, 9.4, 4 - i * 3, 0.5],
              ],
              { seg: 6 },
            );
      s.push()
        .move(...hd)
        .rot('x', 0.34 + n * 0.12)
        .rot('y', p.sway * 0.12);
      s.part(ramp)
        .ball(0, 0.6, 0, 3.7, 3.4, 4)
        .tube(
          [
            [0, 0.2, 1.4, 3.1, 2.4],
            [0, -0.4, 5, 2.4, 1.7],
            [0, -0.7, 8.6, 1.8, 1.3],
            [0, -0.8, 9.8, 0.4],
          ],
          { seg: 12 },
        );
      for (const d of [-1, 1]) s.ball(d, 0.4, 8.6, 0.8).ball(d * 2.2, 2.2, 2, 1.3, 1, 1.7);
      s.part(belly === 'cream' ? ramp : belly, { bias: -0.05 })
        .push()
        .move(0, -1.6, 0)
        .rot('x', 0.1 + p.jaw * 0.5)
        .tube(
          [
            [0, -0.4, 0, 2.4, 1.3],
            [0, -0.6, 4.6, 1.8, 0.9],
            [0, -0.4, 8.2, 1, 0.6],
            [0, -0.3, 8.8, 0.2],
          ],
          { seg: 10 },
        )
        .pop();
      if (p.jaw > 0.3)
        s.part('blood', { line: false }).tube(
          [
            [0, -1.8, 1, 1.6, 0.6],
            [0, -2 - p.jaw * 1.4, 6, 0.9, 0.4],
          ],
          { seg: 6 },
        );
      if (nose)
        s.part(horn).tube(
          [
            [0, 0.8, 7, 1.1],
            [0, 3, 7.8, 0.8],
            [0, 5.4, 7, 0.1],
          ],
          { seg: 7 },
        );
      for (const d of [-1, 1]) {
        for (const z of [4.4, 6.2, 8]) s.part('bone', { line: false }).limb([d * 1.7, -1.4, z], 0.5, [d * 1.7, -2.7, z], 0.1);
        for (let i = 0; i < horns; i++)
          s.part(horn).tube(
            HORNS[hornShape](s, d, i).map(([x, ...q]) => [d * x, ...q]),
            { seg: hornShape === 'crystal' ? 5 : 8 },
          );
        if (frill)
          s.part(frill).fan([
            [d * 3, 1, -1],
            [d * 6.4, 4.6, -4],
            [d * 7, 0.6, -5],
            [d * 5, -3.4, -4],
          ]);
      }
      eyes(s, p, 2.9, 1.7, 3, eye, 2);
      if (p.blow) breathe(s, [0, -2, 9], [0, -0.24, 1], breath, 1);
      s.pop();
    },
  };
}
/** A lizard's head on a wyvern. */
const lizardHead = (s, p, { ramp, horn, eye }) => {
  s.part(ramp)
    .ball(0, 0.4, 0, 3.1, 2.9, 3.6)
    .tube(
      [
        [0, 0.2, 1, 2.7, 2.1],
        [0, -0.6, 5, 1.8, 1.3],
        [0, -1, 9, 0.9, 0.8],
        [0, -1.2, 10, 0.1],
      ],
      { seg: 11 },
    );
  s.push()
    .move(0, -1.4, 0)
    .rot('x', 0.12 + p.jaw * 0.5)
    .part(ramp, { bias: -0.08 })
    .tube(
      [
        [0, 0, 0, 2, 1.1],
        [0, -0.3, 5, 1.3, 0.7],
        [0, 0, 8.4, 0.2],
      ],
      { seg: 9 },
    )
    .pop();
  for (const d of [-1, 1])
    s.part(horn).tube(
      [
        [d * 1.8, 2.2, -1.4, 1.1],
        [d * 2.8, 4, -5.4, 0.8],
        [d * 2.6, 4.6, -9.4, 0.1],
      ],
      { seg: 7 },
    );
  eyes(s, p, 2.5, 1.2, 2.6, eye, 2);
};
/** A cock's, with comb and wattles. */
const cockHead = (s, p, { ramp, eye }) => {
  s.part(ramp).ball(0, 0.6, 0, 3.4, 3.4, 3.7);
  s.part('sulphur')
    .tube(
      [
        [0, 0.4, 2, 1.9, 1.7],
        [0, 0, 5, 1.4, 1.1],
        [0, -1.6, 7.6, 0.2],
      ],
      { seg: 9 },
    )
    .push()
    .move(0, -1.2, 0)
    .rot('x', 0.1 + p.jaw * 0.5)
    .tube(
      [
        [0, 0, 1.6, 1.4, 0.7],
        [0, 0, 5.6, 0.2],
      ],
      { seg: 7 },
    )
    .pop();
  s.part('scarlet');
  for (let i = 0; i < 5; i++) s.ball(0, 4 + sin(i * 0.8 + 0.4) * 1.2, 3 - i * 1.7, 0.7, 1.9, 1.2);
  for (const d of [-1, 1]) s.ball(d * 0.9, -3, 2.8, 0.7, 1.7, 0.8);
  eyes(s, p, 2.7, 1.3, 2, eye, 2);
};
/** Two legs and wings. `cock` gives the head, feathers and feet of a cock; `barbs` a thorny back and tail. The rest as for `dragon`. */
function wyvernKind({
  ramp,
  belly,
  wingRamp = ramp,
  k = 1,
  cock = false,
  horn = 'bone',
  barbs = false,
  breath = 'venom',
  eye = 'gold',
  room = 'ember',
  close = [2.4, 18, 104],
}) {
  return {
    kin: 'dragon',
    large: true,
    scale: 1.72 * k,
    floats: cock ? 0 : 5,
    room,
    close,
    draw(s, p) {
      s.move(0, p.y, p.z);
      lay(s, p, 8);
      s.move(0, 14, 0)
        .rot('x', p.rear - 0.12)
        .move(0, -14, 0);
      const q = p.sway,
        tail = [
          [q * 3, 9, -33, 0.5],
          [2 + q * 2, 4.6, -27, 1.4],
          [2.4 + q, 4.4, -20, 2.2],
          [1, 8.4, -13, 3.4],
          [0, 13, -6.6, 5.2],
        ];
      s.part(cock ? 'jade' : ramp).tube(tail, { seg: 12, face: [1, 0, 0] });
      s.part(horn).fan([
        [q * 3, 9, -32],
        [q * 3 - 3, 12, -35],
        [q * 3, 14, -40],
        [q * 3 + 3, 12, -35],
      ]);
      const body = [
        [0, 11.6, -8.4, 4.6],
        [0, 14, -3, 6.8, 7],
        [0, 18, 3, 6.2, 6.4],
        [0, 22, 6.4, 4],
        [0, 24, 7.6, 0.4],
      ];
      s.part(ramp).tube(body, { seg: 16, face: [1, 0, 0], paint: under(belly, 16, 3) });
      for (const [i, x] of [
        [0, -1],
        [1, 1],
      ]) {
        const f = foot(p, i);
        leg(
          s,
          cock ? 'ochre' : ramp,
          [x * 4.4, 11, -1],
          [x * 5.2, f[1], 1 + f[0]],
          cock ? 2 : 2.7,
          true,
          cock ? 'ochre' : ramp,
          cock ? 'umber' : 'bone',
        );
        if (cock) s.part(ramp).ball(x * 4.4, 10.6, 0, 3, 4, 3.4);
      }
      for (const d of [-1, 1])
        if (cock) featherWing(s, [d * 4.6, 21, 0], d, 24, wingRamp, 'jade', p.flap * 0.6 + 0.1 - p.fall * 0.5);
        else batWing(s, [d * 3.6, 21.6, 2], d, 31, wingRamp, ramp, 0.3 + p.flap * 0.8 - p.fall * 0.7);
      // Reaching or falling, the head swings to the left, so that it is not lost behind the body from the back.
      const n = p.neck,
        // It breathes from high up and well to the side; from behind, the fire has to come past the wing.
        out = Math.max(0, n) * (p.blow ? 21 : 13) + p.fall * 4,
        hd = [q * 0.6 + out, 34 + (p.blow ? 3 : 0) - Math.max(0, n) * (p.blow ? 0 : 7) - p.fall * 12, 10 + n * (p.blow ? 4 : 9)],
        neck = [
          [0, 20, 5, 4.6],
          [out * 0.35, 26 - p.fall * 5, 9 + n * 3, 3.2],
          [hd[0], hd[1] - 1.4, hd[2] - 1.4, 2.6],
        ];
      s.part(ramp).tube(neck, { seg: 12, face: [1, 0, 0], paint: under(belly, 12, 2) });
      wrap(s, body, 0.4, 1.35, { spread: 1.75 });
      wrap(s, neck, 0.3, 0.9, { grow: cock ? 1.8 : 0.6 });
      if (cock)
        for (let i = 0; i < 8; i++) {
          const a = (i / 8) * TAU;
          s.part(ramp, { bias: 0.05 }).limb(
            [out * 0.4 + sin(a) * 2.4, 27 - Math.max(0, n) * 4 - p.fall * 5, 9 + n * 4 + cos(a) * 2],
            1.6,
            [out * 0.2 + sin(a) * 4.8, 21.6, 7 + n * 2 + cos(a) * 4.6],
            0.3,
          );
        }
      if (barbs)
        for (const [y, z, x, L] of [
          [7.4, -23, 2.2, 3],
          [10.4, -16, 1.6, 4],
          [16.6, -9.4, 0, 4.6],
          [21, -4, 0, 5],
          [24.6, 2, 0, 4.6],
        ])
          s.part(horn).limb([x, y - 1, z], 1.2, [x, y + L, z - 3], 0.1, { flat: 0.6 });
      s.push()
        .move(...hd)
        .rot('x', 0.26 + n * 0.12);
      (cock ? cockHead : lizardHead)(s, p, { ramp, horn, eye });
      if (barbs)
        for (const d of [-1, 1])
          s.part(wingRamp).fan([
            [d * 2.6, 1, -1],
            [d * 6.6, 3.6, -4],
            [d * 5.6, 0.4, -4],
            [d * 6, -3, -3.4],
            [d * 2.4, -1.6, 0],
          ]);
      if (p.blow) breathe(s, [0, -1.6, 9], [0, -0.26, 1], breath, 0.9);
      s.pop();
    },
  };
}
/** Dogs of the deep. `heads` 1 or 3; `mane`, `collar`, `belly`, `eye` and `breath` are ramps, `room` and `close` as for `dragon`. */
function hound({ ramp, belly = ramp, heads = 1, mane, eye = 'fire', breath = 'fire', k = 1, collar = 'team', room = 'ember', close }) {
  return {
    kin: 'beast',
    large: true,
    scale: 1.75 * k,
    room,
    close,
    draw(s, p) {
      s.move(0, p.y, p.z * 1.2);
      lay(s, p, 8.4);
      s.move(0, 14, -6).rot('x', p.rear).move(0, -14, 6).rot('z', p.roll);
      s.part(ramp).tube(
        [
          [p.sway * 3, 19, -25, 0.3],
          [p.sway * 2, 20.4, -20, 1.7],
          [p.sway, 18.6, -15, 1.7],
          [0, 16, -11.4, 1.8],
        ],
        { seg: 9, face: [1, 0, 0] },
      );
      const body = [
        [0, 14.4, -12.4, 2.4],
        [0, 15, -9, 5, 5.2],
        [0, 14.4, -2, 4.6, 4.8],
        [0, 15.6, 4.6, 6, 6.6],
        [0, 17, 9, 4.6, 5],
      ];
      s.part(ramp).tube(body, { seg: 14, face: [1, 0, 0], paint: under(belly, 14, 2) });
      wrap(s, body, 0.9, 2.3, { spread: 1.7 });
      for (const [i, x] of [
        [0, -1],
        [1, 1],
      ]) {
        const f = foot(p, i),
          h = foot(p, i + 2);
        leg(s, ramp, [x * 3.6, 13.6, -9], [x * 4.6, h[1], -9.6 + h[0]], 2.7, true);
        leg(s, ramp, [x * 4.2, 14, 5.4], [x * 4.6, f[1], 7 + f[0]], 2.4, false);
      }
      s.part(mane);
      for (let i = 0; i < 15; i++) {
        const a = -1.9 + (i / 14) * 3.8,
          r = i % 2;
        s.limb([sin(a) * 3.4, 19 + cos(a) * 3, 7 - r * 3], 2.2, [sin(a) * 6, 19 + cos(a) * 7.6, 3 - r * 4], 0.3);
      }
      for (const [hx, hy, turn] of heads > 1
        ? [
            [-7, -2, -0.5],
            [7, -2, 0.5],
            [0, 0, 0],
          ]
        : [[0, 0, 0]]) {
        const n = p.neck,
          H = [hx, 22.6 + hy - Math.max(0, n) * 5 - Math.min(0, n) * 2 - p.fall * 6, 15 + n * 6 + (hx ? -3 : 0)],
          root = [hx * 0.3, 17.4, 7];
        s.part(ramp).limb(root, 4.4, V.add(H, [0, -1, -2]), 3.4);
        if (collar) {
          s.part('trim', { metal: true }).limb(V.lerp(root, H, 0.4), 4.5, V.lerp(root, H, 0.68), 4.1);
          s.part(collar, { bias: 0.14, line: false }).limb(V.lerp(root, H, 0.46), 4.75, V.lerp(root, H, 0.6), 4.5);
        }
        s.push()
          .move(...H)
          .rot('y', turn)
          .rot('x', 0.2 + n * 0.1);
        s.part(ramp)
          .ball(0, 0.4, 0, 3.7, 3.4, 3.8)
          .tube(
            [
              [0, 0, 1.6, 2.7, 2.2],
              [0, -0.6, 5, 1.9, 1.5],
              [0, -0.5, 7.6, 1.4, 1.1],
            ],
            { seg: 10 },
          )
          .ball(0, -0.4, 7.6, 1.4, 1.1, 0.8);
        s.part('ink').ball(0, 0.3, 8.3, 0.9, 0.7, 0.5);
        s.push()
          .move(0, -1.8, 0.6)
          .rot('x', 0.16 + p.jaw * 0.55)
          .part(ramp, { bias: -0.1 })
          .tube(
            [
              [0, 0, 0, 2.2, 1],
              [0, -0.1, 6, 1.2, 0.7],
            ],
            { seg: 8 },
          )
          .pop();
        for (const d of [-1, 1]) {
          s.part(ramp).limb([d * 2.2, 2.4, -1], 1.4, [d * 3.6, 6.6, -2.4], 0.2, { flat: 0.6 });
          for (const z of [5, 7]) s.part('bone', { line: false }).limb([d * 1.2, -1.2, z], 0.5, [d * 1.2, -2.8, z], 0.1);
        }
        eyes(s, p, 2.4, 1.2, 2.8, eye);
        if (p.blow && breath) breathe(s, [0, -1.6, 7], [0, -0.16, 1], breath, 0.7);
        s.pop();
      }
    },
  };
}
const griffin = {
  kin: 'flier',
  large: true,
  scale: 1.72,
  floats: 2,
  room: 'cobalt',
  close: [2.3, 18, 94],
  draw(s, p) {
    s.move(0, p.y, p.z);
    lay(s, p, 8.6);
    s.move(0, 15, -4)
      .rot('x', p.rear - 0.1)
      .move(0, -15, 4)
      .rot('z', p.roll);
    s.part('tawny').tube(
      [
        [p.sway * 4, 11, -29, 1.7],
        [p.sway * 3, 9.6, -26, 1.9],
        [p.sway * 2, 9, -22, 0.8],
        [0, 12, -15, 1.2],
        [0, 15, -11, 1.8],
      ],
      { seg: 9, face: [1, 0, 0] },
    );
    const body = [
      [0, 14.6, -12.6, 2.6],
      [0, 15.4, -9, 5.4],
      [0, 15, -2, 5.4],
      [0, 17, 4, 6],
    ];
    s.part('tawny').tube(body, { seg: 14, face: [1, 0, 0] });
    wrap(s, body, 0.9, 2.2, { spread: 1.7 });
    // The neck runs right into the head, wherever that goes; reaching or falling, it swings to the left to stay in sight.
    const n = p.neck,
      out = Math.max(0, n) * 4 + p.fall * 7,
      H = [out, 31 - Math.max(0, n) * 8 - p.fall * 10, 12 + n * 7],
      neck = [
        [0, 16, 1, 5.8],
        [0, 19, 6, 6.3, 7],
        [H[0] * 0.5, (19 + H[1]) / 2 + 1, (6 + H[2]) / 2 + 0.6, 4.8],
        [H[0], H[1] - 1, H[2] - 1, 3.3],
      ];
    s.part('umber').tube(neck, { seg: 14, face: [1, 0, 0], paint: under('cream', 14, 3) });
    wrap(s, neck, 1.05, 1.7, { grow: 0.7 });
    for (const [i, x] of [
      [0, -1],
      [1, 1],
    ]) {
      const f = foot(p, i),
        h = foot(p, i + 2);
      leg(s, 'tawny', [x * 4, 14, -9], [x * 5, h[1], -9 + h[0]], 3, true);
      leg(s, 'umber', [x * 4.4, 15, 6], [x * 5, f[1], 8.6 + f[0]], 2.3, false, 'ochre', 'ink');
    }
    for (const d of [-1, 1]) featherWing(s, [d * 4.4, 22, 2], d, 33, 'umber', 'cream', 0.25 + p.flap * 0.7 - p.fall * 0.5);
    s.part('cream');
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      s.limb([H[0] + sin(a) * 2.6, H[1] - 1.4, H[2] - 1.6 + cos(a) * 2], 2, [H[0] * 0.75 + sin(a) * 5, H[1] - 6.6, H[2] - 3 + cos(a) * 4.4], 0.3);
    }
    s.push()
      .move(...H)
      .rot('x', 0.2 + n * 0.12);
    s.part('cream').ball(0, 0.6, 0, 3.8, 3.7, 4.2);
    s.part('sulphur')
      .tube(
        [
          [0, 0.2, 2.6, 2.3, 2.1],
          [0, 0, 5.4, 1.8, 1.6],
          [0, -1.6, 7.8, 0.9],
          [0, -3.6, 8, 0.1],
        ],
        { seg: 10 },
      )
      .push()
      .move(0, -1.6, 1)
      .rot('x', 0.12 + p.jaw * 0.5)
      .tube(
        [
          [0, 0, 1.4, 1.6, 0.8],
          [0, -0.2, 5.6, 0.2],
        ],
        { seg: 7 },
      )
      .pop();
    for (const d of [-1, 1]) s.part('cream').limb([d * 2.2, 3, -1.4], 1.3, [d * 3.6, 7.4, -3.6], 0.2, { flat: 0.6 });
    eyes(s, p, 2.9, 1.5, 2.6, 'gold', 2);
    s.pop();
  },
};
function squid({ ramp, belly, k = 1, crown = false, breath = 'water', room = 'water', close = [1.5, 32, 60] }) {
  return {
    kin: 'water',
    large: true,
    scale: 1.7 * k,
    room,
    close,
    draw(s, p) {
      s.move(0, p.y * 0.6, p.z * 0.6);
      if (p.fall) s.move(0, -4 * p.fall, 0);
      const lift = p.neck,
        flat = 1 - p.fall * 0.4;
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * TAU + 0.35,
          fwd = Math.max(0, cos(a)),
          q = p.sway * 0.8 + i * 1.9,
          wave = sin(q + (p.legs ?? 0)) * 2,
          up = lift < 0 ? -lift * 13 * (0.4 + fwd) : 0,
          out = lift > 0 ? lift * 9 * fwd : 0,
          S = sin(a),
          C = cos(a);
        const arm = [
          [S * 5, 8 * flat, C * 5, 3.3],
          [S * 10.4, 4 + up * 0.3, C * 10.4 + out * 0.5, 2.7],
          [S * 15 + wave, 2.6 + up * 0.8, C * 15 + out, 2.1],
          [S * 19 + wave * 0.4, 3.2 + up * 1.2, C * 18 + out * 1.4, 1.5],
          [S * 20 - wave, 7.4 + up * 1.4, C * 19 + out * 1.6, 0.8],
          [S * 18 - wave, 9.6 + up * 1.4, C * 17.4 + out * 1.6, 0.2],
        ];
        s.part(ramp).tube(arm, { seg: 9, paint: (m, j) => (j >= 6 && j <= 7 ? belly : null) });
        if (i % 2) wrap(s, arm, 1.3, 1.75, { face: [0, 0, 1], grow: 0.35 });
      }
      s.move(0, 0, lift * 2 - 1).rot('x', p.rear + lift * 0.12 + (p.fall ? 0.5 * p.fall : 0));
      const sac = [
        [0, 4 * flat, 0, 5.4],
        [0, 9 * flat, 0.6, 7.4, 7],
        [0, 15 * flat, -0.6, 6.6, 6.4],
        [0, 22 * flat, -3, 9.4, 8.4],
        [0, 30 * flat, -6, 9.6, 8.6],
        [0, 37 * flat, -9.4, 6, 5.6],
        [0, 40 * flat, -11, 0.4],
      ];
      s.part(ramp).tube(sac, { seg: 18 });
      wrap(s, sac, 1.85, 2.6, { face: [0, 0, 1], grow: 0.5 });
      for (const [x, y, z, r] of [
        [-5, 31, 1.4, 1.5],
        [3, 34, -1, 1.2],
        [5.4, 27, 2, 1.7],
        [-1, 28, 3, 1.1],
        [-7, 25, 1, 1.2],
      ])
        s.part(belly, { line: false }).ball(x, y * flat, z, r, r, 0.8, 7);
      for (const d of [-1, 1]) {
        s.part(ramp, { bias: 0.1 }).ball(d * 4.6, 13.4 * flat, 5.4, 2.7, 2.6, 2.2);
        if (s.faces([d * 0.4, 0, 1], 0.05))
          s.stamp(
            [d * 4.6, 13.4 * flat, 7.6],
            p.eyes ? ['.eeee.', 'eekkee', 'eekkee', '.eeee.'] : ['......', 'kkkkkk'],
            { e: ['sulphur', 4], k: ['ink', 0] },
            { dx: -3, dy: -2 },
          );
      }
      if (crown)
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * TAU;
          s.part('bone').limb([sin(a) * 6, 34 * flat, -8 + cos(a) * 5], 1.3, [sin(a) * 9.4, 41 * flat, -10 + cos(a) * 7], 0.1);
        }
      if (p.blow) breathe(s, [0, 9, 7], [0, 0.1, 1], breath, 1);
    },
  };
}

export const BEASTS = {
  hellhound: hound({ ramp: 'onyx', belly: 'ember', mane: 'fire', breath: 'fire', room: 'fire', close: [2.6, 14, 92] }),
  cerberus: hound({ ramp: 'ember', belly: 'tawny', mane: 'charcoal', heads: 3, breath: 'fire', k: 1.08, close: [2.2, 20, 82] }),
  griffin,
  cockatrice: wyvernKind({
    ramp: 'cream',
    belly: 'ochre',
    wingRamp: 'umber',
    cock: true,
    eye: 'fire',
    breath: 'shadow',
    room: 'umber',
    close: [2.4, 20, 104],
  }),
  wyrm: wyvernKind({ ramp: 'jade', belly: 'sulphur', wingRamp: 'forest', room: 'forest' }),
  wyvern: wyvernKind({ ramp: 'violet', belly: 'coral', wingRamp: 'wine', k: 1.1, horn: 'gold', barbs: true, breath: 'storm', room: 'violet' }),
  octopus: squid({ ramp: 'coral', belly: 'cream' }),
  kraken: squid({ ramp: 'cobalt', belly: 'spirit', k: 1.14, crown: true, close: [1.4, 32, 59] }),
  dragon: dragon({ ramp: 'jade', belly: 'sulphur', end: 'spade', room: 'forest' }),
  // Fire: horns laid back, a burning spine and tail.
  red_dragon: dragon({ ramp: 'scarlet', belly: 'sulphur', nose: true, back: 'plates', end: 'spade', k: 1.02 }),
  fire_drake: dragon({
    ramp: 'scarlet',
    belly: 'ochre',
    wingRamp: 'fire',
    horns: 2,
    nose: true,
    spikes: 'fire',
    back: 'flames',
    end: 'flame',
    frill: 'fire',
    k: 1.06,
  }),
  great_red: dragon({
    ramp: 'crimson',
    belly: 'gold',
    wingRamp: 'scarlet',
    horn: 'gold',
    horns: 3,
    hornShape: 'bull',
    spikes: 'fire',
    back: 'flames',
    end: 'flame',
    frill: 'scarlet',
    bulk: 1.08,
    k: 1.12,
  }),
  // Ice and silver: curled horns, then crystal, then antlers.
  silver_dragon: dragon({ ramp: 'steel', belly: 'white', hornShape: 'ram', end: 'fin', breath: 'frost', eye: 'frost', k: 1.02, room: 'slate' }),
  ice_drake: dragon({
    ramp: 'cobalt',
    belly: 'white',
    wingRamp: 'frost',
    horn: 'frost',
    horns: 2,
    hornShape: 'crystal',
    back: 'shards',
    end: 'club',
    breath: 'frost',
    eye: 'light',
    k: 1.06,
    room: 'cobalt',
  }),
  great_silver: dragon({
    ramp: 'white',
    belly: 'frost',
    wingRamp: 'steel',
    horn: 'cobalt',
    horns: 3,
    hornShape: 'antler',
    back: 'sail',
    end: 'fin',
    breath: 'frost',
    frill: 'cobalt',
    eye: 'frost',
    bulk: 1.08,
    k: 1.12,
    room: 'cobalt',
  }),
  // The dark: horns set forward, barbs behind.
  black_dragon: dragon({
    ramp: 'onyx',
    belly: 'slate',
    wingRamp: 'charcoal',
    horns: 2,
    hornShape: 'bull',
    end: 'barb',
    breath: 'shadow',
    eye: 'fire',
    k: 1.04,
    room: 'wine',
  }),
  dark_drake: dragon({
    ramp: 'charcoal',
    belly: 'wine',
    wingRamp: 'violet',
    horn: 'violet',
    horns: 3,
    hornShape: 'bull',
    nose: true,
    back: 'sail',
    end: 'barb',
    breath: 'shadow',
    eye: 'fire',
    frill: 'violet',
    bulk: 1.08,
    k: 1.12,
    room: 'violet',
  }),
  zombie_dragon: dragon({ ramp: 'rot', belly: 'bone', wingRamp: 'umber', breath: 'venom', eye: 'venom', bones: true, k: 1.04, room: 'forest' }),
};
export const beastPose = move;
