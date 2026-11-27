import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { findSelfIntersections, classifyTrianglePair } from '../src/export/self-intersection.js';
import {
  createSculptedTube,
  createRigidThreadedBossGeometry,
  createSculptedRevolutionGeometry,
  appendSocketRings,
  getThreadSpecs,
} from '../src/app.js';

/** Extrait les triangles d'un BufferGeometry dans son repère local (mm). */
function geometryTriangles(geometry) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  const triangles = [];
  const count = idx ? idx.count : pos.count;
  for (let i = 0; i < count; i += 3) {
    const a = idx ? idx.getX(i) : i;
    const b = idx ? idx.getX(i + 1) : i + 1;
    const c = idx ? idx.getX(i + 2) : i + 2;
    triangles.push([
      new THREE.Vector3().fromBufferAttribute(pos, a),
      new THREE.Vector3().fromBufferAttribute(pos, b),
      new THREE.Vector3().fromBufferAttribute(pos, c),
    ]);
  }
  return triangles;
}

/** Boîte fermée (12 triangles) centrée sur (cx, cy, cz). */
function box(cx, cy, cz, size = 2) {
  const h = size / 2;
  const p = [
    [cx - h, cy - h, cz - h], [cx + h, cy - h, cz - h], [cx + h, cy + h, cz - h], [cx - h, cy + h, cz - h],
    [cx - h, cy - h, cz + h], [cx + h, cy - h, cz + h], [cx + h, cy + h, cz + h], [cx - h, cy + h, cz + h],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const quads = [
    [0, 1, 2], [0, 2, 3], [5, 4, 7], [5, 7, 6],
    [4, 0, 3], [4, 3, 7], [1, 5, 6], [1, 6, 2],
    [3, 2, 6], [3, 6, 7], [4, 5, 1], [4, 1, 0],
  ];
  return quads.map((q) => [p[q[0]], p[q[1]], p[q[2]]]);
}

test('auto-intersection : une boîte fermée ne se coupe pas elle-même', () => {
  const result = findSelfIntersections(box(0, 0, 0));
  assert.equal(result.ok, true);
  assert.equal(result.intersectingPairs, 0);
  assert.equal(result.triangleCount, 12);
});

test('auto-intersection : deux boîtes qui s’interpénètrent sont détectées', () => {
  // Boîtes de 2 mm décalées sur les 3 axes : les faces se traversent en plein milieu.
  const result = findSelfIntersections([...box(0, 0, 0), ...box(0.7, 0.3, 0.55)]);
  assert.equal(result.ok, false);
  assert.ok(result.transversalPairs > 0, 'aucune traversée détectée');
  assert.equal(result.pairs[0].kind, 'transversal');
});

test('auto-intersection : deux triangles coplanaires qui se recouvrent sont signalés', () => {
  const tri = (dx) => [[
    { x: dx, y: 0, z: 0 }, { x: dx + 1, y: 0, z: 0 }, { x: dx, y: 1, z: 0 },
  ]];
  const result = findSelfIntersections([...tri(0), ...tri(0.5)]);
  assert.equal(result.ok, false);
  assert.equal(result.transversalPairs, 0);
  assert.ok(result.coplanarPairs > 0, 'aucun recouvrement coplanaire détecté');
});

test('auto-intersection : l’option ignoreCoplanar ne garde que les traversées', () => {
  const tri = (dx) => [[
    { x: dx, y: 0, z: 0 }, { x: dx + 1, y: 0, z: 0 }, { x: dx, y: 1, z: 0 },
  ]];
  const result = findSelfIntersections([...tri(0), ...tri(0.5)], { ignoreCoplanar: true });
  assert.equal(result.ok, true);
  assert.equal(result.coplanarPairs, 0);
});

test('auto-intersection : un recouvrement sous l’aire minimale est compté comme négligeable', () => {
  // Deux triangles presque disjoints : il ne reste qu’une lamelle de 1e-4 mm.
  const subject = [[{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }]];
  const sliver = [[
    { x: 0, y: 1 - 1e-4, z: 0 }, { x: 1, y: 1 - 1e-4, z: 0 }, { x: 0, y: 2 - 1e-4, z: 0 },
  ]];
  const result = findSelfIntersections([...subject, ...sliver]);
  assert.equal(result.ok, true);
  assert.equal(result.negligibleCoplanarPairs, 1);
  const strict = findSelfIntersections([...subject, ...sliver], { minOverlapArea: 0 });
  assert.equal(strict.ok, false);
});

test('auto-intersection : un triangle qui transperce une face isolée est détecté', () => {
  const surface = [[
    { x: -1, y: 0, z: -1 }, { x: 1, y: 0, z: -1 }, { x: 1, y: 0, z: 1 },
  ]];
  const needle = [[
    { x: 0.2, y: -1, z: 0.1 }, { x: 0.2, y: 1, z: 0.1 }, { x: 0.9, y: 0, z: 0.4 },
  ]];
  assert.equal(classifyTrianglePair(surface[0], needle[0]), 'transversal');
  assert.equal(classifyTrianglePair(surface[0], [
    { x: 10, y: 10, z: 10 }, { x: 11, y: 10, z: 10 }, { x: 10, y: 11, z: 10 },
  ]), null);
});

test('auto-intersection : les moitiés réelles des outils ne se traversent pas', () => {
  // Mêmes paramètres que le test de maillage : demi-tube vissé, coupe top / bottom.
  const stud = getThreadSpecs(0.94, 1);
  const points = [
    new THREE.Vector3(0, -0.04, 0),
    new THREE.Vector3(1.15, 0.96, 0),
    new THREE.Vector3(1.58, 1.96, 0),
  ];
  const options = {
    radiusFn: (t) => 0.86 * (1 - t) + 0.9976 * t,
    topHeightFn: (t) => 0.68 * (1 - t) + Math.min(0.76, 0.9976 * 0.92) * t,
    collars: [{ t: 0.18, width: 0.06, height: 0.08 }, { t: 0.84, width: 0.05, height: 0.07 }],
    dorsalRib: 0.11,
    dorsalRibRange: [0.06, 0.84],
    chamfer: 0.14,
    textureAmp: 0,
    tubularSegments: 56,
    radialSegments: 52,
    endStud: stud,
  };

  for (const splitHalf of ['top', 'bottom']) {
    const mesh = createSculptedTube(points, {
      ...options,
      flatZMin: null,
      grooveDepth: 0.17,
      grooveRange: [0.14, 0.86],
      splitHalf,
    });
    const result = findSelfIntersections(geometryTriangles(mesh.geometry));
    assert.equal(result.transversalPairs, 0, `${splitHalf} : triangles qui se traversent`);
    assert.equal(result.ok, true, `${splitHalf} : ${result.intersectingPairs} paires signalées`);
  }

  // Version posée à plat (aucune coupe) : le maillage doit être irréprochable.
  const flat = createSculptedTube(points, {
    ...options,
    flatZMin: -0.33,
    grooveDepth: 0.17,
    grooveRange: [0.14, 0.86],
  });
  const flatResult = findSelfIntersections(geometryTriangles(flat.geometry));
  assert.equal(flatResult.intersectingPairs, 0, 'tube à plat : auto-intersection');
});

test('auto-intersection : boss vissé et logement percé restent propres', () => {
  const stud = getThreadSpecs(0.94, 1);
  const base = {
    baseRadius: Math.min(0.68, 1.1 * 0.76),
    baseEmbed: 0.48,
    studMajor: stud.studMajor,
    studLength: stud.studLength,
    threadPitch: stud.threadPitch,
    threadAmp: stud.threadAmp,
    radialSegments: 48,
  };
  for (const splitHalf of [null, 'top', 'bottom']) {
    const geometry = createRigidThreadedBossGeometry({
      ...base,
      splitHalf,
      flatZMin: splitHalf ? null : -Math.min(0.4, stud.studCore - 0.01),
    });
    const result = findSelfIntersections(geometryTriangles(geometry));
    assert.equal(result.intersectingPairs, 0, `boss ${splitHalf ?? 'flat'} : auto-intersection`);
  }

  // Demi-pièce percée : les anneaux du logement ne doivent pas se chevaucher.
  const rings = [
    { y: -0.6, rFn: () => 0.05 },
    { y: -0.5, rFn: () => 0.46 * 0.55 },
    { y: 0, rFn: () => 0.46 },
  ];
  const endY = appendSocketRings(rings, 0, 0.46, 0.44, 0.46, 1);
  const socketResult = findSelfIntersections(geometryTriangles(createSculptedRevolutionGeometry(-0.6, rings, endY, 64)));
  assert.equal(socketResult.intersectingPairs, 0, 'logement percé : auto-intersection');
});
