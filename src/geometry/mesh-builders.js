import * as THREE from 'three';

/**
 * Briques de maillage fermé partagées par tous les générateurs :
 * orientation des faces vers l'extérieur, anneaux de révolution, tore.
 * Module pur (aucun DOM) — importable par les tests Node.
 */

export function ensureOutwardWinding(geometry) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  if (!pos || !idx) return geometry;

  const v0 = new THREE.Vector3();
  const v1 = new THREE.Vector3();
  const v2 = new THREE.Vector3();
  const cross = new THREE.Vector3();
  let signedVolume = 0;

  for (let i = 0; i < idx.count; i += 3) {
    v0.fromBufferAttribute(pos, idx.getX(i));
    v1.fromBufferAttribute(pos, idx.getX(i + 1));
    v2.fromBufferAttribute(pos, idx.getX(i + 2));
    signedVolume += v0.dot(cross.crossVectors(v1, v2)) / 6;
  }

  if (signedVolume < 0) {
    const arr = idx.array;
    for (let i = 0; i < arr.length; i += 3) {
      const tmp = arr[i + 1];
      arr[i + 1] = arr[i + 2];
      arr[i + 2] = tmp;
    }
    idx.needsUpdate = true;
  }

  geometry.computeVertexNormals();
  return geometry;
}

export function buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments) {
  const vertices = [];
  const indices = [];

  // Vertex 0: start pole
  vertices.push(startPole.x, startPole.y, startPole.z);

  // Rings 0 .. rings.length - 1 (exact radialSegments vertices each, zero duplicate seam)
  for (let r = 0; r < rings.length; r++) {
    const ring = rings[r];
    for (let j = 0; j < radialSegments; j++) {
      const pt = ring[j];
      vertices.push(pt.x, pt.y, pt.z);
    }
  }

  // Final vertex: end pole
  const endPoleIdx = 1 + rings.length * radialSegments;
  vertices.push(endPole.x, endPole.y, endPole.z);

  // Start cap fan (connects vertex 0 to ring 0)
  for (let j = 0; j < radialSegments; j++) {
    const jNext = (j + 1) % radialSegments;
    indices.push(0, 1 + j, 1 + jNext);
  }

  // Ring-to-ring closed manifold quads
  for (let r = 0; r < rings.length - 1; r++) {
    const r0 = 1 + r * radialSegments;
    const r1 = 1 + (r + 1) * radialSegments;
    for (let j = 0; j < radialSegments; j++) {
      const jNext = (j + 1) % radialSegments;
      const a = r0 + j;
      const b = r0 + jNext;
      const c = r1 + jNext;
      const d = r1 + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // End cap fan (connects last ring to endPoleIdx)
  const lastRingStart = 1 + (rings.length - 1) * radialSegments;
  for (let j = 0; j < radialSegments; j++) {
    const jNext = (j + 1) % radialSegments;
    indices.push(lastRingStart + j, endPoleIdx, lastRingStart + jNext);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return ensureOutwardWinding(geometry);
}

export function buildRingBodyWithCap(rings, endPole, radialSegments, cap) {
  const vertices = [];
  const indices = [];
  const ringCount = rings.length;

  for (let r = 0; r < ringCount; r++) {
    const ring = rings[r];
    for (let j = 0; j < radialSegments; j++) {
      vertices.push(ring[j].x, ring[j].y, ring[j].z);
    }
  }

  const endPoleIdx = ringCount * radialSegments;
  vertices.push(endPole.x, endPole.y, endPole.z);

  const extraOffset = endPoleIdx + 1;
  for (const pt of cap.extra) vertices.push(pt.x, pt.y, pt.z);

  // Ring-to-ring closed manifold quads (the bottom face is provided by `cap`).
  for (let r = 0; r < ringCount - 1; r++) {
    const r0 = r * radialSegments;
    const r1 = (r + 1) * radialSegments;
    for (let j = 0; j < radialSegments; j++) {
      const jNext = (j + 1) % radialSegments;
      const a = r0 + j;
      const b = r0 + jNext;
      const c = r1 + jNext;
      const d = r1 + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  // End cap fan (connects last ring to endPoleIdx)
  const lastRingStart = (ringCount - 1) * radialSegments;
  for (let j = 0; j < radialSegments; j++) {
    const jNext = (j + 1) % radialSegments;
    indices.push(lastRingStart + j, endPoleIdx, lastRingStart + jNext);
  }

  // Bottom cap: local indices 0..radialSegments-1 are the first ring, the rest
  // index into `cap.extra`.
  for (const [a, b, c] of cap.triangles) {
    const map = (i) => (i < radialSegments ? i : extraOffset + (i - radialSegments));
    indices.push(map(a), map(b), map(c));
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return ensureOutwardWinding(geometry);
}

export function buildClosedTorusMeshGeometry(rings, radialSegments) {
  const vertices = [];
  const indices = [];
  const ringCount = rings.length;

  for (let r = 0; r < ringCount; r++) {
    const ring = rings[r];
    for (let j = 0; j < radialSegments; j++) {
      const pt = ring[j];
      vertices.push(pt.x, pt.y, pt.z);
    }
  }

  for (let r = 0; r < ringCount; r++) {
    const rNext = (r + 1) % ringCount;
    const base0 = r * radialSegments;
    const base1 = rNext * radialSegments;
    for (let j = 0; j < radialSegments; j++) {
      const jNext = (j + 1) % radialSegments;
      const a = base0 + j;
      const b = base0 + jNext;
      const c = base1 + jNext;
      const d = base1 + j;
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  geometry.setIndex(indices);
  return ensureOutwardWinding(geometry);
}
