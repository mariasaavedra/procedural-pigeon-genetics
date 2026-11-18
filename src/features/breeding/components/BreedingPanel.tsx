import { useState } from 'react';
import { cross, randomGenotype } from '../../../utils/genetics/inheritance';
import type { Genotype } from '../../../types/genetics';
import { freshSeed, seededRandom } from '../../../utils/genetics/random';
import { Note } from '../../../components/Note';
import { OffspringList } from './OffspringList';
import { ParentSlot } from './ParentSlot';

const OFFSPRING_COUNT = 8;

interface BreedingPanelProps {
  current: Genotype;
  onSelect: (genotype: Genotype) => void;
}

/** Pick a sire and dam, then breed a clutch of offspring from them. */
export function BreedingPanel({ current, onSelect }: BreedingPanelProps) {
  const [sire, setSire] = useState<Genotype | null>(null);
  const [dam, setDam] = useState<Genotype | null>(null);
  const [offspring, setOffspring] = useState<Genotype[]>([]);

  const chooseParent = (setParent: (genotype: Genotype) => void) => {
    setParent(current);
    setOffspring([]);
  };

  const breed = () => {
    if (!sire || !dam) return;
    const random = seededRandom(freshSeed());
    const children = Array.from({ length: OFFSPRING_COUNT }, () => cross(sire, dam, random));
    setOffspring(children);
    onSelect(children[0]);
  };

  const randomPair = () => {
    const random = seededRandom(freshSeed());
    setSire(randomGenotype(random, 'ZZ'));
    setDam(randomGenotype(random, 'ZW'));
    setOffspring([]);
  };

  return (
    <details className="breeding">
      <summary>Breeding laboratory</summary>
      <Note>Select a ZZ sire and ZW dam to generate genetically inherited offspring.</Note>
      <div className="parents">
        <ParentSlot
          title="Sire · ZZ"
          parent={sire}
          canUseCurrent={current.sex === 'ZZ'}
          onUseCurrent={() => chooseParent(setSire)}
        />
        <ParentSlot
          title="Dam · ZW"
          parent={dam}
          canUseCurrent={current.sex === 'ZW'}
          onUseCurrent={() => chooseParent(setDam)}
        />
      </div>
      <div className="toolbar">
        <button className="primary" disabled={!sire || !dam} onClick={breed}>
          Generate {OFFSPRING_COUNT} offspring
        </button>
        <button onClick={randomPair}>Random pair</button>
      </div>
      <OffspringList offspring={offspring} onSelect={onSelect} />
      <Note>
        Color and dilute use 40% recombination in the sire; other modeled loci use independent
        assortment.
      </Note>
    </details>
  );
}
