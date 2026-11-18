/**
 * Random genotype generation and Mendelian crosses.
 *
 * IMPORTANT: the order of `random()` calls in this file defines what each seed
 * produces. Reordering calls changes every seeded specimen, so keep it stable.
 */
import type {
  Binary,
  Color,
  Genotype,
  Pair,
  Pattern,
  PiebaldAllele,
  Sex,
  ZChromosome,
} from '../../types/genetics';
import { chance, pick, weightedIndex, type Random } from './random';

const COLORS: readonly Color[] = [0, 1, 2];
const PATTERNS: readonly Pattern[] = [0, 1, 2, 3];

/** Probability that a randomly generated Z chromosome carries 'dilute'. */
const DILUTE_FREQUENCY = 0.4;
/** Probability that a randomly generated two-allele autosomal gene copy is the variant. */
const VARIANT_FREQUENCY = 0.43;

/**
 * Relative frequency of each piebald allele in random birds (none, bib, helmet,
 * whiteneck, baldhead, recessive white). Most random birds carry no piebald allele.
 */
const PIEBALD_WEIGHTS = [70, 6, 6, 6, 6, 6];
/** Probability that a random eye color allele is pearl. */
const PEARL_FREQUENCY = 0.3;
/** Probability that a random allele is albino; kept low so albino birds are rare. */
const ALBINO_FREQUENCY = 0.1;

/**
 * Chance that color and dilute are separated by crossing over in the sire.
 * The Utah reference only says these Z-linked genes are linked (< 50%);
 * 40% is this app's modeling assumption.
 */
export const RECOMBINATION_RATE = 0.4;

const randomSex = (random: Random): Sex => (chance(0.5, random) ? 'ZZ' : 'ZW');
const randomBit = (probability: number, random: Random): Binary =>
  chance(probability, random) ? 1 : 0;

function randomZChromosome(random: Random): ZChromosome {
  return { color: pick(COLORS, random), dilute: randomBit(DILUTE_FREQUENCY, random) };
}

function randomBinaryPair(random: Random): Pair<Binary> {
  return [randomBit(VARIANT_FREQUENCY, random), randomBit(VARIANT_FREQUENCY, random)];
}

function randomPiebaldAllele(random: Random): PiebaldAllele {
  return weightedIndex(PIEBALD_WEIGHTS, random) as PiebaldAllele;
}

export function randomGenotype(random: Random, sex: Sex = randomSex(random)): Genotype {
  const autosomal = {
    pattern: [pick(PATTERNS, random), pick(PATTERNS, random)] as Pair<Pattern>,
    spread: randomBinaryPair(random),
    red: randomBinaryPair(random),
    crest: randomBinaryPair(random),
    slipper: randomBinaryPair(random),
    grouse: randomBinaryPair(random),
  };
  // Females draw only one Z, so the number of random() calls depends on sex.
  const firstZ = randomZChromosome(random);
  const secondZ = sex === 'ZZ' ? randomZChromosome(random) : null;
  // Genes added later are drawn last, so existing seeds keep all earlier traits.
  const piebald: Pair<PiebaldAllele> = [randomPiebaldAllele(random), randomPiebaldAllele(random)];
  const eye: Pair<Binary> = [
    randomBit(PEARL_FREQUENCY, random),
    randomBit(PEARL_FREQUENCY, random),
  ];
  const albino: Pair<Binary> = [
    randomBit(ALBINO_FREQUENCY, random),
    randomBit(ALBINO_FREQUENCY, random),
  ];

  const genes = { ...autosomal, piebald, eye, albino };
  if (secondZ) return { ...genes, sex: 'ZZ', z: [firstZ, secondZ] };
  return { ...genes, sex: 'ZW', z: [firstZ] };
}

/** One allele from each parent, chosen at random (independent assortment). */
function inheritPair<T>(fromSire: Pair<T>, fromDam: Pair<T>, random: Random): Pair<T> {
  return [pick(fromSire, random), pick(fromDam, random)];
}

/**
 * Breeds one offspring from a male (ZZ) sire and a female (ZW) dam.
 *
 * Sex-linked inheritance:
 * - Every chick gets one Z from the sire. Color and dilute normally travel
 *   together on that Z, but may recombine at {@link RECOMBINATION_RATE}.
 * - Sons also get an exact copy of the dam's Z; daughters get her W instead.
 */
export function cross(sire: Genotype, dam: Genotype, random: Random): Genotype {
  if (sire.sex !== 'ZZ' || dam.sex !== 'ZW') throw new Error('Expected ZZ sire and ZW dam');

  const sex = randomSex(random);
  const colorStrand = chance(0.5, random) ? 0 : 1;
  const diluteStrand = chance(RECOMBINATION_RATE, random) ? 1 - colorStrand : colorStrand;
  const paternalZ: ZChromosome = {
    color: sire.z[colorStrand].color,
    dilute: sire.z[diluteStrand].dilute,
  };

  const autosomal = {
    pattern: inheritPair(sire.pattern, dam.pattern, random),
    spread: inheritPair(sire.spread, dam.spread, random),
    red: inheritPair(sire.red, dam.red, random),
    crest: inheritPair(sire.crest, dam.crest, random),
    slipper: inheritPair(sire.slipper, dam.slipper, random),
    grouse: inheritPair(sire.grouse, dam.grouse, random),
    piebald: inheritPair(sire.piebald, dam.piebald, random),
    eye: inheritPair(sire.eye, dam.eye, random),
    albino: inheritPair(sire.albino, dam.albino, random),
  };

  if (sex === 'ZZ') return { ...autosomal, sex, z: [paternalZ, { ...dam.z[0] }] };
  return { ...autosomal, sex, z: [paternalZ] };
}
