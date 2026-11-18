import type { Gene, Genotype } from '../../../types/genetics';
import {
  ALLELES,
  GENE_LABELS,
  SHORT_ALLELES,
  changeAllele,
  isSexLinked,
  isTwoAlleleGene,
} from '../../../utils/genetics/model';

interface GeneRowProps {
  gene: Gene;
  genotype: Genotype;
  onChange: (genotype: Genotype) => void;
}

const ALLELE_INDICES = [0, 1] as const;

/**
 * One gene with a control per allele copy: a toggle chip for two-allele genes,
 * a compact select otherwise. Females show "W —" for the missing second Z.
 */
export function GeneRow({ gene, genotype, onChange }: GeneRowProps) {
  const sexLinked = isSexLinked(gene);
  const label = GENE_LABELS[gene];
  const setAllele = (index: 0 | 1, value: number) =>
    onChange(changeAllele(genotype, gene, index, value));

  return (
    <div className="gene">
      <span className="gene-label">
        {label}
        {sexLinked && (
          <span className="z-badge" title="Sex-linked: carried on the Z chromosome">
            Z
          </span>
        )}
      </span>
      {ALLELE_INDICES.map((index) => {
        if (sexLinked && index === 1 && genotype.sex === 'ZW') {
          return (
            <span key={index} className="w" title="Females have one Z and one W">
              W —
            </span>
          );
        }
        const value = sexLinked ? genotype.z[index]?.[gene] : genotype[gene][index];
        const ariaLabel = `${label} allele ${index + 1}`;

        if (isTwoAlleleGene(gene)) {
          return (
            <button
              key={index}
              type="button"
              className="allele-chip"
              aria-label={ariaLabel}
              aria-pressed={value === 1}
              title={ALLELES[gene][value ?? 0]}
              onClick={() => setAllele(index, value === 1 ? 0 : 1)}
            >
              {SHORT_ALLELES[gene][value ?? 0]}
            </button>
          );
        }
        return (
          <select
            key={index}
            aria-label={ariaLabel}
            title={ALLELES[gene][value ?? 0]}
            value={value}
            onChange={(event) => setAllele(index, Number(event.target.value))}
          >
            {SHORT_ALLELES[gene].map((alleleName, alleleValue) => (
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
