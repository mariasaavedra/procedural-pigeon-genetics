/** A source of uniformly distributed numbers in [0, 1). */
export type Random = () => number;

export const MAX_SEED = 0xffffffff;

const UINT32_RANGE = 2 ** 32;

/** Seeds are unsigned 32-bit integers typed as plain digits. */
export function isValidSeed(text: string): boolean {
  return /^\d+$/.test(text) && Number(text) <= MAX_SEED;
}

/**
 * Deterministic pseudo-random generator (mulberry32).
 * The same seed always yields the same sequence, which makes specimens reproducible.
 */
export function seededRandom(seed: number): Random {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / UINT32_RANGE;
  };
}

/** A new random 32-bit seed from the platform's secure generator. */
export function freshSeed(): number {
  return crypto.getRandomValues(new Uint32Array(1))[0];
}

export function pick<T>(items: readonly T[], random: Random): T {
  return items[Math.floor(random() * items.length)];
}

/** Picks an index with probability proportional to its weight. Uses one random() call. */
export function weightedIndex(weights: readonly number[], random: Random): number {
  const total = weights.reduce((sum, weight) => sum + weight, 0);
  let remaining = random() * total;
  for (let index = 0; index < weights.length; index++) {
    remaining -= weights[index];
    if (remaining < 0) return index;
  }
  return weights.length - 1;
}

export function chance(probability: number, random: Random): boolean {
  return random() < probability;
}
