/**
 * A small software renderer that draws the pigeon onto a 2D canvas using
 * flat-shaded triangles sorted back to front (painter's algorithm).
 */
import type { Phenotype } from '../../types/genetics';
import { Material } from './materials';
import type { Triangle } from './mesh';
import { ornaments } from './ornaments';
import { isWing, pigment } from './palette';
import { add, centroid, scale, type Vec3 } from './vector';

export interface Camera {
  /** Rotation around the vertical axis, in radians. */
  yaw: number;
  /** Tilt up/down, in radians. */
  pitch: number;
}

/** Three-quarter view from slightly above. */
export const DEFAULT_CAMERA: Camera = { yaw: 1.05, pitch: 0.1 };

/** Preset orientations. The model faces +z, so yaw 0 looks at the beak head-on. */
export const CAMERA_VIEWS = {
  front: { yaw: 0, pitch: 0 },
  side: { yaw: Math.PI / 2, pitch: 0 },
} as const satisfies Record<string, Camera>;

const BACKGROUND = '#e8e9e0';
const MAX_PIXEL_RATIO = 2;
/** Shifts the model so its visual center sits at the canvas center. */
const MODEL_OFFSET: Vec3 = [0, -0.165, 0.04];
/** Model units to pixels, relative to canvas height and width (whichever is smaller wins). */
const ZOOM_BY_HEIGHT = 1.88;
const ZOOM_BY_WIDTH = 1.85;
/** Faces pointing slightly away are still drawn to avoid gaps at silhouettes. */
const BACKFACE_THRESHOLD = -0.02;
/** Wing triangles are subdivided so the wing pattern has enough resolution. */
const WING_SUBDIVISIONS = 2;
/** Stroke each face slightly to hide seams between neighbors. */
const SEAM_STROKE_WIDTH = 0.6;

const AMBIENT_LIGHT = 0.66;
/** Directional lights; `length` normalizes the direction. */
const KEY_LIGHT = { direction: [-0.45, 0.8, 0.65] as Vec3, length: 1.12, strength: 0.34 };
const FILL_LIGHT = { direction: [0.7, 0.1, -0.5] as Vec3, length: 0.87, strength: 0.1 };

interface Face {
  points: Vec3[];
  depth: number;
  fill: string;
}

/** Splits a triangle into 4^depth smaller triangles. */
function subdivide(triangle: Triangle, depth: number): Triangle[] {
  if (depth === 0) return [triangle];
  const [a, b, c] = triangle.vertices;
  const ab = scale(add(a, b), 0.5);
  const bc = scale(add(b, c), 0.5);
  const ca = scale(add(c, a), 0.5);
  const children: [Vec3, Vec3, Vec3][] = [
    [a, ab, ca],
    [ab, b, bc],
    [ca, bc, c],
    [ab, bc, ca],
  ];
  return children.flatMap((vertices) => subdivide({ ...triangle, vertices }, depth - 1));
}

function directionalLight(normal: Vec3, light: typeof KEY_LIGHT): number {
  const [dx, dy, dz] = light.direction;
  const facing = (dx * normal[0] + dy * normal[1] + dz * normal[2]) / light.length;
  return light.strength * Math.max(0, facing);
}

function brightness(normal: Vec3, material: number): number {
  if (material === Material.EyeBlack) return 1;
  return AMBIENT_LIGHT + directionalLight(normal, KEY_LIGHT) + directionalLight(normal, FILL_LIGHT);
}

function toRgb(color: Vec3, light: number): string {
  const channels = color.map((value) => Math.round(Math.min(1, value * light) * 255));
  return `rgb(${channels.join(',')})`;
}

/** Rotation by yaw (around y) then pitch (around x), and projection to canvas pixels. */
function createProjection(camera: Camera, width: number, height: number) {
  const cosYaw = Math.cos(camera.yaw);
  const sinYaw = Math.sin(camera.yaw);
  const cosPitch = Math.cos(camera.pitch);
  const sinPitch = Math.sin(camera.pitch);
  const pixelsPerUnit = Math.min(height * ZOOM_BY_HEIGHT, width * ZOOM_BY_WIDTH);

  const rotate = ([x, y, z]: Vec3): Vec3 => {
    const rotatedX = cosYaw * x - sinYaw * z;
    const rotatedZ = sinYaw * x + cosYaw * z;
    return [rotatedX, cosPitch * y - sinPitch * rotatedZ, sinPitch * y + cosPitch * rotatedZ];
  };

  /** Returns [canvas x, canvas y, depth]. Larger depth is closer to the viewer. */
  const project = (point: Vec3): Vec3 => {
    const [x, y, depth] = rotate(add(point, MODEL_OFFSET));
    return [width / 2 + x * pixelsPerUnit, height / 2 - y * pixelsPerUnit, depth];
  };

  return { rotate, project };
}

export class PigeonRenderer {
  private readonly context: CanvasRenderingContext2D;
  private preparedMesh: Triangle[] = [];
  private preparedFor = '';

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly mesh: Triangle[],
  ) {
    const context = canvas.getContext('2d', { alpha: false });
    if (!context) throw new Error('Canvas is unavailable');
    this.context = context;
  }

  draw(phenotype: Phenotype, camera: Camera) {
    const { width, height } = this.resizeCanvas();
    const { rotate, project } = createProjection(camera, width, height);

    const faces: Face[] = [];
    for (const triangle of this.prepareMesh(phenotype)) {
      const normal = rotate(triangle.normal);
      if (normal[2] < BACKFACE_THRESHOLD) continue;
      const points = triangle.vertices.map(project);
      const depth = (points[0][2] + points[1][2] + points[2][2]) / 3;
      const color = pigment(phenotype, triangle.material, centroid(triangle.vertices));
      faces.push({ points, depth, fill: toRgb(color, brightness(normal, triangle.material)) });
    }
    faces.sort((a, b) => a.depth - b.depth);

    this.context.fillStyle = BACKGROUND;
    this.context.fillRect(0, 0, width, height);
    this.paint(faces);
  }

  /** Matches the canvas backing store to its CSS size and device pixel ratio. */
  private resizeCanvas() {
    const { canvas } = this;
    const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
    const width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
    const height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    return { width, height };
  }

  /**
   * Adds ornaments and subdivides wing triangles. Cached, because it only
   * depends on the traits that change geometry or need pattern detail.
   */
  private prepareMesh(phenotype: Phenotype): Triangle[] {
    const { red, spread, crest, slipper, grouse } = phenotype;
    const key = [red, spread, crest, slipper, grouse].join(':');
    if (key !== this.preparedFor) {
      // Solid-colored birds show no wing pattern, so they don't need the extra detail.
      const showsWingPattern = !red && !spread;
      this.preparedMesh = [...this.mesh, ...ornaments(phenotype)].flatMap((triangle) => {
        const onWing = isWing(centroid(triangle.vertices), triangle.material);
        return subdivide(triangle, showsWingPattern && onWing ? WING_SUBDIVISIONS : 0);
      });
      this.preparedFor = key;
    }
    return this.preparedMesh;
  }

  private paint(faces: Face[]) {
    const { context } = this;
    context.lineWidth = SEAM_STROKE_WIDTH;
    for (const { points, fill } of faces) {
      context.beginPath();
      context.moveTo(points[0][0], points[0][1]);
      for (const [x, y] of points.slice(1)) context.lineTo(x, y);
      context.closePath();
      context.fillStyle = fill;
      context.strokeStyle = fill;
      context.fill();
      context.stroke();
    }
  }
}
