import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVariantScene, buildExportUnits } from '../src/app.js';

/**
 * Jambes / auto-massage — les quatre combinaisons (A/B × TPU/rigide) doivent
 * avoir une vue éclatée utile : les pièces s'écartent, mais l'export continue
 * de partir des poses d'usage (l'éclatement est purement visuel).
 */

const COMBOS = [
  { legsShape: 'stick', legsContact: 'tpu' },
  { legsShape: 'stick', legsContact: 'rigid' },
  { legsShape: 'pistol', legsContact: 'tpu' },
  { legsShape: 'pistol', legsContact: 'rigid' }
];

const BASE = {
  zoneId: 'legs',
  mode: 'self',
  scale: 100,
  intensity: 55,
  assemblyMode: 'monobloc',
  splitMode: 'split',
  viewPose: 'usage'
};

const positions = (meshes) => meshes.map((mesh) => [mesh.position.x, mesh.position.y, mesh.position.z]);

const unitShape = (units) => units.map((unit) => ({
  label: unit.label,
  materialRole: unit.materialRole,
  width: unit.width,
  depth: unit.depth,
  height: unit.height
}));

for (const combo of COMBOS) {
  const key = `${combo.legsShape}/${combo.legsContact}`;

  test(`vue éclatée jambes ${key} — les pièces s'écartent, l'export reste assemblé`, () => {
    const assembled = buildVariantScene({ ...BASE, ...combo, explodedView: false });
    const exploded = buildVariantScene({ ...BASE, ...combo, explodedView: true });

    assert.equal(exploded.length, assembled.length, `${key} : même nombre de pièces`);
    const before = positions(assembled);
    const after = positions(exploded);
    const moved = before.filter((point, index) => point.some((value, axis) => Math.abs(value - after[index][axis]) > 1e-9));
    assert.ok(moved.length >= 2, `${key} : au moins deux pièces doivent s'écarter (${moved.length})`);

    const unitsAssembled = buildExportUnits({ ...BASE, ...combo, explodedView: false });
    const unitsExploded = buildExportUnits({ ...BASE, ...combo, explodedView: true });
    assert.equal(unitsAssembled.length, 4, `${key} : quatre pièces exportées`);
    assert.deepEqual(
      unitShape(unitsExploded),
      unitShape(unitsAssembled),
      `${key} : l'export ne doit pas dépendre de la vue éclatée`
    );
  });
}
