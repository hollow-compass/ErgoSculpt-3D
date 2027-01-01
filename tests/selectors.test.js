import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getEffectiveSplitKind,
  getLongitudinalDowelCount,
  getGeneratedPieceMaterials,
} from '../src/state/selectors.js';
import { state } from '../src/state/store.js';

/**
 * Sélecteurs dérivés (`src/state/selectors.js`) : table complète zone × mode × mode
 * d'assemblage, comptage des goupilles longitudinales et matières recommandées.
 * Aucun test ne les couvrait directement.
 */

const ZONE_IDS = ['neck', 'shoulders', 'lumbar', 'foot', 'legs'];
const MODES = ['self', 'partner'];
const ASSEMBLY_MODES = ['monobloc', 'screw'];

// Table attendue : kits et Nuque / auto-massage sans découpe, Épaules / par un proche
// en coupe transversale, tout le reste en coupe longitudinale.
const EXPECTED_SPLIT = {
  'neck/self': { monobloc: 'none', screw: 'none' },
  'neck/partner': { monobloc: 'longitudinal', screw: 'longitudinal' },
  'shoulders/self': { monobloc: 'longitudinal', screw: 'longitudinal' },
  'shoulders/partner': { monobloc: 'transverse', screw: 'transverse' },
  'lumbar/self': { monobloc: 'transverse', screw: 'none' },
  'lumbar/partner': { monobloc: 'none', screw: 'none' },
  'foot/self': { monobloc: 'transverse', screw: 'none' },
  'foot/partner': { monobloc: 'longitudinal', screw: 'longitudinal' },
  'legs/self': { monobloc: 'none', screw: 'none' },
  'legs/partner': { monobloc: 'longitudinal', screw: 'longitudinal' },
};

/** Joue un corps de test avec un état remis à son instantané initial. */
function withState(overrides, body) {
  const snapshot = { ...state };
  try {
    Object.assign(state, overrides);
    body();
  } finally {
    Object.assign(state, snapshot);
  }
}

test('selectors : getEffectiveSplitKind suit la table des 10 combinaisons × 2 assemblages', () => {
  for (const zoneId of ZONE_IDS) {
    for (const mode of MODES) {
      for (const assemblyMode of ASSEMBLY_MODES) {
        const expected = EXPECTED_SPLIT[`${zoneId}/${mode}`][assemblyMode];
        assert.equal(
          getEffectiveSplitKind(zoneId, mode, assemblyMode),
          expected,
          `${zoneId}/${mode}/${assemblyMode}`
        );
        // Les mêmes règles via les paramètres par défaut, lus dans `state`.
        withState({ zoneId, mode, assemblyMode }, () => {
          assert.equal(getEffectiveSplitKind(), expected, `${zoneId}/${mode}/${assemblyMode} (défauts)`);
        });
      }
    }
  }
});

test('selectors : 4 goupilles longitudinales pour Épaules / auto-massage, 3 sinon', () => {
  assert.equal(getLongitudinalDowelCount('shoulders', 'self'), 4);
  for (const zoneId of ZONE_IDS) {
    for (const mode of MODES) {
      const expected = zoneId === 'shoulders' && mode === 'self' ? 4 : 3;
      assert.equal(getLongitudinalDowelCount(zoneId, mode), expected, `${zoneId}/${mode}`);
    }
  }
  withState({ zoneId: 'shoulders', mode: 'self' }, () => {
    assert.equal(getLongitudinalDowelCount(), 4);
  });
  withState({ zoneId: 'neck', mode: 'partner' }, () => {
    assert.equal(getLongitudinalDowelCount(), 3);
  });
});

test('selectors : matières des kits Jambes et Lombaire selon le contact', () => {
  for (const [zoneId, contactField] of [['legs', 'legsContact'], ['lumbar', 'lumbarContact']]) {
    const mode = zoneId === 'legs' ? 'self' : 'partner';
    withState({ zoneId, mode, [contactField]: 'rigid', assemblyMode: 'monobloc', intensity: 55 }, () => {
      assert.deepEqual(getGeneratedPieceMaterials(), ['PETG'], `${zoneId}/${mode} rigide`);
    });
    withState({ zoneId, mode, [contactField]: 'tpu', assemblyMode: 'monobloc', intensity: 55 }, () => {
      assert.deepEqual(getGeneratedPieceMaterials(), ['PETG', 'TPU 95A'], `${zoneId}/${mode} TPU`);
    });
  }
});

test('selectors : une intensité ≤ 30 ajoute le TPU 95A à un modèle rigide monobloc', () => {
  withState({ zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc', intensity: 15 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PETG', 'TPU 95A']);
  });
  withState({ zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc', intensity: 30 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PETG', 'TPU 95A']);
  });
  withState({ zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc', intensity: 55 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PETG']);
  });
  withState({ zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc', intensity: 95 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PETG']);
  });
  // Un modèle déjà bi-matière n'est pas dupliqué.
  withState({ zoneId: 'neck', mode: 'self', assemblyMode: 'monobloc', intensity: 15 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PLA+', 'TPU 95A']);
  });
});

test('selectors : en mode vissé la matière rigide du profil + TPU 95A', () => {
  withState({ zoneId: 'neck', mode: 'partner', assemblyMode: 'screw', intensity: 55 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PETG', 'TPU 95A']);
  });
  withState({ zoneId: 'neck', mode: 'self', assemblyMode: 'screw', intensity: 55 }, () => {
    assert.deepEqual(getGeneratedPieceMaterials(), ['PLA+', 'TPU 95A']);
  });
});
