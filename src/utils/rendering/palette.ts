/**
 * Maps a phenotype, material and surface position to an RGB color (0-1 per channel).
 * Plumage colors are stylized approximations, not measured values.
 */
import type { Pattern, Phenotype } from '../../types/genetics';
import { Material, type MaterialId } from './materials';
import { mix, type Vec3 } from './vector';

interface Palette {
  body: Vec3;
  head: Vec3;
  /** Wing bars and checkering. */
  mark: Vec3;
  tail: Vec3;
  /** The two iridescent neck tones (lower and upper neck). */
  neckLower: Vec3;
  neckUpper: Vec3;
  /** Solid color when spread is expressed (the tail bar color spread over the bird). */
  spread: Vec3;
}

/** Matched to a reference photo: deep reddish chocolate, darkest on the head and markings. */
const BROWN: Palette = {
  body: [0.55, 0.32, 0.24],
  head: [0.43, 0.2, 0.15],
  mark: [0.36, 0.17, 0.13],
  tail: [0.4, 0.19, 0.14],
  neckLower: [0.38, 0.17, 0.14],
  neckUpper: [0.45, 0.22, 0.17],
  spread: [0.42, 0.19, 0.14],
};

const BLUE: Palette = {
  body: [0.63, 0.67, 0.72],
  head: [0.32, 0.38, 0.48],
  mark: [0.2, 0.24, 0.31],
  tail: [0.2, 0.24, 0.31],
  neckLower: [0.47, 0.32, 0.49],
  neckUpper: [0.22, 0.48, 0.39],
  spread: [0.23, 0.26, 0.3],
};

/** Matched to a reference photo: taupe head, maroon neck, warm tan shield with rust markings. */
const ASH_RED: Palette = {
  body: [0.82, 0.62, 0.45],
  head: [0.72, 0.6, 0.55],
  mark: [0.62, 0.36, 0.22],
  tail: [0.83, 0.8, 0.75],
  neckLower: [0.52, 0.27, 0.22],
  neckUpper: [0.6, 0.34, 0.24],
  spread: [0.7, 0.45, 0.32],
};

/** Indexed by major color allele: 0 = brown, 1 = blue, 2 = ash-red. */
const PALETTES: readonly [Palette, Palette, Palette] = [BROWN, BLUE, ASH_RED];

const EYE_ORANGE: Vec3 = [0.83, 0.42, 0.18];
const EYE_BLACK: Vec3 = [0.035, 0.04, 0.04];
const SKIN: Vec3 = [0.63, 0.27, 0.29];
const BEAK_AND_CLAWS: Vec3 = [0.2, 0.22, 0.23];
const CERE: Vec3 = [0.76, 0.78, 0.73];
const RECESSIVE_RED: Vec3 = [0.61, 0.27, 0.18];
const BLACK: Vec3 = [0, 0, 0];
/** Dilute lightens every color toward this warm cream. */
const DILUTE_TINT: Vec3 = [0.92, 0.83, 0.67];
const DILUTE_STRENGTH = 0.43;
const WING_SHADE = 0.055;

/** Hermite interpolation: 0 below `edge0`, 1 above `edge1`, smooth in between. */
function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

const WING_MATERIALS: readonly MaterialId[] = [Material.Main, Material.Black, Material.Bright];

/** Whether a point lies on the wing shield, where wing pattern is drawn. */
export function isWing([x, y, z]: Vec3, material: MaterialId): boolean {
  return (
    WING_MATERIALS.includes(material) && Math.abs(x) > 0.044 && z < 0.035 && y > 0.025 && y < 0.245
  );
}

/** Fixed colors that don't depend on genetics, or null for plumage. */
function fixedColor([x, y, z]: Vec3, material: MaterialId): Vec3 | null {
  switch (material) {
    case Material.EyeOrange:
      return EYE_ORANGE;
    case Material.EyeBlack:
      return EYE_BLACK;
    case Material.Skin:
      return SKIN;
    case Material.Dark: {
      const isClaw = y < 0.045;
      const isBeak = y > 0.31 && z > 0.13;
      return isClaw || isBeak ? BEAK_AND_CLAWS : null;
    }
    case Material.Bright: {
      const isCere = y > 0.3 && z > 0.133 && Math.abs(x) < 0.022;
      return isCere ? CERE : null;
    }
    default:
      return null;
  }
}

/** How strongly the mark color shows at a wing point (0 = body color, 1 = mark color). */
function wingPatternAmount([, y, z]: Vec3, pattern: Pattern): number {
  // Two diagonal bands across the wing shield.
  const barAxis = z + 0.4 * y;
  const bar = (offset: number) => 1 - smoothstep(0.01, 0.014, Math.abs(barAxis + offset));
  const bars = Math.max(bar(0.018), bar(0.072));
  // A grid of diamond-shaped checks.
  const checkWave = Math.sin((z + 0.5 * y) * 43 * Math.PI) * Math.sin(y * 47 * Math.PI);
  const checks = smoothstep(0.42, 0.48, Math.abs(checkWave));

  switch (pattern) {
    case 1: // bar
      return bars;
    case 2: // check
      return Math.max(bars, checks);
    case 3: // T-check: nearly solid dark wing
      return 0.86 + 0.14 * checks;
    default: // barless
      return 0;
  }
}

/** Neck iridescence: blends upper/lower neck tones, fading into the body at both ends. */
function neckColor(palette: Palette, y: number): Vec3 {
  const iridescence = mix(palette.neckLower, palette.neckUpper, smoothstep(0.23, 0.3, y));
  const neckWeight = smoothstep(0.14, 0.22, y) * (1 - smoothstep(0.3, 0.35, y));
  return mix(palette.body, iridescence, neckWeight);
}

function plumageColor(phenotype: Phenotype, material: MaterialId, point: Vec3): Vec3 {
  const palette = PALETTES[phenotype.color];
  const [, y, z] = point;

  // Recessive red and spread both produce a solid color that hides everything else.
  if (phenotype.red) return RECESSIVE_RED;
  if (phenotype.spread) return palette.spread;

  if (material === Material.Head || y > 0.315) return palette.head;
  if (material === Material.NeckGreen || material === Material.NeckPink)
    return neckColor(palette, y);
  if (z < -0.15) return material === Material.Black ? palette.tail : palette.body;
  if (isWing(point, material)) {
    return mix(palette.body, palette.mark, wingPatternAmount(point, phenotype.pattern));
  }
  if (material === Material.Black) return palette.tail;
  return palette.body;
}

export function pigment(phenotype: Phenotype, material: MaterialId, point: Vec3): Vec3 {
  const fixed = fixedColor(point, material);
  if (fixed) return fixed;

  let color = plumageColor(phenotype, material, point);
  if (isWing(point, material)) color = mix(color, BLACK, WING_SHADE);
  return phenotype.dilute ? mix(color, DILUTE_TINT, DILUTE_STRENGTH) : color;
}
