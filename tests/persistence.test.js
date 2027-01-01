import test from 'node:test';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
import { loadPersistedSettings } from '../src/state/persistence.js';
import { state } from '../src/state/store.js';

const require = createRequire(import.meta.url);
const { sanitizeSettings } = require('../electron/settings.cjs');

/**
 * Persistance `src/state/persistence.js` (chargement portable) : règles de
 * normalisation au chargement. Les stubs `localStorage` / `window` remplacent le
 * stockage du navigateur ; l'état est remis à son instantané après chaque cas.
 *
 * Le fichier `electron/settings.cjs` ne rejoue pas les mêmes règles : les deux
 * comportements réels sont figés ici (voir les assertions `sanitizeSettings`), sans
 * corriger le processus principal.
 */

const STORAGE_KEY = 'ergosculpt-settings-v1';

async function loadWithStoredSettings(payload, initial = {}) {
  const previous = {
    window: globalThis.window,
    localStorage: globalThis.localStorage,
  };
  const snapshot = { ...state };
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
    if (previous.window === undefined) delete globalThis.window;
    else globalThis.window = previous.window;
    if (previous.localStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = previous.localStorage;
  }
}

test('persistance : contact TPU des jambes → roulements désactivés au chargement', async () => {
  const loaded = await loadWithStoredSettings({ legsContact: 'tpu', legsBearings: true });
  assert.equal(loaded.legsContact, 'tpu');
  assert.equal(loaded.legsBearings, false, 'les roulements 6901 sont réservés au tambour rigide');

  // Divergence figée : `electron/settings.cjs` conserve `legsBearings: true` avec un
  // contact TPU (il ne connaît pas le lien contact → roulements).
  const sanitized = sanitizeSettings({ legsContact: 'tpu', legsBearings: true });
  assert.equal(sanitized.legsContact, 'tpu');
  assert.equal(sanitized.legsBearings, true, 'comportement réel de electron/settings.cjs');

  const rigid = await loadWithStoredSettings({ legsContact: 'rigid', legsBearings: true });
  assert.equal(rigid.legsBearings, true, 'tambour rigide : roulements conservés');
});

test('persistance : l’ancienne couleur #517c6a est migrée vers #3b4650', async () => {
  const loaded = await loadWithStoredSettings({ color: '#517c6a' });
  assert.equal(loaded.color, '#3b4650');

  const other = await loadWithStoredSettings({ color: '#AaBbCc' });
  assert.equal(other.color, '#AaBbCc', 'les autres couleurs valides sont conservées telles quelles');

  // Divergence figée : `sanitizeSettings` garde `#517c6a` (la migration est faite
  // côté renderer, au chargement de l'état).
  assert.equal(sanitizeSettings({ color: '#517c6a' }).color, '#517c6a', 'comportement réel de electron/settings.cjs');
});

test('persistance : safetyAccepted n’est jamais restauré depuis le fichier', async () => {
  const loaded = await loadWithStoredSettings({ safetyAccepted: true }, { safetyAccepted: true });
  assert.equal(loaded.safetyAccepted, false, 'les 3 engagements doivent être revalidés à chaque session');

  // Le champ n'existe pas dans le fichier assaini du processus principal.
  const sanitized = sanitizeSettings({ safetyAccepted: true });
  assert.equal(Object.hasOwn(sanitized, 'safetyAccepted'), false, 'comportement réel de electron/settings.cjs');
});

test('persistance : splitMode « direct » est ignoré et ramené à « split »', async () => {
  const loaded = await loadWithStoredSettings({ splitMode: 'direct' }, { splitMode: 'direct' });
  assert.equal(loaded.splitMode, 'split', 'le mode 1 pièce n’existe plus');

  // Le champ n'existe plus dans le fichier assaini du processus principal.
  const sanitized = sanitizeSettings({ splitMode: 'direct' });
  assert.equal(Object.hasOwn(sanitized, 'splitMode'), false, 'comportement réel de electron/settings.cjs');
});

test('persistance : un fichier absent laisse l’état intact', async () => {
  const before = { ...state };
  const loaded = await loadWithStoredSettings(null);
  assert.deepEqual(loaded, before);
});
