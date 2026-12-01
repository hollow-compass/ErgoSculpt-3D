import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildVariantScene, buildMoldExportData } from '../src/app.js';
import { createMoldHalves, trianglesFromMeshes, estimateMoldMass } from '../src/geometry/molds.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { ZONES } from '../src/data/zones.js';

/**
 * Moules de rangement : bloc − outil, coupe à mi-hauteur.
 *
 * Les deux moitiés sont **distinctes** : la basse porte la cavité du dessous de
 * l'outil, la haute celle du dessus. Imprimer deux fois la même moitié ne
 * referme pas le moule — le dessus de l'outil traverse la copie retournée sur
 * 8 des 10 variantes (jusqu'à 124 mm). Ce test le protège : une empreinte
 * identique à gauche et à droite signale un retour à la moitié unique.
 *
 * Les empreintes et les masses changent uniquement si la géométrie change
 * volontairement : les mettre à jour dans le même commit que la modification.
 */

const COMBOS = ZONES.flatMap((zone) => [
  `${zone.id}/self`,
  `${zone.id}/partner`
]);

// Calculées sous Node 26.13.1 — le hachage porte sur les tampons float32 bruts.
const FROZEN = {
  'neck/self': { lower: '5f9b8823cd8e9b7b', upper: '7939a39ef130fe90', mass: [77.4, 104.5] },
  'neck/partner': { lower: '82d76a4f554b520b', upper: 'ff8f1903664c3e56', mass: [63.2, 60.0] },
  'shoulders/self': { lower: 'e5d14258895ef1b8', upper: '8528e075182c3a2c', mass: [93.4, 81.4] },
  'shoulders/partner': { lower: '0b054f306a78015b', upper: '8658daf179c0b492', mass: [73.1, 59.2] },
  'lumbar/self': { lower: 'df0e5a768bcd4d47', upper: '558dc62ed5deeb96', mass: [80.2, 80.2] },
  'lumbar/partner': { lower: 'ff838fb9f8dabd08', upper: '45a80d468cb15d4b', mass: [75.4, 71.2] },
  'foot/self': { lower: 'da3838965785882d', upper: '4a472fd31d0ed088', mass: [84.4, 84.4] },
  'foot/partner': { lower: '220f5f8afedb881b', upper: '5796b1687e3bc787', mass: [55.2, 53.6] },
  'legs/self': { lower: 'b79cb5a56b7a5594', upper: '50bca487053770bf', mass: [301.9, 347.3] },
  'legs/partner': { lower: 'fe86f7612f70c3e0', upper: 'c49114aa17421391', mass: [51.6, 46.5] }
};

const cache = new Map();

function moldFor(key) {
  if (cache.has(key)) return cache.get(key);
  const [zoneId, mode] = key.split('/');
  const meshes = buildVariantScene({
    intensity: 55,
    scale: 100,
    splitMode: 'split',
    zoneId,
    mode,
    assemblyMode: 'monobloc',
    legsContact: 'rigid',
    legsBearings: true
  });
  const mold = createMoldHalves(trianglesFromMeshes(meshes, 18));
  cache.set(key, mold);
  return mold;
}

function fingerprint(mesh) {
  return createHash('sha256')
    .update(Buffer.from(mesh.positions.buffer, mesh.positions.byteOffset, mesh.positions.byteLength))
    .update(Buffer.from(mesh.indices.buffer, mesh.indices.byteOffset, mesh.indices.byteLength))
    .digest('hex')
    .slice(0, 16);
}

function validate(mesh) {
  const p = mesh.positions;
  const idx = mesh.indices;
  const triangles = [];
  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3;
    const b = idx[t + 1] * 3;
    const c = idx[t + 2] * 3;
    triangles.push([
      { x: p[a], y: p[a + 1], z: p[a + 2] },
      { x: p[b], y: p[b + 1], z: p[b + 2] },
      { x: p[c], y: p[c + 1], z: p[c + 2] }
    ]);
  }
  return validateTriangleMesh(triangles);
}

test('les deux moitiés sortent fermées et manifold sur les dix variantes', () => {
  for (const key of COMBOS) {
    const { lower, upper } = moldFor(key);
    for (const [name, mesh] of [['basse', lower], ['haute', upper]]) {
      const report = validate(mesh);
      assert.equal(report.boundaryEdges, 0, `${key} ${name} : ${report.boundaryEdges} arêtes ouvertes`);
      assert.equal(report.nonManifoldEdges, 0, `${key} ${name} : ${report.nonManifoldEdges} arêtes non-manifold`);
      assert.equal(report.inconsistentEdges, 0, `${key} ${name} : orientation incohérente`);
      assert.equal(report.degenerateTriangles, 0, `${key} ${name} : ${report.degenerateTriangles} triangles dégénérés`);
      assert.ok(report.ok, `${key} ${name} : maillage refusé par le validateur`);
    }
  }
});

test('les deux moitiés partagent le plan de joint et restent de part et d\'autre', () => {
  for (const key of COMBOS) {
    const { lower, upper, stats } = moldFor(key);
    const zCut = stats.zCut;
    assert.ok(Math.abs(lower.bbox.max[1] - zCut) < 1e-3, `${key} : la moitié basse ne s'arrête pas au plan de joint`);
    assert.ok(Math.abs(upper.bbox.min[1] - zCut) < 1e-3, `${key} : la moitié haute ne commence pas au plan de joint`);
    assert.ok(lower.bbox.min[1] < zCut, `${key} : moitié basse vide`);
    assert.ok(upper.bbox.max[1] > zCut, `${key} : moitié haute vide`);
  }
});

test('la cavité ne mord jamais sur l\'outil', () => {
  for (const key of COMBOS) {
    const { stats } = moldFor(key);
    assert.equal(stats.intrusion, 0, `${key} : l'outil dépasse de ${stats.intrusion.toFixed(3)} mm dans la matière`);
  }
});

test('les deux moitiés sont distinctes : le dessus de l\'outil n\'est pas le miroir du dessous', () => {
  for (const key of COMBOS) {
    const { lower, upper } = moldFor(key);
    assert.notEqual(
      fingerprint(lower),
      fingerprint(upper),
      `${key} : moitiés identiques — le moule ne se refermerait pas`
    );
  }
});

test('empreintes et masses figées des vingt moitiés', () => {
  for (const key of COMBOS) {
    const expected = FROZEN[key];
    assert.ok(expected, `${key} : empreinte non renseignée`);
    const { lower, upper } = moldFor(key);
    assert.equal(fingerprint(lower), expected.lower, `${key} moitié basse`);
    assert.equal(fingerprint(upper), expected.upper, `${key} moitié haute`);
    assert.equal(estimateMoldMass(lower).toFixed(1), expected.mass[0].toFixed(1), `${key} masse basse`);
    assert.equal(estimateMoldMass(upper).toFixed(1), expected.mass[1].toFixed(1), `${key} masse haute`);
  }
});

test('createMoldHalves refuse une géométrie vide', () => {
  assert.throws(() => createMoldHalves([]), /aucun triangle/);
  assert.throws(() => createMoldHalves(new Float32Array(6)), /aucun triangle/);
});

test('l\'archive du moule contient deux .STL valides, le LISEZMOI et la licence', () => {
  const data = buildMoldExportData({ zoneId: 'neck', mode: 'partner' });
  assert.ok(data, 'archive attendue');
  assert.match(data.fileName, /Moule.*\.zip$/);
  assert.equal(data.zipEntries.length, 4, 'deux .STL + LISEZMOI + licence');

  const stl = data.zipEntries.filter((entry) => entry.path.endsWith('.stl'));
  assert.equal(stl.length, 2);
  assert.ok(stl[0].path.startsWith('01_'), 'moitié basse en premier');
  assert.ok(stl[1].path.startsWith('02_'), 'moitié haute en second');
  assert.match(stl[0].path, /Moiti.*basse/, 'nom de la moitié basse');
  assert.match(stl[1].path, /Moiti.*haute/, 'nom de la moitié haute');

  for (const entry of stl) {
    const bytes = entry.content;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = view.getUint32(80, true);
    assert.equal(bytes.byteLength, 84 + count * 50, `${entry.path} : taille incohérente`);
    assert.ok(count > 1000, `${entry.path} : trop peu de triangles`);
    const triangles = [];
    let offset = 84;
    for (let i = 0; i < count; i++) {
      const points = [];
      for (let k = 0; k < 3; k++) {
        points.push({
          x: view.getFloat32(offset + 12 + k * 12, true),
          y: view.getFloat32(offset + 16 + k * 12, true),
          z: view.getFloat32(offset + 20 + k * 12, true)
        });
      }
      triangles.push(points);
      offset += 50;
    }
    const report = validateTriangleMesh(triangles);
    assert.equal(report.ok, true, `${entry.path} : ${report.boundaryEdges} arêtes ouvertes, ${report.nonManifoldEdges} non-manifold`);
  }
});
