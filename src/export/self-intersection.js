/**
 * Analyseur d'auto-intersection — vérification indépendante du maillage.
 *
 * `validateTriangleMesh()` (./mesh-validation.js) contrôle la topologie (arêtes
 * ouvertes, non-manifold, orientation) et les triangles dégénérés, mais pas les
 * triangles qui se traversent : un maillage peut être parfaitement fermé et
 * rester impraticable si deux surfaces s'interpénètrent ou se recouvrent.
 *
 * Ce module est indépendant de Three.js et du DOM (mêmes conventions que
 * `./plate.js`) : il reçoit des triangles `[{ x, y, z }, …]` en millimètres.
 *
 * Méthode :
 *   1. Grille spatiale (cellules hachées) pour ne comparer que des paires
 *      proches — les modèles réels font plusieurs dizaines de milliers de
 *      triangles.
 *   2. Les triangles qui partagent un sommet (clé soudée à la tolérance) sont
 *      ignorés : deux facettes voisines se touchent par construction.
 *   3. Deux triangles non coplanaires s'intersectent si une arête de l'un
 *      traverse le plan et l'intérieur de l'autre (détection exhaustive : la
 *      ligne d'intersection des deux plans se termine toujours sur une arête de
 *      l'un des deux triangles).
 *   4. Deux triangles coplanaires s'intersectent si leur recouvrement 2D a une
 *      aire non nulle (découpage de Sutherland–Hodgman).
 *
 * L'analyseur est une **vérification**, pas un filtre d'export : il expose les
 * paires fautives pour être appelé depuis les tests et les scripts.
 */
import { DEFAULT_MIN_OVERLAP_AREA, DEFAULT_TOLERANCE_MM, classifyTrianglePair, isFinitePoint, vertexKey } from './triangle-triangle.js';

export { classifyTrianglePair } from './triangle-triangle.js';

const DEFAULT_MAX_REPORTED_PAIRS = 50;
const MAX_CELLS_PER_TRIANGLE = 64;

function cellKey(ix, iy, iz) {
  return `${ix},${iy},${iz}`;
}

/**
 * @param {Array<Array<{x:number,y:number,z:number}>>} triangles
 * @param {{
 *   tolerance?: number,
 *   minOverlapArea?: number,
 *   ignoreCoplanar?: boolean,
 *   maxReportedPairs?: number,
 * }} [options]
 * @returns {{
 *   ok: boolean,
 *   triangleCount: number,
 *   intersectingPairs: number,
 *   transversalPairs: number,
 *   coplanarPairs: number,
 *   negligibleCoplanarPairs: number,
 *   candidatePairs: number,
 *   pairs: Array<{ a: number, b: number, kind: string, point: object }>,
 *   toleranceMm: number,
 * }}
 */
export function findSelfIntersections(triangles, options = {}) {
  const tolerance = options.tolerance ?? DEFAULT_TOLERANCE_MM;
  const minOverlapArea = options.minOverlapArea ?? DEFAULT_MIN_OVERLAP_AREA;
  const ignoreCoplanar = options.ignoreCoplanar ?? false;
  const maxReportedPairs = options.maxReportedPairs ?? DEFAULT_MAX_REPORTED_PAIRS;
  const pairs = [];
  let transversalPairs = 0;
  let coplanarPairs = 0;
  let negligibleCoplanarPairs = 0;
  let candidatePairs = 0;

  const valid = [];
  const vertexOwners = new Map();
  let skipped = 0;
  triangles.forEach((triangle, index) => {
    if (!Array.isArray(triangle) || triangle.length !== 3 || !triangle.every(isFinitePoint)) {
      skipped++;
      return;
    }
    const keys = triangle.map((point) => vertexKey(point, tolerance));
    if (new Set(keys).size !== 3) {
      skipped++;
      return;
    }
    valid.push({ index, triangle, keys });
    for (const key of keys) {
      const owners = vertexOwners.get(key);
      if (owners) owners.add(index);
      else vertexOwners.set(key, new Set([index]));
    }
  });

  const sharesVertex = (a, b) => {
    for (const key of a.keys) {
      const owners = vertexOwners.get(key);
      if (owners && owners.has(b.index)) return true;
    }
    return false;
  };

  if (valid.length < 2) {
    return {
      ok: true,
      triangleCount: triangles.length,
      intersectingPairs: 0,
      transversalPairs: 0,
      coplanarPairs: 0,
      negligibleCoplanarPairs: 0,
      candidatePairs: 0,
      pairs,
      skippedTriangles: skipped,
      toleranceMm: tolerance,
    };
  }

  // Boîtes englobantes et échelle de grille.
  const boxes = valid.map(({ triangle }) => {
    const xs = triangle.map((p) => p.x);
    const ys = triangle.map((p) => p.y);
    const zs = triangle.map((p) => p.z);
    return {
      minX: Math.min(...xs), maxX: Math.max(...xs),
      minY: Math.min(...ys), maxY: Math.max(...ys),
      minZ: Math.min(...zs), maxZ: Math.max(...zs),
    };
  });
  const global = boxes.reduce(
    (acc, box) => ({
      minX: Math.min(acc.minX, box.minX), maxX: Math.max(acc.maxX, box.maxX),
      minY: Math.min(acc.minY, box.minY), maxY: Math.max(acc.maxY, box.maxY),
      minZ: Math.min(acc.minZ, box.minZ), maxZ: Math.max(acc.maxZ, box.maxZ),
    }),
    { minX: Infinity, maxX: -Infinity, minY: Infinity, maxY: -Infinity, minZ: Infinity, maxZ: -Infinity },
  );
  const extent = Math.max(global.maxX - global.minX, global.maxY - global.minY, global.maxZ - global.minZ) || 1;
  const diagonals = boxes
    .map((box) => Math.hypot(box.maxX - box.minX, box.maxY - box.minY, box.maxZ - box.minZ))
    .sort((a, b) => a - b);
  const medianDiagonal = diagonals[Math.floor(diagonals.length / 2)] || extent / 100;
  const cellSize = Math.max(medianDiagonal * 2, extent / 128, 1e-6);

  const cells = new Map();
  const large = [];
  valid.forEach((entry, position) => {
    const box = boxes[position];
    const ix0 = Math.floor((box.minX - global.minX) / cellSize);
    const ix1 = Math.floor((box.maxX - global.minX) / cellSize);
    const iy0 = Math.floor((box.minY - global.minY) / cellSize);
    const iy1 = Math.floor((box.maxY - global.minY) / cellSize);
    const iz0 = Math.floor((box.minZ - global.minZ) / cellSize);
    const iz1 = Math.floor((box.maxZ - global.minZ) / cellSize);
    const volume = (ix1 - ix0 + 1) * (iy1 - iy0 + 1) * (iz1 - iz0 + 1);
    if (volume > MAX_CELLS_PER_TRIANGLE) {
      large.push(position);
      return;
    }
    for (let ix = ix0; ix <= ix1; ix++) {
      for (let iy = iy0; iy <= iy1; iy++) {
        for (let iz = iz0; iz <= iz1; iz++) {
          const key = cellKey(ix, iy, iz);
          const bucket = cells.get(key);
          if (bucket) bucket.push(position);
          else cells.set(key, [position]);
        }
      }
    }
  });

  const tested = new Set();
  const keyOfPair = (a, b) => (a < b ? a * 1e6 + b : b * 1e6 + a);
  const testPair = (a, b) => {
    if (a === b) return;
    const entryA = valid[a];
    const entryB = valid[b];
    const key = keyOfPair(entryA.index, entryB.index);
    if (tested.has(key)) return;
    tested.add(key);
    const boxA = boxes[a];
    const boxB = boxes[b];
    if (
      boxA.maxX + tolerance < boxB.minX || boxB.maxX + tolerance < boxA.minX ||
      boxA.maxY + tolerance < boxB.minY || boxB.maxY + tolerance < boxA.minY ||
      boxA.maxZ + tolerance < boxB.minZ || boxB.maxZ + tolerance < boxA.minZ
    ) return;
    if (sharesVertex(entryA, entryB)) return;
    candidatePairs++;
    const kind = classifyTrianglePair(entryA.triangle, entryB.triangle, { tolerance, minArea: minOverlapArea });
    if (!kind) return;
    if (kind === 'coplanar-sliver') {
      negligibleCoplanarPairs++;
      return;
    }
    if (kind === 'coplanar') {
      if (ignoreCoplanar) return;
      coplanarPairs++;
    } else {
      transversalPairs++;
    }
    if (pairs.length < maxReportedPairs) {
      pairs.push({
        a: entryA.index,
        b: entryB.index,
        kind,
        point: entryA.triangle[0],
      });
    }
  };

  for (const bucket of cells.values()) {
    for (let i = 0; i < bucket.length; i++) {
      for (let j = i + 1; j < bucket.length; j++) testPair(bucket[i], bucket[j]);
    }
  }

  // Triangles trop gros pour la grille : comparés à tous les autres par AABB.
  for (const position of large) {
    const box = boxes[position];
    valid.forEach((_, other) => {
      const otherBox = boxes[other];
      if (
        box.maxX + tolerance < otherBox.minX || otherBox.maxX + tolerance < box.minX ||
        box.maxY + tolerance < otherBox.minY || otherBox.maxY + tolerance < box.minY ||
        box.maxZ + tolerance < otherBox.minZ || otherBox.maxZ + tolerance < box.minZ
      ) return;
      testPair(position, other);
    });
  }

  const intersectingPairs = transversalPairs + coplanarPairs;
  return {
    ok: intersectingPairs === 0,
    triangleCount: triangles.length,
    intersectingPairs,
    transversalPairs,
    coplanarPairs,
    negligibleCoplanarPairs,
    candidatePairs,
    pairs,
    skippedTriangles: skipped,
    toleranceMm: tolerance,
  };
}
