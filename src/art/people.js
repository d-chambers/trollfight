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
      w.torso(f, 'charcoal', { center: 'white', belt: 'wine' });
      w.skirt(f, 'charcoal', { len: 9, flare: 1.8, from: 0.7, to: 5.6 });
      w.arms(f, 'charcoal', { cuff: 'white' });
      w.sash(f, 'team');
      w.cape(f, 'charcoal', { len: 27, lining: 'blood', arc: 2.35, wide: 1.25, rag: 2 });
      batCollar(f, 'blood');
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
export const CHARACTER = { leader: 'lord_sword', leader_f: 'lord_sword_f', osmer: 'osmer', aldous_fenn: 'aldous_fenn', ysolt_marr: 'ysolt_marr' };
