import type {
  BodyRegion,
  Color,
  EyeColor,
  Genotype,
  Pair,
  Pattern,
  Phenotype,
  PiebaldAllele,
  SlipperDose,
} from '../../types/genetics';
import { ALLELES } from './model';

// All name tables are indexed by major color: brown, blue, ash-red.
// Names follow the University of Utah pigeon genetics pages.

/** Dilute brown is "khaki", dilute blue is "dun", dilute ash-red is "yellow". */
const DILUTE_COLOR_NAMES = ['Khaki', 'Dun', 'Yellow'] as const;
/** Spread blue is traditionally called "black". */
const SPREAD_COLOR_NAMES = ['Spread brown', 'Black', 'Spread ash-red'] as const;
/** Dilute spread blue (dilute black) is "dun". */
const DILUTE_SPREAD_COLOR_NAMES = ['Spread khaki', 'Dun', 'Spread yellow'] as const;

/**
 * White regions for each piebald allele (Maclary et al. 2023, PLoS Genetics):
 * (Region 'bib' is the front of the neck, so whole-neck markings include it.)
 * - Bib (A42E): white belly and flights, U-shaped bib on the neck; colored head.
 * - Helmet (R290C): white neck, body and flights; colored head and tail.
 * - Whiteneck (noncoding variant): white neck and breast.
 * - Baldhead (duplication): white head and flights.
 */
const PIEBALD_REGIONS: Record<Exclude<PiebaldAllele, 0 | 5>, readonly BodyRegion[]> = {
  1: ['bib', 'belly', 'flights'],
  2: ['neck', 'bib', 'breast', 'belly', 'back', 'flights'],
  3: ['neck', 'bib', 'breast'],
  4: ['head', 'flights'],
};

const ALL_REGIONS: readonly BodyRegion[] = [
  'head',
  'neck',
  'bib',
  'breast',
  'belly',
  'back',
  'wingShield',
  'flights',
  'tail',
];

const RECESSIVE_WHITE: PiebaldAllele = 5;

interface WhiteMarking {
  regions: readonly BodyRegion[];
  /** Name of the expressed marking, or null for a solid bird. */
  name: string | null;
  allWhite: boolean;
}

/**
 * - Recessive white (E256K) needs two copies; the bird is entirely white.
 * - Other piebald alleles are treated as dominant, and two different ones combine.
 *   The paper does not settle dominance between them; this is the app's assumption.
 * - With one recessive white copy, the other allele's pattern (if any) shows.
 *   Breeders report Gazzi (R290C) is dominant to recessive white.
 */
function resolveWhite(piebald: Pair<PiebaldAllele>): WhiteMarking {
  if (piebald.every((allele) => allele === RECESSIVE_WHITE)) {
    return { regions: ALL_REGIONS, name: 'Recessive white', allWhite: true };
  }
  const expressed = [...new Set(piebald)].filter(
    (allele): allele is Exclude<PiebaldAllele, 0 | 5> => allele !== 0 && allele !== RECESSIVE_WHITE,
  );
  if (expressed.length === 0) return { regions: [], name: null, allWhite: false };
  return {
    regions: [...new Set(expressed.flatMap((allele) => PIEBALD_REGIONS[allele]))],
    name: expressed.map((allele) => ALLELES.piebald[allele]).join(' + '),
    allWhite: false,
  };
}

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

/**
 * Eye color epistasis (Utah): albino > bull > pearl/orange.
 * Bull eyes come with recessive white plumage. Orange is dominant to pearl.
 */
function resolveEyeColor(genotype: Genotype, albino: boolean, recessiveWhite: boolean): EyeColor {
  if (albino) return 'albino';
  if (recessiveWhite) return 'bull';
  return genotype.eye.every((allele) => allele === 1) ? 'pearl' : 'orange';
}

const EYE_COLOR_NAMES: Record<EyeColor, string> = {
  orange: 'Orange eyes',
  pearl: 'Pearl eyes',
  bull: 'Bull eyes',
  albino: 'Pink albino eyes',
};

function describeMasking(
  red: boolean,
  spread: boolean,
  allWhite: boolean,
  albino: boolean,
): string {
  if (albino) {
    return 'Albino makes no pigment and masks every color gene. Hidden alleles remain inheritable.';
  }
  if (allWhite) return 'Recessive white masks all pigment. Hidden alleles remain inheritable.';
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
 * - piebald: see {@link resolveWhite}. Recessive white masks everything else.
 * - albino: recessive (an app assumption); no pigment anywhere, masks everything.
 * - eye color: see {@link resolveEyeColor}.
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
  const white = resolveWhite(genotype.piebald);
  const albino = genotype.albino.every((allele) => allele === 1);

  return {
    color,
    pattern,
    dilute,
    red,
    spread,
    crest,
    slipper,
    grouse,
    whiteRegions: albino ? ALL_REGIONS : white.regions,
    eyeColor: resolveEyeColor(genotype, albino, white.allWhite),
    albino,
    piebald: white.name,
    feet: describeFeet(slipper, grouse),
    name: albino
      ? 'Albino'
      : white.allWhite
        ? 'Recessive white'
        : describeName({ color, pattern, dilute, red, spread }),
    mask: describeMasking(red, spread, white.allWhite, albino),
  };
}

/** Short trait labels shown as chips under the preview. */
export function describeTraits(phenotype: Phenotype): string[] {
  const { red, spread, eyeColor } = phenotype;
  const eyes = EYE_COLOR_NAMES[eyeColor];
  const crest = phenotype.crest ? 'Crest' : 'No crest';
  if (phenotype.albino) return ['Albino', eyes, crest, phenotype.feet];
  if (eyeColor === 'bull') return ['All white', eyes, crest, phenotype.feet];
  return [
    red ? 'Recessive red expressed' : ALLELES.color[phenotype.color],
    red || spread ? 'Solid plumage' : ALLELES.pattern[phenotype.pattern],
    phenotype.dilute ? 'Dilute' : 'Full pigment',
    phenotype.piebald ? `${phenotype.piebald} piebald` : 'No piebald',
    eyes,
    crest,
    phenotype.feet,
  ];
}
