// Weapons, shields and headwear. Weapons are drawn with the grip at the origin, pointing up.
const shaft = (s, a, b, ramp = 'wood', r = 0.8) => s.part(ramp, (q) => q.limb(0, a, r, 0, b, r), { shade: false });

export const weapons = {
  sword(s, { len = 14, w = 1.7, blade = 'steel', hilt = 'brass' } = {}) {
    s.part(blade, (q) => q.poly([[-w, -2], [w, -2], [w, -len + 2], [0, -len - 1.5], [-w, -len + 2]], { bevel: 1.2 }), { shade: false });
    s.line(0, -3, 0, -len + 3, blade, 2);
    s.part(hilt, (q) => q.limb(-3, -1.8, 0.8, 3, -1.8, 0.8), { shade: false });
    shaft(s, 0, 2, 'leather', 0.8);
    s.dot(0, 3, hilt, 4);
  },
  hammer(s, { len = 17, head = 'stone', size = 1 } = {}) {
    shaft(s, 5, -len, 'wood', 0.95);
    s.part(head, (q) => q.poly([[-5.5 * size, -len - 3], [5 * size, -len - 3], [6 * size, -len + 2.6], [-4.8 * size, -len + 3]], { bevel: 1.8 }), { shade: false });
    s.line(-1, -len - 2, -1, -len + 2, 'iron', 2).line(1, -len - 2, 1, -len + 2, 'iron', 3);
  },
  club(s, { len = 14 } = {}) {
    s.part('wood', (q) => q.chain([[0, 3, 1], [0, -4, 1.2], [0.4, -len, 3]]), { shade: false });
    s.dots([[2.6, -len], [-2, -len + 1], [1, -len - 2.5], [0, -len + 3]], 'iron', 5).dots([[-1, -len + 4], [1, -len + 5]], 'wood', 1);
  },
  axe(s, { len = 16, blade = 'steel' } = {}) {
    shaft(s, 5, -len, 'wood', 0.95);
    s.part(blade, (q) => q.poly([[0.5, -len - 1], [5, -len - 4.5], [8, -len + 0.5], [5.5, -len + 6], [0.5, -len + 3.5]], { bevel: 1.6 }), { shade: false });
    s.part(blade, (q) => q.poly([[-0.5, -len], [-4, -len - 2.5], [-5, -len + 1.5], [-3.6, -len + 5], [-0.5, -len + 3]], { bevel: 1.4 }), { shade: false });
    s.dots([[1, -len + 1], [2, -len + 1]], 'iron', 1);
  },
  spear(s, { up = 22, down = 12, blade = 'steel', ribbon = null } = {}) {
    shaft(s, down, -up, 'wood', 0.8);
    s.part(blade, (q) => q.poly([[-1.2, -up + 1], [-2.4, -up - 3], [0, -up - 9], [2.4, -up - 3], [1.2, -up + 1]], { bevel: 1.4 }), { shade: false });
    if (ribbon) s.part(ribbon, (q) => q.chain([[0, -up + 2, 1], [-3, -up + 4, 1.2], [-5, -up + 8, 0.7]]), { shade: false });
  },
  staff(s, { up = 20, down = 14, top } = {}) {
    s.part('wood', (q) => q.chain([[0, down, 0.8], [0.5, 0, 0.9], [-0.4, -up * 0.6, 0.9], [0, -up, 1.2]]), { shade: false });
    if (top) top(s, -up);
  },
  bow(s, { size = 11, draw = 0, fancy = false, nock = false } = {}) {
    const g = fancy ? 'mosstuft' : 'wood', b = 2 + draw * 1.5;
    s.line(-3 - draw * 0.2, -size + 1, -3 - draw * 7, 0, 'linen', 4).line(-3 - draw * 7, 0, -3 - draw * 0.2, size - 1, 'linen', 4);
    s.part(g, (q) => q.chain([[-3.4, -size, 0.8], [0.4 + b * 0.2, -size * 0.6, 1.1], [1, 0, 1.3], [0.4 + b * 0.2, size * 0.6, 1.1], [-3.4, size, 0.8]]), { shade: false });
    if (fancy) s.dots([[2, -size * 0.55], [2.5, size * 0.4], [-3, -size - 1], [1, -size * 0.8]], 'mushroom', 4);
    if (nock) { s.line(-3 - draw * 7, 0, 9 - draw * 5, 0, 'wood', 4); s.dots([[9 - draw * 5, 0], [10 - draw * 5, 0]], 'steel', 5).dots([[-3 - draw * 7, -1], [-3 - draw * 7, 1]], 'linen', 5); }
  },
  sling(s, { stone = true } = {}) {
    s.line(0, 0, -1, -9, 'leather', 4).line(1, 0, 1, -9, 'leather', 3);
    s.part('leather', (q) => q.ball(0, -10, 2.2, 1.6), { shade: false });
    if (stone) s.part('stone', (q) => q.ball(0, -10.6, 1.7), { shade: false });
  },
  ladle(s, { len = 17, down = 5, size = 1 } = {}) {
    s.part('wood', (q) => q.limb(0, down, 0.9, 0, -len + 3, 0.95 + (size - 1) * 0.3), { shade: false }); if (down > 6) s.line(0, down, 2, down - 1, 'wood', 4);
    s.part('iron', (q) => q.ball(1.4 * size, -len, 3.6 * size, 3 * size), { shade: false });
    s.part('mustard', (q) => q.ball(1.4 * size, -len - 1.1 * size, 2.6 * size, 1.3 * size), { shade: false, line: false });
    s.dot(0.4 * size, -len - 1.6 * size, 'mustard', 5); if (size > 1.4) s.dot(2.4 * size, -len - 1.2 * size, 'mushroom', 4);
  },
  /** A fingerpost, pulled up with its arms still on. */
  signpost(s) {
    s.part('wood', (q) => q.chain([[0, 7, 1.1], [0, -22, 1.5]]), { shade: false });
    s.part('wood', (q) => q.poly([[-1, -21], [9, -21], [12, -18.4], [9, -16], [-1, -16]], { bevel: 1 }), { shade: false, bias: 0.12 }); s.part('wood', (q) => q.poly([[1, -14.6], [-8, -14.6], [-11, -12], [-8, -9.6], [1, -9.6]], { bevel: 1 }), { shade: false, bias: 0.06 });
    s.line(1, -18.6, 7, -18.6, 'dark', 1).line(-6, -12, -1, -12, 'dark', 1); s.part('iron', (q) => q.poly([[-1.8, -21.6], [0, -26], [1.8, -21.6]], { bevel: 0.8 }), { shade: false });
  },
  /** An umbrella the wind has had. */
  brolly(s, charge = 0) {
    s.part('wood', (q) => q.chain([[0, 15, 0.9], [0, -20, 1]]), { shade: false }); s.part('wood', (q) => q.chain([[0, 15, 0.9], [-1.6, 17, 0.9], [-3.4, 15, 0.8]]), { shade: false });
    s.part('teal', (q) => q.poly([[0, -19], [-8, -22], [-13, -31], [-7.6, -28], [-3.6, -32.6], [0, -28.6], [3.6, -32.6], [7.6, -28], [13, -31], [8, -22]], { bevel: 2.4 }));
    for (const [x, y] of [[-12, -30], [-3.6, -31], [3.6, -31], [12, -30]]) s.line(0, -20, x, y, 'steel', 4, { over: true }); s.dots([[-13, -32], [13, -32], [-4, -33], [4, -33]], 'steel', 5);
    if (charge) s.dots([[0, -31], [1, -32], [0, -33], [1, -34]], 'storm', 5);
  },
  /** Hedge shears as long as a leg. open: 0 to 1. */
  shears(s, open = 0.5) {
    s.part('wood', (q) => { q.limb(-0.6 - open, 12, 1, 0, -7, 1); q.limb(1.6 + open, 11, 1, 0, -7, 1); }, { shade: false });
    for (const d of [-1, 1]) s.at(0, -7, d * open * 0.36, (q) => q.part('steel', (r) => r.poly([[-d * 1.2, 1], [d * 1.8, -2], [d * 2.2, -11], [0, -18]], { bevel: 1.2 }), { shade: false })); s.dot(0, -7, 'brass', 5);
  },
};
export const shields = {
  /** Bridge-plank tower shield with iron bands. */
  tower(s, { wood = 'wood', w = 6, h = 11, mark = 'russet' } = {}) {
    s.part(wood, (q) => q.poly([[-w, -h + 2], [0, -h], [w, -h + 2], [w, h - 2], [0, h + 1], [-w, h - 2]], { bevel: 2, tilt: [-0.12, 0] }));
    s.line(-2, -h + 2, -2, h - 1, wood, 2).line(2, -h + 2, 2, h - 1, wood, 2);
    s.part('iron', (q) => { q.limb(-w + 0.6, -h * 0.5, 0.9, w - 0.6, -h * 0.5, 0.9); }, { shade: false });
    s.part('iron', (q) => { q.limb(-w + 0.6, h * 0.55, 0.9, w - 0.6, h * 0.55, 0.9); }, { shade: false });
    s.part(mark, (q) => q.ball(0, 0, 2.6, 2.6), { shade: false }); s.dots([[-0.5, -1], [0.5, 0]], mark, 5);
  },
  /** The toll gate off its hinges. up: how far its striped pole is raised. */
  gate(s, { up = 1 } = {}) {
    for (const [x, h] of [[-6.6, -11], [-2.2, -13], [2.2, -13], [6.6, -11]]) s.part('wood', (q) => q.poly([[x - 1.9, h + 2], [x, h - 1], [x + 1.9, h + 2], [x + 1.9, 13], [x - 1.9, 13]], { bevel: 1.1 }), { shade: false });
    s.part('iron', (q) => q.limb(-8.4, -6.6, 1.1, 8.4, -6.6, 1.1), { shade: false }).part('iron', (q) => q.limb(-8.4, 8, 1.1, 8.4, 8, 1.1), { shade: false });
    s.part('linen', (q) => q.poly([[-5, -3.6], [5, -3.6], [5, 4], [-5, 4]], { bevel: 0.8 }), { shade: false }); s.line(-3, -1.6, 2, -1.6, 'dark', 1).line(-3, 0.4, 3, 0.4, 'dark', 1); s.dots([[-2, 2], [1, 2]], 'brass', 2); // the charges
    s.at(-7, -9.6, -1.12 * up, (q) => { for (let i = 0; i < 6; i++) q.part(i % 2 ? 'linen' : 'mushroom', (r) => r.limb(i * 4, 0, 1.5, i * 4 + 3.4, 0, 1.5), { shade: false }); q.part('iron', (r) => r.ball(-1, 0, 2.2), { shade: false }); });
  },
  round(s, { ramp = 'wood', r = 6.5, boss = 'iron' } = {}) {
    s.part(ramp, (q) => q.ball(0, 0, r * 0.82, r)); s.part(boss, (q) => q.ball(0.3, 0, 2.1), { shade: false });
    s.line(-r * 0.4, -r * 0.8, -r * 0.4, r * 0.8, ramp, 1, { over: true });
  },
};

/** Crescent left by a swing. phase 1 is the full arc, phase 2 its tail. */
export function smear(S, x, y, r, a0, a1, ramp = 'steel', w = 4) {
  const n = Math.ceil(r * Math.abs(a1 - a0) * S.scale);
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + (a1 - a0) * t, ww = w * Math.sin(Math.PI * Math.min(1, t * 0.55 + 0.45)) * t;
    for (let k = 0; k < ww; k += 0.4 / S.scale * 2) {
      const [px, py] = S.pt(x + Math.sin(a) * (r - k), y - Math.cos(a) * (r - k));
      const ix = Math.floor(px), iy = Math.floor(py);
      if (ix < 0 || iy < 0 || ix >= S.w || iy >= S.h || S.mat[iy * S.w + ix]) continue;
      if (t < 0.45 && (ix + iy) & 1) continue;
      S.raw(ix, iy, S.id(ramp), k < 1 ? 5 : k < 2.4 ? 4 : 3, 1);
    }
  }
}
/** Speed lines trailing back from the point of a thrust, only where nothing is drawn. */
export function streak(S, x, y, len, ramp = 'steel') {
  for (const [dy, l, o] of [[-5, 0.6, 4], [-2, 1, 0], [2, 0.85, 1], [6, 0.5, 6]]) for (let i = 0; i < len * l; i += 1 / S.scale) {
    const [px, py] = S.pt(x - o - i, y + dy), ix = Math.floor(px), iy = Math.floor(py);
    if (ix < 0 || iy < 0 || ix >= S.w || iy >= S.h || S.mat[iy * S.w + ix] || (i > len * l * 0.6 && i & 1)) continue;
    S.raw(ix, iy, S.id(ramp), i < len * l * 0.4 ? 5 : 4, 1);
  }
}
/** Lumps thrown up from the ground: `t` 0 at the blow, 1 when they come down. */
export function debris(S, x, y, n, t, ramp = 'earth', dir = 1, size = 1) {
  for (let i = 0; i < n; i++) {
    const a = 0.35 + (((i * 7) % n) / n) * (dir ? 1.1 : 2.4), v = 14 + ((i * 5) % 7) * 3, k = 0.45 + t * 0.55, px = x + (dir || 1) * Math.cos(a) * v * k * 0.9, py = y - Math.max(0, Math.sin(a) * v * k * 1.5 - 12 * t * t), r = (1 + (i % 3) * 0.7) * size;
    S.part(ramp, (s) => s.poly([[px - r, py], [px - r * 0.3, py - r * 1.3], [px + r, py - r * 0.4], [px + r * 0.4, py + r]], { bevel: 1 }), { shade: false });
  }
  S.part('ash', (s) => { for (let i = -2; i <= 2; i++) s.ball(x + i * 6 * size, y - 1, (4 - Math.abs(i)) * size * (1 + t * 0.4), (2.6 - Math.abs(i) * 0.4) * size); }, { flat: 4 - Math.round(t), line: false, shade: false, behind: true });
}
/** Gathering motes and a flare at a point while casting. */
export function charge(S, x, y, level, ramp) {
  if (!level) return;
  const r = [0, 2, 3.4, 4.4][level];
  S.part(ramp, (s) => s.ball(x, y, r + 0.8), { flat: 3, soft: true, line: false, shade: false });
  S.part(ramp, (s) => s.ball(x, y, r), { flat: 4, soft: true, line: false, shade: false });
  S.part(ramp, (s) => s.ball(x, y, r * 0.55), { flat: 5, soft: true, line: false, shade: false });
  const n = [0, 4, 6, 8][level];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + level, d = r + 3 + (i % 2) * 2, px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    S.dot(px - 0.5, py - 0.5, ramp, 4 + (i & 1), 1);
    if (level === 3) S.line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 2), y + Math.sin(a) * (r + 2), ramp, 5, { soft: 1 });
  }
}
