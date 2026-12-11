import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { ZONES } from '../src/data/zones.js';

/**
 * Recette des 10 combinaisons (5 zones × 2 modes) : Jambes / Auto-massage compte trois
 * réglages (TPU, rigide, rigide + roulements) et Lombaire / Par un proche deux contacts
 * (rigide, TPU), ce qui fige 13 empreintes.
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
  'neck/self': '85f5ba87fb3ea3b2',
  'neck/partner': '7b23cee6a00acf48',
  'shoulders/self': 'f3d009dd933e0de2',
  'shoulders/partner': '9e9be7ac9b56dc91',
  'lumbar/self': 'f5384a90d6b4264c',
  'lumbar/partner/rigid': 'd2feaaf9162acbe6',
  'lumbar/partner/tpu': '4ba7e8213a7d574c',
  'foot/self': '68275b9f0c675d60',
  'foot/partner': '2327da58a97fe1e2',
  'legs/self/tpu': '767f8026464dd639',
  'legs/self/rigid': '6444a073e3a03310',
  'legs/self/rigid/bearings': 'db8d40c6ebf30fa3',
  'legs/partner': '6df67fe8dc1606d7',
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

const KIT_CONTACT_FIELD = { 'lumbar/partner': 'lumbarContact' };

for (const { zoneId, mode } of COMBOS) {
  const id = `${zoneId}/${mode}`;
  const isLegsSelf = id === 'legs/self';
  const contactField = isLegsSelf ? 'legsContact' : KIT_CONTACT_FIELD[id];
  const variants = isLegsSelf
    ? [
        { legsContact: 'tpu' },
        { legsContact: 'rigid' },
        { legsContact: 'rigid', legsBearings: true }
      ]
    : contactField
      ? [{ [contactField]: 'rigid' }, { [contactField]: 'tpu' }]
      : [{}];
  for (const extra of variants) {
    const key = isLegsSelf
      ? `${id}/${extra.legsContact}${extra.legsBearings ? '/bearings' : ''}`
      : contactField
        ? `${id}/${extra[contactField]}`
        : id;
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
