import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';

/**
 * Jambes / auto-massage — le tambour (demi-longueur 3,055) doit rester entre les
 * bras du cadre. Les bras sont les deux tubes `main` dont la boîte dépasse en Z ;
 * on vérifie leur face intérieure au voisinage du tambour (x > 2).
 *
 * Régression 3.6.2 : les bras à z = ±3,2 avec un rayon de 0,55 descendaient à
 * z = 2,65, donc à l'intérieur des extrémités du tambour (3,055).
 */

const COMBOS = [
  { legsContact: 'tpu' },
  { legsContact: 'rigid' },
  { legsContact: 'rigid', legsBearings: true }
];

test('jambes : le tambour ne traverse pas les bras du cadre', () => {
  for (const combo of COMBOS) {
    const meshes = buildVariantScene({
      zoneId: 'legs',
      mode: 'self',
      scale: 100,
      intensity: 55,
      assemblyMode: 'monobloc',
      splitMode: 'split',
      ...combo
    });

    const drum = meshes.find((mesh) => (mesh.userData.unitLabel || '').startsWith('Tambour'));
    assert.ok(drum, `${combo.legsContact} : tambour introuvable`);
    const drumBox = new Box3().setFromObject(drum);
    const drumHalfZ = Math.max(Math.abs(drumBox.min.z), Math.abs(drumBox.max.z));

    const arms = meshes.filter((mesh) => {
      if (mesh.userData.partGroup !== 'main') return false;
      const geometry = mesh.geometry;
      geometry.computeBoundingBox();
      const box = geometry.boundingBox;
      if (!box) return false;
      const near = Math.min(Math.abs(box.min.z), Math.abs(box.max.z));
      const far = Math.max(Math.abs(box.min.z), Math.abs(box.max.z));
      return near < 2.5 && far > 4.2;
    });
    assert.equal(arms.length, 2, `${combo.legsContact} : deux bras attendus (${arms.length})`);

    for (const arm of arms) {
      const position = arm.geometry.attributes.position;
      let minAbsZ = Infinity;
      for (let i = 0; i < position.count; i++) {
        if (position.getX(i) <= 2.0) continue;
        minAbsZ = Math.min(minAbsZ, Math.abs(position.getZ(i)));
      }
      assert.ok(
        minAbsZ > drumHalfZ + 0.05,
        `${combo.legsContact} : bras à |z| = ${minAbsZ.toFixed(3)} pour un tambour à ${drumHalfZ.toFixed(3)}`
      );
    }
  }
});

/**
 * Les paliers sont des bagues alésées à Ø12,4 autour de l'axe du tambour
 * (x = 3,2, y = 0, |z| ≈ 3,4 à 4,2). Régression 3.8.1 : le bras finissait sur l'axe,
 * sa calotte remplissait l'alésage et les trous disparaissaient de la pièce.
 */
test('jambes : l’alésage des paliers reste libre', () => {
  for (const combo of COMBOS) {
    const meshes = buildVariantScene({
      zoneId: 'legs',
      mode: 'self',
      scale: 100,
      intensity: 55,
      assemblyMode: 'monobloc',
      splitMode: 'split',
      ...combo
    });
    const point = new Vector3();
    let minRadius = Infinity;
    for (const mesh of meshes) {
      if (mesh.userData.partGroup !== 'main') continue;
      mesh.updateMatrix();
      const position = mesh.geometry.attributes.position;
      const index = mesh.geometry.index;
      const read = (i) => point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrix);
      const triangles = index
        ? Array.from({ length: index.count / 3 }, (_, i) =>
            [index.getX(i * 3), index.getX(i * 3 + 1), index.getX(i * 3 + 2)]
          )
        : Array.from({ length: position.count / 3 }, (_, i) => [i * 3, i * 3 + 1, i * 3 + 2]);
      for (const tri of triangles) {
        const centroid = new Vector3();
        for (const i of tri) centroid.add(read(i));
        centroid.multiplyScalar(1 / 3);
        const z = Math.abs(centroid.z);
        // Centre du tourillon foré, entre ses deux faces (|z| 3,205 à 4,155).
        if (z < 3.25 || z > 4.115) continue;
        minRadius = Math.min(minRadius, Math.hypot(centroid.x - 3.2, centroid.y));
      }
    }
    assert.ok(
      minRadius > 0.33,
      `${combo.legsContact} : matière à r = ${minRadius.toFixed(3)} dans l’alésage du palier (Ø12,4 attendu libre)`
    );
  }
});
