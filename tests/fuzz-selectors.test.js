import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveSplitKind,
  getLongitudinalDowelCount,
  getGeneratedPieceMaterials,
} from '../src/state/selectors.js';
import { state } from '../src/state/store.js';

/**
 * Fuzz des sélecteurs avec des entrées inconnues (zones / modes / assemblages hors
 * table) : aucun crash, repli documenté (zone inconnue → profil de la zone par
 * défaut, mode inconnu → « self », coupe par défaut longitudinale, 3 goupilles).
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

const ZONE_IDS = ['neck', 'shoulders', 'lumbar', 'foot', 'legs'];
// `undefined` est réservé aux champs d'état : en argument explicite, il active le
// paramètre par défaut documenté (lecture de `state.mode` / `state.zoneId`).
const JUNK = ['inconnue', '', ' ', 'SELF', 'Partner', 'LEGS', null, 42, {}, [], 'partner '];

function withState(overrides, body) {
  const snapshot = { ...state };
  try {
    Object.assign(state, overrides);
    return body();
  } finally {
    Object.assign(state, snapshot);
  }
}

test('fuzz selectors : zones / modes inconnus — aucun crash, valeurs de repli', () => {
  const rng = mulberry32(0x5e1ec70);
  const pick = (list) => list[Math.floor(rng() * list.length)];
  for (let i = 0; i < 60; i++) {
    const zoneId = rng() < 0.5 ? pick(JUNK) : pick(ZONE_IDS);
    const mode = rng() < 0.5 ? pick(JUNK) : pick(['self', 'partner']);
    const assemblyMode = rng() < 0.3 ? pick(JUNK) : pick(['monobloc', 'screw']);
    const tag = `tirage #${i} zone=${String(zoneId)} mode=${String(mode)} assemblage=${String(assemblyMode)}`;
    const knownZone = ZONE_IDS.includes(zoneId);
    const knownMode = mode === 'self' || mode === 'partner';

    const splitKind = getEffectiveSplitKind(zoneId, mode, assemblyMode);
    assert.ok(['none', 'longitudinal', 'transverse'].includes(splitKind), `${tag} : coupe invalide ${splitKind}`);
    if (!knownZone || !knownMode) {
      assert.equal(splitKind, 'longitudinal', `${tag} : repli de coupe documenté`);
    }

    const dowels = getLongitudinalDowelCount(zoneId, mode);
    assert.ok(Number.isInteger(dowels) && dowels > 0, `${tag} : goupilles invalides`);
    if (zoneId === 'shoulders' && mode === 'self') assert.equal(dowels, 4, tag);
    else assert.equal(dowels, 3, tag);

    const materials = withState(
      {
        zoneId,
        mode,
        assemblyMode: assemblyMode === 'screw' ? 'screw' : 'monobloc',
        intensity: pick([15, 30, 55, 95]),
        legsContact: pick(['rigid', 'tpu']),
        legsBearings: pick([false, true]),
        lumbarContact: pick(['rigid', 'tpu']),
      },
      () => getGeneratedPieceMaterials()
    );
    assert.ok(Array.isArray(materials) && materials.length > 0, `${tag} : matières vides`);
    assert.ok(materials.every((m) => typeof m === 'string' && m.length > 0), `${tag} : matière invalide`);
  }
});

test('fuzz selectors : mode inconnu ≡ « self », zone inconnue ≡ zone par défaut', () => {
  const base = {
    assemblyMode: 'monobloc',
    intensity: 55,
    legsContact: 'rigid',
    legsBearings: false,
    lumbarContact: 'tpu',
  };
  for (const zoneId of ZONE_IDS) {
    const selfMats = withState({ ...base, zoneId, mode: 'self' }, () => getGeneratedPieceMaterials());
    for (const badMode of ['bogus', '', null, 'PARTNER', 42]) {
      const mats = withState({ ...base, zoneId, mode: badMode }, () => getGeneratedPieceMaterials());
      assert.deepEqual(mats, selfMats, `${zoneId} mode ${String(badMode)} ≡ self`);
      assert.equal(getEffectiveSplitKind(zoneId, badMode, 'monobloc'), 'longitudinal');
    }
  }
  for (const badZone of ['inconnue', '', null, undefined, 42]) {
    for (const mode of ['self', 'partner']) {
      const expected = withState({ ...base, zoneId: 'neck', mode }, () => getGeneratedPieceMaterials());
      const mats = withState({ ...base, zoneId: badZone, mode }, () => getGeneratedPieceMaterials());
      assert.deepEqual(mats, expected, `zone ${String(badZone)} ≡ défaut neck`);
    }
  }
});
