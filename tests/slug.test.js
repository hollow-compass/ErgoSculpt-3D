import test from 'node:test';
import assert from 'node:assert/strict';
import { slug, fileSuffix } from '../src/i18n/slug.js';

test('slug : accents, espaces et caractères spéciaux', () => {
  assert.equal(slug('Fourche Occipitale'), 'Fourche_Occipitale');
  assert.equal(slug('Moitié A'), 'Moitie_A');
  assert.equal(slug('Écrou rigide'), 'Ecrou_rigide');
  assert.equal(slug('Goupille d’alignement'), 'Goupille_d_alignement');
  assert.equal(slug('Dôme « Thumb-Saver » Tripode'), 'Dome_Thumb_Saver_Tripode');
  assert.equal(slug('Größe'), 'Grosse');
  assert.equal(slug('Ø 6 mm'), 'O_6_mm');
});

test('slug : pas de séparateur en début/fin, pas de doublon', () => {
  assert.equal(slug('  --Bonjour   le   monde--  '), 'Bonjour_le_monde');
  assert.equal(slug('___'), 'piece');
  assert.equal(slug(''), 'piece');
  assert.equal(slug(null), 'piece');
});

test('slug : longueur bornée sans underscore final', () => {
  const long = slug('a'.repeat(80));
  assert.equal(long.length, 48);
  const withSpaces = slug('mot '.repeat(30));
  assert.ok(withSpaces.length <= 48);
  assert.ok(!withSpaces.endsWith('_'), 'underscore final interdit');
});

test('slug : suffixe indexé pour les pièces multiples', () => {
  assert.equal(fileSuffix('Appui TPU'), 'Appui_TPU');
  assert.equal(fileSuffix('Appui TPU', 2), 'Appui_TPU_2');
  assert.equal(fileSuffix('Goupille d’alignement', 1), 'Goupille_d_alignement_1');
});
