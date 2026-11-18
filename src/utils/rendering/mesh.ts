import type { MaterialId } from './materials';
import { cross, normalize, subtract, type Vec3 } from './vector';

export interface Triangle {
  vertices: [Vec3, Vec3, Vec3];
  normal: Vec3;
  material: MaterialId;
}

/**
 * Model file layout: a flat Float32Array with 21 floats per triangle.
 * Each of the 3 vertices is 7 floats: position (xyz), face normal (xyz), material ID.
 * The normal and material are repeated per vertex; only the first vertex's copy is read.
 */
const FLOATS_PER_VERTEX = 7;
const FLOATS_PER_TRIANGLE = 3 * FLOATS_PER_VERTEX;
const BYTES_PER_TRIANGLE = FLOATS_PER_TRIANGLE * Float32Array.BYTES_PER_ELEMENT;
const NORMAL_OFFSET = 3;
const MATERIAL_OFFSET = 6;

export function decodeMesh(buffer: ArrayBuffer): Triangle[] {
  if (buffer.byteLength === 0 || buffer.byteLength % BYTES_PER_TRIANGLE !== 0) {
    throw new Error('Invalid model asset');
  }
  const floats = new Float32Array(buffer);
  const readVec3 = (offset: number): Vec3 => [
    floats[offset],
    floats[offset + 1],
    floats[offset + 2],
  ];

  const triangles: Triangle[] = [];
  for (let start = 0; start < floats.length; start += FLOATS_PER_TRIANGLE) {
    triangles.push({
      vertices: [
        readVec3(start),
        readVec3(start + FLOATS_PER_VERTEX),
        readVec3(start + 2 * FLOATS_PER_VERTEX),
      ],
      normal: readVec3(start + NORMAL_OFFSET),
      material: floats[start + MATERIAL_OFFSET],
    });
  }
  return triangles;
}

/** Builds a triangle and computes its face normal from the winding order. */
export function triangle(a: Vec3, b: Vec3, c: Vec3, material: MaterialId): Triangle {
  return {
    vertices: [a, b, c],
    normal: normalize(cross(subtract(b, a), subtract(c, a))),
    material,
  };
}
