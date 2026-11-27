import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UNIT_SYSTEMS, DEFAULT_UNIT_SYSTEM, setUnitSystem, getUnitSystem, initUnitSystem,
  toDisplayLength, parseLengthToMm, fmtLength, fmtPlateDims, displayFieldValue, unitLabel, unitStep,
} from '../src/i18n/units.js';
import { setLocale } from '../src/i18n/index.js';

test('unités : métrique par défaut, conversions exactes', () => {
  setLocale('fr', { persist: false });
  setUnitSystem('metric', { persist: false });
  assert.equal(getUnitSystem(), 'metric');
  assert.equal(unitLabel(), 'mm');
  assert.equal(unitStep(), 1);
  assert.equal(fmtLength(157), '157 mm');
  assert.equal(fmtLength(1.4, 1), '1,4 mm');
  assert.equal(parseLengthToMm('220'), 220);
});

test('unités : impérial, conversion et aller-retour', () => {
  setLocale('en', { persist: false });
  setUnitSystem('imperial', { persist: false });
  assert.equal(unitLabel(), 'in');
  assert.equal(unitStep(), 0.1);
  assert.equal(Number(toDisplayLength(25.4).toFixed(4)), 1);
  assert.ok(Math.abs(parseLengthToMm('1') - 25.4) < 1e-9);
  // 8.66 in -> 219.964 mm, arrondi à l'usage sur le plateau
  assert.equal(Math.round(parseLengthToMm('8.66')), 220);
  assert.equal(fmtLength(157), '6.18 in');
  assert.match(fmtPlateDims({ width: 220, depth: 220, height: 250 }), /^8\.66 × 8\.66 × 9\.84 in$/);
  // La virgule vient de la langue, pas du système d'unités.
  setLocale('fr', { persist: false });
  assert.equal(fmtLength(157), '6,18 in');
  setLocale('fr', { persist: false });
  setUnitSystem('metric', { persist: false });
});

test('unités : saisies invalides et repli', () => {
  setUnitSystem('imperial', { persist: false });
  assert.equal(parseLengthToMm(''), 0);
  assert.equal(parseLengthToMm('abc'), 0);
  assert.equal(parseLengthToMm('-5'), 0);
  assert.equal(parseLengthToMm('0'), 0);
  assert.ok(Math.abs(parseLengthToMm('1,5') - 38.1) < 1e-9); // virgule française acceptée  setUnitSystem('metric', { persist: false });
});

test('unités : système inconnu retombe sur le métrique', () => {
  assert.equal(setUnitSystem('zz', { persist: false }), DEFAULT_UNIT_SYSTEM);
  assert.equal(setUnitSystem('imperial', { persist: false }), 'imperial');
  assert.equal(setUnitSystem(DEFAULT_UNIT_SYSTEM, { persist: false }), 'metric');
  assert.equal(initUnitSystem(undefined), 'metric');
  assert.ok(UNIT_SYSTEMS.metric && UNIT_SYSTEMS.imperial);
});

test('unités : valeur de champ arrondie à la précision du système', () => {
  setUnitSystem('metric', { persist: false });
  assert.equal(displayFieldValue(220), '220');
  setUnitSystem('imperial', { persist: false });
  assert.equal(displayFieldValue(220), '8.66');
  assert.equal(displayFieldValue(25.4), '1');
  setUnitSystem('metric', { persist: false });
});
