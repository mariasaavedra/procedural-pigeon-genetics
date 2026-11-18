/**
 * Material IDs stored per triangle in `public/models/pigeon-standing.f32`.
 *
 * IDs 0-9 are the material indices of the source model (`pigeon.glb`).
 * The extraction script (`scripts/extract-model.py`) re-tags the head mesh as
 * {@link Material.Head}, and the procedural ornaments add {@link Material.FootFeathers}.
 */
export const Material = {
  /** "Pigeon Main": body, wings. */
  Main: 0,
  /** "Pigeon Dark": beak and claws. */
  Dark: 1,
  /** "Pigeon Eye Orange": iris. */
  EyeOrange: 2,
  /** "Pigeon Neck Green": iridescent neck. */
  NeckGreen: 3,
  /** "Pigeon Pink Neck": iridescent neck. */
  NeckPink: 4,
  /** "Pigeon Skin": legs and feet. */
  Skin: 5,
  /** "Pigeon Black": tail and wing tips. */
  Black: 6,
  /** "Pigeon Bright": cere (above the beak) and parts of the wing. */
  Bright: 7,
  /** "Pigeon Eye Black": pupil. Rendered unlit. */
  EyeBlack: 8,
  /** Head mesh and crest feathers. */
  Head: 10,
  /** Procedural slipper/grouse feathers. */
  FootFeathers: 11,
} as const;

export type MaterialId = number;
