const DEFAULT_TOLERANCE_MM = 1e-5;

function pointKey(point, tolerance) {
  return [point.x, point.y, point.z].map((value) => Math.round(value / tolerance)).join(',');
}

/** Checks triangle finiteness, degeneracy, and welded edge incidence. */
export function validateTriangleMesh(triangles, tolerance = DEFAULT_TOLERANCE_MM) {
  const edges = new Map();
  let degenerateTriangles = 0;
  let invalidTriangles = 0;
  const vector = (p) => p && Number.isFinite(p.x) && Number.isFinite(p.y) && Number.isFinite(p.z);

  for (const triangle of triangles) {
    if (!Array.isArray(triangle) || triangle.length !== 3 || !triangle.every(vector)) {
      invalidTriangles++;
      continue;
    }
    const [a, b, c] = triangle;
    const keys = [a, b, c].map((point) => pointKey(point, tolerance));
    if (new Set(keys).size !== 3) {
      // Coincident vertices: counted once (their cross product is zero as well)
      degenerateTriangles++;
      continue;
    }

    const ab = [b.x - a.x, b.y - a.y, b.z - a.z];
    const ac = [c.x - a.x, c.y - a.y, c.z - a.z];
    const cross = [ab[1] * ac[2] - ab[2] * ac[1], ab[2] * ac[0] - ab[0] * ac[2], ab[0] * ac[1] - ab[1] * ac[0]];
    if (Math.hypot(...cross) <= tolerance * tolerance) degenerateTriangles++;
    for (let i = 0; i < 3; i++) {
      const from = keys[i];
      const to = keys[(i + 1) % 3];
      const key = from < to ? `${from}|${to}` : `${to}|${from}`;
      const edge = edges.get(key) || { count: 0, direction: 0 };
      edge.count++;
      edge.direction += from < to ? 1 : -1;
      edges.set(key, edge);
    }
  }

  let boundaryEdges = 0;
  let nonManifoldEdges = 0;
  let inconsistentEdges = 0;
  for (const edge of edges.values()) {
    if (edge.count === 1) boundaryEdges++;
    else if (edge.count !== 2) nonManifoldEdges++;
    else if (edge.direction !== 0) inconsistentEdges++;
  }

  return {
    // Un maillage sans aucune facette n'est pas un solide : le refuser fermé
    // (sinon une pièce vide passerait le contrôle et produirait un objet 3MF / STL vide).
    ok: triangles.length > 0 && invalidTriangles === 0 && degenerateTriangles === 0 && boundaryEdges === 0 && nonManifoldEdges === 0 && inconsistentEdges === 0,
    triangleCount: triangles.length,
    invalidTriangles,
    degenerateTriangles,
    boundaryEdges,
    nonManifoldEdges,
    inconsistentEdges,
    toleranceMm: tolerance,
  };
}
