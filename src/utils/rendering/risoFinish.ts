/**
 * A risograph-inspired finishing pass: a soft ground shadow, one smooth
 * light-to-shadow gradient across the whole bird, and fixed paper grain.
 *
 * The bird is painted on its own transparent layer first, so the gradient and
 * grain can be masked to its silhouette and never touch the background.
 */
import { seededRandom } from '../genetics/random';

/** Overall strength of the gradient + grain overlay (0 = off). */
const OVERLAY_STRENGTH = 0.6;
/** Gradient across the bird's bounding box, top-left to bottom-right. Mid-gray is neutral in soft-light. */
const GRADIENT_STOPS: [offset: number, color: string][] = [
  [0, 'rgb(255, 238, 214)'], // warm highlight
  [0.45, 'rgb(128, 128, 128)'], // neutral
  [1, 'rgb(52, 62, 104)'], // cool shadow
];

const GRAIN_TILE_SIZE = 128;
const GRAIN_SEED = 7;
/** Share of tile pixels that get a speck. */
const GRAIN_DENSITY = 0.22;
/** Max speck opacity. Light specks read as missed ink, dark ones as ink texture. */
const GRAIN_ALPHA = 0.55;

/** Ground shadow radius in model units, and its vertical squash. */
const SHADOW_RADIUS = 0.11;
const SHADOW_SQUASH = 0.26;
const SHADOW_ALPHA = 0.03;

/** Soft drop shadow around the bird's silhouette, in model units (scaled to pixels). */
const DROP_SHADOW_COLOR = 'rgba(48, 42, 34, 0.2)';
const DROP_SHADOW_BLUR = 0.0;
const DROP_SHADOW_OFFSET_X = 0.0025;
const DROP_SHADOW_OFFSET_Y = 0.0025;

export interface ScreenBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

export interface GroundShadow {
  x: number;
  y: number;
  pixelsPerUnit: number;
}

let grainTile: HTMLCanvasElement | null = null;

/** A deterministic tile of light and dark specks, created once and reused. */
function getGrainTile(): HTMLCanvasElement {
  if (grainTile) return grainTile;
  const tile = document.createElement('canvas');
  tile.width = GRAIN_TILE_SIZE;
  tile.height = GRAIN_TILE_SIZE;
  const context = tile.getContext('2d');
  if (!context) return tile;

  const image = context.createImageData(GRAIN_TILE_SIZE, GRAIN_TILE_SIZE);
  const random = seededRandom(GRAIN_SEED);
  for (let i = 0; i < image.data.length; i += 4) {
    if (random() > GRAIN_DENSITY) continue;
    const channel = random() < 0.5 ? 255 : 0;
    image.data[i] = channel;
    image.data[i + 1] = channel;
    image.data[i + 2] = channel;
    image.data[i + 3] = Math.round(random() * GRAIN_ALPHA * 255);
  }
  context.putImageData(image, 0, 0);
  grainTile = tile;
  return tile;
}

export function drawGroundShadow(context: CanvasRenderingContext2D, shadow: GroundShadow) {
  const radius = SHADOW_RADIUS * shadow.pixelsPerUnit;
  context.save();
  context.translate(shadow.x, shadow.y);
  context.scale(1, SHADOW_SQUASH);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius);
  gradient.addColorStop(0, `rgba(40, 46, 38, ${SHADOW_ALPHA})`);
  gradient.addColorStop(1, 'rgba(40, 46, 38, 0)');
  context.fillStyle = gradient;
  context.fillRect(-radius, -radius, radius * 2, radius * 2);
  context.restore();
}

/** Draws the bird layer onto `target` with a soft drop shadow that lifts it off the background. */
export function drawBirdWithShadow(
  target: CanvasRenderingContext2D,
  birdLayer: HTMLCanvasElement,
  pixelsPerUnit: number,
) {
  target.save();
  target.shadowColor = DROP_SHADOW_COLOR;
  target.shadowBlur = DROP_SHADOW_BLUR * pixelsPerUnit;
  target.shadowOffsetX = DROP_SHADOW_OFFSET_X * pixelsPerUnit;
  target.shadowOffsetY = DROP_SHADOW_OFFSET_Y * pixelsPerUnit;
  target.drawImage(birdLayer, 0, 0);
  target.restore();
}

/**
 * Builds the gradient + grain overlay on `overlay`, masks it to the bird on
 * `birdLayer`, and blends it onto `target` (which already shows the bird).
 */
export function applyRisoOverlay(
  target: CanvasRenderingContext2D,
  birdLayer: HTMLCanvasElement,
  overlay: HTMLCanvasElement,
  bounds: ScreenBounds,
) {
  const context = overlay.getContext('2d');
  if (!context) return;
  const { width, height } = overlay;

  context.globalCompositeOperation = 'source-over';
  context.clearRect(0, 0, width, height);

  const gradient = context.createLinearGradient(bounds.minX, bounds.minY, bounds.maxX, bounds.maxY);
  for (const [offset, color] of GRADIENT_STOPS) gradient.addColorStop(offset, color);
  context.fillStyle = gradient;
  context.fillRect(0, 0, width, height);

  const grain = context.createPattern(getGrainTile(), 'repeat');
  if (grain) {
    context.fillStyle = grain;
    context.fillRect(0, 0, width, height);
  }

  // Keep the overlay only where the bird was painted.
  context.globalCompositeOperation = 'destination-in';
  context.drawImage(birdLayer, 0, 0);

  target.save();
  target.globalAlpha = OVERLAY_STRENGTH;
  target.globalCompositeOperation = 'soft-light';
  // Older browsers ignore unsupported blend modes; multiply at lower strength is a safe fallback.
  if (target.globalCompositeOperation !== 'soft-light') {
    target.globalCompositeOperation = 'multiply';
    target.globalAlpha = OVERLAY_STRENGTH / 3;
  }
  target.drawImage(overlay, 0, 0);
  target.restore();
}
