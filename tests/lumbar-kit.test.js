import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';

/**
 * Lombaire / par un proche — le tambour Peanut est enfilé sur l'axe, entre les deux
 * paliers du cadre.
 *
 * Régression trouvée à l'écran en 3.18.0 : la géométrie du tambour est construite
 * autour de Y (sa pose d'impression), donc sans rotation d'assemblage il se
 * retrouvait **debout** au milieu du cadre — l'empreinte de `variant-smoke` ne
 * pouvait pas le voir, puisqu'elle ne compare que des hachages.
 *
 * Les deux contacts (rigide, TPU) partagent la même forme : seule la matière et le
 * jeu d'alésage changent (0,35 mm / 0,25 mm).
 */

const CONTACTS = ['rigid', 'tpu'];

test('lombaire partenaire : tambour coaxial en Z, entre les paliers, sans toucher les bras', () => {
  for (const lumbarContact of CONTACTS) {
    const meshes = buildVariantScene({
      zoneId: 'lumbar',
      mode: 'partner',
      scale: 100,
      intensity: 55,
      assemblyMode: 'monobloc',
      splitMode: 'split',
      lumbarContact
    });

    const drum = meshes.find((mesh) => (mesh.userData.unitLabel || '').startsWith('Tambour'));
    assert.ok(drum, `${lumbarContact} : tambour introuvable`);

    // 1. L'axe du tambour est couché en Z : son +Y local doit pointer sur ±Z.
    const axis = new Vector3(0, 1, 0).applyQuaternion(drum.quaternion);
    assert.ok(
      Math.abs(axis.z) > 0.99,
      `${lumbarContact} : tambour non coaxial à l'axe (Y local -> ${axis.toArray().map((n) => n.toFixed(2)).join(', ')})`
    );

    const drumBox = new Box3().setFromObject(drum);
    const drumHalfLen = Math.max(Math.abs(drumBox.min.z), Math.abs(drumBox.max.z));
    assert.ok(
      Math.abs(drumHalfLen - 3.9) < 1e-3,
      `${lumbarContact} : demi-longueur ${drumHalfLen.toFixed(3)} au lieu de 3,9`
    );

    // 2. Il reste entre les paliers (z = ±4,6, demi-épaisseur 0,475).
    assert.ok(
      drumHalfLen < 4.6 - 0.475,
      `${lumbarContact} : tambour ${drumHalfLen.toFixed(3)} plus long que l'ouverture des paliers`
    );

    const drumMaxR = (() => {
      const c = drumBox.getCenter(new Vector3());
      // Rayon mesuré depuis l'axe du tambour : le groupe d'outils est translaté en Y.
      return Math.max(
        drumBox.max.x - c.x, c.x - drumBox.min.x,
        drumBox.max.y - c.y, c.y - drumBox.min.y
      );
    })();

    // 3. Les bras (longs en X, minces en Z) restent au-delà du rayon du tambour.
    const arms = meshes.filter((mesh) => {
      if (mesh.userData.partGroup !== 'main') return false;
      const box = new Box3().setFromObject(mesh);
      return (box.max.x - box.min.x) > 4 && (box.max.z - box.min.z) < 2;
    });
    assert.equal(arms.length, 2, `${lumbarContact} : ${arms.length} bras au lieu de 2`);
    for (const arm of arms) {
      const box = new Box3().setFromObject(arm);
      const inner = Math.min(Math.abs(box.min.z), Math.abs(box.max.z));
      assert.ok(
        inner > drumMaxR + 0.5,
        `${lumbarContact} : bras à |z| = ${inner.toFixed(3)} pour un tambour de rayon ${drumMaxR.toFixed(3)}`
      );
    }
  }
});
