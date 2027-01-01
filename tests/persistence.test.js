import test from 'node:test';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { loadPersistedSettings } from '../src/state/persistence.js';
import { state, viewState } from '../src/state/store.js';

const require = createRequire(import.meta.url);
const { sanitizeSettings } = require('../electron/settings.cjs');

/**
 * Persistance `src/state/persistence.js` (chargement portable) : règles de
 * normalisation au chargement. Les stubs `localStorage` / `window` remplacent le
 * stockage du navigateur ; l'état est remis à son instantané après chaque cas.
 *
 * `electron/settings.cjs` (processus principal) et `src/state/persistence.js`
 * (renderer) appliquent les mêmes règles : les tests de parité ci-dessous passent
 * les mêmes entrées aux deux sanitizers et comparent leurs sorties.
 */

const STORAGE_KEY = 'ergosculpt-settings-v1';

async function loadWithStoredSettings(payload, initial = {}) {
  const previous = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
  };
  const snapshot = { ...state };
  const snapshotView = { ...viewState };
  const store = new Map();
  if (payload !== null) store.set(STORAGE_KEY, JSON.stringify(payload));
  globalThis.window = {};
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => { store.set(key, String(value)); },
  };
  try {
    Object.assign(state, initial);
    await loadPersistedSettings();
    return { ...state };
  } finally {
    Object.assign(state, snapshot);
    Object.assign(viewState, snapshotView);
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous.localStorage;
  }
}

const PARITY_KEYS = [
  'theme', 'locale', 'unitSystem', 'zoneId', 'mode',
  'legsContact', 'legsBearings', 'lumbarContact',
  'intensity', 'scale', 'assemblyMode', 'threadClearance',
  'padPockets', 'explodedView', 'color', 'wireframe', 'autoRotate', 'selectedSlicer',
];

function initialStateFromDefaults() {
  const defaults = sanitizeSettings(null);
  const initial = {};
  for (const key of PARITY_KEYS) initial[key] = defaults[key];
  initial.safetyAccepted = false;
  initial.splitMode = 'split';
  return initial;
}

async function assertParity(label, raw) {
  const sanitized = sanitizeSettings(raw);
  const loaded = await loadWithStoredSettings(raw, initialStateFromDefaults());
  for (const key of PARITY_KEYS) {
    assert.deepEqual(loaded[key], sanitized[key], `${label} · ${key} : renderer ≠ processus principal`);
  }
  assert.equal(loaded.safetyAccepted, false, `${label} · safetyAccepted revalidé`);
  assert.equal(sanitized.safetyAccepted, false, `${label} · safetyAccepted assaini`);
  assert.equal(loaded.splitMode, 'split', `${label} · splitMode forcé`);
  assert.equal(Object.hasOwn(sanitized, 'splitMode'), false, `${label} · splitMode jamais persisté`);
}

test('persistance : contact TPU des jambes → roulements désactivés dans les deux sanitizers', async () => {
  const loaded = await loadWithStoredSettings({ legsContact: 'tpu', legsBearings: true });
  assert.equal(loaded.legsContact, 'tpu');
  assert.equal(loaded.legsBearings, false, 'les roulements 6901 sont réservés au tambour rigide');

  const sanitized = sanitizeSettings({ legsContact: 'tpu', legsBearings: true });
  assert.equal(sanitized.legsContact, 'tpu');
  assert.equal(sanitized.legsBearings, false, 'même règle côté processus principal');

  const rigid = await loadWithStoredSettings({ legsContact: 'rigid', legsBearings: true });
  assert.equal(rigid.legsBearings, true, 'tambour rigide : roulements conservés');
  assert.equal(sanitizeSettings({ legsContact: 'rigid', legsBearings: true }).legsBearings, true);
});

test('persistance : l’ancienne couleur #517c6a est migrée vers #3b4650 dans les deux sanitizers', async () => {
  const loaded = await loadWithStoredSettings({ color: '#517c6a' });
  assert.equal(loaded.color, '#3b4650');
  assert.equal(sanitizeSettings({ color: '#517c6a' }).color, '#3b4650');
  assert.equal(sanitizeSettings({ color: '#517C6A' }).color, '#3b4650', 'migration insensible à la casse');

  const other = await loadWithStoredSettings({ color: '#AaBbCc' });
  assert.equal(other.color, '#AaBbCc', 'les autres couleurs valides sont conservées telles quelles');
  assert.equal(sanitizeSettings({ color: '#AaBbCc' }).color, '#AaBbCc');
});

test('persistance : safetyAccepted n’est jamais restauré, dans les deux sanitizers', async () => {
  const loaded = await loadWithStoredSettings({ safetyAccepted: true }, { safetyAccepted: true });
  assert.equal(loaded.safetyAccepted, false, 'les 3 engagements doivent être revalidés à chaque session');
  assert.equal(sanitizeSettings({ safetyAccepted: true }).safetyAccepted, false);
});

test('persistance : splitMode « direct » est ignoré et ramené à « split »', async () => {
  const loaded = await loadWithStoredSettings({ splitMode: 'direct' }, { splitMode: 'direct' });
  assert.equal(loaded.splitMode, 'split', 'le mode 1 pièce n’existe plus');
  const sanitized = sanitizeSettings({ splitMode: 'direct' });
  assert.equal(Object.hasOwn(sanitized, 'splitMode'), false, 'le champ mort n’est jamais persisté');
});

test('persistance : les deux sanitizers produisent les mêmes valeurs pour les mêmes entrées', async () => {
  await assertParity('cas complet', {
    theme: 'dark',
    locale: 'en',
    unitSystem: 'imperial',
    zoneId: 'legs',
    mode: 'partner',
    legsContact: 'tpu',
    legsBearings: true,
    lumbarContact: 'tpu',
    intensity: 61,
    scale: 119,
    assemblyMode: 'screw',
    threadClearance: 0.30,
    padPockets: true,
    dimensionsVisible: false,
    explodedView: true,
    color: '#517c6a',
    wireframe: true,
    autoRotate: false,
    selectedSlicer: 'prusa',
    safetyAccepted: true,
    splitMode: 'direct',
  });
  await assertParity('tambour rigide et autre couleur', {
    theme: 'light',
    locale: 'de',
    unitSystem: 'metric',
    zoneId: 'neck',
    mode: 'self',
    legsContact: 'rigid',
    legsBearings: true,
    lumbarContact: 'rigid',
    intensity: 15,
    scale: 80,
    assemblyMode: 'monobloc',
    threadClearance: 0.15,
    padPockets: false,
    dimensionsVisible: true,
    explodedView: false,
    color: '#AaBbCc',
    wireframe: false,
    autoRotate: true,
    selectedSlicer: 'bambu',
  });
  await assertParity('valeurs invalides', {
    theme: 'neon',
    locale: 'zz',
    unitSystem: 'miles',
    zoneId: 'inconnue',
    mode: 'autre',
    legsContact: 'nawak',
    legsBearings: 'oui',
    lumbarContact: 'mou',
    intensity: 'beaucoup',
    scale: 'grand',
    assemblyMode: 'colle',
    threadClearance: 'epais',
    padPockets: 'non',
    explodedView: 'oui',
    color: 'vert',
    wireframe: 'oui',
    autoRotate: 'non',
    selectedSlicer: 'inconnu',
    safetyAccepted: true,
    splitMode: 'direct',
  });
});

test('persistance : un fichier absent laisse l’état intact', async () => {
  const before = { ...state };
  const loaded = await loadWithStoredSettings(null);
  assert.deepEqual(loaded, before);
});
