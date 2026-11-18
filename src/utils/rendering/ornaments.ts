/**
 * Procedural feathers added to the base model: the head crest and foot feathering.
 * Coordinates are in model units (the bird is roughly 0.4 units tall, +y up, +z forward).
 */
import type { Phenotype } from '../../types/genetics';
import { Material, type MaterialId } from './materials';
import { triangle, type Triangle } from './mesh';
import { add, cross, normalize, scale, subtract, type Vec3 } from './vector';

/** How far along the feather (from base to tip) its widest point sits. */
const FEATHER_WIDEST_POINT = 0.42;
/** Height of the feather's center ridge relative to its half-width. */
const FEATHER_RIDGE_HEIGHT = 0.45;

/** A feather as a 4-triangle diamond with a raised center ridge. */
function feather(base: Vec3, tip: Vec3, halfWidth: number, material: MaterialId): Triangle[] {
  const direction = subtract(tip, base);
  const side = scale(normalize(cross(direction, [0, 1, 0.1])), halfWidth);
  const widest = add(base, scale(direction, FEATHER_WIDEST_POINT));
  const left = add(widest, side);
  const right = subtract(widest, side);
  const ridge = add(widest, [0, halfWidth * FEATHER_RIDGE_HEIGHT, 0]);
  return [
    triangle(base, left, ridge, material),
    triangle(base, ridge, right, material),
    triangle(left, tip, ridge, material),
    triangle(ridge, tip, right, material),
  ];
}

const CREST_FEATHER_COUNT = 9;

/** A fan of feathers on the back of the head, tallest in the middle. */
function crestFeathers(): Triangle[] {
  const half = (CREST_FEATHER_COUNT - 1) / 2;
  const feathers: Triangle[] = [];
  for (let i = 0; i < CREST_FEATHER_COUNT; i++) {
    const offset = (i - half) / half; // -1 (one side) .. 1 (other side)
    const spread = Math.abs(offset);
    const base: Vec3 = [offset * 0.022, 0.331 + 0.006 * (1 - offset * offset), 0.082];
    const tip: Vec3 = [offset * 0.034, 0.393 - 0.016 * spread, 0.06 - 0.009 * spread];
    feathers.push(...feather(base, tip, 0.009, Material.Head));
  }
  return feathers;
}

const FOOT_X = 0.047;
const FOOT_FAN_ANGLE = 1.2;

/** Feather count, length and width per foot for each slipper/grouse combination. */
function footFeatherShape({ slipper, grouse }: Phenotype) {
  if (slipper && grouse) return { count: 12, length: 0.055 + slipper * 0.019, halfWidth: 0.012 };
  if (slipper) return { count: 5 + slipper * 2, length: 0.022 + slipper * 0.012, halfWidth: 0.007 };
  return { count: 5, length: 0.035, halfWidth: 0.007 };
}

/** A fan of feathers on each foot. Grouse raises the feathers up the leg. */
function footFeathers(phenotype: Phenotype): Triangle[] {
  const { count, length, halfWidth } = footFeatherShape(phenotype);
  const baseHeight = 0.025 + (phenotype.grouse ? 0.012 : 0);
  const feathers: Triangle[] = [];
  for (const side of [-1, 1]) {
    const x = side * FOOT_X;
    for (let i = 0; i < count; i++) {
      const angle = -FOOT_FAN_ANGLE + (2 * FOOT_FAN_ANGLE * i) / (count - 1);
      const base: Vec3 = [x, baseHeight, 0.012];
      const tip: Vec3 = [
        x + side * Math.cos(angle) * length,
        0.001,
        0.012 + Math.sin(angle) * length,
      ];
      feathers.push(...feather(base, tip, halfWidth, Material.FootFeathers));
    }
  }
  return feathers;
}

export function ornaments(phenotype: Phenotype): Triangle[] {
  return [
    ...(phenotype.crest ? crestFeathers() : []),
    ...(phenotype.slipper || phenotype.grouse ? footFeathers(phenotype) : []),
  ];
}
