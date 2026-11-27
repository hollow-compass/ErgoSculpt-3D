import test from 'node:test';
import assert from 'node:assert/strict';
import { LOCALES, normalizeKey, t, fmtNum, setLocale, getLocale, isSupportedLocale, DEFAULT_LOCALE } from '../src/i18n/index.js';

test('i18n : les clés sont normalisées (espaces et indentation)', () => {
  assert.equal(normalizeKey('  Mentions &   Sécurité \n'), 'Mentions & Sécurité');
  assert.equal(normalizeKey(''), '');
  assert.equal(normalizeKey(null), '');
});

test('i18n : la langue source renvoie le texte français inchangé', () => {
  setLocale('fr', { persist: false });
  assert.equal(getLocale(), 'fr');
  assert.equal(t('Soutenir le projet'), 'Soutenir le projet');
  assert.equal(t('  Soutenir   le projet  '), '  Soutenir   le projet  ');
});

test('i18n : substitution des paramètres et clé inconnue', () => {
  setLocale('fr', { persist: false });
  assert.equal(t('Imprimer en {mat} ?', { mat: 'PETG' }), 'Imprimer en PETG ?');
  assert.equal(t('Paramètre {absent}'), 'Paramètre {absent}');
});

test('i18n : langues supportées et repli sur le français', () => {
  assert.equal(isSupportedLocale('fr'), true);
  assert.equal(isSupportedLocale('en'), true);
  assert.equal(isSupportedLocale('zz'), false);
  assert.equal(setLocale('zz', { persist: false }), DEFAULT_LOCALE);
  assert.equal(setLocale('de', { persist: false }), 'de');
  setLocale('fr', { persist: false });
});

test('i18n : nombres formatés selon la langue (virgule française)', () => {
  setLocale('fr', { persist: false });
  assert.equal(fmtNum(1.4, 1), '1,4');
  assert.equal(fmtNum(0.25, 2), '0,25');
  assert.equal(fmtNum(4, 0), '4');
  setLocale('en', { persist: false });
  assert.equal(fmtNum(1.4, 1), '1.4');
  assert.equal(fmtNum(0.25, 2), '0.25');
  setLocale('fr', { persist: false });
  assert.equal(fmtNum(Number.NaN), 'NaN');
});

test('i18n : chaque langue déclarée expose un dictionnaire ou est la source', () => {
  for (const [code, meta] of Object.entries(LOCALES)) {
    assert.ok(['fr', 'en', 'es', 'de'].includes(code), `langue inattendue : ${code}`);
    assert.ok(typeof meta.label === 'string' && meta.label.length > 0);
    assert.ok(typeof meta.intl === 'string');
    if (code === 'fr') assert.equal(meta.dict, null, 'la langue source ne doit pas avoir de dictionnaire');
    else assert.equal(typeof meta.dict, 'object');
  }
});
