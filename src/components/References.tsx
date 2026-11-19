import { useId } from 'react';

interface Reference {
  citation: string;
  url: string;
  /** What the app takes from this source. */
  supports: string;
}

/** Sources behind the genotype editor's genes, alleles and dominance rules. */
const REFERENCES: readonly Reference[] = [
  {
    citation: 'University of Utah — Pigeon Breeding: Genetics at Work',
    url: 'https://learn.genetics.utah.edu/content/pigeons/',
    supports: 'allele names, dominance, Z-linkage of color and dilute, eye-color masking',
  },
  {
    citation: 'Domyan et al. 2014, Current Biology 24:459–464',
    url: 'https://doi.org/10.1016/j.cub.2014.01.020',
    supports: 'major color (TYRP1) and recessive red (SOX10)',
  },
  {
    citation: 'Vickrey et al. 2018, eLife 7:e34803',
    url: 'https://doi.org/10.7554/eLife.34803',
    supports: 'wing pattern series: barless, bar, check, T-check (NDP)',
  },
  {
    citation: 'Shapiro et al. 2013, Science 339:1063–1067',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23371554/',
    supports: 'head crest (EPHB2)',
  },
  {
    citation: 'Domyan et al. 2016, eLife 5:e12115',
    url: 'https://doi.org/10.7554/eLife.12115',
    supports: 'slipper and grouse foot feathering (PITX1, TBX5)',
  },
  {
    citation: 'Maclary et al. 2021, Molecular Biology and Evolution 38(12)',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC8662629/',
    supports: 'pearl eyes (SLC2A11B) and bull eyes (EDNRB2)',
  },
  {
    citation: 'Maclary et al. 2023, PLoS Genetics',
    url: 'https://www.ncbi.nlm.nih.gov/pmc/articles/PMC10588866/',
    supports: 'piebald alleles and recessive white (EDNRB2)',
  },
];

/** The sources for the editor's gene decisions, shown under the 3D viewer. */
export function References({ className }: { className?: string }) {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      className={`references-section${className ? ` ${className}` : ''}`}
    >
      <h2 id={headingId} className="references-heading">
        References
      </h2>
      <ol className="references">
        {REFERENCES.map((reference) => (
          <li key={reference.url}>
            <a href={reference.url}>{reference.citation}</a> — {reference.supports}.
          </li>
        ))}
      </ol>
    </section>
  );
}
