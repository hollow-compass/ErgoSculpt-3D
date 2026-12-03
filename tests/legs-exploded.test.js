import test from 'node:test';
import assert from 'node:assert/strict';
import { buildVariantScene, buildExportUnits } from '../src/app.js';

/**
 * Jambes / auto-massage — les quatre combinaisons (A/B × TPU/rigide) doivent
 * avoir une vue éclatée utile : les pièces s'écartent, mais l'export continue
 * de partir des poses d'usage (l'éclatement est purement visuel).
 */

const COMBOS = [
  { legsContact: 'tpu' },
  { legsContact: 'rigid' },
  { legsContact: 'rigid', legsBearings: true }
];

const BASE = {
  zoneId: 'legs',
  mode: 'self',
  scale: 100,
  intensity: 55,
  assemblyMode: 'monobloc',
  splitMode: 'split'
};

const positions = (meshes) => meshes.map((mesh) => [mesh.position.x, mesh.position.y, mesh.position.z]);

/** Intervalle occupé sur l'axe Z par un maillage, quaternion et pose compris. */
const worldZSpan = (mesh) => {
  const p = mesh.geometry.attributes.position;
  const q = mesh.quaternion;
  let lo = Infinity;
  let hi = -Infinity;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const y = p.getY(i);
    const z = p.getZ(i);
    const tx = 2 * (q.y * z - q.z * y);
    const ty = 2 * (q.z * x - q.x * z);
    const tz = 2 * (q.x * y - q.y * x);
    const world = z + q.w * tz + (q.x * ty - q.y * tx) + mesh.position.z;
    lo = Math.min(lo, world);
    hi = Math.max(hi, world);
  }
  return [lo, hi];
};

const unitShape = (units) => units.map((unit) => ({
  label: unit.label,
  materialRole: unit.materialRole,
  width: unit.width,
  depth: unit.depth,
  height: unit.height
}));

for (const combo of COMBOS) {
  const key = `${combo.legsContact}${combo.legsBearings ? '/bearings' : ''}`;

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

for (const combo of COMBOS) {
  const key = `${combo.legsContact}${combo.legsBearings ? '/bearings' : ''}`;

  test(`vue éclatée jambes ${key} — l'axe sort, le capuchon se détache`, () => {
    const exploded = buildVariantScene({ ...BASE, ...combo, explodedView: true });
    const axle = exploded.find((mesh) => mesh.userData.unitLabel === 'Axe');
    const cap = exploded.find((mesh) => mesh.userData.unitLabel === "Capuchon d'axe");
    assert.ok(axle, `${key} : axe présent`);
    assert.ok(cap, `${key} : capuchon présent`);

    // L'axe glisse de 4,5 unité vers +Z : le capuchon doit se retrouver au-delà de
    // son filetage, sinon les deux pièces restent collées dans la vue éclatée.
    const [, axleFar] = worldZSpan(axle);
    const [capNear] = worldZSpan(cap);
    const gap = (capNear - axleFar) * 18; // mm
    assert.ok(
      gap >= 9,
      `${key} : le capuchon doit être séparé de l'axe (écart ${gap.toFixed(1)} mm, attendu ≥ 9 mm)`
    );
  });
}
