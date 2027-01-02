import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { LOCALES, normalizeKey } from '../src/i18n/index.js';
import { ZONES } from '../src/data/zones.js';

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

// Une clé déclarée deux fois passe inaperçue : la seconde ligne écrase la première
// au chargement de l'objet. L'audit de la 3.19.2 a trouvé `0,20 mm (buse 0,4 mm)`
// dupliquée dans les trois dictionnaires, avec deux traductions espagnoles différentes.
test('i18n : aucune clé déclarée deux fois dans un fichier de dictionnaire', () => {
  for (const code of DICT_LOCALES) {
    const source = readFileSync(new URL(`../src/i18n/${code}.js`, import.meta.url), 'utf8');
    const counts = new Map();
    for (const match of source.matchAll(/^\s*("(?:[^"\\]|\\.)*")\s*:/gm)) {
      const key = JSON.parse(match[1]);
      counts.set(key, (counts.get(key) || 0) + 1);
    }
    const duplicated = [...counts].filter(([, count]) => count > 1).map(([key]) => key);
    assert.deepEqual(duplicated, [], `${code}: clé(s) déclarée(s) deux fois`);
  }
});

// Les textes affichés viennent de `src/data/zones.js` : une valeur ajoutée sans
// entrée de dictionnaire reste en français (`translateTree` compare le texte exact).
// Ce test couvre les deux modèles « kit », oubliés jusqu'à la 3.19.2.
test('i18n : chaque libellé de src/data/zones.js existe dans les dictionnaires', () => {
  const IGNORED_FIELDS = new Set(['id', 'icon', 'materials']);
  const missing = [];
  const visit = (value, path, field) => {
    if (typeof value === 'string') {
      const key = normalizeKey(value);
      if (IGNORED_FIELDS.has(field) || key.length < 2 || !/[\p{L}]/u.test(key)) return;
      for (const code of DICT_LOCALES) {
        if (!Object.prototype.hasOwnProperty.call(LOCALES[code].dict, key)) missing.push(`${code}: ${path}`);
      }
      return;
    }
    if (Array.isArray(value)) {
      value.forEach((item, index) => visit(item, `${path}[${index}]`, field));
      return;
    }
    if (value && typeof value === 'object') {
      for (const [name, child] of Object.entries(value)) visit(child, `${path}.${name}`, name);
    }
  };
  for (const zone of ZONES) visit(zone, zone.id, null);
  assert.deepEqual(missing, [], 'libellé(s) de zone sans traduction');
});

// Chaînes assignées directement au DOM (badge de sécurité, bouton vue, cadre,
// note roulements) : le contrôle --strict ne voit que les littéraux `t('…')`.
// Les valeurs par défaut de `app/index.html` doivent aussi correspondre aux
// libellés de `zones.js` pour que `translateTree` les reconnaisse.
test('i18n : les libellés dynamiques et les valeurs par défaut de index.html existent dans les dictionnaires', () => {
  const dynamicKeys = [
    'Réduire', '1 / 3 validés', '2 / 3 validés', '3 / 3 validés ✓',
    '+ 2 roulements 6901 (non imprimés)', 'Cadre', 'Cadre pistolet', 'Cadre bi-poignée'
  ];
  const missing = [];
  for (const code of DICT_LOCALES) {
    for (const key of dynamicKeys) {
      if (!Object.prototype.hasOwnProperty.call(LOCALES[code].dict, normalizeKey(key))) {
        missing.push(`${code}: ${key}`);
      }
    }
  }
  assert.deepEqual(missing, [], 'libellé(s) dynamique(s) sans traduction');

  const html = readFileSync(new URL('../app/index.html', import.meta.url), 'utf8');
  const neck = ZONES.find((zone) => zone.id === 'neck').self;
  for (const field of ['title', 'subtitle', 'instructions']) {
    assert.ok(html.includes(neck[field]), `app/index.html : valeur par défaut périmée (${field})`);
  }
});
