import { useEffect, useMemo, useState } from 'react';
import type { Genotype } from '../../../types/genetics';
import { randomGenotype } from '../../../utils/genetics/inheritance';
import { wildType } from '../../../utils/genetics/model';
import { resolvePhenotype } from '../../../utils/genetics/phenotype';
import { seededRandom } from '../../../utils/genetics/random';
import { readSeedFromUrl, writeSeedToUrl } from '../../../utils/seedUrl';

const DEFAULT_SEED = '42';

interface SpecimenState {
  genotype: Genotype;
  /** Text in the seed field. */
  seed: string;
  /** Whether `genotype` is exactly what `seed` generates. */
  seedMatches: boolean;
}

const fromSeed = (seed: number): SpecimenState => ({
  genotype: randomGenotype(seededRandom(seed)),
  seed: String(seed >>> 0),
  seedMatches: true,
});

/** Opens the bird from `?seed=` if present, otherwise a wild type. */
function initialState(): SpecimenState {
  const urlSeed = readSeedFromUrl();
  if (urlSeed !== null) return fromSeed(Number(urlSeed));
  return { genotype: wildType(), seed: DEFAULT_SEED, seedMatches: false };
}

/**
 * The specimen on display, the seed field, and the Wild type toggle.
 * The URL always carries the seed when the bird can be reproduced from it.
 */
export function useSpecimen() {
  const [state, setState] = useState(initialState);
  /** The specimen to restore when Wild type is toggled off; null when the toggle is off. */
  const [beforeWildType, setBeforeWildType] = useState<SpecimenState | null>(null);
  const { genotype, seed, seedMatches } = state;
  const phenotype = useMemo(() => resolvePhenotype(genotype), [genotype]);

  useEffect(() => writeSeedToUrl(seedMatches ? seed : null), [seed, seedMatches]);

  /** Show a genotype that didn't come from the seed (edited, bred, etc.). */
  const select = (next: Genotype) => {
    setState((current) => ({ ...current, genotype: next, seedMatches: false }));
    setBeforeWildType(null);
  };

  const generateFromSeed = (value: number) => {
    setState(fromSeed(value));
    setBeforeWildType(null);
  };

  const setSeed = (text: string) => {
    setState((current) => ({ ...current, seed: text, seedMatches: false }));
    setBeforeWildType(null);
  };

  /** On: show a wild type and clear the seed. Off: bring back the previous bird and seed. */
  const toggleWildType = () => {
    if (beforeWildType) {
      setState(beforeWildType);
      setBeforeWildType(null);
      return;
    }
    setBeforeWildType(state);
    setState({ genotype: wildType(genotype.sex), seed: '', seedMatches: false });
  };

  return {
    genotype,
    phenotype,
    seed,
    seedMatches,
    isWildType: beforeWildType !== null,
    select,
    generateFromSeed,
    setSeed,
    toggleWildType,
  };
}
