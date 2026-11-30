import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';
import { DEFAULT_ROW_WIDTH_MM } from '../src/export/plate.js';

/**
 * Pose « plateau » de l'aperçu : la disposition affichée doit être celle du fichier.
 *
 * Le rangement est produit par `packUnitsOnPlate()` (`src/export/plate.js`), le même
 * que l'export `.3MF` : aucune pièce ne se chevauche, et la largeur totale reste dans
 * la largeur de rangée utile (225 mm par défaut, ou largeur du plateau − 2 × 5 mm).
 */

const MM_PER_UNIT = 18;
const EPSILON_MM = 0.01;

/** Emprises 2D (mm) des pivots de pose plateau, dans l'ordre de construction. */
function plateFootprints(zoneId, mode, legsContact, legsBearings) {
  const meshes = buildVariantScene({
    zoneId,
    mode,
    ...(legsContact ? { legsContact, legsBearings } : {}),
    assemblyMode: 'screw',
    intensity: 55,
    scale: 100,
    splitMode: 'split',
    viewPose: 'print'
  });
  const pivots = [...new Set(meshes.map((mesh) => mesh.parent))].filter(
    (parent) => parent && parent.userData && parent.userData.isPrintPivot
  );
  assert.ok(pivots.length > 0, `${zoneId}/${mode} : aucun pivot de pose plateau`);
  return pivots.map((pivot) => {
    pivot.updateMatrixWorld(true);
    const box = new Box3().setFromObject(pivot);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    return {
      minX: (center.x - size.x / 2) * MM_PER_UNIT,
      maxX: (center.x + size.x / 2) * MM_PER_UNIT,
      minZ: (center.z - size.z / 2) * MM_PER_UNIT,
      maxZ: (center.z + size.z / 2) * MM_PER_UNIT
    };
  });
}

for (const [zoneId, mode, legsContact, legsBearings] of [
  ['shoulders', 'partner'],
  ['neck', 'partner'],
  ['legs', 'self', 'tpu', false],
  ['legs', 'self', 'rigid', false],
  ['legs', 'self', 'rigid', true]
]) {
  const key = legsContact
    ? `${zoneId}/${mode}/${legsContact}${legsBearings ? '/bearings' : ''}`
    : `${zoneId}/${mode}`;
  test(`pose plateau ${key} — pas de chevauchement, largeur utile respectée`, () => {
    const footprints = plateFootprints(zoneId, mode, legsContact, legsBearings);

    for (let i = 0; i < footprints.length; i++) {
      for (let j = i + 1; j < footprints.length; j++) {
        const a = footprints[i];
        const b = footprints[j];
        const overlapX = Math.min(a.maxX, b.maxX) - Math.max(a.minX, b.minX);
        const overlapZ = Math.min(a.maxZ, b.maxZ) - Math.max(a.minZ, b.minZ);
        assert.ok(
          overlapX <= EPSILON_MM || overlapZ <= EPSILON_MM,
          `${key} : pièces ${i} et ${j} se chevauchent (${overlapX.toFixed(2)} × ${overlapZ.toFixed(2)} mm)`
        );
      }
    }

    const totalWidth = Math.max(...footprints.map((f) => f.maxX)) - Math.min(...footprints.map((f) => f.minX));
    assert.ok(
      totalWidth <= DEFAULT_ROW_WIDTH_MM + EPSILON_MM,
      `${key} : pose large de ${totalWidth.toFixed(1)} mm pour ${DEFAULT_ROW_WIDTH_MM} mm utiles`
    );
  });
}
