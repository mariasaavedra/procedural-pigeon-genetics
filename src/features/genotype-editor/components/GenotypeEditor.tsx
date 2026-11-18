import { ChevronDownIcon } from 'lucide-react';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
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
        <Collapsible key={group.title} defaultOpen className="gene-group group/section">
          <CollapsibleTrigger className="flex w-full cursor-pointer items-center justify-between py-1.5 text-[11px] font-medium tracking-wider text-muted-foreground uppercase">
            {group.title}
            <ChevronDownIcon
              aria-hidden
              className="size-3.5 transition-transform group-data-[state=closed]/section:-rotate-90"
            />
          </CollapsibleTrigger>
          <CollapsibleContent>
            {group.genes.map((gene) => (
              <GeneRow key={gene} gene={gene} genotype={value} onChange={onChange} />
            ))}
          </CollapsibleContent>
        </Collapsible>
      ))}

      <details className="gene-notes">
        <summary>About these genes</summary>
        <Note>
          Each pigeon carries two copies of most genes, one from each parent; the two columns
          are those copies. Genes marked Z sit on the sex chromosome, so males (ZZ) carry two
          copies and females (ZW) carry one.
        </Note>
        <Note>
          A masked allele stays in the genotype. It doesn&apos;t show, but the bird still carries
          it and can pass it on.
        </Note>
        <Note>
          Piebald: recessive white shows only with two copies. The sources don&apos;t settle how
          the other piebald alleles interact, so the app treats them as dominant and combines
          their white areas.
        </Note>
        <Note>
          Eyes: orange is dominant to pearl. Bull eyes, which come with recessive white, hide
          both, and albino hides everything. The app treats albino as recessive, an assumption.
        </Note>
        <Note>Sources for each gene are listed under References below the viewer.</Note>
      </details>
    </section>
  );
}
