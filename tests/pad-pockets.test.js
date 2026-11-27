import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createSculptedBasePlate } from '../src/geometry/shells.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';

const BASE = {
  yMin: -2.85,
  height: 0.98,
  halfW: 4.35,
  halfD: 1.88,
  sweepZ: 0.36,
  waistPinch: 0.22,
  bottomChamfer: 0.16,
  topBevel: 0.22,
  centerDip: 0.24,
  radialSegments: 72,
};

// 1 unité = 18 mm au gabarit 100 % : Ø 12,6 mm et 1,8 mm de profondeur.
const POCKETS = { radius: 0.35, depth: 0.1, chamfer: 0.4 / 18, offsetX: 2.75, offsetZ: 0.55 };

function trianglesOf(geometry) {
  const position = geometry.attributes.position;
  const index = geometry.index;
  const point = (i) => new THREE.Vector3().fromBufferAttribute(position, i);
  const triangles = [];
  for (let i = 0; i < index.count; i += 3) {
    triangles.push([point(index.getX(i)), point(index.getX(i + 1)), point(index.getX(i + 2))]);
  }
  return triangles;
}

function signedVolume(triangles) {
  let volume = 0;
  for (const [a, b, c] of triangles) {
    volume += a.dot(new THREE.Vector3().crossVectors(b, c)) / 6;
  }
  return volume;
}

test('berceau sans empreintes : maillage fermé et volume de référence', () => {
  const geometry = createSculptedBasePlate(BASE);
  const triangles = trianglesOf(geometry);
  const result = validateTriangleMesh(triangles);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.ok(signedVolume(triangles) > 0);
  assert.equal(triangles.length, 4032);
});

test('empreintes : quatre logements borgnes, maillage toujours fermé', () => {
  const plain = trianglesOf(createSculptedBasePlate(BASE));
  const pocketed = trianglesOf(createSculptedBasePlate({ ...BASE, padPockets: POCKETS }));

  const result = validateTriangleMesh(pocketed);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.boundaryEdges, 0);
  assert.equal(result.nonManifoldEdges, 0);
  assert.equal(result.degenerateTriangles, 0);

  // Le volume diminue d'environ 4 × π r² h (plus l'entrée chanfreinée).
  const removed = signedVolume(plain) - signedVolume(pocketed);
  const expected = 4 * Math.PI * POCKETS.radius ** 2 * POCKETS.depth;
  assert.ok(removed > expected * 0.95, `volume retiré ${removed.toFixed(4)} < ${expected.toFixed(4)}`);
  assert.ok(removed < expected * 1.35, `volume retiré ${removed.toFixed(4)} > ${expected.toFixed(4)}`);
});

test('empreintes : fonds à 1,8 mm, positions symétriques, enveloppe inchangée', () => {
  const plain = createSculptedBasePlate(BASE);
  const geometry = createSculptedBasePlate({ ...BASE, padPockets: POCKETS });
  const position = geometry.attributes.position;

  const floorY = BASE.yMin + POCKETS.depth;
  const floor = [];
  for (let i = 0; i < position.count; i++) {
    if (Math.abs(position.getY(i) - floorY) < 1e-5) floor.push(position.getX(i));
  }
  // 4 fonds × (28 points de jante + 1 centre)
  assert.equal(floor.length, 4 * 29);

  const maxX = Math.max(...floor);
  const minX = Math.min(...floor);
  assert.ok(Math.abs(maxX - (POCKETS.offsetX + POCKETS.radius)) < 1e-4);
  assert.ok(Math.abs(minX + (POCKETS.offsetX + POCKETS.radius)) < 1e-4);

  const plainBox = new THREE.Box3().setFromBufferAttribute(plain.attributes.position);
  const box = new THREE.Box3().setFromBufferAttribute(position);
  assert.ok(box.min.distanceTo(plainBox.min) < 1e-9);
  assert.ok(box.max.distanceTo(plainBox.max) < 1e-9);
});

test('empreintes : normales tournées vers l’extérieur du solide', () => {
  const triangles = trianglesOf(createSculptedBasePlate({ ...BASE, padPockets: POCKETS }));
  const yMin = BASE.yMin;
  const floorY = yMin + POCKETS.depth;
  const centers = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) centers.push({ x: sx * POCKETS.offsetX, z: sz * POCKETS.offsetZ });

  let cap = 0;
  let walls = 0;
  let floors = 0;
  for (const [a, b, c] of triangles) {
    const normal = new THREE.Vector3().crossVectors(
      new THREE.Vector3().subVectors(b, a),
      new THREE.Vector3().subVectors(c, a)
    ).normalize();
    const ys = [a.y, b.y, c.y];
    const near = (value, target) => Math.abs(value - target) < 1e-4;

    if (ys.every((y) => near(y, yMin))) {
      cap++;
      assert.ok(normal.y < -0.9, `fond de semelle orienté vers le haut (${normal.y.toFixed(2)})`);
      continue;
    }
    if (ys.every((y) => near(y, floorY))) {
      floors++;
      assert.ok(normal.y < -0.9, `fond de logement orienté vers le haut (${normal.y.toFixed(2)})`);
      continue;
    }
    if (ys.every((y) => y >= yMin + POCKETS.chamfer - 1e-3 && y <= floorY + 1e-3)) {
      const vertices = [a, b, c];
      const center = centers.find((p) => vertices.every((v) => (
        Math.abs(Math.hypot(v.x - p.x, v.z - p.z) - POCKETS.radius) < 1e-3
      )));
      if (!center) continue;
      const cx = (a.x + b.x + c.x) / 3;
      const cz = (a.z + b.z + c.z) / 3;
      const radial = new THREE.Vector3(cx - center.x, 0, cz - center.z).normalize();
      walls++;
      assert.ok(normal.dot(radial) < -0.9, `paroi de logement orientée vers l’extérieur (${normal.dot(radial).toFixed(2)})`);
    }
  }
  assert.ok(cap > 100);
  assert.ok(walls > 100);
  assert.ok(floors >= 4 * 28);
});
