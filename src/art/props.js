// Things that stand about in story pictures: tables, stalls, goods. Origin is the middle of the foot; `k` is the scale.
const no = { shade: false };

export const table = (p, x, y, w, k = 1) => { p.part('wood', (s) => { for (const d of [-1, 1]) s.limb(x + d * w * 0.8, y, 2 * k, x + d * w * 0.84, y + 22 * k, 2 * k); }, { bias: -0.15 }); p.part('wood', (s) => s.poly([[x - w * 0.9, y - 8 * k], [x + w * 0.9, y - 8 * k], [x + w, y], [x - w, y]], { bevel: 2 })); };
export const sack = (p, x, y, k, ramp = 'linen') => { p.part(ramp, (s) => { s.ball(x, y - 9 * k, 11 * k, 9.4 * k); s.ball(x, y - 18 * k, 4 * k, 3 * k); }, { dither: 0.15 }); p.line(x - 4 * k, y - 16 * k, x + 4 * k, y - 16 * k, 'leather', 2); };
export const stall = (p, x, y, k, a, b, goods) => {
  for (const d of [-1, 1]) p.part('wood', (s) => s.limb(x + d * 32 * k, y, 2 * k, x + d * 32 * k, y - 60 * k, 2 * k)); goods(x, y - 24 * k, k);
  p.planks([[x - 36 * k, y - 22 * k], [x + 36 * k, y - 22 * k], [x + 36 * k, y], [x - 36 * k, y]], { size: 9 }); p.part('wood', (s) => s.limb(x - 38 * k, y - 23 * k, 2.6 * k, x + 38 * k, y - 23 * k, 2.6 * k));
  for (let i = 0; i < 8; i++) { const l = x + (-40 + i * 10) * k; p.part(i % 2 ? a : b, (s) => { s.poly([[l + 3 * k, y - 78 * k], [l + 11 * k, y - 78 * k], [l + 10 * k, y - 58 * k], [l, y - 58 * k]], { bevel: 1.4 }); s.ball(l + 5 * k, y - 58 * k, 5 * k, 4 * k); }, no); }
};
export const eels = (p) => (x, y, k) => { p.line(x - 30 * k, y - 26 * k, x + 30 * k, y - 26 * k, 'leather', 2); for (let i = 0; i < 6; i++) { const X = x + (-26 + i * 10) * k; p.part('slate', (s) => s.chain([[X, y - 26 * k, 2 * k], [X + 2 * k, y - 18 * k, 2.4 * k], [X - 1.5 * k, y - 10 * k, 2 * k], [X + 1 * k, y - 5 * k, 1.2 * k]]), no); } };
export const heaps = (p, ramp) => (x, y, k) => { for (let i = 0; i < 9; i++) p.part(ramp, (s) => s.ball(x + (-26 + i * 6.5) * k, y - (3 + (i % 3) * 3) * k, 4.6 * k, 4 * k), { bias: -0.05 }); };
export const barrel = (p, x, y, k) => { p.part('wood', (s) => s.poly([[x - 9 * k, y], [x - 11 * k, y - 12 * k], [x - 9 * k, y - 24 * k], [x + 9 * k, y - 24 * k], [x + 11 * k, y - 12 * k], [x + 9 * k, y]], { bevel: 5 * k })); for (const d of [5, 19]) p.line(x - 10 * k, y - d * k, x + 10 * k, y - d * k, 'iron', 3); };
