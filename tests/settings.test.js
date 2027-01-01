import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { getDefaultSettings, sanitizeSettings } = require('../electron/settings.cjs');

test('les réglages par défaut portent les options jambes et les empreintes', () => {
  const defaults = getDefaultSettings();
  assert.equal(defaults.legsContact, 'rigid');
  assert.equal(defaults.legsBearings, false);
  assert.equal(defaults.lumbarContact, 'rigid');
  assert.equal(defaults.padPockets, false);
});

test('sanitizeSettings conserve legsContact, legsBearings et padPockets enregistrés', () => {
  const settings = sanitizeSettings({
    legsContact: 'rigid',
    legsBearings: true,
    lumbarContact: 'tpu',
    padPockets: true,
  });
  assert.equal(settings.legsContact, 'rigid');
  assert.equal(settings.legsBearings, true);
  assert.equal(settings.lumbarContact, 'tpu');
  assert.equal(settings.padPockets, true);

  // Contact TPU : les roulements 6901 sont réservés au tambour rigide.
  assert.equal(sanitizeSettings({ legsContact: 'tpu', legsBearings: true }).legsBearings, false);
  // Ancienne couleur sauge migrée vers le graphite.
  assert.equal(sanitizeSettings({ color: '#517c6a' }).color, '#3b4650');
});

test('sanitizeSettings retombe sur les défauts pour les valeurs invalides', () => {
  const settings = sanitizeSettings({
    legsContact: 'nawak',
    legsBearings: 'oui',
    lumbarContact: 'mou',
    padPockets: 'non',
  });
  assert.equal(settings.legsContact, 'rigid');
  assert.equal(settings.legsBearings, false);
  assert.equal(settings.lumbarContact, 'rigid');
  assert.equal(settings.padPockets, false);
});

test('le fichier de réglages ne contient plus les clés mortes texture et splitMode', () => {
  const defaults = getDefaultSettings();
  const settings = sanitizeSettings({ texture: 50, splitMode: 'direct' });
  assert.equal(Object.hasOwn(defaults, 'texture'), false);
  assert.equal(Object.hasOwn(defaults, 'splitMode'), false);
  assert.equal(Object.hasOwn(settings, 'texture'), false);
  assert.equal(Object.hasOwn(settings, 'splitMode'), false);
});

test('sanitizeSettings recale les valeurs hors pas et les zones inconnues', () => {
  const settings = sanitizeSettings({
    zoneId: 'inconnue',
    intensity: 61,
    scale: 119,
    threadClearance: 0.30,
  });
  assert.equal(settings.zoneId, 'neck');
  assert.equal(settings.intensity, 55);
  assert.equal(settings.scale, 120);
  assert.equal(settings.threadClearance, 0.25);
});

test('sanitizeSettings(null) renvoie les réglages par défaut', () => {
  assert.deepEqual(sanitizeSettings(null), getDefaultSettings());
});

test('les réglages de langue, d’unités et de vue font l’aller-retour', () => {
  const settings = sanitizeSettings({
    locale: 'de',
    unitSystem: 'imperial',
    dimensionsVisible: false,
    explodedView: true,
  });
  assert.equal(settings.locale, 'de');
  assert.equal(settings.unitSystem, 'imperial');
  assert.equal(settings.dimensionsVisible, false);
  assert.equal(settings.explodedView, true);

  const invalid = sanitizeSettings({
    locale: 'zz',
    unitSystem: 'miles',
    dimensionsVisible: 'non',
    explodedView: 'oui',
  });
  const defaults = getDefaultSettings();
  assert.equal(invalid.locale, defaults.locale);
  assert.equal(invalid.unitSystem, defaults.unitSystem);
  assert.equal(invalid.dimensionsVisible, defaults.dimensionsVisible);
  assert.equal(invalid.explodedView, defaults.explodedView);
});
