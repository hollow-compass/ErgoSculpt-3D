import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const LOCALES = ['en', 'es', 'de'];

test('texture de surface : contrôle supprimé de l’interface et du modèle', () => {
  const html = read('app/index.html');
  assert.ok(!html.includes('slider-texture'), 'curseur de texture supprimé');
  assert.ok(!html.includes('Texture de surface'), 'libellé de texture supprimé');

  const app = read('src/app.js');
  for (const token of ['state.texture', 'texAmp', 'textureAmp', 'textureRange', 'STEP_CONFIG.texture']) {
    assert.ok(!app.includes(token), `${token} ne doit plus exister`);
  }
});

test('texture de surface : géométrie toujours lisse', () => {
  for (const file of ['src/geometry/tube.js', 'src/geometry/shells.js']) {
    assert.ok(!/textureAmp|textureRange/.test(read(file)), `${file}: plus de paramètre de texture`);
  }
});

test('texture de surface : plus de clés de traduction mortes', () => {
  for (const locale of LOCALES) {
    const dict = read(`src/i18n/${locale}.js`);
    assert.ok(!dict.includes('"Texture de surface"'), `${locale}: clé « Texture de surface » supprimée`);
    assert.ok(!dict.includes('"Texturée"'), `${locale}: clé « Texturée » supprimée`);
    assert.ok(!dict.includes('"Ondulée"'), `${locale}: clé « Ondulée » supprimée`);
    assert.ok(!dict.includes('"Lisse"'), `${locale}: clé « Lisse » supprimée`);
  }
});
