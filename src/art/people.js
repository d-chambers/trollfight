// The human classes and characters: what each wears and carries. `kin` groups them for markers and fallbacks.
import * as w from './wardrobe.js';
import { V } from './solid.js';

const ring = (y, R, turn = 0, part = 1) =>
  Array.from({ length: 13 }, (_, i) => {
    const a = turn + (i / 12) * Math.PI * 2 * part;
    return [Math.sin(a) * R, y - Math.cos(a) * R, 0, 0.6];
  });
const crook =
  (gem = 'light') =>
  (s, y) => {
    s.part('wood').tube(
      [
        [0, y, 0, 0.9],
        [1.8, y + 1.6, 0, 0.8],
        [1.4, y + 4, 0, 0.6],
        [-0.8, y + 4.4, 0, 0.4],
      ],
      { seg: 7 },
    );
    s.part(gem, { bias: 0.25 }).ball(0, y + 2.2, 0, 1.2);
  };
const halo =
  (metal = 'trim', gem = 'light') =>
  (s, y) => {
    s.part(metal, { metal: true }).tube(ring(y + 2.6, 2.3), { seg: 6 });
    s.part(gem, { bias: 0.2 }).ball(0, y + 2.6, 0, 0.9);
  };
const moon =
  (metal = 'gold') =>
  (s, y) =>
    s.part(metal, { metal: true }).tube(
      Array.from({ length: 11 }, (_, i) => {
        const a = 0.7 + (i / 10) * 4.9;
        return [Math.sin(a) * 2.8, y + 3 - Math.cos(a) * 2.8, 0, 0.15 + 0.75 * Math.sin((i / 10) * Math.PI)];
      }),
      { seg: 6 },
    );
const orb =
  (gem, claw = 'iron') =>
  (s, y) => {
    for (const a of [0, 2.1, 4.2])
      s.part(claw, { metal: true }).tube(
        [
          [0, y, 0, 0.6],
          [Math.sin(a) * 2, y + 1.4, Math.cos(a) * 2, 0.6],
          [Math.sin(a) * 1.9, y + 4, Math.cos(a) * 1.9, 0.15],
        ],
        { seg: 6 },
      );
    s.part(gem, { bias: 0.22 }).ball(0, y + 2.6, 0, 1.7);
  };
const skullHead = (s, y) => {
  s.part('bone')
    .ball(0, y + 2.4, 0, 2, 2, 2.2)
    .ball(0, y + 0.8, 0.8, 1.2, 1, 1.2);
  s.stamp([0, y + 2.4, 2], ['k.k'], { k: ['ink', 0] }, { dx: -1 });
};
const wingedHalo = (s, y) => {
  halo('gold', 'light')(s, y);
  for (const d of [-1, 1])
    s.part('white').plate(
      [
        [d * 2.2, y + 2],
        [d * 5.6, y + 5.6],
        [d * 4.8, y + 2.2],
        [d * 5, y + 0.8],
      ],
      { thick: 0.4 },
    );
};
const raven = (s) => {
  s.part('charcoal', { line: false })
    .ball(0, 0.4, 1.6, 1.1, 1.5, 0.5)
    .fan([
      [0, 1, 2.2],
      [-3, 2.6, 1.8],
      [-2.4, -0.6, 1.8],
    ])
    .fan([
      [0, 1, 2.2],
      [3, 2.6, 1.8],
      [2.4, -0.6, 1.8],
    ])
    .fan([
      [-0.9, -0.6, 2],
      [0.9, -0.6, 2],
      [0, -3, 1.8],
    ]);
};
/** Puppet strings from each hand to a small jointed doll. */
const doll = (f, big = 1) => {
  const { s, j, p } = f,
    at = V.add(
      V.lerp(j.hR, j.hL, 0.5),
      j.dir([0, -7.5 * big - (p.key === 3 ? -5 : 0) * (p.anim === 'attack' ? 1 : 0), p.anim === 'attack' && p.key > 2 && p.key < 6 ? 8 : 3]),
    ),
    k = big;
  if (at[1] < 5 * k) at[1] = 5 * k;
  const q = (x, y, z = 0) => V.add(at, [x * k, y * k, z * k]),
    a = p.sway * 0.6;
  s.part('cream').ball(...q(0, 3), 1.7 * k);
  s.part('team').limb(q(0, 1), 1.2 * k, q(0, -1.4), 1.4 * k);
  s.part('wood')
    .limb(q(-1.2, 0.8), 0.5 * k, q(-3.2, 0.2 + a), 0.45 * k)
    .limb(q(1.2, 0.8), 0.5 * k, q(3.2, 0.4 - a), 0.45 * k)
    .limb(q(-0.6, -2), 0.55 * k, q(-1.2 - a * 0.4, -5), 0.5 * k)
    .limb(q(0.6, -2), 0.55 * k, q(1.3, -5), 0.5 * k);
  s.stamp(q(0, 3, 1.4), ['k.k'], { k: ['ink', 0] }, { dx: -1 });
  for (const [h, e] of [
    [j.hR, q(-3.2, 0.2 + a)],
    [j.hR, q(-0.6, 4.4)],
    [j.hL, q(3.2, 0.4 - a)],
    [j.hL, q(0.6, 4.4)],
  ])
    s.stroke([h, e], 'cream', 4, { over: 1, soft: true });
};
/** Two sheathed swords through the belt, their ends standing out behind. */
const scabbards = (f, ramp, metal) =>
  w.trunk(
    f,
    (s) => {
      for (const [y, z, len] of [
        [2.2, 0, 15],
        [0.4, 0.6, 11],
      ]) {
        s.part(ramp).tube(
          [
            [4.4, y, z + 4, 0.85],
            [5, y - 0.6, z - 2, 0.85],
            [5.2, y + 0.4, z + 4 - len, 0.75],
            [5.2, y + 1, z + 3 - len, 0.3],
          ],
          { seg: 7 },
        );
        s.part(metal, { metal: true })
          .ball(4.4, y, z + 4.4, 1.05)
          .limb([4.3, y, z + 5], 0.6, [4, y + 0.4, z + 8], 0.65);
      }
    },
    0,
  );
/** A knitted wrap over the shoulders, crossed on the breast, with a fringe. */
const shawl = (f, ramp, edge) =>
  w.trunk(f, (s, T) => {
    const k = f.b.bulk,
      seg = 24,
      rings = [
        { y: T + 1.4, rx: 2.6, rz: 2.6 },
        { y: T - 1, rx: f.b.sh + 1.1, rz: 3.9 * k },
        { y: T - 4, rx: f.b.sh + 2.1, rz: 4.7 * k },
      ];
    s.part(ramp).loft([...rings, { y: T - 6, rx: f.b.sh + 2.3, rz: 5 * k }], { seg, folds: 7, deep: 0.05 });
    s.part(edge, { line: false }).loft(
      [
        { y: T - 5.2, rx: f.b.sh + 2.35, rz: 5.1 * k },
        { y: T - 6.4, rx: f.b.sh + 2.45, rz: 5.2 * k },
      ],
      { seg, folds: 7, deep: 0.05 },
    );
    s.part(ramp, { bias: 0.1 }).tube(
      [
        [3.6, T - 1, 3, 1.3, 0.7],
        [0, T - 4, 4.8, 1.4, 0.7],
        [-2, T - 8, 5.2, 1.2, 0.5],
      ],
      { seg: 7 },
    );
  });
/** A long oar, held blade up. */
const oar = (f) =>
  w.inHand(f, 'R', (s) => {
    s.part('wood').limb([0, -10, 0], 0.7, [0, 11, 0], 0.7);
    s.part('wood', { bias: 0.08 }).plate(
      [
        [-0.7, 9],
        [-2, 12],
        [-2.2, 18.6],
        [-1.2, 20],
        [1.2, 20],
        [2.2, 18.6],
        [2, 12],
        [0.7, 9],
      ],
      { thick: 0.5, ridge: 0.4 },
    );
  });
/** The high collar of the pale lord, spread like a bat's wings. */
const batCollar = (f, ramp) =>
  w.trunk(f, (s, T) => {
    for (const d of [-1, 1])
      s.part(ramp).fan([
        [d * 1.6, T - 1, 3],
        [d * 5.4, T + 0.4, 1.4],
        [d * 6, T + 6, -2],
        [d * 3, T + 5, -3.6],
      ]);
  });
const beads = (f, ramp) =>
  w.trunk(f, (s, T) => {
    for (let i = -3; i <= 3; i++)
      s.part(ramp, { line: false, bias: 0.1 }).ball(i * 1.1, T - 3.4 + Math.abs(i) * 0.6, 3.6 * f.b.bulk + 0.3 - Math.abs(i) * 0.3, 0.75);
  });
const furCollar = (f, ramp = 'fur') =>
  w.trunk(f, (s, T) => {
    s.part(ramp);
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2;
      s.ball(Math.sin(a) * (f.b.sh + 0.2), T - 0.7 - Math.abs(Math.cos(a)) * 0.8, Math.cos(a) * 3.4, 1.7, 1.4, 1.5, 7);
    }
  });
const mask = (f, ramp) =>
  w.headAt(f, (s) =>
    s.part(ramp).loft(
      [
        { y: -0.7, z: 0.6, rx: 3.5, rz: 3.6 },
        { y: -2.4, z: 0.7, rx: 3, rz: 3.3 },
        { y: -4.2, z: 0.4, rx: 2.4, rz: 2.4 },
      ],
      { from: -1.8, to: 1.8, seg: 14 },
    ),
  );

/** The four callings of the leader: armour, cloth and weapon by kind, the same person in all of them. */
const LORDS = {
  sword: {
    style: 'sword',
    skin: 'fair',
    hair: 'chestnut',
    cut: ['short', 'long'],
    band: ['gold', 'azure'],
    dress(f) {
      w.legs(f, 'white', { boot: 'umber', high: 0.72 });
      w.torso(f, 'steel', { metal: true, belt: 'umber' });
      w.skirt(f, 'team', { len: 6.5, flare: 1.8, hem: 'trim' });
      w.arms(f, 'white', { armor: 'steel', pauldron: 'gold' });
      w.cape(f, 'team', { len: 25, hem: 'gold', lining: 'wine' });
      w.sword(f, { len: 15, hilt: 'gold' });
    },
  },
  dark: {
    style: 'great',
    skin: 'fair',
    hair: 'raven',
    cut: ['wild', 'bob'],
    look: 'fierce',
    dress(f) {
      w.legs(f, 'charcoal', { armor: 'iron' });
      w.torso(f, 'iron', { metal: true, belt: 'wine' });
      w.skirt(f, 'charcoal', { len: 9, flare: 2, hem: 'violet' });
      w.arms(f, 'charcoal', { armor: 'iron', pauldron: 'iron' });
      w.cape(f, 'violet', { len: 26, lining: 'team', rag: 2.4, wide: 1.12 });
      w.sash(f, 'team');
      w.sword(f, { len: 18, wide: 1.6, ramp: 'steel', hilt: 'violet', guard: 3.2, grip: 3.4 });
    },
  },
  ice: {
    style: 'dual',
    skin: 'fair',
    hair: 'silver',
    cut: ['bob', 'long'],
    band: ['steel', 'frost'],
    dress(f) {
      w.legs(f, 'slate', { boot: 'white', high: 0.7 });
      w.torso(f, 'frost', { belt: 'white' });
      w.skirt(f, 'white', { len: 12, flare: 2.6, hem: 'team', from: 0.5, to: Math.PI * 2 - 0.5 });
      w.arms(f, 'white', { glove: 'slate', pauldron: 'steel' });
      w.cape(f, 'white', { len: 21, hem: 'team', lining: 'frost' });
      furCollar(f, 'white');
      w.sword(f, { len: 14, wide: 0.9, ramp: 'frost', hilt: 'steel' });
      w.sword(f, { len: 10, wide: 0.8, ramp: 'frost', hilt: 'steel', side: 'L' });
    },
  },
  beast: {
    style: 'spear',
    skin: 'tan',
    hair: 'auburn',
    cut: ['wild', 'tail'],
    dress(f) {
      w.legs(f, 'umber', { boot: 'fur', high: 0.7 });
      w.torso(f, 'leather', { belt: 'umber' });
      w.skirt(f, 'tawny', { len: 7, flare: 1.8, folds: 7, deep: 0.14 });
      w.arms(f, 'umber', { bare: 'tan', armor: 'bronze' });
      w.cape(f, 'team', { len: 21, rag: 3 });
      furCollar(f, 'tawny');
      w.spear(f, { len: 18, prongs: true, ramp: 'bronze' });
    },
  },
};
const lord = (kind, female) => {
  const { style, skin, hair, cut, band, look = 'grim', dress } = LORDS[kind];
  return {
    kin: 'lord',
    role: 'lord',
    style,
    female,
    skin,
    hair,
    dress(f) {
      dress(f);
      w.face(f, { look });
      w.hair(f, hair, cut[female ? 1 : 0], 0.8);
      if (band) w.circlet(f, ...band);
    },
  };
};
/** Full plate, with cloth over it and a cape. `helm` false leaves the head bare for the caller to dress. */
const plate = (
  f,
  main,
  {
    cloth = 'team',
    visor = true,
    capeLen = 20,
    horns = null,
    wings = null,
    plume = 'team',
    cape = cloth,
    trim = 'trim',
    sign = null,
    helm = true,
  } = {},
) => {
  w.legs(f, 'iron', { armor: main });
  w.torso(f, main, { metal: true });
  w.skirt(f, main, { len: 4.5, flare: 1.4, folds: 0, metal: true, hem: trim });
  w.arms(f, 'iron', { armor: main, pauldron: main });
  w.tabard(f, cloth, { len: 8, wide: 2.3, edge: trim, sign, back: !cape });
  if (!visor && helm) w.face(f, { look: 'grim' });
  if (helm) w.helm(f, main, { visor, plume, horns, wings, brim: trim });
  if (cape) w.cape(f, cape, { len: capeLen });
};

/** Gold rings in the ears. */
const earrings = (f) =>
  w.headAt(f, (s) => {
    for (const d of [-1, 1]) s.part('gold', { metal: true, line: false }).ball(d * 4, -1.9, 0.2, 0.7);
  });
/** The skin of a bear, its head lying over the left shoulder. */
const bearHead = (f) =>
  w.trunk(f, (s, T) => {
    s.part('tawny').ball(6.6, T + 0.2, 2, 3, 2.4, 3).tube([[6.8, T - 0.4, 3.6, 1.8, 1.5], [7.2, T - 1.6, 6, 1.2, 1]], { seg: 8 });
    s.part('ink').ball(7.3, T - 1.5, 7, 0.6);
    for (const d of [-1.6, 1.6]) s.part('tawny').ball(6.4 + d, T + 2.4, 1, 1, 1.1, 0.6);
    for (const d of [-1, 1]) s.part('bone', { line: false }).limb([7 + d, T - 2.2, 5.2], 0.45, [7.1 + d, T - 3.8, 5.6], 0.1);
  });
/** A thistle in flower, `k` times as large. */
const thistle = (k) => (s, y) => {
  s.part('moor').ball(0, y + 1.2 * k, 0, 1.7 * k, 1.6 * k, 1.7 * k);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2;
    s.part('shadow', { bias: 0.22 }).limb([Math.sin(a) * 0.8 * k, y + 2 * k, Math.cos(a) * 0.8 * k], 0.7 * k, [Math.sin(a) * 2.3 * k, y + 4.8 * k, Math.cos(a) * 2.3 * k], 0.15);
    if (i % 2) s.part('moor').limb([0, y + 0.8 * k, 0], 0.7 * k, [Math.sin(a) * 3 * k, y + 1.4 * k, Math.cos(a) * 3 * k], 0.1);
  }
};
const thistleAt = (f) => w.headAt(f, (s) => { s.push().move(3.2, 2.6, 3).rot('z', -0.6); thistle(0.8)(s, 0); s.pop(); });
/** Thorny stems climbing from the hem. */
const briars = (f) => {
  const [x, y, z] = f.j.hips;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * 6.28 + 0.3,
      at = (h, r, t) => [x + Math.sin(a + t) * r, h, z * 0.6 + Math.cos(a + t) * r * 0.92];
    f.s.stroke([at(1.6, 7.4, 0), at(4, 6.9, 0.2), at(6.4, 6.3, 0), at(8.4 + (i % 2) * 2, 5.8, 0.18)], 'leaf', 4, { over: 1.4 });
    f.s.dot(at(8.8 + (i % 2) * 2, 5.8, 0.18), 'shadow', 5, { over: 1.6, wide: 2 });
  }
};
/** A cloth over the hair that falls to the shoulder blades. */
const veil = (f, ramp, len) =>
  w.headAt(f, (s) => {
    const q = f.p.sway * 0.6;
    s.part(ramp).loft([{ y: 5.2, z: -1.2, rx: 0.4 }, { y: 4.4, z: -1.2, rx: 3, rz: 2.8 }, { y: 1.6, z: -1, rx: 4.5, rz: 4.5 }, { y: -3.4, z: -1.4, rx: 4.8, rz: 4 }, { y: -len, z: -2.6 - q, rx: 5.6, rz: 3.6, fold: 1.6 }], { from: 1.5, to: 4.78, seg: 18, folds: 7, deep: 0.05 });
    s.part('team', { line: false }).tube([[-4, 2.6, 1, 0.5], [-3, 4.2, 0.6, 0.6], [0, 5, 0.4, 0.6], [3, 4.2, 0.6, 0.6], [4, 2.6, 1, 0.5]], { seg: 6 });
  });
/** A wide ring with small bells hung in it. */
const bells = (s, y) => {
  s.part('iron', { metal: true }).tube(ring(y + 4, 3.8), { seg: 6 });
  for (const [a, r] of [[0, 3.8], [1, 3.8], [-1, 3.8]]) s.part('gold', { metal: true }).ball(Math.sin(a) * r, y + 4 - Math.cos(a) * r - 1.7, 0, 1, 1.2, 1);
  s.part('team', { bias: 0.1 }).tube([[3.6, y + 4, 0, 0.6], [4.6, y + 0.4, -0.6, 0.9, 0.3], [4.2, y - 4, -1 - 0.6, 0.2]], { seg: 6 });
};
/** A cloak on the left shoulder only. */
const halfCloak = (f, ramp, hem) => {
  const { j, p } = f,
    y0 = j.neck[1],
    rows = [];
  for (let i = 0; i <= 6; i++) {
    const t = i / 6,
      row = [];
    for (let q = 0; q <= 12; q++) {
      const a = 0.35 + (q / 12) * 2.5 + p.twist,
        R = (i ? 6.4 : 3) + t * 2.6,
        fold = 1 + 0.07 * t * Math.cos(q * 2.1);
      row.push([j.neck[0] * (1 - t) + j.hips[0] * t + 1 + Math.sin(a) * R * fold, Math.max(1.4, y0 - (i ? 1.2 : 0) - t * 22), j.neck[2] * (1 - t) + j.hips[2] * t + Math.cos(a) * R * 0.8 * fold - t * (1.6 + p.sway * 1.6)]);
    }
    rows.push(row);
  }
  f.s.part(ramp).mesh(rows, { open: true, paint: (i) => (i === 5 ? hem : null) });
};
/** A long strip of cloth round the neck, both ends in front. */
const stole = (f, ramp) =>
  w.trunk(f, (s, T) => {
    for (const d of [-1, 1]) s.part(ramp, { bias: 0.1 }).mesh([[T + 0.8, 2.2, 1.6], [T - 3, 2.6, 4], [T - 8, 2.4, 4.2], [-2, 2.6, 5], [-9, 2.9, 6.6 - f.p.sway * 0.4]].map(([y, x, z]) => [[d * (x - 1.2), y, z], [d * (x + 1.2), y, z - 0.2]]), { open: true });
  });
/** A closed book in the crook of the left arm. */
const book = (f, ramp) => {
  if (f.close) return;
  const at = V.add(f.j.hL, f.j.dir([0.4, 1.4, 1]));
  f.s.push().move(...at).rot('y', 0.5).rot('z', 0.2);
  f.s.part('cream').plate([[-2.2, -3], [2.2, -3], [2.2, 3], [-2.2, 3]], { thick: 1.7 });
  for (const z of [1, -1]) f.s.part(ramp).plate([[-2.6, -3.3], [2.5, -3.3], [2.5, 3.3], [-2.6, 3.3]], { thick: 0.4, z });
  f.s.pop();
};
/** Hair of another colour over the ears: `sides` lists -1 and 1. */
const lock = (f, ramp, sides) =>
  w.headAt(f, (s) => {
    for (const d of sides) s.part(ramp, { line: false }).limb([d * 3.7, 1.6, 0.8], 0.9, [d * 3.9, -1.4, -0.6], 0.7);
  });
const whiskers = (f, ramp) =>
  w.headAt(f, (s) => {
    for (const d of [-1, 1]) s.part(ramp).limb([d * 3.3, 0.4, 0.8], 1, [d * 3.3, -3, 1.8], 0.9).limb([d * 3.3, -2.6, 1.6], 0.9, [d * 4.6, -4.2, 0.4], 0.2);
  });
/** Spikes on the knuckles. */
const knuckles = (f) => {
  if (f.close) return;
  for (const [h, d] of [[f.j.hR, f.j.w], [f.j.hL, f.j.wl]]) {
    const n = d || [0, 0, 1];
    for (const a of [-1.1, 0, 1.1]) f.s.part('steel', { metal: true }).limb(V.add(h, V.add([a, 0.3, 0], V.mul(n, 1.4))), 0.6, V.add(h, V.add([a * 1.3, 0.5, 0], V.mul(n, 4))), 0.1);
  }
};
/** Long bones and a small skull hung from the belt. */
const boneBelt = (f) =>
  w.trunk(f, (s) => {
    for (const [x, len] of [[-3.6, 4.4], [-2.2, 5.6], [3.2, 5], [4.2, 3.6]]) s.part('bone').limb([x, 0.4, 3.9], 0.55, [x * 1.1, -len, 4.8], 0.5).ball(x * 1.1, -len, 4.8, 0.85);
    s.part('bone').ball(0.4, -0.6, 4.4, 1.6, 1.6, 1.3).ball(0.4, -2, 4.7, 1, 0.8, 0.9);
    s.stamp([0.4, -0.5, 5.6], ['k.k'], { k: ['ink', 0] }, { dx: -1 });
  });
const falcon = (s) =>
  s.part('gold', { line: false }).ball(0, 0.8, 1.6, 1, 1.7, 0.5).fan([[0, 1.6, 2.2], [-3, 3.4, 1.8], [-2, -1.4, 1.8]]).fan([[0, 1.6, 2.2], [3, 3.4, 1.8], [2, -1.4, 1.8]]).ball(0, 2.8, 1.8, 0.7);
/** Large patch pockets with clay on them, and pins stuck in the lapel. */
const pockets = (f) =>
  w.trunk(f, (s, T) => {
    for (const [x, y, z] of [[-3.6, -2.6, 4.2], [3.7, -2.6, 4], [-2.4, T - 4, 3.2]]) s.part('ember', { bias: 0.1 }).plate([[x - 1.5, y - 1.7], [x + 1.5, y - 1.7], [x + 1.6, y + 1.4], [x - 1.6, y + 1.4]], { thick: 0.5, z });
    for (const x of [-3, -2.2, -1.4]) s.part('bone', { line: false }).limb([x, T - 3, 3.8], 0.35, [x, T - 0.6, 3.8], 0.2);
  });
const eyeglass = (f) =>
  w.headAt(f, (s) => {
    if (s.faces([0, 0, 1], 0.1)) s.stamp([1.7, -0.1, 3.4], ['.ggg.', 'g...g', 'g...g', '.ggg.'], { g: ['gold', 4] }, { dx: -2, dy: -2, over: 2 });
  });
/** A scythe with the skull of its owner's teacher on it. */
const reaper = (f) =>
  w.inHand(f, 'R', (s) => {
    s.part('umber').limb([0, -10, 0], 0.7, [0, 16, 0], 0.75);
    skullHead(s, 15);
    s.part('iron', { bias: 0.12, min: 2 }).tube([[0, 15.4, 0, 1.3, 0.3], [-4, 17.4, 0, 1.6, 0.3], [-8.4, 16.4, 0, 1.2, 0.3], [-11, 12.6, 0, 0.1]], { seg: 6 });
  });
/** Cloth wound round the head, its end behind; `tall` for a turban. */
const headcloth = (f, ramp, band, tall = false) =>
  w.headAt(f, (s) => {
    const q = f.p.sway;
    if (tall) for (let i = 0; i < 3; i++) s.part(ramp, { bias: i * 0.04 }).tube(Array.from({ length: 17 }, (_, n) => { const a = (n / 16) * 6.283; return [Math.sin(a) * (4 - i * 0.7), 2.4 + i * 1.5 + Math.sin(a + i * 2) * 0.7, Math.cos(a) * (4.1 - i * 0.7) - 0.3, 1.4]; }), { seg: 7, face: [0, 1, 0] });
    else s.part(ramp).loft([{ y: 5, z: -0.6, rx: 0.3 }, { y: 4.4, z: -0.4, rx: 3, rz: 3.2 }, { y: 2.2, z: -0.2, rx: 4.4, rz: 4.5 }, { y: 1.2, z: -0.2, rx: 4.4, rz: 4.5 }], { seg: 22 });
    if (tall) s.part(ramp).ball(0, 5.6, -0.6, 2.4, 1.4, 2.4);
    else s.part(ramp).loft([{ y: 1.6, z: -0.5, rx: 4.4, rz: 4.4 }, { y: -2.4, z: -0.8, rx: 4.6, rz: 4.3 }, { y: -7, z: -2 - q * 0.6, rx: 5, rz: 3.8 }], { from: 1.15, to: 5.13, folds: 6, deep: 0.06, seg: 18 });
    s.part(band, { line: false }).loft([{ y: 2.8, z: -0.2, rx: 4.5, rz: 4.65 }, { y: 1.8, z: -0.2, rx: 4.55, rz: 4.7 }], { seg: 22 });
  });
const crossStar = (s, y) => {
  s.part('gold', { metal: true }).limb([-2.6, y + 3.4, 0], 0.7, [2.6, y + 3.4, 0], 0.7).limb([0, y, 0], 0.7, [0, y + 6.6, 0], 0.7);
  s.part('team', { bias: 0.2 }).ball(0, y + 3.4, 0.4, 1.3);
};
const lionMask = (f) =>
  w.trunk(f, (s, T) => {
    s.part('gold', { metal: true });
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; s.limb([Math.sin(a) * 1.2, T - 4 + Math.cos(a) * 1.2, 4.3], 1, [Math.sin(a) * 2.8, T - 4 + Math.cos(a) * 2.8, 4], 0.3); }
    s.ball(0, T - 4, 4.6, 1.7, 1.8, 1);
    s.stamp([0, T - 3.8, 5.6], ['k.k', '...', '.k.'], { k: ['ink', 0] }, { dx: -1 });
  });
/** A long single-edged blade on a pole. */
const glaive = (f) =>
  w.inHand(f, 'R', (s) => {
    s.part('gold', { metal: true }).limb([-1.4, 14, 0], 0.7, [1.4, 14, 0], 0.7);
    s.part('steel', { bias: 0.1, min: 3 }).plate([[-0.8, 14], [-1, 20], [0.6, 26], [2.4, 21], [2.2, 16], [0.8, 14]], { thick: 0.3, ridge: 0.4 });
    s.part('team', { bias: 0.1 }).tube([[0.6, 13.4, 0, 0.8], [2, 11, -0.6, 1.1, 0.5], [2.2, 8 + f.p.sway * 0.4, -1, 0.1]], { seg: 6 });
  });
const eagle = (f) =>
  w.trunk(f, (s, T) => {
    for (const d of [-1, 1]) s.part('gold', { metal: true }).fan([[0, T - 5.4, 4.6], [d * 1.4, T - 3, 4.4], [d * 4.6, T - 1.6, 3.6], [d * 4, T - 4.4, 3.8], [d * 2, T - 6.4, 4.2]]);
    s.part('gold', { metal: true, bias: 0.1 }).limb([0, T - 7, 4.4], 0.7, [0, T - 3.2, 4.8], 0.9);
  });
const pack = (f) =>
  w.trunk(f, (s, T) => {
    s.part('leather').ball(0, T - 3, -7, 5.4, 6.4, 4);
    s.part('ochre').limb([-5.4, T + 3.6, -6], 1.7, [5.4, T + 3.6, -6], 1.7);
    s.part('team').limb([-3, T + 6, -6], 1.2, [3.4, T + 6, -6.4], 1.2);
    s.part('iron', { metal: true }).ball(5.6, T - 4, -5.4, 1.9, 1.6, 1.9);
  });
/** A flat cap, with a `feather` of any ramp or none. */
const beret = (f, ramp, feather = 'white') =>
  w.headAt(f, (s) => {
    s.part(ramp).loft([{ y: 4.8, x: 1, z: -0.6, rx: 0.4 }, { y: 4.6, x: 1.2, z: -0.6, rx: 4.6, rz: 4.4 }, { y: 3.2, x: 0.8, z: -0.4, rx: 5.6, rz: 5.2 }, { y: 2.2, rx: 4, rz: 4.1 }], { seg: 22, folds: 6, deep: 0.04 });
    s.part('gold', { metal: true, line: false }).loft([{ y: 2.8, rx: 4.1, rz: 4.3 }, { y: 1.8, rx: 4.15, rz: 4.35 }], { seg: 22 });
    if (feather) s.part(feather, { bias: 0.08 }).tube([[-3.6, 3, 2, 0.5], [-5, 5.6, 0, 1.2, 0.8], [-5.4, 7, -3.6, 1.5, 0.9], [-4.6, 6, -7, 1, 0.7], [-4.2, 4, -8.4, 0.2]], { seg: 8, face: [1, 0, 0] });
  });
/** A general of the empire or of ours: full plate, plumed open helm, long sword. */
function general(ramp, { hair, skin, helm = true }) {
  return {
    style: 'sword',
    role: 'boss',
    skin,
    hair,
    build: { bulk: 1.08, sh: 5.7 },
    dress(f) {
      plate(f, ramp, { visor: false, cape: 'team', capeLen: 25, wings: helm ? 'gold' : null, trim: 'gold' });
      w.sword(f, { len: 16, wide: 1.4, hilt: 'gold', guard: 3 });
      w.shield(f, 'team', { shape: 'kite', edge: 'gold' });
    },
  };
}
/** A battle maid of the north: breastplate over long skirts, gold wings at the brow, a straight sword. */
function maid(hair, style, own = false) {
  return {
    style: 'sword',
    female: true,
    skin: 'fair',
    hair,
    dress(f) {
      w.legs(f, 'cream', { armor: 'steel' });
      w.torso(f, 'white', { metal: true, belt: 'gold' });
      w.skirt(f, 'team', { len: 11, flare: 2.6, hem: own ? 'gold' : 'trim', from: 0.4, to: 5.88 });
      w.arms(f, 'cream', { armor: 'steel', pauldron: own ? 'gold' : 'steel' });
      w.cape(f, 'white', { len: 15, hem: 'team' });
      w.face(f, { look: 'grim' });
      w.hair(f, hair, style);
      if (own) {
        w.circlet(f, 'gold', 'team');
        browWings(f, 'gold');
      } else w.helm(f, 'gold', { cheeks: false, gorget: false, wings: 'white' });
      w.sword(f, { len: 17, wide: 1.2, hilt: 'gold', guard: 2.8 });
      if (!own) w.shield(f, 'team', { shape: 'round', edge: 'gold', k: 0.9 });
    },
  };
}
const browWings = (f, ramp) =>
  w.headAt(f, (s) => {
    for (const d of [-1, 1]) s.part(ramp, { metal: true }).fan([[d * 3.6, 1.8, 2], [d * 5, 5.4, 0], [d * 6.2, 7.4, -2.4], [d * 5.2, 3, -1.6], [d * 4.2, 1.4, -0.4]]);
  });
/** A knight of the sky isles in the scales of a wyrm, its open jaws for a helm. */
function wyrmKnight(ramp, { horn, hair, beard = null, long = 0, look = 'grim', female = false, fins = false, fur = null, spikes = false, bare = false, weapon }) {
  return {
    style: 'great',
    role: 'boss',
    female,
    skin: 'fair',
    hair: hair || beard,
    build: female ? { bulk: 0.94, sh: 4.9 } : { bulk: 1.14, sh: 6 },
    dress(f) {
      w.legs(f, 'iron', { armor: ramp });
      w.torso(f, ramp, { mail: true, belt: 'gold' });
      w.skirt(f, ramp, { len: 8, flare: 2.2, folds: 7, deep: 0.14, hem: 'team', from: 0.4, to: 5.88 });
      w.arms(f, 'iron', { armor: ramp, pauldron: ramp });
      w.tabard(f, 'team', { len: 9, wide: 1.9, back: false });
      w.cape(f, 'team', { len: 24, rag: 2.6, lining: ramp });
      if (fur) furCollar(f, fur);
      if (spikes) for (const [q, d] of [[f.j.shR, -1], [f.j.shL, 1]]) for (const [x, y, z] of [[2, 5, 0], [3.6, 3, 2], [3.6, 3, -2]]) f.s.part(horn).limb(V.add(q, [d * 1.4, 1, z * 0.4]), 1.2, V.add(q, [d * (1.4 + x), 1 + y, z]), 0.1);
      w.face(f, { look, beard: beard === 'full' ? hair : beard, long, old: bare });
      if (hair) w.hair(f, hair, female ? 'bob' : 'helm_short');
      if (bare) w.headAt(f, (s) => s.stamp([1.7, 0.2, 3.4], ['.s', 's.', 's.', '.s'], { s: ['blood', 3] }, { dx: -1, dy: -3, over: 2 }));
      else wyrmHelm(f, ramp, horn, fins);
      weapon(f);
    },
  };
}
/** The upper jaw reaches over the brow, teeth and all. */
const wyrmHelm = (f, ramp, horn, fins) =>
  w.headAt(f, (s) => {
    s.part(ramp, { metal: true }).loft([{ y: 5.2, z: -0.8, rx: 0.3 }, { y: 4.4, z: -0.6, rx: 3, rz: 3.2 }, { y: 2, z: -0.4, rx: 4.3, rz: 4.4 }, { y: 0.8, z: -0.6, rx: 4.3, rz: 4.2 }], { seg: 22 });
    s.part(ramp, { metal: true }).loft([{ y: 1.4, z: -0.6, rx: 4.3, rz: 4.3 }, { y: -3.6, z: -1, rx: 4.5, rz: 4.2 }], { from: 1.25, to: 5.03, seg: 18 });
    s.part(ramp, { bias: 0.06 }).tube([[0, 3.6, 1.4, 3.4, 1.6], [0, 3.4, 5, 2.4, 1.2], [0, 2.8, 7.4, 1.5, 0.9], [0, 2.4, 8, 0.2]], { seg: 10 });
    for (const d of [-1, 1]) {
      for (const [x, z] of [[2.2, 4.6], [1.7, 6], [1, 7.2]]) s.part('bone', { line: false }).limb([d * x, 2.4, z], 0.45, [d * x, 1, z], 0.1);
      s.part('light', { bias: 0.1, line: false }).ball(d * 2.2, 4.5, 3, 0.6);
      if (fins) s.part(horn, { bias: 0.05 }).fan([[d * 3.6, 3.4, 0.4], [d * 6, 8, -3], [d * 7, 5, -5], [d * 6.8, 1.6, -5], [d * 4, 0, -1.4]]);
      else s.part(horn).tube([[d * 2.4, 4, -0.8, 1.2], [d * 3.8, 6.4, -4, 1], [d * 4, 8.8, -7.6, 0.1]], { seg: 7 });
    }
  });
/** A long weapon held out to the side, clear of the face. */
const ASIDE = { R: [-9.6, -8, 4], w: [-0.4, 0.88, 0.2], grip: 0, L: [8, -8.4, 3.6] };
const darkPrince = {
  style: 'great',
  hold: ASIDE,
  role: 'boss',
  skin: 'ashen',
  hair: 'raven',
  build: { bulk: 1.46, sh: 7.4, hip: 19.4, thigh: 9.6, shin: 9.6, torso: 13.6, up: 7.4, fore: 7, neck: 2.2, head: 1.06 },
  dress(f) {
    w.legs(f, 'onyx', { armor: 'onyx' });
    w.torso(f, 'onyx', { metal: true, belt: 'iron' });
    w.skirt(f, 'onyx', { len: 8, flare: 2.4, folds: 6, deep: 0.1, metal: true, hem: 'iron' });
    w.arms(f, 'onyx', { armor: 'onyx', pauldron: 'onyx', big: 1.25 });
    w.tabard(f, 'team', { len: 13, wide: 2, edge: 'iron', back: false, bias: 0.06 });
    w.cape(f, 'wine', { len: 30, rag: 5, wide: 1.2, lining: 'team', clasp: 'iron', bias: -0.16 });
    // Blades stand on the shoulders, and a chain hangs between them.
    for (const [q, d] of [[f.j.shR, -1], [f.j.shL, 1]]) {
      for (const [x, y, z] of [[5, 6, 0], [6.4, 2.4, 2], [6.4, 2.4, -2.4]]) f.s.part('iron', { metal: true }).limb(V.add(q, [d * 2, 1.4, z * 0.5]), 1.6, V.add(q, [d * x, 1.4 + y, z]), 0.1, { flat: 0.6 });
    }
    w.trunk(f, (s, T) => { for (let i = -5; i <= 5; i++) s.part('iron', { metal: true, bias: 0.12 }).ball(i * 1.1, T - 5.6 + i * i * 0.13, 6 - Math.abs(i) * 0.12, 0.8, 0.6, 0.6, 7); });
    // A closed helm with the beak of a raven and black wings.
    w.helm(f, 'onyx', { visor: true, gorget: true, peak: 1 });
    w.headAt(f, (s) => {
      s.part('onyx', { metal: true, bias: 0.05 }).tube([[0, 0, 3.6, 2, 1.8], [0, -1.2, 6.4, 1.2, 1.2], [0, -3.4, 7.6, 0.1]], { seg: 9 });
      for (const d of [-1, 1]) for (const [a, L] of [[0.35, 11], [0.75, 9], [1.15, 6.4]]) {
        const X = Math.sin(a) * d, Y = Math.cos(a);
        s.part('charcoal').fan([[d * 3.4, 1.4, -0.4], [d * 3.6 + X * L * 0.6 - Y * d * 1.3, 2 + Y * L * 0.6, -1.4], [d * 3.6 + X * L, 2 + Y * L, -3], [d * 3.6 + X * L * 0.6 + Y * d * 1.3, 2 + Y * L * 0.6 - 1, -2.4]]);
      }
      if (f.p.eyes && s.faces([0, 0, 1], 0.1)) for (const d of [-1.8, 1.8]) s.stamp([d, 0.6, 4.6], ['rr', 'yr'], { r: ['fire', 2], y: ['fire', 4] }, { dx: -1, dy: 0, over: 3 });
    });
    cleaver(f);
  },
};
/** A two-handed sword as broad as an axe. */
const cleaver = (f) =>
  w.inHand(f, 'R', (s) => {
    s.part('leather').limb([0, -4.4, 0], 0.8, [0, 2, 0], 0.8);
    s.part('iron', { metal: true }).ball(0, -5.2, 0, 1.3).limb([-3.8, 2.4, 0], 1, [3.8, 2.4, 0], 1);
    s.part('iron', { bias: -0.04, min: 2 }).plate([[-1.6, 3], [-2.2, 10], [-3.8, 16], [-3, 20.6], [0.4, 25.4], [3.4, 20], [2.4, 14.4], [2, 9], [1.6, 3]], { thick: 0.4, ridge: 0.6 });
    s.stroke([[0, 4, 0.7], [0, 19, 0.7]], 'blood', 3, { over: 1 });
  });
const fatLord = {
  style: 'sword',
  role: 'boss',
  skin: 'fair',
  hair: 'chestnut',
  build: { bulk: 1.2, sh: 6, hip: 15.4, thigh: 7.8, shin: 7.6, torso: 11.4 },
  dress(f) {
    w.legs(f, 'cream', { boot: 'umber', high: 0.3 });
    w.torso(f, 'wine', { belt: null, puff: 0.6 });
    w.trunk(f, (s, T) => {
      const seg = 24;
      s.part('ochre').loft([{ y: T - 1.6, rx: 5.6, rz: 3.8 }, { y: T - 4.6, rx: 6.9, rz: 5.8, z: 0.8 }, { y: 3, rx: 7.9, rz: 7.4, z: 1.4 }, { y: -0.6, rx: 7.2, rz: 6.6, z: 1 }, { y: -2.6, rx: 5, rz: 4.4 }], { seg, paint: (i, q) => (q % 4 === 0 ? 'wine' : null) });
      s.part('gold', { metal: true }).loft([{ y: 0.8, rx: 8, rz: 7.4, z: 1.2 }, { y: -0.6, rx: 7.8, rz: 7, z: 1.1 }], { seg });
      s.part('team').tube([[5, T - 1, 2, 1], [2, 5, 8, 1.3, 0.5], [-5, 0, 6.4, 1.2, 0.5]], { seg: 7 });
    });
    // Slashed breeches like two pumpkins.
    for (const [h, k] of [[f.j.hipR, f.j.kR], [f.j.hipL, f.j.kL]]) f.s.part('ochre').ball(...V.lerp(h, k, 0.45), 4, 3.8, 4);
    w.arms(f, 'wine', { cuff: 'white', wide: 1.05 });
    for (const q of [f.j.shR, f.j.shL]) f.s.part('ochre').ball(...q, 3.4, 3, 3.3);
    w.cape(f, 'team', { len: 17, hem: 'gold' });
    w.trunk(f, (s, T) => s.part('white').loft([{ y: T + 2.2, rx: 3 }, { y: T + 1.4, rx: 6 }, { y: T + 0.4, rx: 5.6 }, { y: T, rx: 3 }], { seg: 32, folds: 11, deep: 0.08 }));
    w.face(f, { beard: 'chestnut', cut: 'lip', long: -0.9 });
    w.headAt(f, (s) => s.part('fair', { bias: 0.14, min: 3 }).ball(0, -3.4, 1, 3.4, 1.6, 2.6).ball(-2.4, -1.4, 1.4, 1.4).ball(2.4, -1.4, 1.4, 1.4));
    w.hair(f, 'chestnut', 'bob');
    beret(f, 'wine');
    w.sword(f, { len: 14, wide: 0.7, hilt: 'gold', guard: 2 });
  },
};
const blackQueen = {
  style: 'staff',
  kin: 'mage',
  role: 'boss',
  female: true,
  skin: 'fair',
  hair: 'raven',
  build: { hip: 18.8, torso: 11, thigh: 9.4, shin: 9.2 },
  dress(f) {
    w.torso(f, 'onyx', { low: 'fair', belt: 'gold' });
    w.skirt(f, 'onyx', { len: 18, flare: 4.4, folds: 9, deep: 0.1, hem: 'gold', from: 0.32, to: 5.96 });
    w.skirt(f, 'wine', { len: 17, flare: 3.6, folds: 7, deep: 0.08 });
    w.arms(f, 'onyx', { sleeve: 3, cuff: 'wine' });
    w.tabard(f, 'team', { len: 14, wide: 1.2, edge: 'gold', back: false });
    w.cape(f, 'wine', { len: 32, wide: 1.25, hem: 'gold', lining: 'team', arc: 2 });
    beads(f, 'gold');
    // The collar: feathers fanned out behind the head.
    w.trunk(f, (s, T) => {
      for (const [n, ramp, long, z] of [[8, 'onyx', 12.4, -0.6], [7, 'charcoal', 9.6, 0]])
        for (let i = 0; i <= n; i++) {
          const u = (i / n - 0.5) * 2,
            a = u * 1.7,
            L = long - Math.abs(u) * 3,
            X = Math.sin(a),
            Y = Math.cos(a) * 0.86 + 0.3,
            at = (l, side) => [X * (3 + L * l) + Y * side, T - 0.6 + Y * L * l - X * side, -2.6 - l * 2.8 + z + side * 0.15];
          s.part(ramp, { bias: 0.06 }).fan([at(0, 0), at(0.45, -1.5), at(0.8, -1.35), at(1, 0), at(0.8, 1.35), at(0.45, 1.5)]);
          s.stroke([at(0.1, 0), at(0.9, 0)], ramp, 4, { over: 0.5 });
        }
    });
    w.face(f, { look: 'grim' });
    w.headAt(f, (s) => { if (s.faces([0, 0, 1], 0.1)) s.stamp([0, -2.9, 3.3], ['rr'], { r: ['wine', 2] }, { dx: -1, over: 2 }); });
    w.hair(f, 'raven', 'long', 1.2);
    w.headAt(f, (s) => s.part('white', { line: false }).limb([1.6, 4.6, 2.2], 0.6, [3.8, 0.6, 1.8], 0.6).limb([3.8, 0.6, 1.8], 0.6, [4, -5, 1], 0.4));
    w.circlet(f, 'gold', 'crimson', 0);
    w.headAt(f, (s) => {
      for (const [x, h] of [[0, 6.6], [-2, 4.8], [2, 4.8], [-3.6, 3], [3.6, 3]]) s.part('gold', { metal: true }).limb([x, 2.8, 3.6 - Math.abs(x) * 0.6], 0.9, [x * 1.3, 3 + h, 2.8 - Math.abs(x) * 0.6], 0.15);
    });
    w.staff(f, { len: 12, ramp: 'gold', thick: 0.6, head: ravenHead });
  },
};
const ravenHead = (s, y) => {
  s.part('gold', { metal: true }).ball(0, y + 0.6, 0, 1.4);
  s.part('charcoal').ball(0, y + 3, 0, 1.6, 2, 1.5).ball(0, y + 5, 0.8, 1.2).limb([0, y + 5, 1.4], 0.6, [0, y + 4.6, 3.6], 0.1);
  for (const d of [-1, 1]) s.part('charcoal').fan([[d * 0.8, y + 3.8, 0], [d * 5, y + 7.4, -0.6], [d * 4.4, y + 3.4, -0.6], [d * 2, y + 1.4, 0]]);
};
const wiseMan = {
  style: 'staff',
  kin: 'mage',
  role: 'boss',
  skin: 'ashen',
  hair: 'white',
  build: { hip: 19, torso: 12, bulk: 0.92, sh: 5.2, thigh: 9.6, shin: 9.4 },
  dress(f) {
    w.shoes(f, 'charcoal');
    w.robe(f, 'white', { hem: 'charcoal', belt: 'iron', flare: 3.6, folds: 9, deep: 0.13, len: 18 });
    w.arms(f, 'white', { sleeve: 3.4, cuff: 'charcoal' });
    w.tabard(f, 'team', { len: 14, wide: 1.3, edge: 'gold', back: false });
    w.cape(f, 'charcoal', { len: 30, rag: 4.4, lining: 'team', collar: 'white' });
    // The book, on a chain.
    w.trunk(f, (s) => {
      for (let i = 0; i < 4; i++) s.part('iron', { metal: true }).ball(4.6 + i * 0.3, 0.4 - i * 1.2, 4 + i * 0.2, 0.6);
      s.part('cream').plate([[3.6, -10], [8, -10], [8, -4.4], [3.6, -4.4]], { thick: 1.8, z: 5 });
      for (const z of [6.1, 3.9]) s.part('blood').plate([[3.3, -10.3], [8.3, -10.3], [8.3, -4.1], [3.3, -4.1]], { thick: 0.4, z });
      s.part('gold', { metal: true }).ball(5.8, -7.2, 6.4, 1);
    });
    w.face(f, { look: 'fierce', eye: 'gold', beard: 'white', long: 9, old: true });
    w.headAt(f, (s) => { if (f.p.eyes && s.faces([0, 0, 1], 0.1)) for (const x of [-1.4, 1.7]) s.stamp([x, -0.2, 3.3], ['gg'], { g: ['light', 4] }, { dx: -1, dy: 0, over: 2 }); });
    w.hair(f, 'white', 'long', 1.5);
    w.staff(f, { len: 17, ramp: 'umber', thick: 0.85, head: shutEye });
  },
};
/** A ring that holds an eye with its lid down. */
const shutEye = (s, y) => {
  s.part('gold', { metal: true }).tube(ring(y + 3.6, 3.4), { seg: 6 });
  s.part('ashen', { bias: 0.1 }).ball(0, y + 3.6, 0, 2.6, 1.9, 1.4);
  s.stroke([[-2.2, y + 3.4, 1.4], [0, y + 2.7, 1.7], [2.2, y + 3.4, 1.4]], 'ink', 1, { over: 1 });
  for (const x of [-1.6, 0, 1.6]) s.stroke([[x, y + 2.8, 1.6], [x * 1.2, y + 1.6, 1.8]], 'ink', 1, { over: 1 });
  for (const a of [-0.9, 0, 0.9]) s.part('gold', { metal: true }).limb([Math.sin(a) * 3.4, y + 3.6 + Math.cos(a) * 3.4, 0], 0.6, [Math.sin(a) * 5.4, y + 3.6 + Math.cos(a) * 5.6, 0], 0.1);
};
/** Townspeople and others who never fight: plain clothes by colour, with `more` for what sets one apart. */
function folk({ skin, hair, style, robe, apron, cap, beard = null, long = 0, cut = 'full', wide = 1, small = 1, old = false, female = false, short = false, lean = 0, sash, patch, staff, more }) {
  const base = { hip: 16.8, thigh: 8.5, shin: 8.4, torso: 10.6 };
  return {
    style: staff ? 'staff' : 'hands',
    female,
    skin,
    hair,
    build: { ...Object.fromEntries(Object.entries(base).map(([k, v]) => [k, v * small])), bulk: (female ? 0.82 : 0.96) * wide, sh: (female ? 4.4 : 5) * Math.sqrt(wide) * Math.sqrt(small) },
    hold: { lean },
    dress(f) {
      if (short) {
        w.legs(f, 'umber', { boot: 'leather', high: 0.4 });
        w.torso(f, robe, { belt: 'leather', puff: 0.3 });
        w.skirt(f, robe, { len: 7 * small, flare: 1.8, folds: 7, deep: 0.12 });
      } else {
        w.shoes(f);
        w.robe(f, robe, { hem: patch || null, belt: 'umber', flare: 3 * wide, len: 15.6 * small });
      }
      w.arms(f, robe, { sleeve: short ? 0 : 1.6, cuff: short ? 'cream' : null });
      if (apron) w.tabard(f, apron, { len: 11 * small, wide: 2.6 * wide, edge: 'cream', back: false, bias: 0.06 });
      if (sash) w.sash(f, sash);
      if (patch) w.trunk(f, (s, T) => s.part(patch, { bias: 0.05 }).plate([[1, T - 7], [3.4, T - 6.6], [3.2, T - 4], [0.8, T - 4.4]], { thick: 0.4, z: 3.8 }));
      w.face(f, { old, beard, long, cut });
      if (hair && style) w.hair(f, hair, style, 0.8);
      if (cap) w.headAt(f, (s) => s.part(cap).ball(0, 2.8, -1.2, 4.5, 3.2, 4.2).loft([{ y: 2.4, z: -0.6, rx: 4.6, rz: 4.6 }, { y: 1.2, z: -0.6, rx: 5.2, rz: 5.2 }], { folds: 12, deep: 0.05, seg: 36 }));
      more?.(f);
      if (staff) w.staff(f, { len: 12, head: staff });
    },
  };
}

export const PEOPLE = {
  // Swords and shields
  fighter: {
    style: 'sword',
    skin: 'tan',
    hair: 'chestnut',
    dress(f) {
      w.legs(f, 'umber', { boot: 'leather' });
      w.torso(f, 'leather');
      w.skirt(f, 'team', { len: 6, flare: 1.2 });
      w.arms(f, 'team2', { glove: 'leather' });
      w.tabard(f, 'team', { len: 5 });
      w.face(f, { look: 'grim' });
      w.hair(f, 'chestnut', 'helm_short');
      w.helm(f, 'iron', { nasal: true, cheeks: false, gorget: false });
      w.sword(f, { len: 12 });
      w.shield(f, 'team', { shape: 'round', k: 0.95 });
    },
  },
  knight: {
    style: 'spear',
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      plate(f, 'steel');
      w.spear(f, { len: 20 });
      w.shield(f, 'team');
    },
  },
  paladin: {
    style: 'sword',
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      plate(f, 'steel', { cloth: 'white', visor: false, cape: 'team', capeLen: 25, plume: null, wings: 'white', trim: 'gold' });
      w.sword(f, { len: 15, hilt: 'gold' });
      w.shield(f, 'white', { shape: 'kite', edge: 'gold', k: 0.95 });
    },
  },
  black_knight: {
    style: 'great',
    skin: 'fair',
    hair: 'raven',
    dress(f) {
      plate(f, 'iron', { cloth: 'team', horns: 'iron', plume: null, cape: 'charcoal', capeLen: 25 });
      w.axe(f, { len: 13, back: 7, ramp: 'steel', big: 1.15 });
    },
  },
  brawler: {
    style: 'fist',
    skin: 'tan',
    hair: 'raven',
    build: { bulk: 1.14, sh: 6 },
    dress(f) {
      w.legs(f, 'team2', { boot: 'leather', high: 0.3, loose: 0.7 });
      w.torso(f, 'tan', { belt: 'team' });
      w.sash(f, 'leather');
      w.skirt(f, 'team', { len: 5, flare: 1, from: 0.7, to: 5.6 });
      w.arms(f, 'tan', { bare: 'tan', glove: 'leather', big: 1.25 });
      w.face(f, { look: 'fierce' });
      w.hair(f, 'raven', 'tail');
      w.circlet(f, 'team', null);
    },
  },
  swordsman: {
    style: 'great',
    skin: 'fair',
    hair: 'raven',
    dress(f) {
      w.legs(f, 'slate', { boot: 'umber', high: 0.35, loose: 1 });
      w.torso(f, 'team', { center: 'cream', puff: 0.3, belt: 'umber' });
      w.skirt(f, 'slate', { len: 13, flare: 2.6, folds: 12, deep: 0.08, from: 0.25, to: 6.03 });
      w.arms(f, 'team', { sleeve: 1.8 });
      w.face(f, { look: 'grim' });
      w.hair(f, 'raven', 'tail');
      w.sword(f, { len: 16, wide: 0.8, curve: 1.8, hilt: 'bronze', guard: 1.4, grip: 3.4 });
    },
  },
  swordmaster: {
    style: 'great',
    skin: 'tan',
    hair: 'silver',
    dress(f) {
      w.legs(f, 'charcoal', { boot: 'umber', high: 0.35, loose: 1 });
      w.torso(f, 'charcoal', { center: 'cream', puff: 0.3, belt: 'trim' });
      w.skirt(f, 'team', { len: 13.5, flare: 3, folds: 12, deep: 0.08, hem: 'trim', from: 0.25, to: 6.03 });
      w.arms(f, 'charcoal', { sleeve: 2, cuff: 'trim', pauldron: 'bronze' });
      scabbards(f, 'umber', 'gold');
      w.face(f, { look: 'grim', beard: 'silver', cut: 'goat', old: true });
      w.hair(f, 'silver', 'tail');
      w.sword(f, { len: 18, wide: 0.85, curve: 2.4, hilt: 'gold', guard: 1.5, grip: 3.4 });
    },
  },
  ninja: {
    style: 'dual',
    skin: 'fair',
    hair: 'raven',
    build: { bulk: 0.92 },
    dress(f) {
      w.legs(f, 'charcoal', { boot: 'slate', high: 0.6 });
      w.torso(f, 'charcoal', { belt: 'team', center: 'slate' });
      w.skirt(f, 'charcoal', { len: 4.6, flare: 0.8 });
      w.arms(f, 'charcoal', { glove: 'slate' });
      w.face(f, { look: 'fierce' });
      w.hood(f, 'charcoal', { mantle: false });
      w.circlet(f, 'steel', null, 0, { k: 1.09 });
      mask(f, 'charcoal');
      scarf(f, 'team');
      w.sword(f, { len: 9, wide: 0.75, guard: 1.2 });
      w.sword(f, { len: 9, wide: 0.75, guard: 1.2, side: 'L' });
    },
  },
  ninja_master: {
    style: 'dual',
    skin: 'fair',
    hair: 'raven',
    build: { bulk: 0.95 },
    dress(f) {
      w.legs(f, 'charcoal', { boot: 'wine', high: 0.6 });
      w.torso(f, 'charcoal', { belt: 'trim', center: 'wine', mail: true });
      w.skirt(f, 'wine', { len: 6, flare: 1.2, hem: 'trim' });
      w.arms(f, 'charcoal', { armor: 'iron', pauldron: 'iron' });
      w.face(f, { look: 'fierce' });
      w.helm(f, 'iron', { gorget: false, cheeks: false, horns: 'gold', brim: 'gold' });
      mask(f, 'wine');
      scarf(f, 'team', 1.5);
      w.sword(f, { len: 12, wide: 0.8, curve: 1.4, guard: 1.2 });
      w.sword(f, { len: 12, wide: 0.8, curve: 1.4, guard: 1.2, side: 'L' });
    },
  },
  // Learning
  wizard: {
    style: 'staff',
    kin: 'mage',
    skin: 'fair',
    hair: 'silver',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'team', { hem: 'trim', belt: 'trim' });
      w.arms(f, 'team', { sleeve: 2.2, cuff: 'team2' });
      w.cape(f, 'slate', { len: 14, collar: 'slate' });
      w.face(f, { beard: 'silver', long: 3.6, old: true, look: 'grim' });
      w.hair(f, 'silver', 'bob');
      w.pointedHat(f, 'team');
      w.staff(f, { head: crook() });
    },
  },
  mage: {
    style: 'staff',
    kin: 'mage',
    skin: 'fair',
    hair: 'chestnut',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'violet', { hem: 'gold', belt: 'gold', center: 'team', flare: 3 });
      w.arms(f, 'violet', { sleeve: 2.4, cuff: 'gold' });
      w.cape(f, 'team', { len: 22, collar: 'team', hem: 'gold' });
      w.face(f, { look: 'grim', beard: 'chestnut', cut: 'goat' });
      w.hair(f, 'chestnut', 'swept');
      w.circlet(f, 'gold', 'scarlet');
      w.staff(f, { len: 14, head: orb('scarlet', 'gold') });
    },
  },
  sorcerer: {
    style: 'staff',
    kin: 'mage',
    skin: 'ashen',
    hair: 'raven',
    dress(f) {
      w.shoes(f, 'charcoal');
      w.robe(f, 'charcoal', { hem: 'team', belt: 'gold', flare: 3.4 });
      w.arms(f, 'charcoal', { sleeve: 2.6, cuff: 'wine' });
      w.tabard(f, 'team', { len: 11, wide: 1.5, edge: 'wine', back: false });
      w.cape(f, 'team', { len: 26, collar: 'charcoal', lining: 'wine', rag: 1.6 });
      w.face(f, { look: 'fierce' });
      w.hood(f, 'charcoal', { deep: 0.8, point: 1.4 });
      w.staff(f, { len: 14, ramp: 'umber', head: skullHead });
    },
  },
  lich: {
    style: 'staff',
    kin: 'undead',
    skin: 'bone',
    hair: 'silver',
    build: { bulk: 0.8 },
    dress(f) {
      w.robe(f, 'violet', { hem: 'gold', belt: 'gold', flare: 3.2 });
      w.arms(f, 'violet', { sleeve: 2.6, cuff: 'gold' });
      w.tabard(f, 'team', { len: 12, wide: 1.6, edge: 'gold', back: false });
      w.cape(f, 'charcoal', { len: 26, rag: 3.4, collar: 'violet' });
      beads(f, 'gold');
      skull(f, { glow: 'venom' });
      w.circlet(f, 'gold', 'venom', 3.2);
      w.staff(f, { len: 15, ramp: 'iron', head: orb('venom', 'bone') });
    },
  },
  witch: {
    style: 'staff',
    kin: 'mage',
    female: true,
    skin: 'fair',
    hair: 'violet',
    dress(f) {
      w.shoes(f, 'charcoal');
      w.robe(f, 'charcoal', { belt: 'team', flare: 2.2, hem: 'team' });
      w.arms(f, 'violet', { sleeve: 1.5 });
      w.sash(f, 'team');
      beads(f, 'gold');
      w.cape(f, 'team', { len: 16, rag: 2 });
      w.face(f, { look: 'grim' });
      w.hair(f, 'violet', 'long', 0.85);
      w.pointedHat(f, 'charcoal', { brim: 7.2, tall: 9.6, band: 'violet', bend: 1.3 });
      w.staff(f, { len: 10, head: orb('storm', 'wood') });
    },
  },
  puppeteer: {
    style: 'hands',
    kin: 'mage',
    skin: 'fair',
    hair: 'auburn',
    dress(f) {
      w.legs(f, 'slate', { boot: 'umber', high: 0.5 });
      w.torso(f, 'team', { center: 'cream', belt: 'umber' });
      w.skirt(f, 'team', { len: 8, flare: 1.8, from: 0.6, to: 5.7, hem: 'trim' });
      w.arms(f, 'cream', { cuff: 'team', wide: 1.1 });
      w.cape(f, 'umber', { len: 15 });
      w.face(f, { look: 'grim' });
      w.hair(f, 'auburn', 'bob');
      wideHat(f, 'umber');
      doll(f);
    },
  },
  puppet_master: {
    style: 'hands',
    kin: 'mage',
    skin: 'fair',
    hair: 'silver',
    dress(f) {
      w.legs(f, 'charcoal', { boot: 'charcoal', high: 0.5 });
      w.torso(f, 'wine', { center: 'gold', belt: 'gold' });
      w.skirt(f, 'wine', { len: 12, flare: 2.6, from: 0.5, to: 5.8, hem: 'gold' });
      w.arms(f, 'charcoal', { cuff: 'gold', wide: 1.1 });
      w.cape(f, 'team', { len: 22, hem: 'gold', collar: 'charcoal' });
      w.face(f, { look: 'fierce', beard: 'silver', cut: 'goat' });
      w.hair(f, 'silver', 'bob');
      wideHat(f, 'charcoal', 'gold');
      doll(f, 1.35);
    },
  },
  // Beasts and dragons
  beast_tamer: {
    style: 'whip',
    kin: 'tamer',
    skin: 'brown',
    hair: 'raven',
    build: { bulk: 1.05 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'fur', high: 0.6 });
      w.torso(f, 'leather', { belt: 'umber' });
      w.skirt(f, 'tawny', { len: 5.5, flare: 1.4, folds: 7, deep: 0.14 });
      w.arms(f, 'brown', { bare: 'brown', glove: 'leather' });
      furCollar(f, 'fur');
      w.face(f, { look: 'grim', beard: 'raven' });
      w.hair(f, 'raven', 'wild');
      w.circlet(f, 'team', null);
      w.sash(f, 'team');
      w.whip(f);
    },
  },
  beast_master: {
    style: 'whip',
    kin: 'tamer',
    skin: 'brown',
    hair: 'raven',
    build: { bulk: 1.15, sh: 5.8 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'tawny', high: 0.65 });
      w.torso(f, 'brown', { belt: 'gold' });
      w.skirt(f, 'team', { len: 7, flare: 1.6, hem: 'trim' });
      w.arms(f, 'brown', { bare: 'brown', armor: 'bronze' });
      w.cape(f, 'tawny', { len: 23, rag: 3 });
      furCollar(f, 'tawny');
      beads(f, 'bone');
      w.face(f, { look: 'fierce', beard: 'raven' });
      w.hair(f, 'raven', 'helm_short');
      w.helm(f, 'bronze', { gorget: false, cheeks: false, horns: 'bone' });
      w.whip(f, 'wine');
    },
  },
  dragon_tamer: {
    style: 'spear',
    kin: 'tamer',
    skin: 'tan',
    hair: 'blond',
    dress(f) {
      w.legs(f, 'umber', { boot: 'jade', high: 0.65 });
      w.torso(f, 'jade', { belt: 'leather', mail: true });
      w.skirt(f, 'team', { len: 6, flare: 1.4 });
      w.arms(f, 'umber', { glove: 'jade', pauldron: 'jade' });
      w.face(f, { look: 'grim' });
      w.hair(f, 'blond', 'short');
      scarf(f, 'team');
      w.spear(f, { len: 17, prongs: true });
    },
  },
  dragon_master: {
    style: 'spear',
    kin: 'tamer',
    skin: 'tan',
    hair: 'blond',
    dress(f) {
      w.legs(f, 'iron', { armor: 'jade' });
      w.torso(f, 'jade', { metal: true, belt: 'gold' });
      w.skirt(f, 'team', { len: 8, flare: 1.8, hem: 'gold' });
      w.arms(f, 'iron', { armor: 'jade', pauldron: 'jade' });
      w.cape(f, 'team', { len: 24, hem: 'gold' });
      w.face(f, { look: 'fierce' });
      w.hair(f, 'blond', 'helm_short');
      w.helm(f, 'jade', { horns: 'bone', brim: 'gold' });
      w.spear(f, { len: 20, tip: 7, wide: 1.8, prongs: true, ramp: 'gold' });
    },
  },
  // Women at arms
  amazon: {
    style: 'bow',
    kin: 'archer',
    female: true,
    skin: 'tan',
    hair: 'auburn',
    hold: { L: [7, -8, 5], wl: [0.2, 0.9, 0.25] },
    dress(f) {
      w.legs(f, 'tan', { bare: 'tan', boot: 'leather', high: 0.62 });
      w.torso(f, 'team2', { low: 'tan', belt: 'leather' });
      w.skirt(f, 'team', { len: 5.5, flare: 1.5, folds: 11, deep: 0.1, hem: 'trim' });
      w.arms(f, 'tan', { bare: 'tan', cuff: 'leather' });
      w.face(f, { look: 'grim' });
      w.hair(f, 'auburn', 'tail');
      w.circlet(f, 'team', null);
      w.quiver(f);
      w.bow(f);
    },
  },
  valkyrie: {
    style: 'spear',
    female: true,
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      w.legs(f, 'cream', { boot: 'steel', high: 0.62 });
      w.torso(f, 'steel', { metal: true, belt: 'leather' });
      w.skirt(f, 'team', { len: 7, flare: 1.8, hem: 'trim' });
      w.arms(f, 'cream', { armor: 'steel', pauldron: 'steel' });
      scarf(f, 'team');
      w.face(f, { look: 'grim' });
      w.hair(f, 'blond', 'helm_long', 0.8);
      w.helm(f, 'steel', { cheeks: false, gorget: false, wings: 'white' });
      w.spear(f, { len: 19 });
    },
  },
  battle_maiden: {
    style: 'spear',
    female: true,
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      w.legs(f, 'cream', { armor: 'gold' });
      w.torso(f, 'gold', { metal: true, belt: 'team' });
      w.skirt(f, 'white', { len: 10, flare: 2.6, hem: 'gold', from: 0.45, to: 5.83 });
      w.arms(f, 'cream', { armor: 'gold', pauldron: 'gold' });
      w.tabard(f, 'team', { len: 7, wide: 1.9, edge: 'white', back: false });
      w.cape(f, 'team', { len: 25, hem: 'gold' });
      w.face(f, { look: 'grim' });
      w.hair(f, 'blond', 'helm_long');
      w.helm(f, 'gold', { cheeks: false, gorget: false, wings: 'white', plume: 'team' });
      w.spear(f, { len: 20, tip: 7, wide: 1.9, flag: 'team', fly: -1 });
      w.shield(f, 'team', { shape: 'kite', edge: 'gold', k: 0.8 });
    },
  },
  cleric: {
    style: 'staff',
    kin: 'cleric',
    female: true,
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'white', { hem: 'team', belt: 'team', flare: 2.6 });
      w.arms(f, 'white', { sleeve: 1.7, cuff: 'team' });
      w.tabard(f, 'team', { len: 12, wide: 1.4 });
      w.face(f);
      w.hair(f, 'blond', 'helm_short');
      w.hood(f, 'white', { mantle: true });
      w.staff(f, { len: 11, ramp: 'trim', thick: 0.6, head: halo() });
    },
  },
  priestess: {
    style: 'staff',
    kin: 'cleric',
    female: true,
    skin: 'fair',
    hair: 'chestnut',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'team', { hem: 'white', belt: 'gold', flare: 3 });
      w.arms(f, 'white', { sleeve: 2, cuff: 'gold' });
      w.tabard(f, 'white', { len: 13, wide: 1.8, edge: 'gold', bias: 0.1 });
      w.face(f);
      w.hair(f, 'chestnut', 'helm_long', 0.9);
      mitre(f, 'white', 'team', 3);
      w.staff(f, { len: 12, ramp: 'gold', thick: 0.6, head: moon() });
    },
  },
  high_priestess: {
    style: 'staff',
    kin: 'cleric',
    female: true,
    skin: 'fair',
    hair: 'silver',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'white', { hem: 'gold', belt: 'gold', flare: 3.6 });
      w.arms(f, 'white', { sleeve: 2.6, cuff: 'gold' });
      w.tabard(f, 'team', { len: 14, wide: 2, edge: 'gold', back: false });
      w.cape(f, 'team', { len: 26, hem: 'gold', collar: 'white' });
      w.face(f);
      w.hair(f, 'silver', 'helm_long');
      mitre(f, 'white', 'gold', 6);
      w.staff(f, { len: 13, ramp: 'gold', thick: 0.65, head: wingedHalo });
    },
  },
  princess: {
    style: 'staff',
    kin: 'cleric',
    role: 'lord',
    female: true,
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      w.shoes(f, 'white');
      w.robe(f, 'coral', { hem: 'gold', belt: 'gold', flare: 4, folds: 10, deep: 0.1 });
      w.arms(f, 'white', { sleeve: 1.6, cuff: 'gold' });
      w.tabard(f, 'team', { len: 14, wide: 1.5, edge: 'gold', back: false });
      w.cape(f, 'team', { len: 25, hem: 'gold' });
      beads(f, 'gold');
      w.face(f);
      w.hair(f, 'blond', 'long', 1.15);
      w.circlet(f, 'gold', 'crimson', 2.2);
      w.staff(f, { len: 8, back: 5, ramp: 'gold', thick: 0.55, head: orb('coral', 'gold') });
    },
  },
  // The leader
  lord_sword: lord('sword'),
  lord_dark: lord('dark'),
  lord_ice: lord('ice'),
  lord_beast: lord('beast'),
  lord_sword_f: lord('sword', true),
  lord_dark_f: lord('dark', true),
  lord_ice_f: lord('ice', true),
  lord_beast_f: lord('beast', true),
  // Shape changers by day, and the pale lord
  werewolf_day: {
    style: 'fist',
    skin: 'tan',
    hair: 'chestnut',
    dress(f) {
      w.legs(f, 'umber', { boot: 'leather' });
      w.torso(f, 'team', { center: 'cream', belt: 'leather' });
      w.skirt(f, 'team', { len: 5, flare: 1.2 });
      w.arms(f, 'cream', {});
      furCollar(f, 'slate');
      w.face(f, { look: 'fierce', beard: 'chestnut' });
      w.hair(f, 'chestnut', 'wild');
    },
  },
  weretiger_day: {
    style: 'fist',
    skin: 'brown',
    hair: 'auburn',
    build: { bulk: 1.12, sh: 5.8 },
    dress(f) {
      w.legs(f, 'team2', { boot: 'umber' });
      w.torso(f, 'brown', { belt: 'team' });
      w.skirt(f, 'tawny', { len: 6, flare: 1.4 });
      w.arms(f, 'brown', { bare: 'brown', cuff: 'gold' });
      w.sash(f, 'team');
      beads(f, 'bone');
      w.face(f, { look: 'fierce' });
      w.hair(f, 'auburn', 'wild');
    },
  },
  vampire_day: { style: 'hands', kin: 'undead', skin: 'ashen', hair: 'raven', room: 'blood', dress: coffin },
  vampire: {
    style: 'hands',
    kin: 'undead',
    skin: 'ashen',
    hair: 'raven',
    dress(f) {
      w.legs(f, 'charcoal', { boot: 'charcoal' });
      w.torso(f, 'charcoal', { center: 'white', belt: 'team' });
      w.skirt(f, 'charcoal', { len: 9, flare: 1.8, from: 0.7, to: 5.6 });
      w.arms(f, 'charcoal', { cuff: 'white' });
      w.sash(f, 'team');
      w.cape(f, 'charcoal', { len: 27, lining: 'team', arc: 2.35, wide: 1.25, rag: 2, hem: 'team', collar: 'team' });
      batCollar(f, 'team');
      w.face(f, { look: 'fierce', eye: 'fire' });
      w.hair(f, 'raven', 'swept');
    },
  },
  // Small and strange folk drawn on the human frame
  skeleton: {
    style: 'sword',
    kin: 'undead',
    skin: 'bone',
    dress(f) {
      bones(f);
      skull(f);
      w.helm(f, 'bronze', { cheeks: false, gorget: false });
      w.skirt(f, 'team', { len: 5.4, flare: 0.6, folds: 7, deep: 0.16 });
      w.sword(f, { len: 11, ramp: 'bronze' });
      w.shield(f, 'bronze', { shape: 'round', k: 0.85, edge: 'umber' });
    },
  },
  wraith: {
    style: 'sword',
    kin: 'undead',
    skin: 'bone',
    dress(f) {
      bones(f);
      w.torso(f, 'iron', { metal: true });
      w.cape(f, 'team', { len: 24, rag: 4 });
      skull(f, { glow: 'fire' });
      w.helm(f, 'iron', { horns: 'bone' });
      w.skirt(f, 'charcoal', { len: 9, flare: 1.4, folds: 7, deep: 0.2 });
      w.arms(f, 'bone', { armor: 'iron', pauldron: 'iron' });
      w.tabard(f, 'team', { len: 5, wide: 1.8, back: false });
      w.sword(f, { len: 16, wide: 1.5, ramp: 'iron' });
    },
  },
  ghost: {
    style: 'hands',
    kin: 'undead',
    skin: 'spirit',
    floats: 3,
    dress(f) {
      shade(f, 'spirit', { glow: 'light' });
    },
  },
  phantom: {
    style: 'hands',
    kin: 'undead',
    skin: 'violet',
    floats: 3,
    dress(f) {
      shade(f, 'violet', { glow: 'fire', rags: 1.5 });
      w.circlet(f, 'gold', 'fire', 2.8, { k: 1.12 });
    },
  },
  // People of the story
  osmer: {
    style: 'staff',
    kin: 'mage',
    role: 'boss',
    skin: 'tan',
    hair: 'silver',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'forest', { hem: 'gold', belt: 'gold', flare: 3 });
      w.arms(f, 'forest', { sleeve: 2.6, cuff: 'gold' });
      w.cape(f, 'umber', { len: 24, collar: 'umber', rag: 1.5 });
      w.face(f, { beard: 'silver', long: 5.6, old: true, look: 'grim' });
      w.hair(f, 'silver', 'thin');
      w.circlet(f, 'gold', 'teal', 0, { k: 0.95 });
      w.staff(f, { len: 14, head: moon() });
    },
  },
  aldous_fenn: {
    style: 'spear',
    skin: 'tan',
    hair: 'chestnut',
    dress(f) {
      plate(f, 'steel', { helm: false, cloth: 'forest', cape: 'umber', trim: 'bronze' });
      w.face(f, { look: 'grim', beard: 'chestnut' });
      w.hair(f, 'chestnut', 'swept');
      w.spear(f, { len: 20 });
      w.shield(f, 'forest', { sign: raven });
    },
  },
  // Those who may join
  ysolt_marr: {
    style: 'fist',
    female: true,
    role: 'boss',
    skin: 'tan',
    hair: 'silver',
    build: { bulk: 1.06 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'iron', high: 0.65 });
      w.torso(f, 'wine', { center: 'ochre', belt: 'gold' });
      w.skirt(f, 'wine', { len: 10, flare: 2, hem: 'gold', from: 0.5, to: 5.8 });
      w.arms(f, 'wine', { armor: 'iron', pauldron: 'iron', glove: 'iron', big: 1.2 });
      w.cape(f, 'charcoal', { len: 23, hem: 'gold', collar: 'fur' });
      w.face(f, { look: 'grim' });
      w.hair(f, 'silver', 'tail');
    },
  },
  baruk: {
    style: 'whip',
    kin: 'tamer',
    skin: 'brown',
    hair: 'raven',
    build: { bulk: 1.16, sh: 6 },
    dress(f) {
      w.legs(f, 'ochre', { boot: 'leather', high: 0.35, loose: 1 });
      w.torso(f, 'brown', { belt: 'gold' });
      w.skirt(f, 'team', { len: 5.6, flare: 1.8, folds: 7, deep: 0.14, hem: 'trim' });
      w.arms(f, 'brown', { bare: 'brown', cuff: 'leather' });
      w.sash(f, 'team');
      w.trunk(f, (s, T) => s.part('scarlet').tube([[-4, T - 0.8, 1.4, 0.9], [-0.4, T - 4.4, 3.8, 1, 0.5], [3.4, 1.8, 2.8, 0.9, 0.5]], { seg: 7 }));
      w.face(f, { look: 'fierce', beard: 'onyx', cut: 'lip', long: 1.8 });
      earrings(f);
      w.whip(f, 'wine');
    },
  },
  halvard_brock: {
    style: 'whip',
    kin: 'tamer',
    role: 'boss',
    skin: 'tan',
    hair: 'auburn',
    build: { bulk: 1.28, sh: 6.6, hip: 17.4, torso: 11.8 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'fur', high: 0.62 });
      w.torso(f, 'leather', { belt: 'team' });
      w.skirt(f, 'team', { len: 7, flare: 1.6, hem: 'trim' });
      w.arms(f, 'tan', { bare: 'tan', cuff: 'bronze' });
      w.cape(f, 'tawny', { len: 23, rag: 3.4, clasp: 'bronze', hem: 'team' });
      furCollar(f, 'tawny');
      bearHead(f);
      w.face(f, { look: 'grim', beard: 'auburn', long: 2.6 });
      w.hair(f, 'auburn', 'wild');
      w.whip(f, 'umber');
    },
  },
  morwen_thistle: {
    style: 'staff',
    kin: 'mage',
    role: 'boss',
    female: true,
    skin: 'fair',
    hair: 'raven',
    dress(f) {
      w.shoes(f, 'charcoal');
      w.torso(f, 'violet', { low: 'fair', belt: 'team' });
      w.skirt(f, 'violet', { len: 15.4, flare: 3.4, folds: 9, deep: 0.13, hem: 'moor' });
      w.arms(f, 'fair', { bare: 'fair', cuff: 'moor' });
      w.cape(f, 'team', { len: 19, rag: 3, clasp: null });
      briars(f);
      w.face(f, { eye: 'violet' });
      w.hair(f, 'raven', 'long', 1.1);
      w.pointedHat(f, 'violet', { brim: 7.8, tall: 9.4, band: 'moor', bend: 1.5 });
      thistleAt(f);
      w.staff(f, { len: 12, ramp: 'umber', head: thistle(1.25) });
    },
  },
  garrick_stroud: {
    style: 'great',
    skin: 'tan',
    hair: 'silver',
    build: { bulk: 1.12, sh: 5.8 },
    dress(f) {
      plate(f, 'iron', { helm: false, cloth: 'team', cape: null, trim: 'bronze' });
      w.cape(f, 'wine', { len: 21, rag: 4, hem: 'team' });
      w.face(f, { look: 'grim', beard: 'silver', cut: 'lip', long: 0.6, old: true });
      w.hair(f, 'silver', 'crop');
      w.axe(f, { len: 12, back: 7, big: 1.2, ramp: 'iron' });
    },
  },
  ilse_faraday: {
    style: 'staff',
    kin: 'cleric',
    female: true,
    skin: 'fair',
    hair: 'blond',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'white', { hem: 'team', belt: 'umber', flare: 2.4 });
      w.arms(f, 'white', { sleeve: 1.6, cuff: 'teal' });
      w.tabard(f, 'teal', { len: 13, wide: 2, edge: 'white', bias: 0.12 });
      beads(f, 'steel');
      w.face(f);
      w.hair(f, 'blond', 'pinned');
      veil(f, 'white', 11);
      w.staff(f, { len: 9, head: crook('team') });
    },
  },
  vesna: {
    style: 'staff',
    kin: 'cleric',
    role: 'boss',
    female: true,
    skin: 'fair',
    hair: 'silver',
    dress(f) {
      w.shoes(f, 'charcoal');
      w.robe(f, 'wine', { hem: 'team', belt: 'gold', flare: 3.2 });
      w.arms(f, 'wine', { sleeve: 2.6, cuff: 'white' });
      w.tabard(f, 'team', { len: 12, wide: 1.3, edge: 'white', back: false });
      w.trunk(f, (s, T) => s.part('white').loft([{ y: T + 1, rx: 2.8 }, { y: T - 1.2, rx: f.b.sh + 1, rz: 3.6 }, { y: T - 4.4, rx: f.b.sh + 2, rz: 4.4 }], { folds: 9, deep: 0.06, seg: 27 }));
      w.trunk(f, (s, T) => s.part('ink').loft([{ y: T + 1.8, rx: 1.7 }, { y: T + 0.8, rx: 1.9 }], {}));
      w.face(f, { eye: 'slate' });
      w.hair(f, 'silver', 'long', 1.5);
      w.staff(f, { len: 15, ramp: 'umber', head: bells });
    },
  },
  general: { ...general('steel', { hair: 'chestnut', skin: 'fair' }) },
  casimir_dray: {
    style: 'great',
    role: 'boss',
    skin: 'fair',
    hair: 'raven',
    dress(f) {
      plate(f, 'slate', { helm: false, cape: null, trim: 'steel' });
      w.tabard(f, 'team', { len: 9, wide: 2.4, edge: 'steel' });
      halfCloak(f, 'white', 'team');
      w.face(f, { look: 'grim' });
      w.hair(f, 'raven', 'long', 0.55);
      w.sword(f, { len: 18, wide: 1.3, hilt: 'steel', guard: 3.2, grip: 3 });
    },
  },
  freya: {
    ...maid('auburn', 'helm_long'),
  },
  rosalind_hask: maid('auburn', 'tail', true),
  selwyn_marsh: {
    style: 'staff',
    kin: 'mage',
    skin: 'tan',
    hair: 'chestnut',
    dress(f) {
      w.shoes(f);
      w.robe(f, 'slate', { hem: 'team', belt: 'ochre', flare: 3, deep: 0.12 });
      w.arms(f, 'slate', { sleeve: 2.2, cuff: 'ochre' });
      stole(f, 'ochre');
      w.cape(f, 'team', { len: 20, rag: 1.4, collar: 'slate' });
      // The hand the stone has not let go of, and a book under that arm.
      f.s.part('stone', { bias: 0.1 }).ball(...f.j.hL, 1.75);
      book(f, 'umber');
      w.face(f, { look: 'grim', beard: 'chestnut', cut: 'goat', old: true });
      w.hair(f, 'chestnut', 'swept');
      lock(f, 'silver', [-1, 1]);
      w.staff(f, { len: 14, head: orb('team', 'bronze') });
    },
  },
  tristam: {
    style: 'sword',
    skin: 'fair',
    hair: 'chestnut',
    role: 'lord',
    build: { bulk: 0.94, sh: 5 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'steel', high: 0.6 });
      w.torso(f, 'steel', { mail: true, belt: 'leather' });
      w.skirt(f, 'forest', { len: 8, flare: 1.9, hem: 'gold' });
      w.arms(f, 'forest', { armor: 'steel', pauldron: 'steel' });
      w.tabard(f, 'forest', { len: 7, wide: 2.2, edge: 'gold', back: false });
      w.cape(f, 'cream', { len: 23, hem: 'team', lining: 'team' });
      w.face(f);
      w.hair(f, 'chestnut', 'curls');
      w.circlet(f, 'gold', null);
      w.sword(f, { len: 14, hilt: 'gold' });
      w.shield(f, 'team', { shape: 'kite', edge: 'gold', k: 0.78 });
    },
  },
  dragoon: wyrmKnight('steel', { horn: 'bone', hair: 'umber', weapon: (f) => w.sword(f, { len: 17, wide: 1.6, guard: 3, grip: 3 }) }),
  ser_ignace: wyrmKnight('scarlet', {
    horn: 'gold',
    hair: 'auburn',
    beard: 'full',
    look: 'calm',
    weapon: (f) => w.sword(f, { len: 19, wide: 1.9, ramp: 'fire', hilt: 'gold', guard: 3.4, grip: 3.4 }),
  }),
  dame_halla: wyrmKnight('frost', {
    horn: 'white',
    hair: 'silver',
    female: true,
    fins: true,
    fur: 'white',
    weapon: (f) => w.sword(f, { len: 18, wide: 1.1, curve: 3.4, ramp: 'frost', hilt: 'steel', guard: 2, grip: 3.4 }),
  }),
  ser_anselm: wyrmKnight('jade', {
    horn: 'bone',
    hair: null,
    beard: 'white',
    long: 3.4,
    spikes: true,
    bare: true,
    weapon: (f) => w.sword(f, { len: 17, wide: 2.6, ramp: 'bronze', hilt: 'iron', guard: 3.4, grip: 3.4 }),
  }),
  // Commanders of the Empire
  rusk_tolland: {
    style: 'fist',
    role: 'boss',
    skin: 'tan',
    hair: 'raven',
    build: { bulk: 1.34, sh: 6.8, neck: 1.8, torso: 11.6 },
    dress(f) {
      w.legs(f, 'umber', { boot: 'fur', high: 0.5, loose: 0.8 });
      w.torso(f, 'tan', { belt: 'iron' });
      w.trunk(f, (s, T) => s.part('fur').loft([{ y: T, rx: 3.6, rz: 3.4 }, { y: T - 2, rx: 6.9, rz: 4.9 }, { y: 1.4, rx: 5.9, rz: 4.6 }], { from: 0.62, to: 5.66, folds: 9, deep: 0.06, seg: 27 }));
      w.skirt(f, 'team', { len: 7, flare: 1.4, folds: 7, deep: 0.16 });
      w.arms(f, 'tan', { bare: 'tan', armor: null, cuff: 'iron', glove: 'iron', big: 1.45 });
      w.trunk(f, (s, T) => s.part('iron', { metal: true }).loft([{ y: T + 2.2, rx: 2.9 }, { y: T + 0.4, rx: 3.3 }], {}));
      w.face(f, { look: 'fierce', beard: 'raven', long: 1.4 });
      w.hair(f, 'raven', 'topknot');
      knuckles(f);
    },
  },
  mordane: {
    style: 'staff',
    kin: 'mage',
    role: 'boss',
    skin: 'ashen',
    hair: 'silver',
    build: { bulk: 0.86, hip: 18.4, torso: 11.6 },
    dress(f) {
      w.shoes(f, 'charcoal');
      w.robe(f, 'violet', { hem: 'charcoal', belt: 'bone', flare: 2.8, len: 17 });
      w.arms(f, 'violet', { sleeve: 2.8, cuff: 'charcoal' });
      w.tabard(f, 'team', { len: 14, wide: 1.4, edge: 'charcoal', back: false });
      w.cape(f, 'charcoal', { len: 27, rag: 3, collar: 'charcoal', lining: 'team' });
      boneBelt(f);
      w.face(f, { look: 'fierce', old: true });
      w.hair(f, 'silver', 'helm_long', 0.5);
      w.headAt(f, (s) => s.part('silver').ball(0, 0, -1.6, 3.8, 3, 2.8));
      mitre(f, 'charcoal', 'team', 6.5);
      w.staff(f, { len: 16, ramp: 'umber', head: skullHead });
    },
  },
  lorcan_vale: {
    style: 'fist',
    kin: 'tamer',
    role: 'boss',
    skin: 'fair',
    hair: 'auburn',
    dress(f) {
      w.legs(f, 'umber', { boot: 'leather', high: 0.75 });
      w.torso(f, 'olive', { center: 'cream', belt: 'leather', puff: 0.2 });
      w.skirt(f, 'olive', { len: 10, flare: 2.2, from: 0.5, to: 5.78, hem: 'team', folds: 7, deep: 0.14 });
      w.arms(f, 'olive', { cuff: 'cream', big: 1.15 });
      w.sash(f, 'team');
      furCollar(f, 'slate');
      w.face(f, { look: 'fierce', eye: 'gold' });
      whiskers(f, 'auburn');
      w.hair(f, 'auburn', 'wild');
    },
  },
  dark_prince: darkPrince,
  corvane: darkPrince,
  osric_hale: {
    style: 'sword',
    role: 'boss',
    skin: 'fair',
    hair: 'chestnut',
    build: { bulk: 1.12, sh: 5.8 },
    dress(f) {
      plate(f, 'bronze', { helm: false, cloth: 'team', cape: 'forest', capeLen: 24, trim: 'gold' });
      w.face(f, { look: 'grim' });
      w.hair(f, 'chestnut', 'bob');
      w.sword(f, { len: 14, wide: 1.8, hilt: 'bronze', guard: 3 });
      w.shield(f, 'team', { sign: falcon, edge: 'bronze', k: 1.05 });
    },
  },
  silvane: {
    style: 'hands',
    kin: 'mage',
    role: 'boss',
    female: true,
    skin: 'fair',
    hair: 'silver',
    build: { hip: 18.6, torso: 11, bulk: 0.76, thigh: 9.4, shin: 9.2 },
    dress(f) {
      w.legs(f, 'slate', { boot: 'umber', high: 0.7 });
      w.torso(f, 'umber', { center: 'cream', belt: 'leather', puff: 0.15 });
      w.skirt(f, 'umber', { len: 14, flare: 3, from: 0.5, to: 5.78, hem: 'ember', folds: 7, deep: 0.1 });
      w.arms(f, 'umber', { glove: 'teal', wide: 1.05 });
      pockets(f);
      scarf(f, 'team');
      w.face(f, { look: 'grim', old: true });
      w.hair(f, 'silver', 'bun');
      eyeglass(f);
      doll(f, 1.15);
    },
  },
  noble: fatLord,
  baron_loach: fatLord,
  malachar: {
    style: 'staff',
    kin: 'undead',
    role: 'boss',
    skin: 'bone',
    hair: 'silver',
    build: { bulk: 0.84, hip: 18, torso: 11.6 },
    dress(f) {
      w.robe(f, 'rot', { hem: 'wine', belt: 'bone', flare: 3.6, folds: 9, deep: 0.16 });
      w.arms(f, 'rot', { sleeve: 3, cuff: 'wine' });
      w.tabard(f, 'team', { len: 13, wide: 1.6, edge: 'gold', back: false });
      w.cape(f, 'wine', { len: 27, rag: 5, collar: 'charcoal' });
      boneBelt(f);
      skull(f, { glow: 'venom' });
      w.circlet(f, 'gold', 'venom', 2.8, { k: 0.98 });
      reaper(f);
    },
  },
  iwaro: {
    style: 'dual',
    role: 'boss',
    skin: 'tan',
    hair: 'raven',
    dress(f) {
      w.legs(f, 'ochre', { boot: 'umber', high: 0.5, loose: 0.9 });
      w.torso(f, 'iron', { mail: true, belt: 'team' });
      w.skirt(f, 'umber', { len: 8, flare: 2, hem: 'ochre', folds: 7, deep: 0.13, from: 0.35, to: 5.93 });
      w.arms(f, 'ochre', { armor: 'iron', pauldron: 'iron' });
      w.face(f, { look: 'fierce' });
      mask(f, 'sand');
      headcloth(f, 'sand', 'team');
      scarf(f, 'team', 1.4);
      w.sword(f, { len: 12, wide: 1, curve: 4, guard: 1.2 });
      w.sword(f, { len: 12, wide: 1, curve: 4, guard: 1.2, side: 'L' });
    },
  },
  cardinal_voss: {
    style: 'staff',
    kin: 'cleric',
    role: 'boss',
    skin: 'fair',
    hair: 'silver',
    build: { bulk: 0.8, sh: 4.6 },
    hold: { R: [-7.4, -4.6, 5.4], L: [2.6, -5, 7], w: [-0.04, 0.99, 0.06], lean: -0.06 },
    dress(f) {
      w.shoes(f, 'crimson');
      w.robe(f, 'white', { hem: 'crimson', belt: 'gold', flare: 2.8 });
      w.arms(f, 'crimson', { sleeve: 2.4, cuff: 'white' });
      w.tabard(f, 'team', { len: 14, wide: 1.7, edge: 'gold', back: false });
      w.cape(f, 'crimson', { len: 27, hem: 'gold', arc: 2.3, collar: 'crimson' });
      beads(f, 'gold');
      w.face(f, { old: true });
      w.hair(f, 'silver', 'helm_short');
      mitre(f, 'crimson', 'gold', 7.5);
      w.staff(f, { len: 12, ramp: 'gold', thick: 0.6, head: crossStar });
    },
  },
  general_sabran: {
    style: 'spear',
    role: 'boss',
    skin: 'brown',
    hair: 'raven',
    build: { bulk: 1.1, sh: 5.8 },
    dress(f) {
      plate(f, 'scarlet', { helm: false, cloth: 'team', cape: 'ochre', capeLen: 25, trim: 'gold' });
      lionMask(f);
      w.face(f, { look: 'fierce', beard: 'raven' });
      w.spear(f, { len: 14, back: 12, tip: 1, shaft: 'umber' });
      glaive(f);
    },
  },
  general_thorold: {
    style: 'great',
    hold: ASIDE,
    role: 'boss',
    skin: 'fair',
    hair: 'blond',
    build: { bulk: 1.34, sh: 6.8, hip: 18.4, torso: 12.4 },
    dress(f) {
      plate(f, 'cobalt', { helm: false, cloth: 'team', cape: 'white', capeLen: 25, trim: 'gold' });
      furCollar(f, 'white');
      w.face(f, { look: 'grim', beard: 'blond', cut: 'lip', long: 1.4 });
      w.hair(f, 'blond', 'plaits', 1.1);
      w.hammer(f, { len: 13, back: 7, k: 1.35 });
    },
  },
  highlander: {
    ...general('steel', { hair: 'raven', skin: 'tan', helm: true }),
  },
  edmund_hask: {
    style: 'great',
    role: 'boss',
    skin: 'fair',
    hair: 'auburn',
    build: { bulk: 1.12, sh: 5.8, hip: 18, torso: 11.8 },
    dress(f) {
      plate(f, 'white', { helm: false, cloth: 'team', cape: 'crimson', capeLen: 27, trim: 'gold' });
      eagle(f);
      w.face(f, { look: 'grim', beard: 'auburn' });
      w.hair(f, 'auburn', 'swept');
      lock(f, 'silver', [-1, 1]);
      w.sword(f, { len: 20, wide: 1.7, hilt: 'gold', guard: 3.8, grip: 3.6 });
    },
  },
  black_queen: blackQueen,
  ysolde: blackQueen,
  wise_man: wiseMan,
  malvern: wiseMan,
  // Those who only talk
  nan_tilly: folk({ skin: 'fair', hair: 'silver', style: 'helm_short', robe: 'umber', apron: 'azure', cap: 'white', wide: 1.3, small: 0.86, old: true, female: true }),
  pim: folk({ skin: 'fair', hair: 'blond', style: 'wild', robe: 'umber', small: 0.66, short: true }),
  sage_bede: folk({ skin: 'fair', hair: 'white', style: 'thin', robe: 'olive', beard: 'white', long: 9, small: 0.94, old: true, staff: crook('olive') }),
  sage_ferran: folk({ skin: 'brown', hair: 'white', robe: 'azure', beard: 'white', sash: 'cream', more: (f) => headcloth(f, 'white', 'ochre', true), staff: orb('sand', 'bronze') }),
  witch_quince: folk({ skin: 'fair', hair: 'silver', style: 'plaits', robe: 'ochre', apron: 'umber', female: true, wide: 1.1, old: true, more: (f) => w.pointedHat(f, 'ochre', { brim: 7.4, tall: 8, bend: 1.6, band: 'forest' }), staff: crook('fire') }),
  witch_damson: folk({ skin: 'fair', hair: 'chestnut', style: 'long', robe: 'wine', female: true, wide: 1.35, more: (f) => w.pointedHat(f, 'wine', { brim: 7.8, tall: 8.6, bend: 1.2, band: 'gold' }), staff: orb('wine', 'gold') }),
  witch_medlar: folk({ skin: 'tan', hair: 'silver', style: 'helm_long', robe: 'teal', female: true, small: 0.84, old: true, lean: 0.24, more: (f) => w.hood(f, 'teal', { deep: 0.8, point: 2 }), staff: crook('venom') }),
  hedge_mage: folk({ skin: 'tan', hair: 'tawny', style: 'helm_short', robe: 'moor', beard: 'tawny', long: 2.4, patch: 'ochre', more: (f) => w.pointedHat(f, 'leaf', { brim: 7, tall: 6, bend: 2, band: 'umber' }), staff: crook('leaf') }),
  tobit: folk({ skin: 'tan', hair: 'chestnut', style: 'helm_short', robe: 'umber', short: true, sash: 'ochre', beard: 'chestnut', more: (f) => (wideHat(f, 'leather', 'ochre'), pack(f)) }),
  collector: folk({ skin: 'fair', hair: 'silver', style: 'bob', robe: 'wine', beard: 'silver', cut: 'goat', wide: 1.1, sash: 'gold', more: (f) => (beret(f, 'wine', null), eyeglass(f), book(f, 'forest')) }),
  aelune: {
    style: 'hands',
    kin: 'cleric',
    side: 'neutral',
    female: true,
    skin: 'marble',
    hair: 'light',
    floats: 5,
    dress(f) {
      w.robe(f, 'white', { hem: 'azure', belt: 'gold', flare: 4, folds: 10, deep: 0.12, len: 17 });
      w.arms(f, 'marble', { bare: 'marble', cuff: 'gold' });
      w.cape(f, 'azure', { len: 27, hem: 'gold', arc: 2.4, wide: 1.2, rag: 2 });
      w.face(f);
      w.hair(f, 'light', 'long', 1.6);
      w.circlet(f, 'gold', null);
      w.headAt(f, (s) => {
        s.push().move(0, 3.6, 0.6);
        moon('gold')(s, 0);
        s.pop();
      });
    },
  },
  king_ghost: {
    style: 'hands',
    kin: 'undead',
    skin: 'spirit',
    floats: 3,
    dress(f) {
      shade(f, 'spirit', { glow: 'light', rags: 1.4 });
      w.headAt(f, (s) => s.part('spirit', { soft: true, bias: 0.24 }).tube([[0, -2.6, 3.4, 2.4, 1], [0, -6, 4.4, 2, 0.9], [0, -11, 4.2, 0.2]], { seg: 8 }));
      w.circlet(f, 'gold', 'azure', 3.4, { k: 1.12 });
    },
  },
  ser_gawen: {
    style: 'sword',
    skin: 'fair',
    hair: 'white',
    dress(f) {
      plate(f, 'steel', { helm: false, cloth: 'white', cape: 'white', capeLen: 25, trim: 'azure' });
      w.face(f, { look: 'calm', beard: 'white', old: true });
      w.hair(f, 'white', 'crop');
      w.sword(f, { len: 15, hilt: 'azure' });
      w.shield(f, 'white', { shape: 'kite', edge: 'azure', k: 0.95 });
    },
  },
  /** The woman at the oars: small, bent and wrapped up against the river. */
  old_woman: {
    style: 'staff',
    female: true,
    skin: 'tan',
    hair: 'silver',
    build: { hip: 14.6, thigh: 7.4, shin: 7.2, torso: 9.4, bulk: 0.92, head: 1.02, neck: 1.6 },
    hold: { lean: 0.2, R: [-8.6, -5, 3.4], w: [-0.12, 0.98, -0.08] },
    dress(f) {
      w.shoes(f, 'umber');
      w.robe(f, 'slate', { hem: 'umber', belt: 'umber', flare: 2.8, len: 13.4 });
      w.arms(f, 'slate', { cuff: 'cream' });
      w.tabard(f, 'cream', { len: 9, wide: 2, edge: 'cream', back: false, bias: 0 });
      shawl(f, 'wine', 'ochre');
      w.face(f, { old: true });
      w.hair(f, 'silver', 'bun');
      oar(f);
    },
  },
};
function scarf(f, ramp, k = 1) {
  w.trunk(f, (s, T) => {
    const q = f.p.sway;
    s.part(ramp).loft(
      [
        { y: T + 1.4, rx: 2.8, rz: 2.8 },
        { y: T - 0.9, rx: 3.8, rz: 3.4 },
      ],
      {},
    );
    s.part(ramp).tube(
      [
        [1, T + 0.4, -3, 1.2, 0.5],
        [2.4, T - 0.6, -5.6 * k, 1.5, 0.4],
        [2.6, T - 3 + q * 0.4, -9 * k - q, 1.4, 0.4],
        [3.4, T - 3 + q, -12 * k - q * 1.6, 0.9, 0.2],
      ],
      { seg: 8 },
    );
  });
}
function wideHat(f, ramp, band = 'team') {
  w.headAt(f, (s) => {
    s.push().move(0, 1.9, -0.2).rot('x', -0.1).rot('z', 0.1);
    s.part(ramp).loft(
      [
        { y: 1, rx: 4 },
        { y: 0.4, rx: 7 },
        { y: 0.8, rx: 7.2 },
        { y: 1.2, rx: 4 },
      ],
      { folds: 2, deep: 0.06, seg: 28 },
    );
    s.part(ramp).loft(
      [
        { y: 5, rx: 0.2 },
        { y: 4.7, rx: 3 },
        { y: 1, rx: 4 },
      ],
      { seg: 20 },
    );
    s.part(band, { line: false }).loft(
      [
        { y: 2.2, rx: 4.05 },
        { y: 0.9, rx: 4.2 },
      ],
      { seg: 20 },
    );
    // An ostrich plume lies along the brim and curls down behind.
    s.part('white', { bias: 0.08 }).tube(
      [
        [-3.6, 1.8, 2, 0.5],
        [-4.8, 3.4, -0.4, 1.3, 0.9],
        [-4.9, 4, -3.6, 1.8, 1.1],
        [-4.2, 2.8, -6.6, 1.7, 1],
        [-3.4, 0.6, -8.2, 1.1, 0.8],
        [-3.4, -0.8, -7.8, 0.2],
      ],
      { seg: 8, face: [1, 0, 0] },
    );
    s.stroke(
      [
        [-4.6, 3.2, 0.6],
        [-5.6, 4, -3.4],
        [-4.8, 2.6, -6.6],
      ],
      'white',
      2,
      { over: 1.4 },
    );
    s.pop();
  });
}
function mitre(f, ramp, edge, tall) {
  w.headAt(f, (s) => {
    s.part(ramp).loft(
      [
        { y: 3.6 + tall, z: -0.4, rx: 0.3, rz: 0.5 },
        { y: 2.8 + tall * 0.6, z: -0.4, rx: 3.2, rz: 2 },
        { y: 2.2, z: -0.2, rx: 4.1, rz: 4.2 },
      ],
      { seg: 20 },
    );
    s.part(edge, { line: false }).loft(
      [
        { y: 3, z: -0.2, rx: 4.15, rz: 4.2 },
        { y: 1.8, z: -0.2, rx: 4.25, rz: 4.35 },
      ],
      { seg: 20 },
    );
    s.part(ramp)
      .fan([
        [-3.8, 1.8, -1.6],
        [-1, 1.8, -4],
        [-1.4, -8, -5],
        [-4.4, -7.4, -3.4],
      ])
      .fan([
        [3.8, 1.8, -1.6],
        [1, 1.8, -4],
        [1.4, -8, -5],
        [4.4, -7.4, -3.4],
      ]);
    s.part(edge, { metal: true }).ball(0, 4 + tall * 0.2, 3.6, 0.9);
  });
}
export function skull(f, { glow = null } = {}) {
  w.headAt(f, (s) => {
    s.part('bone', { bias: 0.06 }).ball(0, 1, -0.3, 3.6, 3.7, 3.9).ball(0, -1.4, 1.2, 2.5, 1.7, 2.2).ball(0, -3.2, 1, 2, 1.1, 1.9);
    if (!s.faces([0, 0, 1], 0.1)) return;
    const k = glow ? [glow, 4] : ['ink', 0];
    s.stamp([-1.5, -0.1, 3.1], ['kkk', 'kgk', 'kkk'], { k: ['ink', 0], g: k }, { dx: -1, dy: -1 })
      .stamp([1.6, -0.1, 3], ['kk', 'gk', 'kk'], { k: ['ink', 0], g: k }, { dx: -1, dy: -1 })
      .stamp([0, -1.5, 3.4], ['k'], { k: ['ink', 1] })
      .stamp([0, -2.7, 3], ['k.k.k'], { k: ['bone', 1] }, { dx: -2 });
  });
}
/** A bare frame: ribs, spine, long bones. */
function bones(f) {
  const { s, j } = f;
  s.part('bone').limb(V.add(j.hips, [0, 0, -0.4]), 1, V.add(j.neck, [0, 2, -0.4]), 0.9);
  w.trunk(f, (q, T) => {
    q.part('ink').ball(0, T * 0.62, 0, 2.9, 3.6, 2);
    for (let i = 0; i < 4; i++) {
      const y = T - 1.6 - i * 1.8,
        R = 4.2 - Math.abs(i - 1) * 0.4;
      q.part('bone', { line: true }).loft(
        [
          { y: y + 0.5, rx: R, rz: 2.9 },
          { y: y - 0.45, rx: R, rz: 2.9 },
        ],
        { seg: 16 },
      );
    }
    q.part('bone').ball(0, 0.4, 0, 3.4, 1.5, 2);
  });
  for (const [a, b, c] of [
    [j.shR, j.eR, j.hR],
    [j.shL, j.eL, j.hL],
    [j.hipR, j.kR, j.fR],
    [j.hipL, j.kL, j.fL],
  ]) {
    s.part('bone')
      .limb(a, 0.95, b, 0.7)
      .ball(...b, 1.15)
      .limb(b, 0.75, c, 0.65)
      .ball(...c, 1.2);
    s.ball(...a, 1.4);
  }
  for (const a of [j.fR, j.fL]) s.part('bone').limb(a, 0.9, V.add(a, [0, -0.6, 2.6]), 0.8);
}
/**
 * A drifting shape: hood and shoulders are one cloth with nothing in it, torn below and thinning toward the ground. `glow` is
 * the ramp of the eyes, `rags` how long the tatters hang.
 */
function shade(f, ramp, { glow = 'light', rags = 1 } = {}) {
  const { s, j, p } = f,
    sw = p.sway,
    H = j.head,
    N = j.neck,
    B = j.hips,
    lie = p.fall || 0,
    yaw = j.headYaw * 0.6,
    at = (t) => V.lerp(N, B, t);
  const ring = (c, y, rx, rz, fold = 0, z = 0) => ({ x: c[0], z: c[2] + z, y: c[1] + y, rx, rz, fold }),
    end = lie ? B[1] - 8 : 5;
  const rows = [
    ring(H, 6, 0.3, 0.3, 0, -1.6),
    ring(H, 5.2, 2.6, 2.8, 0, -0.9),
    ring(H, 3.4, 4.2, 4.5, 0, -0.2),
    ring(H, 1.2, 4.7, 5, 0, 0),
    ring(H, -1.4, 4.6, 4.7, 0, 0),
    ring(H, -3.6, 4.1, 3.9, 0.1, 0),
    ring(N, -0.6, 4.7, 3.7, 0.2),
    ring(N, -3, 5.9, 4.2, 0.4),
    ring(at(0.6), 0, 5, 3.8, 0.7),
    ring(B, 0, 4.9, 3.9, 1),
    { ...ring(B, 0, 5, 4, 1.3), y: B[1] * 0.45 + end * 0.55, z: B[2] - 1.6 - sw * 0.6 },
    { ...ring(B, 0, 3.6, 3.2, 1.6), y: end, z: B[2] - 3.4 - sw * 1.2 },
  ];
  const seg = 30,
    face = (i, q) => {
      const a = Math.min(q + 0.5, seg - q - 0.5);
      return i > 1 && i < 5 && a < [0, 0, 2, 3, 3][i] ? 'ink' : null;
    },
    fade = lie ? null : [12, 0];
  s.part(ramp, { soft: true, bias: 0.06, fade }).loft(rows, { seg, folds: 7, deep: 0.1, turn: yaw, paint: face });
  // Tatters from the hem, each blown a little its own way.
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2,
      x = B[0] + Math.sin(a) * 3.8,
      z = B[2] - 2.4 - sw + Math.cos(a) * 3.2,
      len = (4 + ((i * 5) % 4)) * rags;
    s.part(ramp, { soft: true, line: false, fade }).tube(
      [
        [x, end + 3, z, 1.5, 0.7],
        [x * 1.05, end, z - 1, 1.2, 0.5],
        [x * 1.1 + sw, Math.max(0.4, end - len), z - 2.6 - sw, 0.1],
      ],
      { seg: 6 },
    );
  }
  for (const [a, b, c] of [
    [j.shR, j.eR, j.hR],
    [j.shL, j.eL, j.hL],
  ]) {
    s.part(ramp, { soft: true, line: false, bias: 0.06 }).limb(a, 2.2, b, 2.4);
    s.part(ramp, { soft: true, bias: 0.12 }).limb(b, 2.4, V.lerp(b, c, 0.8), 2.1);
    for (const [t, len, out] of [
      [0.15, 5, 0],
      [0.45, 7.5, -0.6],
      [0.75, 6, 0.5],
    ]) {
      const q = V.lerp(b, c, t);
      s.part(ramp, { soft: true, line: false, bias: 0.04 }).tube(
        [
          [...q, 1.7, 1.2],
          [q[0] + out, q[1] - len * 0.6, q[2] - 0.8, 1.1, 0.7],
          [q[0] + out * 2, q[1] - len * rags, q[2] - 1.8 - sw, 0.1],
        ],
        { seg: 6 },
      );
    }
    for (const d of [-0.8, 0.1, 1]) s.part(ramp, { soft: true, line: false, bias: 0.24 }).limb(c, 0.75, V.add(c, j.dir([d * 1.3, -1.6, 2])), 0.15);
  }
  // Whose ghost it is: a torn sash in the side's colour.
  w.trunk(f, (q, T) =>
    q.part('team', { bias: 0.12 }).tube(
      [
        [4.6, T - 1.6, 1.4, 1.1, 0.8],
        [0.4, T - 5, 4.4, 1.3, 0.6],
        [-3.4, 1, 3.8, 1.2, 0.6],
        [-4, -4.5, 3.4 - sw, 1, 0.4],
        [-3.4, -8, 2.4 - sw, 0.1],
      ],
      { seg: 7 },
    ),
  );
  w.headAt(f, (q) => {
    if (!q.faces([0, 0, 1], 0.1) || !p.eyes) return;
    const key = { g: [glow, 5], h: [glow, 3] };
    q.stamp([-1.5, 0, 4], ['gg.', 'hgg'], key, { over: 4, dx: -1 }).stamp([1.6, 0, 4], ['.gg', 'ggh'], key, { over: 4, dx: -1 });
  });
}
/** The pale lord sleeps through the day standing in his box. */
function coffin(f) {
  const { s, p } = f,
    hurt = p.anim === 'hurt' ? 0.12 : 0,
    C = (k) =>
      [
        [-4.4, 0],
        [-6.6, 24],
        [-3.6, 34],
        [3.6, 34],
        [6.6, 24],
        [4.4, 0],
      ].map(([x, y]) => [x * k, 17 + (y - 17) * k]);
  s.push().move(0, 0.5, 0).rot('z', hurt);
  s.part('wood').plate(C(1), { thick: 7 });
  s.part('umber', { line: false }).plate(C(0.86), { thick: 7.8 });
  // A pall lies across it.
  s.part('trim').plate([[-6.4, 9], [6.4, 9], [6.8, 15.4], [-6.8, 15.4]], { thick: 8.4 });
  s.part('team', { bias: 0.1, line: false }).plate([[-6.5, 9.8], [6.5, 9.8], [6.9, 14.6], [-6.9, 14.6]], { thick: 8.8 });
  s.part('team', { bias: 0.15, metal: true }).tube(
    Array.from({ length: 11 }, (_, i) => {
      const a = 0.7 + (i / 10) * 4.9;
      return [Math.sin(a) * 3, 23 - Math.cos(a) * 3, 4, 0.2 + 0.9 * Math.sin((i / 10) * Math.PI)];
    }),
    { seg: 6 },
  );
  for (const [x, y] of [
    [-5, 23],
    [5, 23],
    [-3.6, 3],
    [3.6, 3],
    [-2.8, 32],
    [2.8, 32],
  ])
    s.part('trim', { metal: true }).ball(x, y, 3.8, 0.8);
  s.pop();
}
/** Who else a character is, for anything that only knows classes. */
export const CHARACTER = { leader: 'lord_sword', leader_f: 'lord_sword_f' };
