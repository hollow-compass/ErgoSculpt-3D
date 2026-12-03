import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, normalizeKey } from '../src/i18n/index.js';

// Les dictionnaires sont chargés par le même module que tests/i18n.test.js.
// `fr` est la langue source (identité) : elle n'a pas de dictionnaire.
const DICT_LOCALES = Object.keys(LOCALES).filter((code) => LOCALES[code].dict);
const REFERENCE = 'en';

const tokensOf = (text) => [...String(text).matchAll(/\{(\w+)\}/g)]
  .map((match) => match[1])
  .sort()
  .join(',');

test('i18n : tous les dictionnaires exposent exactement le même jeu de clés', () => {
  assert.ok(DICT_LOCALES.length >= 2, 'au moins deux dictionnaires traduits');
  const referenceKeys = new Set(Object.keys(LOCALES[REFERENCE].dict));

  for (const code of DICT_LOCALES) {
    const keys = new Set(Object.keys(LOCALES[code].dict));
    const missing = [...referenceKeys].filter((key) => !keys.has(key));
    const extra = [...keys].filter((key) => !referenceKeys.has(key));
    assert.deepEqual(missing, [], `${code}: clé(s) absente(s) de ${REFERENCE}`);
    assert.deepEqual(extra, [], `${code}: clé(s) en trop par rapport à ${REFERENCE}`);
  }
});

test('i18n : aucune valeur vide et aucune clé non normalisée', () => {
  for (const code of DICT_LOCALES) {
    const dict = LOCALES[code].dict;
    const empty = [];
    const notNormalized = [];
    for (const [key, value] of Object.entries(dict)) {
      if (!String(value).trim()) empty.push(key);
      if (normalizeKey(key) !== key) notNormalized.push(key);
    }
    assert.deepEqual(empty, [], `${code}: valeur(s) vide(s)`);
    assert.deepEqual(notNormalized, [], `${code}: clé(s) non normalisée(s)`);
  }
});

test('i18n : les jetons de substitution sont identiques entre clé et traduction', () => {
  for (const code of DICT_LOCALES) {
    const dict = LOCALES[code].dict;
    const mismatched = [];
    for (const [key, value] of Object.entries(dict)) {
      if (tokensOf(key) !== tokensOf(value)) {
        mismatched.push(`${key} -> ${value}`);
      }
    }
    assert.deepEqual(mismatched, [], `${code}: jetons {…} divergents`);
  }
});
