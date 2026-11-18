import type { Genotype, Sex } from '../../../types/genetics';
import { AUTOSOMAL_GENES, changeSex } from '../../../utils/genetics/model';
import { Note } from '../../../components/Note';
import { GeneRow } from './GeneRow';

interface GenotypeEditorProps {
  value: Genotype;
  onChange: (genotype: Genotype) => void;
}

/** Edit every allele of a genotype. Emits a new genotype object on each change. */
export function GenotypeEditor({ value, onChange }: GenotypeEditorProps) {
  return (
    <section aria-labelledby="genotype-heading">
      <h2 id="genotype-heading">Genotype</h2>
      <label className="sex">
        Sex{' '}
        <select
          value={value.sex}
          onChange={(event) => onChange(changeSex(value, event.target.value as Sex))}
        >
          <option value="ZZ">Male · ZZ</option>
          <option value="ZW">Female · ZW</option>
        </select>
      </label>

      <h3>Sex-linked genes</h3>
      <GeneRow gene="color" genotype={value} onChange={onChange} />
      <GeneRow gene="dilute" genotype={value} onChange={onChange} />
      <Note>Each column represents a Z chromosome. Females have one Z and one W.</Note>

      <h3>Autosomal genes</h3>
      {AUTOSOMAL_GENES.map((gene) => (
        <GeneRow key={gene} gene={gene} genotype={value} onChange={onChange} />
      ))}
      <Note>Hidden alleles are retained, even when masked by another gene.</Note>
      <Note>
        Piebald alleles follow Maclary et al. 2023 (EDNRB2). Recessive white needs two copies; other
        piebald alleles are treated as dominant and combine — an app assumption.
      </Note>
      <Note>
        Eyes: orange is dominant to pearl. Albino masks bull eyes, which mask pearl and orange.
        Albino is modeled as recessive — an app assumption.
      </Note>
    </section>
  );
}
