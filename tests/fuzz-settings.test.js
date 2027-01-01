import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { loadPersistedSettings } from '../src/state/persistence.js';
import { state, viewState } from '../src/state/store.js';

const require = createRequire(import.meta.url);
const { sanitizeSettings } = require('../electron/settings.cjs');

/**
 * Fuzz de persistance seedé (PRNG mulberry32 local) : JSON de réglages aléatoires
 * (types faux, champs manquants/inconnus, valeurs extrêmes) passés aux deux
 * sanitizers — `electron/settings.cjs` et `src/state/persistence.js` (via
 * `loadPersistedSettings` sur un stockage factice).
 *
 * Invariants par tirage : aucune exception, sortie fixe (mêmes clés que les défauts,
 * pas de champ inconnu), idempotence de chaque sanitizer, parité stricte des deux
 * sorties (y compris `viewState.dimensionsVisible`), `safetyAccepted` toujours faux
 * et `splitMode` toujours « split » côté renderer.
 */

const STORAGE_KEY = 'ergosculpt-settings-v1';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const KEYS = [
  'theme', 'locale', 'unitSystem', 'zoneId', 'mode',
  'legsContact', 'legsBearings', 'lumbarContact',
  'intensity', 'scale', 'assemblyMode', 'threadClearance',
  'padPockets', 'dimensionsVisible', 'explodedView', 'color',
  'wireframe', 'autoRotate', 'selectedSlicer', 'safetyAccepted', 'splitMode',
  'champInconnu', 'version',
];

const VALUES = [
  null, 0, -0, 1, -1, 14.5, 15, 55, 95, 100, 0.15, 0.25, 0.4, 1e308, -1e308,
  '', ' ', 'x', 'dark', 'light', 'self', 'partner', 'rigid', 'tpu', 'screw',
  'monobloc', 'neck', 'legs', 'en', 'de', 'imperial', '#517c6a', '#517C6A',
  '#aabbcc', '#12345', 'bambu', 'cura', true, false, [], [1, 2], {}, { a: 1 },
  'true', '0', '95', ' 55 ',
];

const PARITY_KEYS = KEYS.filter((key) => !['champInconnu', 'version', 'splitMode'].includes(key));

async function loadWithStoredSettings(raw, initial) {
  const previous = { window: globalThis.window, localStorage: globalThis.localStorage };
  const snapshot = { ...state };
  const snapshotView = { ...viewState };
  const store = new Map();
  if (raw !== null) store.set(STORAGE_KEY, JSON.stringify(raw));
  globalThis.window = {};
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
  };
  try {
    Object.assign(state, initial);
    await loadPersistedSettings();
    return { ...state, dimensionsVisible: viewState.dimensionsVisible };
  } finally {
    Object.assign(state, snapshot);
    Object.assign(viewState, snapshotView);
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous.localStorage;
  }
}

function randomSettings(rng) {
  const pick = (list) => list[Math.floor(rng() * list.length)];
  if (rng() < 0.06) return pick([null, [], 'reglages', 42, true, { a: 1 }]);
  const raw = {};
  const count = Math.floor(rng() * 14);
  for (let i = 0; i < count; i++) {
    raw[pick(KEYS)] = pick(VALUES);
  }
  return raw;
}

const defaults = sanitizeSettings(null);
const initial = {};
for (const key of PARITY_KEYS) {
  if (key !== 'dimensionsVisible') initial[key] = defaults[key];
}
initial.dimensionsVisible = true;
initial.splitMode = 'split';
initial.safetyAccepted = false;

test('fuzz persistance seedé : 120 JSON aléatoires — sans exception, idempotents, parité renderer / processus principal', async () => {
  const rng = mulberry32(0x5a17c0de);
  for (let i = 0; i < 120; i++) {
    // Le fichier est du JSON relu : on rejoue le même aller-retour avant les deux sanitizers.
    const raw = JSON.parse(JSON.stringify(randomSettings(rng)));
    const tag = `tirage #${i} ${JSON.stringify(raw)}`;

    const expected = sanitizeSettings(raw);
    // Sortie fixe : exactement les clés des défauts (hors clés inconnues / mortes).
    assert.deepEqual(Object.keys(expected).sort(), Object.keys(defaults).sort(), `${tag} : clés de sortie`);

    const again = sanitizeSettings(expected);
    assert.deepEqual(again, expected, `${tag} : sanitizeSettings non idempotent`);

    const actual = await loadWithStoredSettings(raw, initial);
    for (const key of PARITY_KEYS) {
      assert.deepEqual(actual[key], expected[key], `${tag} : ${key} renderer ≠ processus principal`);
    }
    assert.equal(actual.safetyAccepted, false, `${tag} : safetyAccepted restauré`);
    assert.equal(expected.safetyAccepted, false, `${tag} : safetyAccepted dans le fichier`);
    assert.equal(actual.splitMode, 'split', `${tag} : splitMode forcé côté renderer`);

    // Idempotence côté renderer : recharger la sortie du processus principal redonne le même état.
    const reloaded = await loadWithStoredSettings(expected, initial);
    for (const key of PARITY_KEYS) {
      assert.deepEqual(reloaded[key], actual[key], `${tag} : renderer non idempotent sur ${key}`);
    }
  }
});

test('fuzz persistance : valeurs non finies / undefined ne lèvent pas et restent idempotentes', () => {
  const raw = {
    intensity: Infinity,
    scale: NaN,
    threadClearance: -Infinity,
    color: '#517c6a',
    legsContact: 'tpu',
    legsBearings: true,
    mode: undefined,
  };
  const once = sanitizeSettings(raw);
  assert.equal(once.intensity, 55);
  assert.equal(once.scale, 100);
  assert.equal(once.threadClearance, 0.25);
  assert.equal(once.color, '#3b4650');
  assert.equal(once.legsBearings, false);
  assert.deepEqual(sanitizeSettings(once), once);
});
