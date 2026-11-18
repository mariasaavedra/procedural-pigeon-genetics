import type { Genotype } from '../../../types/genetics';
import { resolvePhenotype } from '../../../utils/genetics/phenotype';

interface OffspringListProps {
  offspring: Genotype[];
  onSelect: (genotype: Genotype) => void;
}

export function OffspringList({ offspring, onSelect }: OffspringListProps) {
  return (
    <div className="offspring">
      {offspring.map((child, index) => (
        // The list is replaced as a whole and never reordered, so the index is a stable key.
        <button key={index} onClick={() => onSelect(child)}>
          {String(index + 1).padStart(2, '0')} · {resolvePhenotype(child).name} · {child.sex}
        </button>
      ))}
    </div>
  );
}
