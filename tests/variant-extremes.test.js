import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { findSelfIntersections } from '../src/export/self-intersection.js';
import { ZONES } from '../src/data/zones.js';

/**
 * Extrêmes des curseurs : intensité {15, 95} × échelle {80, 120} sur les 10 combinaisons
 * zone × mode (monobloc, découpe demandée). Le maillage doit rester fermé et sans
 * auto-intersection, la boîte englobante doit croître avec l'échelle, et les goupilles
 * d'alignement conservées : 3 par pièce longitudinale, 4 pour Épaules / auto-massage,
 * 1 goupille transversale à clé le cas échéant, aucune sur les kits.
 */

const COMBOS = ZONES.flatMap((zone) => [
  { zoneId: zone.id, mode: 'self' },
  { zoneId: zone.id, mode: 'partner' },
]);

const CONTACT_DEFAULTS = { 'legs/self': { legsContact: 'rigid' }, 'lumbar/partner': { lumbarContact: 'rigid' } };

// Nombre de goupilles (mailages `pinKind: 'dowel'`) attendu, relevé en monobloc / découpe.
const DOWEL_COUNTS = {
  'neck/self': 0,
  'neck/partner': 6, // manche (3) + une fourche (3)
  'shoulders/self': 4,
  'shoulders/partner': 1, // goupille transversale à clé
  'lumbar/self': 1,
  'lumbar/partner': 0, // kit
  'foot/self': 1,
  'foot/partner': 3,
  'legs/self': 0, // kit
  'legs/partner': 3,
};

const INTENSITIES = [15, 95];
const SCALES = [80, 120];

function trianglesOf(geometry) {
  const position = geometry.attributes.position;
  const index = geometry.index;
  const point = (i) => new Vector3().fromBufferAttribute(position, i);
  const triangles = [];
  if (!index) {
    for (let i = 0; i < position.count; i += 3) {
      triangles.push([point(i), point(i + 1), point(i + 2)]);
    }
    return triangles;
  }
  for (let i = 0; i < index.count; i += 3) {
    triangles.push([point(index.getX(i)), point(index.getX(i + 1)), point(index.getX(i + 2))]);
  }
  return triangles;
}

/**
 * Étendue de la variante posée, à l'échelle demandée : `rebuild3DModel()` applique
 * `state.scale / 100` au groupe d'outils (`sceneState.toolGroup.scale`), pas aux
 * géométries ; on rejoue donc ce facteur ici, comme le fait l'affichage.
 */
function posedExtent(meshes, scaleFactor) {
  const box = new Box3();
  const point = new Vector3();
  for (const mesh of meshes) {
    const position = mesh.geometry.attributes.position;
    for (let i = 0; i < position.count; i++) {
      point
        .fromBufferAttribute(position, i)
        .applyQuaternion(mesh.quaternion)
        .multiplyScalar(scaleFactor)
        .add(mesh.position);
      box.expandByPoint(point);
    }
  }
  return box.getSize(new Vector3());
}

for (const { zoneId, mode } of COMBOS) {
  const key = `${zoneId}/${mode}`;

  test(`extrêmes ${key} — maillages propres, bbox croissante avec l’échelle, goupilles conservées`, () => {
    const built = new Map();
    for (const intensity of INTENSITIES) {
      for (const scale of SCALES) {
        const meshes = buildVariantScene({
          intensity,
          scale,
          assemblyMode: 'monobloc',
          splitMode: 'split',
          zoneId,
          mode,
          ...(CONTACT_DEFAULTS[key] || {}),
        });
        const tag = `${key} intensité ${intensity} échelle ${scale}`;
        assert.ok(meshes.length > 0, `${tag} : aucune pièce`);
        for (const mesh of meshes) {
          const triangles = trianglesOf(mesh.geometry);
          const report = validateTriangleMesh(triangles);
          assert.ok(report.ok, `${tag} : maillage invalide — ${JSON.stringify(report)}`);
          const self = findSelfIntersections(triangles);
          assert.equal(self.intersectingPairs, 0, `${tag} : ${self.intersectingPairs} paire(s) en auto-intersection`);
          assert.equal(self.ok, true, `${tag} : auto-intersection signalée`);
        }
        const dowels = meshes.filter((mesh) => mesh.userData.pinKind === 'dowel').length;
        assert.equal(dowels, DOWEL_COUNTS[key], `${tag} : ${dowels} goupilles au lieu de ${DOWEL_COUNTS[key]}`);
        built.set(`${intensity}/${scale}`, posedExtent(meshes, scale / 100));
      }
      const low = built.get(`${intensity}/80`);
      const high = built.get(`${intensity}/120`);
      for (const axis of ['x', 'y', 'z']) {
        assert.ok(
          high[axis] > low[axis],
          `${key} intensité ${intensity} : bbox ${axis} non croissante (${low[axis].toFixed(3)} → ${high[axis].toFixed(3)})`
        );
      }
    }
  });
}
