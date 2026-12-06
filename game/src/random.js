// Seeded randomness only: the same seed paints the same sky, stars and fireflies, so a
// screenshot taken with ?seed=N is reproducible. Mulberry32 is small, fast and deterministic.

export function createRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

/** An integer in [min, max] from the generator. */
export function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}

/** A float in [min, max) from the generator. */
export function randomRange(random, min, max) {
  return min + random() * (max - min);
}
