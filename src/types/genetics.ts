/**
 * Genetics domain types.
 *
 * Allele values are indices into `ALLELES` (utils/genetics/model.ts). For genes
 * with simple dominance the dominance order matches the index order, so the
 * expressed allele is simply the highest index present.
 *
 * Reference: University of Utah, "Pigeon Breeding: Genetics at Work".
 */

/** Sex chromosomes: males are ZZ, females are ZW. */
export type Sex = 'ZZ' | 'ZW';

/** Major color. 0 = brown, 1 = blue (wild type), 2 = ash-red. Ash-red > blue > brown. */
export type Color = 0 | 1 | 2;

/** Wing pattern. 0 = barless, 1 = bar (wild type), 2 = check, 3 = T-check. T-check > check > bar > barless. */
export type Pattern = 0 | 1 | 2 | 3;

/** Two-allele genes. 0 = wild type, 1 = variant. */
export type Binary = 0 | 1;

/**
 * Piebald (EDNRB2) allelic series, after Maclary et al. 2023 (PLoS Genetics).
 * 0 = none (wild type), 1 = bib (A42E), 2 = helmet (R290C), 3 = whiteneck (noncoding variant),
 * 4 = baldhead (duplication), 5 = recessive white (E256K).
 */
export type PiebaldAllele = 0 | 1 | 2 | 3 | 4 | 5;

/** Body regions that piebald alleles can turn white. */
export type BodyRegion =
  'head' | 'neck' | 'bib' | 'breast' | 'belly' | 'back' | 'wingShield' | 'flights' | 'tail';

/** The two copies of a gene, one inherited from each parent. */
export type Pair<T> = readonly [T, T];

/** Alleles carried on a Z chromosome. The W chromosome carries neither gene. */
export interface ZChromosome {
  readonly color: Color;
  readonly dilute: Binary;
}

export interface AutosomalGenes {
  readonly pattern: Pair<Pattern>;
  readonly spread: Pair<Binary>;
  readonly red: Pair<Binary>;
  readonly crest: Pair<Binary>;
  readonly slipper: Pair<Binary>;
  readonly grouse: Pair<Binary>;
  readonly piebald: Pair<PiebaldAllele>;
  /** Iris: 0 = orange (wild type), 1 = pearl. Orange is dominant to pearl. */
  readonly eye: Pair<Binary>;
  /** 0 = not albino, 1 = albino (recessive; an app assumption). */
  readonly albino: Pair<Binary>;
}

interface MaleSexChromosomes {
  readonly sex: 'ZZ';
  readonly z: Pair<ZChromosome>;
}

interface FemaleSexChromosomes {
  readonly sex: 'ZW';
  readonly z: readonly [ZChromosome];
}

export type Genotype = AutosomalGenes & (MaleSexChromosomes | FemaleSexChromosomes);

export type AutosomalGene = keyof AutosomalGenes;
/** Genes carried on the Z chromosome (sex-linked). */
export type SexLinkedGene = keyof ZChromosome;
export type Gene = AutosomalGene | SexLinkedGene;

/**
 * Visible eye color. Albino is epistatic to bull, which is epistatic to pearl and orange.
 * - orange: orange pigment (wild type); pearl: shiny white pigment;
 * - bull: transparent iris, dark from the back of the eye; albino: no pigment, pink from blood vessels.
 */
export type EyeColor = 'orange' | 'pearl' | 'bull' | 'albino';

/** Number of 'slipper' alleles. Slipper is incompletely dominant, so each dose looks different. */
export type SlipperDose = 0 | 1 | 2;

/** The visible traits of a pigeon, resolved from its genotype. */
export interface Phenotype {
  color: Color;
  pattern: Pattern;
  dilute: boolean;
  red: boolean;
  spread: boolean;
  crest: boolean;
  slipper: SlipperDose;
  grouse: boolean;
  /** Regions painted white. All regions for recessive white and albino. */
  whiteRegions: readonly BodyRegion[];
  eyeColor: EyeColor;
  albino: boolean;
  /** Display name of the expressed piebald pattern, or null when the bird is solid. */
  piebald: string | null;
  feet: string;
  name: string;
  mask: string;
}
