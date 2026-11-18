import type { ReactNode } from 'react';
import type { Genotype, Phenotype } from '../../../types/genetics';
import { describeTraits } from '../../../utils/genetics/phenotype';
import { ChipList } from '../../../components/ChipList';
import { Note } from '../../../components/Note';
import { PigeonStage } from '../../pigeon-stage/components/PigeonStage';

interface SpecimenPreviewProps {
  genotype: Genotype;
  phenotype: Phenotype;
  /** Show a new random pigeon (surfaced as a button on mobile). */
  onShuffle: () => void;
  /** Extra controls rendered under the preview (e.g. the seed form). */
  children?: ReactNode;
}

function describeSubtitle(genotype: Genotype, phenotype: Phenotype): string {
  const sex = genotype.sex === 'ZZ' ? 'Male · ZZ' : 'Female · ZW';
  const head = phenotype.crest ? 'Crested' : 'Smooth head';
  return `${sex} / ${head}`;
}

/** The 3D pigeon with its name, visible traits and masking explanation. */
export function SpecimenPreview({
  genotype,
  phenotype,
  onShuffle,
  children,
}: SpecimenPreviewProps) {
  return (
    <div className="preview">
      <PigeonStage
        phenotype={phenotype}
        subtitle={describeSubtitle(genotype, phenotype)}
        onShuffle={onShuffle}
      />
      <ChipList label="Visible traits" items={describeTraits(phenotype)} />
      <Note>{phenotype.mask}</Note>
      {children}
    </div>
  );
}
