import { useMemo, useState } from 'react';
import { randomGenotype } from '../../../utils/genetics/inheritance';
import type { Genotype } from '../../../types/genetics';
import { wildType } from '../../../utils/genetics/model';
import { resolvePhenotype } from '../../../utils/genetics/phenotype';
import { seededRandom } from '../../../utils/genetics/random';

const DEFAULT_SEED = '42';

/**
 * The specimen currently on display, plus the seed text field.
 * `seedMatches` tracks whether the specimen can be reproduced from the seed shown.
 */
export function useSpecimen() {
  const [genotype, setGenotype] = useState<Genotype>(() => wildType());
  const [seed, setSeedText] = useState(DEFAULT_SEED);
  const [seedMatches, setSeedMatches] = useState(false);
  const phenotype = useMemo(() => resolvePhenotype(genotype), [genotype]);

  /** Show a genotype that didn't come from the seed (edited, bred, etc.). */
  const select = (next: Genotype) => {
    setGenotype(next);
    setSeedMatches(false);
  };

  const generateFromSeed = (value: number) => {
    setSeedText(String(value >>> 0));
    setGenotype(randomGenotype(seededRandom(value)));
    setSeedMatches(true);
  };

  const setSeed = (text: string) => {
    setSeedText(text);
    setSeedMatches(false);
  };

  return { genotype, phenotype, seed, seedMatches, select, generateFromSeed, setSeed };
}
