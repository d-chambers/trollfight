// Seeded random numbers (mulberry32). The generator is a plain object, `{ s: uint32 }`,
// so it can live inside saved state. Every function advances the generator it is given.

/** @typedef {import('./types.js').Rng} Rng */

/** @param {number} seed @returns {Rng} */
export function createRng(seed) {
  return { s: seed >>> 0 };
}

/** A float in [0, 1). @param {Rng} rng */
export function random(rng) {
  rng.s = (rng.s + 0x6d2b79f5) >>> 0;
  let t = rng.s;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** An integer from min to max, both included. @param {Rng} rng */
export function randomInt(rng, min, max) {
  return min + Math.floor(random(rng) * (max - min + 1));
}

/** True `percent` times in 100. @param {Rng} rng */
export function chance(rng, percent) {
  return random(rng) * 100 < percent;
}

/** One element of a non-empty array. @template T @param {Rng} rng @param {T[]} list @returns {T} */
export function pick(rng, list) {
  return list[randomInt(rng, 0, list.length - 1)];
}

/** A shuffled copy. @template T @param {Rng} rng @param {T[]} list @returns {T[]} */
export function shuffled(rng, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(rng, 0, i);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A seed for an independent generator, e.g. one battle. @param {Rng} rng */
export function deriveSeed(rng) {
  return Math.floor(random(rng) * 4294967296);
}
