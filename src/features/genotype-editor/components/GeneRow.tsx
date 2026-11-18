import type { Gene, Genotype } from '../../../types/genetics';
import { ALLELES, GENE_LABELS, changeAllele, isSexLinked } from '../../../utils/genetics/model';

interface GeneRowProps {
  gene: Gene;
  genotype: Genotype;
  onChange: (genotype: Genotype) => void;
}

const ALLELE_INDICES = [0, 1] as const;

/** One gene with a dropdown per allele copy. Females show "W —" for the missing second Z. */
export function GeneRow({ gene, genotype, onChange }: GeneRowProps) {
  const sexLinked = isSexLinked(gene);
  const label = GENE_LABELS[gene];

  return (
    <div className="gene">
      <span className="gene-label">{label}</span>
      {ALLELE_INDICES.map((index) => {
        if (sexLinked && index === 1 && genotype.sex === 'ZW') {
          return (
            <span key={index} className="w">
              W —
            </span>
          );
        }
        const value = sexLinked ? genotype.z[index]?.[gene] : genotype[gene][index];
        return (
          <select
            key={index}
            aria-label={`${label} allele ${index + 1}`}
            value={value}
            onChange={(event) =>
              onChange(changeAllele(genotype, gene, index, Number(event.target.value)))
            }
          >
            {ALLELES[gene].map((alleleName, alleleValue) => (
              <option key={alleleName} value={alleleValue}>
                {alleleName}
              </option>
            ))}
          </select>
        );
      })}
    </div>
  );
}
