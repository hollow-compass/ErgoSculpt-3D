import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { buildLegHollowTubeGeometry } from '../src/geometry/variants.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';

/**
 * Chambrage roulement 6901 (12 × 24 × 6 mm) dans le tambour de jambe.
 * Le profil doit avoir deux chambrages Ø 24 × 6,2 mm et garder l'alésage
 * central Ø 12,5 : les roulements se posent aux extrémités, pas au milieu.
 */

const HALF_LEN = 3.055;
const OUTER_R = 1.7;
const BORE_R = 0.353;
const POCKET_R = 0.664;   // Ø 23,9 mm (serrage léger sur bague extérieure Ø 24)
const POCKET_DEPTH = 0.3444; // 6,2 mm

function pointsOf(geometry) {
  const position = geometry.attributes.position;
  const points = [];
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    points.push({ x, y, z, r: Math.hypot(x, z) });
  }
  return points;
}

function trianglesOf(geometry) {
  const position = geometry.attributes.position;
  const index = geometry.index;
  const point = (i) => new Vector3().fromBufferAttribute(position, i);
  const triangles = [];
  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      triangles.push([point(index.getX(i)), point(index.getX(i + 1)), point(index.getX(i + 2))]);
    }
  } else {
    for (let i = 0; i < position.count; i += 3) {
      triangles.push([point(i), point(i + 1), point(i + 2)]);
    }
  }
  return triangles;
}

test('chambrage roulement 6901 : Ø 24 × 6,2 mm aux deux extrémités', () => {
  const geometry = buildLegHollowTubeGeometry({
    halfLen: HALF_LEN,
    outerR: OUTER_R,
    boreR: BORE_R,
    radialSegments: 72,
    steps: 40,
    bearingPocket: { radius: POCKET_R, depth: POCKET_DEPTH }
  });
  const report = validateTriangleMesh(trianglesOf(geometry));
  assert.ok(report.ok, `maillage invalide — ${JSON.stringify(report)}`);

  const points = pointsOf(geometry);
  const topWall = points.filter((p) => p.y > 0 && p.y < HALF_LEN && p.r > 0.66 && p.r < 0.70);
  assert.ok(topWall.length > 0, 'paroi de chambrage haut absente');
  const measuredDepth = HALF_LEN - Math.min(...topWall.map((p) => p.y));
  assert.ok(
    Math.abs(measuredDepth - POCKET_DEPTH) < 1e-3,
    `profondeur mesurée ${measuredDepth.toFixed(4)} u au lieu de ${POCKET_DEPTH}`
  );

  const shoulder = points.filter(
    (p) => Math.abs(p.y - (HALF_LEN - POCKET_DEPTH)) < 1e-3 && Math.abs(p.r - BORE_R) < 1e-3
  );
  assert.ok(shoulder.length > 0, 'épaulement Ø 12,5 absent au fond du chambrage');

  const centerInner = points.filter((p) => Math.abs(p.y) < 0.05 && p.r < 1.0);
  assert.ok(centerInner.length > 0);
  assert.ok(centerInner.every((p) => p.r < 0.45), 'chambrage présent au centre du tambour');
});

test('sans roulements, l’alésage reste Ø 12,5 de bout en bout', () => {
  const geometry = buildLegHollowTubeGeometry({
    halfLen: HALF_LEN,
    outerR: OUTER_R,
    boreR: BORE_R,
    radialSegments: 72,
    steps: 40
  });
  const points = pointsOf(geometry);
  const endInner = points.filter((p) => Math.abs(p.y - HALF_LEN) < 1e-6 && p.r < 1.0);
  assert.ok(endInner.length > 0);
  assert.ok(Math.max(...endInner.map((p) => p.r)) < 0.45, 'chambrage Ø 24 inattendu sans roulements');
});
