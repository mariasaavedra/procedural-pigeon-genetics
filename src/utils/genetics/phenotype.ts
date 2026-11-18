import type { Color, Genotype, Pattern, Phenotype, SlipperDose } from '../../types/genetics';
import { ALLELES } from './model';

// All name tables are indexed by major color: brown, blue, ash-red.
// Names follow the University of Utah pigeon genetics pages.

/** Dilute brown is "khaki", dilute blue is "dun", dilute ash-red is "yellow". */
const DILUTE_COLOR_NAMES = ['Khaki', 'Dun', 'Yellow'] as const;
/** Spread blue is traditionally called "black". */
const SPREAD_COLOR_NAMES = ['Spread brown', 'Black', 'Spread ash-red'] as const;
/** Dilute spread blue (dilute black) is "dun". */
const DILUTE_SPREAD_COLOR_NAMES = ['Spread khaki', 'Dun', 'Spread yellow'] as const;

function describeFeet(slipper: SlipperDose, grouse: boolean): string {
  // Slipper and grouse together produce the extreme form called "muff".
  if (slipper && grouse) return slipper === 2 ? 'Full muff' : 'Partial muff';
  if (grouse) return 'Grouse';
  if (slipper === 2) return 'Slipper';
  if (slipper === 1) return 'Partial slipper';
  return 'Clean feet';
}

type NameTraits = Pick<Phenotype, 'color' | 'pattern' | 'dilute' | 'red' | 'spread'>;

function describeName({ color, pattern, dilute, red, spread }: NameTraits): string {
  if (red) return dilute ? 'Recessive yellow' : 'Recessive red';
  if (spread) return dilute ? DILUTE_SPREAD_COLOR_NAMES[color] : SPREAD_COLOR_NAMES[color];
  const colorName = dilute ? DILUTE_COLOR_NAMES[color] : ALLELES.color[color];
  return `${colorName} ${ALLELES.pattern[pattern].toLowerCase()}`;
}

function describeMasking(red: boolean, spread: boolean): string {
  if (red) return 'Recessive red masks major color, spread and wing pattern.';
  if (spread) return 'Spread masks wing pattern. Hidden alleles remain inheritable.';
  return 'Major color and wing pattern are expressed.';
}

/**
 * Resolves the visible traits of a genotype:
 * - color, pattern: the most dominant allele wins (highest index).
 * - dilute (sex-linked, recessive): every Z must carry it, so females need only one copy.
 * - spread: dominant; masks wing pattern.
 * - recessive red, crest, grouse: recessive; need two copies. Red masks color, spread and pattern.
 * - slipper: incompletely dominant; the dose (0-2) matters.
 *
 * Masked alleles are still reported (e.g. `pattern`) because they remain inheritable.
 */
export function resolvePhenotype(genotype: Genotype): Phenotype {
  const color = Math.max(...genotype.z.map((z) => z.color)) as Color;
  const pattern = Math.max(...genotype.pattern) as Pattern;
  const dilute = genotype.z.every((z) => z.dilute === 1);
  const red = genotype.red.every((allele) => allele === 1);
  const spread = genotype.spread.includes(1);
  const crest = genotype.crest.every((allele) => allele === 1);
  const slipper = (genotype.slipper[0] + genotype.slipper[1]) as SlipperDose;
  const grouse = genotype.grouse.every((allele) => allele === 1);

  return {
    color,
    pattern,
    dilute,
    red,
    spread,
    crest,
    slipper,
    grouse,
    feet: describeFeet(slipper, grouse),
    name: describeName({ color, pattern, dilute, red, spread }),
    mask: describeMasking(red, spread),
  };
}

/** Short trait labels shown as chips under the preview. */
export function describeTraits(phenotype: Phenotype): string[] {
  const { red, spread } = phenotype;
  return [
    red ? 'Recessive red expressed' : ALLELES.color[phenotype.color],
    red || spread ? 'Solid plumage' : ALLELES.pattern[phenotype.pattern],
    phenotype.dilute ? 'Dilute' : 'Full pigment',
    phenotype.crest ? 'Crest' : 'No crest',
    phenotype.feet,
  ];
}
