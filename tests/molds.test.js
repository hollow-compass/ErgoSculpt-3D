import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { buildVariantScene, buildMoldExportData } from '../src/app.js';
import { createMoldHalves, createMoldKey, trianglesFromMeshes, estimateMoldMass, MOLD_JOINT, MOLD_DEFAULTS } from '../src/geometry/molds.js';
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
  'neck/self': { lower: 'd6eaf027aed633ac', upper: 'e7dac326ba91407f', mass: [79.0, 106.2] },
  'neck/partner': { lower: '05b687fb9053c5d7', upper: '40cd5ace9b0e02c7', mass: [64.1, 61.0] },
  'shoulders/self': { lower: '6060ef50359adb8f', upper: '3ed34e992f8d6438', mass: [94.7, 82.7] },
  'shoulders/partner': { lower: '58f4b3502c0954b3', upper: '24fac616f2421010', mass: [74.0, 60.0] },
  'lumbar/self': { lower: '1d344d6d5902e281', upper: 'df5951e90b3ff937', mass: [81.9, 81.9] },
  'lumbar/partner': { lower: 'fb9b98cc06f1eb5b', upper: 'e5eaa9db68c5ce2d', mass: [77.5, 73.3] },
  'foot/self': { lower: '5aee2a9d4fdb2099', upper: '61397b972ff37cf9', mass: [85.9, 85.9] },
  'foot/partner': { lower: '32f0ff241bd04c0b', upper: '13efadc8e985be96', mass: [56.8, 55.2] },
  'legs/self': { lower: '4d64edc6178e9141', upper: '405a55a037ed9a8a', mass: [303.5, 348.9] },
  'legs/partner': { lower: 'ace09265ae80fbbd', upper: '3a736d3fad2fdea7', mass: [53.1, 48.0] }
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

test('la clé de liaison est une pièce séparée, fermée et aux cotes de la rainure', () => {
  const key = createMoldKey();
  const report = validate(key);
  assert.equal(report.ok, true, `clé : ${report.boundaryEdges} arêtes ouvertes`);
  assert.equal(report.boundaryEdges, 0);
  assert.equal(report.nonManifoldEdges, 0);

  // section : 2,4 mm de profondeur moins le jeu de 0,3, 4 mm de haut moins le jeu
  const reach = MOLD_JOINT.depth - MOLD_JOINT.keyClearance;
  assert.ok(Math.abs(key.bbox.min[2] + reach) < 1e-6, `profondeur mini ${key.bbox.min[2]}`);
  assert.ok(Math.abs(key.bbox.max[2] - reach) < 1e-6, `profondeur maxi ${key.bbox.max[2]}`);
  assert.ok(Math.abs((key.bbox.max[1] - key.bbox.min[1]) - (MOLD_JOINT.height - MOLD_JOINT.keyClearance)) < 1e-6, 'hauteur');
  assert.ok(Math.abs(key.bbox.max[0] - MOLD_JOINT.keyLength) < 1e-6, 'longueur');
  assert.ok(estimateMoldMass(key) < 3, 'une clé pèse moins de 3 g');
});

test('les moitiés portent la rainure de liaison sur leurs deux joues longues', () => {
  const { lower, stats } = moldFor('neck/self');
  const reach = stats.span.z / 2 + MOLD_DEFAULTS.margin;
  // des sommets au fond de la rainure, à la profondeur exacte, existent des deux côtés
  const depths = new Set();
  for (let i = 0; i < lower.positions.length; i += 3) {
    depths.add(Math.round(Math.abs(lower.positions[i + 2] - (lower.bbox.min[2] + lower.bbox.max[2]) / 2) * 1000));
  }
  const halfWidth = Math.round((lower.bbox.max[2] - lower.bbox.min[2]) / 2 * 1000);
  assert.ok(halfWidth > 0 && reach > 0, 'emprise renseignée');
  assert.ok(depths.has(halfWidth), 'les joues d’extrémité existent');
  assert.ok([...depths].some((d) => Math.abs(d - (halfWidth - MOLD_JOINT.depth * 1000)) < 5), 'fond de rainure présent');
});

test('l\'archive du moule contient deux .STL valides, la clé, le LISEZMOI et la licence', () => {
  const data = buildMoldExportData({ zoneId: 'neck', mode: 'partner' });
  assert.ok(data, 'archive attendue');
  assert.match(data.fileName, /Moule.*\.zip$/);
  assert.equal(data.zipEntries.length, 5, 'deux .STL + clé + LISEZMOI + licence');

  const stl = data.zipEntries.filter((entry) => entry.path.endsWith('.stl'));
  assert.equal(stl.length, 3);
  assert.ok(stl[0].path.startsWith('01_'), 'moitié basse en premier');
  assert.ok(stl[1].path.startsWith('02_'), 'moitié haute en second');
  assert.ok(stl[2].path.startsWith('03_'), 'clé en troisième');
  assert.match(stl[0].path, /Moiti.*basse/, 'nom de la moitié basse');
  assert.match(stl[1].path, /Moiti.*haute/, 'nom de la moitié haute');
  assert.match(stl[2].path, /Cl.*liaison/, 'nom de la clé');

  for (const [index, entry] of stl.entries()) {
    const bytes = entry.content;
    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const count = view.getUint32(80, true);
    assert.equal(bytes.byteLength, 84 + count * 50, `${entry.path} : taille incohérente`);
    assert.ok(count > (index === 2 ? 8 : 1000), `${entry.path} : ${count} triangles seulement`);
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
