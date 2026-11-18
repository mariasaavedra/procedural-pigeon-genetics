import type { Genotype } from '../../../types/genetics';
import { GENE_GROUPS, changeSex } from '../../../utils/genetics/model';
import { Note } from '../../../components/Note';
import { GeneRow } from './GeneRow';
import { SexToggle } from './SexToggle';

interface GenotypeEditorProps {
  value: Genotype;
  onChange: (genotype: Genotype) => void;
}

/** Edit every allele of a genotype. Emits a new genotype object on each change. */
export function GenotypeEditor({ value, onChange }: GenotypeEditorProps) {
  return (
    <section aria-labelledby="genotype-heading" className="genotype-editor">
      <div className="editor-header">
        <h2 id="genotype-heading">Genotype</h2>
        <SexToggle value={value.sex} onChange={(sex) => onChange(changeSex(value, sex))} />
      </div>

      {GENE_GROUPS.map((group) => (
        <details key={group.title} className="gene-group" open>
          <summary>{group.title}</summary>
          {group.genes.map((gene) => (
            <GeneRow key={gene} gene={gene} genotype={value} onChange={onChange} />
          ))}
        </details>
      ))}

      <details className="gene-notes">
        <summary>About these genes</summary>
        <Note>
          Each column is one copy of the gene. Genes marked Z are sex-linked: males have two Z
          chromosomes, females one Z and one W.
        </Note>
        <Note>Hidden alleles are retained, even when masked by another gene.</Note>
        <Note>
          Piebald alleles follow Maclary et al. 2023 (EDNRB2). Recessive white needs two copies;
          other piebald alleles are treated as dominant and combine — an app assumption.
        </Note>
        <Note>
          Eyes: orange is dominant to pearl. Albino masks bull eyes, which mask pearl and orange.
          Albino is modeled as recessive — an app assumption.
        </Note>
      </details>
    </section>
  );
}
