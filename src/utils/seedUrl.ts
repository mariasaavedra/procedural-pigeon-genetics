import { isValidSeed } from './genetics/random';

const SEED_PARAM = 'seed';

/** The seed in the page URL (`?seed=123`), or null if absent or invalid. */
export function readSeedFromUrl(): string | null {
  const seed = new URLSearchParams(window.location.search).get(SEED_PARAM);
  return seed !== null && isValidSeed(seed) ? seed : null;
}

/**
 * Puts the seed in the URL, or removes it when the current bird isn't reproducible
 * from a seed. Uses replaceState so browsing specimens doesn't flood the history.
 */
export function writeSeedToUrl(seed: string | null) {
  const url = new URL(window.location.href);
  if (seed === null) url.searchParams.delete(SEED_PARAM);
  else url.searchParams.set(SEED_PARAM, seed);
  if (url.href !== window.location.href) window.history.replaceState(null, '', url);
}
