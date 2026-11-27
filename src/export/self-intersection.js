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

const DEFAULT_TOLERANCE_MM = 1e-5;
const DEFAULT_MAX_REPORTED_PAIRS = 50;
const MAX_CELLS_PER_TRIANGLE = 64;

/**
 * Aire minimale (mm²) d'un recouvrement coplanaire pour être signalé.
 * En dessous, ce sont les lamelles de tessellation du plan de joint (largeur
 * ~1e-4 mm) : elles existent par construction et ne rendent pas le modèle
 * impraticable. Un vrai défaut (deux faces qui se chevauchent) couvre au moins
 * le dixième de mm².
 */
const DEFAULT_MIN_OVERLAP_AREA = 1e-3;

const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z;
const cross = (a, b) => ({
  x: a.y * b.z - a.z * b.y,
  y: a.z * b.x - a.x * b.z,
  z: a.x * b.y - a.y * b.x,
});

function vertexKey(point, tolerance) {
  return [point.x, point.y, point.z].map((value) => Math.round(value / tolerance)).join(',');
}

function isFinitePoint(point) {
  return point && Number.isFinite(point.x) && Number.isFinite(point.y) && Number.isFinite(point.z);
}

/** Plan normalisé (normale unitaire + offset) d'un triangle, ou null si dégénéré. */
function planeOf(triangle) {
  const normal = cross(sub(triangle[1], triangle[0]), sub(triangle[2], triangle[0]));
  const length = Math.hypot(normal.x, normal.y, normal.z);
  if (!(length > 0)) return null;
  return {
    nx: normal.x / length,
    ny: normal.y / length,
    nz: normal.z / length,
    d: (normal.x * triangle[0].x + normal.y * triangle[0].y + normal.z * triangle[0].z) / length,
  };
}

/** Point d'intersection d'une arête avec le plan, ou null si parallèle au plan. */
function segmentPlaneHit(p0, p1, plane, tolerance) {
  const d0 = plane.nx * p0.x + plane.ny * p0.y + plane.nz * p0.z - plane.d;
  const d1 = plane.nx * p1.x + plane.ny * p1.y + plane.nz * p1.z - plane.d;
  if (Math.abs(d0) <= tolerance) return { point: p0, distance: d0 };
  if (Math.abs(d1) <= tolerance) return { point: p1, distance: d1 };
  if (d0 * d1 > 0) return null;
  const t = d0 / (d0 - d1);
  return {
    point: { x: p0.x + (p1.x - p0.x) * t, y: p0.y + (p1.y - p0.y) * t, z: p0.z + (p1.z - p0.z) * t },
    distance: 0,
  };
}

/**
 * Coordonnées barycentriques d'un point projeté sur le plan du triangle.
 * Retourne null si le triangle est dégénéré dans ce plan.
 */
function barycentricOnTriangle(point, triangle) {
  const edge1 = sub(triangle[1], triangle[0]);
  const edge2 = sub(triangle[2], triangle[0]);
  const relative = sub(point, triangle[0]);
  const d11 = dot(edge1, edge1);
  const d12 = dot(edge1, edge2);
  const d22 = dot(edge2, edge2);
  const denominator = d11 * d22 - d12 * d12;
  if (!(Math.abs(denominator) > 0)) return null;
  const r1 = dot(relative, edge1);
  const r2 = dot(relative, edge2);
  const v = (d22 * r1 - d12 * r2) / denominator;
  const w = (d11 * r2 - d12 * r1) / denominator;
  return { u: 1 - v - w, v, w };
}

/**
 * Une arête de `from`/`to` traverse-t-elle réellement l'intérieur de `triangle` ?
 * Les contacts sur un sommet ou une arête ne comptent pas (voisinage topologique).
 */
function edgeCrossesTriangleInterior(from, to, triangle, plane, tolerance) {
  const hit = segmentPlaneHit(from, to, plane, tolerance);
  if (!hit) return false;
  // Contact exact sur un sommet de l'arête : c'est un toucher, pas un croisement.
  if (Math.abs(hit.distance) <= tolerance && (!hit.point || hit.point === from || hit.point === to)) return false;
  const barycentric = barycentricOnTriangle(hit.point, triangle);
  if (!barycentric) return false;
  const eps = 1e-7;
  return barycentric.u > eps && barycentric.v > eps && barycentric.w > eps;
}

/** Aire du recouvrement 2D des deux triangles projetés sur leur plan commun. */
function coplanarOverlapArea(triangleA, triangleB) {
  // Projection sur le plan dominant (on abandonne l'axe de plus grande normale).
  const normal = cross(sub(triangleA[1], triangleA[0]), sub(triangleA[2], triangleA[0]));
  const ax = Math.abs(normal.x);
  const ay = Math.abs(normal.y);
  const az = Math.abs(normal.z);
  const drop = ax >= ay && ax >= az ? 'x' : ay >= az ? 'y' : 'z';
  const project = (p) => (drop === 'x' ? [p.y, p.z] : drop === 'y' ? [p.z, p.x] : [p.x, p.y]);

  const subject = triangleB.map(project);
  const clip = triangleA.map(project);
  const orientation = Math.sign(area2(clip));
  if (orientation === 0) return 0;

  let output = subject;
  for (let i = 0; i < clip.length && output.length; i++) {
    const a = clip[i];
    const b = clip[(i + 1) % clip.length];
    const input = output;
    output = [];
    for (let j = 0; j < input.length; j++) {
      const current = input[j];
      const previous = input[(j + input.length - 1) % input.length];
      const currentInside = side(a, b, current) * orientation >= 0;
      const previousInside = side(a, b, previous) * orientation >= 0;
      if (currentInside) {
        if (!previousInside) output.push(lineCross(previous, current, a, b));
        output.push(current);
      } else if (previousInside) {
        output.push(lineCross(previous, current, a, b));
      }
    }
  }
  if (output.length < 3) return 0;
  return Math.abs(area2(output));
}

function area2(polygon) {
  let sum = 0;
  for (let i = 0; i < polygon.length; i++) {
    const [x1, y1] = polygon[i];
    const [x2, y2] = polygon[(i + 1) % polygon.length];
    sum += x1 * y2 - x2 * y1;
  }
  return sum / 2;
}

function side(a, b, p) {
  return (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
}

function lineCross(p0, p1, a, b) {
  const r = [p1[0] - p0[0], p1[1] - p0[1]];
  const s = [b[0] - a[0], b[1] - a[1]];
  const denominator = r[0] * s[1] - r[1] * s[0];
  if (Math.abs(denominator) < 1e-18) return p1;
  const t = ((a[0] - p0[0]) * s[1] - (a[1] - p0[1]) * s[0]) / denominator;
  return [p0[0] + r[0] * t, p0[1] + r[1] * t];
}

/**
 * Deux triangles se coupent-ils ? Retourne `null` (aucune intersection),
 * `'transversal'` (traversée réelle), `'coplanar'` (recouvrement significatif)
 * ou `'coplanar-sliver'` (recouvrement sous `minArea`, lamelle de tessellation).
 */
export function classifyTrianglePair(triangleA, triangleB, options = {}) {
  const tolerance = options.tolerance ?? DEFAULT_TOLERANCE_MM;
  const minArea = options.minArea ?? 0;
  const planeA = planeOf(triangleA);
  const planeB = planeOf(triangleB);
  if (!planeA || !planeB) return null;

  const distB = triangleB.map((p) => planeA.nx * p.x + planeA.ny * p.y + planeA.nz * p.z - planeA.d);
  const distA = triangleA.map((p) => planeB.nx * p.x + planeB.ny * p.y + planeB.nz * p.z - planeB.d);

  const aMin = Math.min(...distA);
  const aMax = Math.max(...distA);
  const bMin = Math.min(...distB);
  const bMax = Math.max(...distB);

  // Triangles de part et d'autre d'un plan : possible traversée.
  const straddles =
    (aMin < -tolerance && aMax > tolerance) || (bMin < -tolerance && bMax > tolerance);

  if (straddles) {
    const edgesA = [
      [triangleA[0], triangleA[1]],
      [triangleA[1], triangleA[2]],
      [triangleA[2], triangleA[0]],
    ];
    const edgesB = [
      [triangleB[0], triangleB[1]],
      [triangleB[1], triangleB[2]],
      [triangleB[2], triangleB[0]],
    ];
    for (const [from, to] of edgesA) {
      if (edgeCrossesTriangleInterior(from, to, triangleB, planeB, tolerance)) return 'transversal';
    }
    for (const [from, to] of edgesB) {
      if (edgeCrossesTriangleInterior(from, to, triangleA, planeA, tolerance)) return 'transversal';
    }
    return null;
  }

  // Tous les sommets dans l'épaisseur de l'autre plan : coplanaires.
  const nearA = distA.every((d) => Math.abs(d) <= tolerance * 10);
  const nearB = distB.every((d) => Math.abs(d) <= tolerance * 10);
  if (!nearA || !nearB) return null;
  if (!coplansPlanar(triangleA, triangleB, tolerance)) return null;
  const area = coplanarOverlapArea(triangleA, triangleB);
  if (!(area > 0)) return null;
  return area > minArea ? 'coplanar' : 'coplanar-sliver';
}

/** Normales parallèles (recouvrement 2D sans effet de bord dû à l'inclinaison). */
function coplansPlanar(triangleA, triangleB, tolerance) {
  const normalA = cross(sub(triangleA[1], triangleA[0]), sub(triangleA[2], triangleA[0]));
  const normalB = cross(sub(triangleB[1], triangleB[0]), sub(triangleB[2], triangleB[0]));
  const lengthA = Math.hypot(normalA.x, normalA.y, normalA.z);
  const lengthB = Math.hypot(normalB.x, normalB.y, normalB.z);
  if (!(lengthA > 0) || !(lengthB > 0)) return false;
  const cosine = Math.abs(dot(normalA, normalB)) / (lengthA * lengthB);
  return 1 - cosine <= 1e-3 + tolerance;
}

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
