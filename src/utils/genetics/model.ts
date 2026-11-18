/**
 * Genotype construction and editing helpers.
 * Domain types live in types/genetics.ts.
 */
import type {
  AutosomalGenes,
  Binary,
  Color,
  Gene,
  Genotype,
  Pair,
  Pattern,
  PiebaldAllele,
  Sex,
  SexLinkedGene,
  ZChromosome,
} from '../../types/genetics';

/** How the editor groups genes. Every gene appears exactly once. */
export const GENE_GROUPS: readonly { title: string; genes: readonly Gene[] }[] = [
  { title: 'Color', genes: ['color', 'dilute', 'red', 'spread'] },
  { title: 'Pattern', genes: ['pattern'] },
  { title: 'Feathers', genes: ['crest', 'slipper', 'grouse'] },
  { title: 'White & eyes', genes: ['piebald', 'albino', 'eye'] },
];

/** Display names for each allele, indexed by allele value. */
export const ALLELES = {
  color: ['Brown', 'Blue', 'Ash-red'],
  dilute: ['Normal', 'Dilute'],
  pattern: ['Barless', 'Bar', 'Check', 'T-check'],
  spread: ['Not spread', 'Spread'],
  red: ['Not recessive red', 'Recessive red'],
  crest: ['No crest', 'Crest'],
  slipper: ['No slipper', 'Slipper'],
  grouse: ['No grouse', 'Grouse'],
  piebald: ['None', 'Bib', 'Helmet', 'Whiteneck', 'Baldhead', 'Recessive white'],
  eye: ['Orange', 'Pearl'],
  albino: ['Not albino', 'Albino'],
} as const;

/** Compact allele names for the editor. "–" is the wild-type allele of a two-allele gene. */
export const SHORT_ALLELES: Record<Gene, readonly string[]> = {
  color: ALLELES.color,
  dilute: ['–', 'Dilute'],
  pattern: ALLELES.pattern,
  spread: ['–', 'Spread'],
  red: ['–', 'Red'],
  crest: ['–', 'Crest'],
  slipper: ['–', 'Slipper'],
  grouse: ['–', 'Grouse'],
  piebald: ['None', 'Bib', 'Helmet', 'Whiteneck', 'Baldhead', 'Rec. white'],
  eye: ALLELES.eye,
  albino: ['–', 'Albino'],
};

/** Genes with exactly two alleles; the editor shows them as toggle chips. */
export function isTwoAlleleGene(gene: Gene): boolean {
  return ALLELES[gene].length === 2;
}

export const GENE_LABELS: Record<Gene, string> = {
  color: 'Major color',
  dilute: 'Dilute',
  pattern: 'Wing pattern',
  spread: 'Spread',
  red: 'Recessive red',
  crest: 'Crest',
  slipper: 'Slipper',
  grouse: 'Grouse',
  piebald: 'Piebald (EDNRB2)',
  eye: 'Eye color',
  albino: 'Albino',
};

export function isSexLinked(gene: Gene): gene is SexLinkedGene {
  return gene === 'color' || gene === 'dilute';
}

/** Combines autosomal genes with the right number of Z chromosomes for the given sex. */
export function withSexChromosomes(
  autosomal: AutosomalGenes,
  sex: Sex,
  firstZ: ZChromosome,
  secondZ: ZChromosome,
): Genotype {
  return sex === 'ZZ'
    ? { ...autosomal, sex, z: [firstZ, secondZ] }
    : { ...autosomal, sex, z: [firstZ] };
}

/** A blue bar pigeon with no variant alleles. */
export function wildType(sex: Sex = 'ZZ'): Genotype {
  const z: ZChromosome = { color: 1, dilute: 0 };
  const autosomal: AutosomalGenes = {
    pattern: [1, 1],
    spread: [0, 0],
    red: [0, 0],
    crest: [0, 0],
    slipper: [0, 0],
    grouse: [0, 0],
    piebald: [0, 0],
    eye: [0, 0],
    albino: [0, 0],
  };
  return withSexChromosomes(autosomal, sex, z, { ...z });
}

/**
 * Switches sex. A new male gets a copy of the existing Z as his second Z;
 * a new female keeps only the first Z.
 */
export function changeSex(genotype: Genotype, sex: Sex): Genotype {
  const [firstZ, secondZ = { ...firstZ }] = genotype.z;
  return withSexChromosomes(genotype, sex, firstZ, secondZ);
}

function replaceAt<T>(pair: Pair<T>, index: 0 | 1, value: T): Pair<T> {
  return index === 0 ? [value, pair[1]] : [pair[0], value];
}

function changeSexLinkedAllele(
  genotype: Genotype,
  gene: SexLinkedGene,
  index: 0 | 1,
  value: number,
): Genotype {
  const update = (z: ZChromosome): ZChromosome =>
    gene === 'color' ? { ...z, color: value as Color } : { ...z, dilute: value as Binary };

  if (genotype.sex === 'ZW') {
    if (index === 1) throw new RangeError('W has no allele');
    return { ...genotype, z: [update(genotype.z[0])] };
  }
  return { ...genotype, z: replaceAt(genotype.z, index, update(genotype.z[index])) };
}

/** Returns a copy of the genotype with one allele replaced. Never mutates the input. */
export function changeAllele(
  genotype: Genotype,
  gene: Gene,
  index: 0 | 1,
  value: number,
): Genotype {
  if (!Number.isInteger(value) || value < 0 || value >= ALLELES[gene].length) {
    throw new RangeError('Invalid allele');
  }
  if (isSexLinked(gene)) return changeSexLinkedAllele(genotype, gene, index, value);
  if (gene === 'pattern') {
    return { ...genotype, pattern: replaceAt(genotype.pattern, index, value as Pattern) };
  }
  if (gene === 'piebald') {
    return { ...genotype, piebald: replaceAt(genotype.piebald, index, value as PiebaldAllele) };
  }
  return { ...genotype, [gene]: replaceAt(genotype[gene], index, value as Binary) };
}
