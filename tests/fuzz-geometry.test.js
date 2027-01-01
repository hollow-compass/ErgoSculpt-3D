import test from 'node:test';
import assert from 'node:assert/strict';
import { Box3, Vector3 } from 'three';
import { buildVariantScene } from '../src/app.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { findSelfIntersections } from '../src/export/self-intersection.js';
import { ZONES } from '../src/data/zones.js';

/**
 * Fuzz géométrique seedé (PRNG mulberry32 local, déterministe) : 15 tirages bornés
 * (10 combinaisons zone × mode couvertes au moins une fois, puis 5 tirages libres)
 * avec des paramètres dans les bornes UI (intensité 15–95, échelle 80–120, mode
 * d'assemblage, jeu de filetage, options de contact / empreintes / vue éclatée).
 *
 * Invariants attendus de chaque maillage : fermé et sans facette dégénérée
 * (`validateTriangleMesh`), zéro auto-intersection, volume signé fini et positif
 * (normales sortantes), sommets et boîte englobante finis.
 */

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const COMBOS = ZONES.flatMap((zone) => [
  { zoneId: zone.id, mode: 'self' },
  { zoneId: zone.id, mode: 'partner' },
]);

const CONTACT_DEFAULTS = { 'legs/self': { legsContact: 'rigid' }, 'lumbar/partner': { lumbarContact: 'rigid' } };

function trianglesOf(geometry) {
  const position = geometry.attributes.position;
  const index = geometry.index;
  const point = (i) => new Vector3().fromBufferAttribute(position, i);
  const triangles = [];
  if (!index) {
    for (let i = 0; i < position.count; i += 3) triangles.push([point(i), point(i + 1), point(i + 2)]);
    return triangles;
  }
  for (let i = 0; i < index.count; i += 3) {
    triangles.push([point(index.getX(i)), point(index.getX(i + 1)), point(index.getX(i + 2))]);
  }
  return triangles;
}

function signedVolume(triangles) {
  let volume = 0;
  for (const [a, b, c] of triangles) {
    volume += a.dot(new Vector3().crossVectors(b, c)) / 6;
  }
  return volume;
}

function randomDraw(rng, combo, index) {
  const pick = (list) => list[Math.floor(rng() * list.length)];
  const between = (lo, hi) => Math.round(lo + rng() * (hi - lo));
  const key = `${combo.zoneId}/${combo.mode}`;
  return {
    index,
    params: {
      ...combo,
      intensity: between(15, 95),
      scale: between(80, 120),
      assemblyMode: pick(['monobloc', 'screw']),
      splitMode: 'split',
      threadClearance: pick([0.15, 0.25, 0.4]),
      padPockets: pick([false, true]),
      legsBearings: pick([false, true]),
      explodedView: pick([false, true]),
      ...(CONTACT_DEFAULTS[key] || {
        legsContact: pick(['rigid', 'tpu']),
        lumbarContact: pick(['rigid', 'tpu']),
      }),
      ...(rng() < 0.5 ? { legsContact: pick(['rigid', 'tpu']) } : {}),
      ...(rng() < 0.5 ? { lumbarContact: pick(['rigid', 'tpu']) } : {}),
    },
  };
}

test('fuzz géométrique seedé : 15 tirages zone × mode restent fermés, sans auto-intersection, volume et bbox finis', () => {
  const rng = mulberry32(0x5eed1234);
  const draws = [];
  for (let i = 0; i < 15; i++) {
    draws.push(randomDraw(rng, COMBOS[i % COMBOS.length], i));
  }

  for (const { index, params } of draws) {
    const tag = `tirage #${index} ${params.zoneId}/${params.mode} ${JSON.stringify(params)}`;
    const meshes = buildVariantScene(params);
    assert.ok(meshes.length > 0, `${tag} : aucune pièce`);

    const box = new Box3();
    for (const mesh of meshes) {
      const geometry = mesh.geometry;
      const position = geometry.attributes.position;
      assert.ok(position && position.count > 0, `${tag} : géométrie vide`);
      for (let i = 0; i < position.count; i++) {
        const x = position.getX(i);
        const y = position.getY(i);
        const z = position.getZ(i);
        assert.ok(Number.isFinite(x) && Number.isFinite(y) && Number.isFinite(z), `${tag} : sommet non fini`);
        box.expandByPoint(new Vector3(x, y, z));
      }

      const triangles = trianglesOf(geometry);
      const report = validateTriangleMesh(triangles);
      assert.ok(report.ok, `${tag} : maillage invalide (${mesh.userData.role || 'pièce'}) — ${JSON.stringify(report)}`);
      const self = findSelfIntersections(triangles);
      assert.equal(self.intersectingPairs, 0, `${tag} : ${self.intersectingPairs} paire(s) en auto-intersection`);
      assert.equal(self.ok, true, `${tag} : auto-intersection signalée`);

      const volume = signedVolume(triangles);
      assert.ok(Number.isFinite(volume) && volume > 0, `${tag} : volume signé non positif (${volume}) — normales rentrantes`);
    }

    assert.equal(box.isEmpty(), false, `${tag} : boîte englobante vide`);
    const size = box.getSize(new Vector3());
    for (const axis of ['x', 'y', 'z']) {
      assert.ok(Number.isFinite(box.min[axis]) && Number.isFinite(box.max[axis]), `${tag} : bbox non finie sur ${axis}`);
      assert.ok(size[axis] > 0, `${tag} : bbox nulle sur ${axis}`);
    }
  }
});
