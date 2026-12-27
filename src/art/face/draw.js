// Puts a person of cast.js together: body, head, hair and headgear on one relief, then paint.
import { Relief, clamp } from './relief.js';
import { makeHead, layHead } from './head.js';
import { bun, layBeard, layHair, plait, tail } from './hair.js';
import { TEAMS } from './colours.js';
import { paint } from './paint.js';

export const PIXELS = 128;
export const MOODS = {
  neutral: {},
  grim: { stern: 0.9, smile: -1.1, open: 0.72 },
  alarmed: { stern: -1.3, open: 1.5, smile: -0.8, gape: 1 },
  pale: { open: 0, smile: -0.6, stern: -0.4 },
  glad: { smile: 1.7, stern: -0.5, open: 0.72 },
};
/** A number of its own for every id, so that walls and brush marks differ. */
const seedOf = (id) => [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7);

export function drawPerson(id, who, { side = 'player', mood = 'neutral' } = {}) {
  const { size = 1, turn = 0.42, nod = 0.05, tilt = 0, drop = 0, shift = 0, skin = 'fair', room = 'cellar' } = who, m = MOODS[mood] ?? MOODS.neutral, seed = seedOf(id);
  const scale = 39 * size, r = new Relief(PIXELS, { ox: 64 + shift * scale, oy: 59 + drop * scale, scale }), swap = TEAMS[side] ?? TEAMS.player; let strokes = [];
  const up = who.lift ?? 0.12 + (who.face?.female ? 0.1 : 0) + (1 - (who.face?.long ?? 1)) * 0.8;
  r.push().move(0, who.head ? 0 : up, 0).rot('y', turn * 0.35); for (const lay of who.body ?? []) lay(r); r.pop();
  r.push().move(0, -0.5, 0).rot('z', tilt).rot('y', turn).rot('x', nod).move(0, 0.5, 0);
  if (who.head) strokes = who.head(r, m, seed) ?? [];
  else if (!who.closed) {
    const given = who.face ?? {}, face = { ...given, open: (m.open ?? 1) * (given.open ?? 1), gape: m.gape ?? 0 }; for (const k of ['stern', 'smile']) face[k] = clamp((given[k] ?? 0) + (m[k] ?? 0), -1.5, 2);
    const head = makeHead(face), pen = layHead(r, head, { skin: mood === 'pale' && !who.glow ? 'pale' : skin, brows: who.brows === undefined ? who.hair?.[0] ?? who.beard?.[0] ?? 'chestnut' : who.brows, iris: who.iris ?? 'umber', lip: who.lip, beard: who.beard?.[0], glow: who.glow, shade: who.shade, hatted: (who.hair?.[1].hat ?? 9) < 0.4, scalp: who.scalp ?? (who.hair && !(who.hair[1].line > 0.6) ? who.hair[0] : null), paintOn: who.paint, seed });
    who.lines?.(pen, head); strokes = pen.strokes;
    if (who.hair) layHair(r, who.hair[0], { seed: (seed % 9) + 1, ...who.hair[1] });
    if (who.beard) layBeard(r, head, who.beard[0], { seed: (seed % 7) + 1, ...who.beard[1] });
    if (who.tail) { r.of(who.hair[0], { kind: 'hair', massy: 0.2 }); tail(r, ...who.tail); }
    if (who.bun) { r.of(who.hair[0], { kind: 'hair', massy: 0.2 }); bun(r, ...who.bun); }
    for (const p of who.plaits ?? []) { r.of(who.hair[0], { kind: 'hair', massy: 0.2 }); plait(r, ...p); }
  }
  for (const lay of who.top ?? []) lay(r); r.pop();
  for (const lay of who.after ?? []) lay(r);
  return paint(r, { strokes, room, seed, swap, side: turn < 0 ? -1 : 1 });
}
