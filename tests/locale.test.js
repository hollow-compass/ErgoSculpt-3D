import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { initLocale, getLocale, LOCALE_STORAGE_KEY } from '../src/i18n/index.js';

function withEnvironment({ saved = null, languages = [] }, fn) {
  const store = new Map();
  if (saved) store.set(LOCALE_STORAGE_KEY, saved);
  const previousStorage = globalThis.localStorage;
  const previousNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  globalThis.localStorage = {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => store.set(key, String(value)),
    removeItem: (key) => store.delete(key),
  };
  Object.defineProperty(globalThis, 'navigator', {
    value: { languages, language: languages[0] },
    configurable: true,
    writable: true,
  });
  try {
    return fn(store);
  } finally {
    globalThis.localStorage = previousStorage;
    if (previousNavigator) Object.defineProperty(globalThis, 'navigator', previousNavigator);
    else delete globalThis.navigator;
  }
}

test('langue : le navigateur décide quand rien n’est enregistré', () => {
  withEnvironment({ languages: ['en-GB', 'fr-FR'] }, () => {
    assert.equal(initLocale(null), 'en');
    assert.equal(getLocale(), 'en');
  });
});

test('langue : le choix enregistré prime sur le navigateur', () => {
  withEnvironment({ saved: 'de', languages: ['en-GB'] }, () => {
    assert.equal(initLocale(null), 'de');
  });
});

test('langue : une préférence explicite prime sur le navigateur', () => {
  withEnvironment({ languages: ['en-GB'] }, () => {
    assert.equal(initLocale('es'), 'es');
  });
});

test('langue : langue non prise en charge → repli français', () => {
  withEnvironment({ languages: ['ja-JP'] }, () => {
    assert.equal(initLocale(null), 'fr');
  });
});

test('langue : un enregistrement invalide n’empêche pas de suivre le navigateur', () => {
  withEnvironment({ saved: 'xx', languages: ['de-DE'] }, () => {
    assert.equal(initLocale(null), 'de');
  });
});

test('la présentation et l’application partagent la même clé de langue', () => {
  const landing = readFileSync(new URL('../src/landing/main.js', import.meta.url), 'utf8');
  assert.match(landing, /const STORAGE_KEY = 'ergosculpt\.locale'/);
  assert.equal(LOCALE_STORAGE_KEY, 'ergosculpt.locale');
});
