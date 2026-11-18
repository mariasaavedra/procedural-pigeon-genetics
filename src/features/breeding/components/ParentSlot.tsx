import type { Genotype } from '../../../types/genetics';
import { resolvePhenotype } from '../../../utils/genetics/phenotype';

interface ParentSlotProps {
  title: string;
  parent: Genotype | null;
  canUseCurrent: boolean;
  onUseCurrent: () => void;
}

export function ParentSlot({ title, parent, canUseCurrent, onUseCurrent }: ParentSlotProps) {
  return (
    <div className="parent">
      <div>
        <strong>{title}</strong>
        <p>{parent ? resolvePhenotype(parent).name : 'Not selected'}</p>
      </div>
      <button disabled={!canUseCurrent} onClick={onUseCurrent}>
        Use current
      </button>
    </div>
  );
}
