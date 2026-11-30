import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { ZONES } from '../src/data/zones.js';

/**
 * Recette des 12 variantes (6 zones × 2 modes).
 *
 * `buildVariantScene()` rejoue le vrai `rebuild3DModel()` sans navigateur : chaque
 * combinaison doit produire des maillages fermés (aucune arête ouverte, aucune
 * facette dégénérée ni inversée) et rester géométriquement stable, en monobloc
 * comme en assemblage vissé.
 *
 * Les empreintes changent uniquement si la géométrie change volontairement : les
 * mettre à jour dans le même commit que la modification, jamais pour faire passer
 * un test. Elles servent de filet aux remaniements internes de `src/app.js`.
 */

const COMBOS = ZONES.flatMap((zone) => [
  { zoneId: zone.id, mode: 'self' },
  { zoneId: zone.id, mode: 'partner' },
]);

// Renseignées par la première exécution (voir `variantFingerprint`).
const EXPECTED = {
  'neck/self': '8e22e505a15e97c0',
  'neck/partner': '064906cf917241ba',
  'shoulders/self': '6b4f728e16030115',
  'shoulders/partner': '16fe2c113b9873cc',
  'lumbar/self': 'f40ad06740e3ce4e',
  'lumbar/partner': 'fd7d48be92df0626',
  'foot/self': '9830a47784698e3c',
  'foot/partner': 'f77acf5f53bf0ca6',
  'forearm/self': 'e96b9862313f6be3',
  'forearm/partner': 'a7bf7c4da2cb8a04',
  'legs/self/stick/tpu': '89228d2e8c8cbc42',
  'legs/self/stick/rigid': 'f039329f18c5517d',
  'legs/self/pistol/tpu': '47e6f4984b69c6ea',
  'legs/self/pistol/rigid': '501e314524522f0c',
  'legs/partner': '3a356f6ec2e03a38',
};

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
 * Empreinte de la variante : maillages dans l'ordre de construction, sommets,
 * index, rôles et pose d'assemblage (position + orientation).
 */
function variantFingerprint(meshes) {
  const hash = createHash('sha256');
  for (const mesh of meshes) {
    const position = mesh.geometry.attributes.position;
    hash.update(Buffer.from(position.array.buffer, position.array.byteOffset, position.array.byteLength));
    if (mesh.geometry.index) {
      hash.update(Buffer.from(mesh.geometry.index.array.buffer, mesh.geometry.index.array.byteOffset, mesh.geometry.index.array.byteLength));
    }
    hash.update(`${mesh.userData.role || ''}|${mesh.userData.partGroup || ''};`);
    hash.update(`${mesh.position.x},${mesh.position.y},${mesh.position.z};`);
    hash.update(`${mesh.quaternion.x},${mesh.quaternion.y},${mesh.quaternion.z},${mesh.quaternion.w};`);
  }
  return hash.digest('hex').slice(0, 16);
}

function build(overrides) {
  return buildVariantScene({ intensity: 55, scale: 100, splitMode: 'split', ...overrides });
}

function assertClosed(zoneId, mode, assemblyMode, meshes) {
  assert.ok(meshes.length > 0, `${zoneId}/${mode} (${assemblyMode}) doit produire des pièces`);
  assert.ok(
    meshes.some((mesh) => mesh.userData.role === 'body'),
    `${zoneId}/${mode} (${assemblyMode}) doit produire un corps`
  );
  for (const mesh of meshes) {
    const report = validateTriangleMesh(trianglesOf(mesh.geometry));
    assert.ok(
      report.ok,
      `${zoneId}/${mode} (${assemblyMode}) : maillage invalide — ${JSON.stringify(report)}`
    );
  }
}

for (const { zoneId, mode } of COMBOS) {
  const isLegsSelf = zoneId === 'legs' && mode === 'self';
  const variants = isLegsSelf
    ? [
        { legsShape: 'stick', legsContact: 'tpu' },
        { legsShape: 'stick', legsContact: 'rigid' },
        { legsShape: 'pistol', legsContact: 'tpu' },
        { legsShape: 'pistol', legsContact: 'rigid' }
      ]
    : [{}];
  for (const extra of variants) {
    const key = isLegsSelf
      ? `${zoneId}/${mode}/${extra.legsShape}/${extra.legsContact}`
      : `${zoneId}/${mode}`;
    test(`variante ${key} — maillages fermés et empreinte stable`, () => {
      const meshes = build({ zoneId, mode, assemblyMode: 'monobloc', ...extra });
      assertClosed(zoneId, mode, 'monobloc', meshes);
      const fingerprint = variantFingerprint(meshes);
      assert.equal(
        fingerprint,
        EXPECTED[key],
        `empreinte ${key} : attendu ${EXPECTED[key] || '(vide)'}, obtenu ${fingerprint}`
      );
    });

    test(`variante ${key} — assemblage vissé fermé`, () => {
      const meshes = build({ zoneId, mode, assemblyMode: 'screw', ...extra });
      assertClosed(zoneId, mode, 'screw', meshes);
      assert.ok(
        meshes.length >= 3,
        `${key} vissé doit produire corps, embouts et filetages (${meshes.length})`
      );
    });
  }
}
