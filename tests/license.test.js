import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MODEL_LICENSE,
  attributionLine,
  licenseBody,
  licenseDeedUrl,
  licenseLegalUrl,
  licenseFileName,
  licenseMetadata,
  modelLicenseText,
  stlHeader,
} from '../src/license/models.js';

const LOCALES = ['fr', 'en', 'es', 'de'];
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

test('licence des modèles : identité et liens CC BY 4.0', () => {
  assert.equal(MODEL_LICENSE.id, 'CC-BY-4.0');
  assert.equal(MODEL_LICENSE.label, 'CC BY 4.0');
  assert.equal(MODEL_LICENSE.author, 'ErgoSculpt 3D');
  assert.match(MODEL_LICENSE.url, /^https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/$/);
  for (const locale of LOCALES) {
    assert.match(licenseDeedUrl(locale), /\/deed\.(fr|en|es|de)$/);
    assert.match(licenseLegalUrl(locale), /\/legalcode\.(fr|en|es|de)$/);
  }
});

test('licence des modèles : texte complet dans les quatre langues', () => {
  for (const locale of LOCALES) {
    const text = modelLicenseText(locale, { title: 'Berceau sous-occipital' });
    assert.ok(text.length > 600, `${locale}: texte trop court`);
    assert.match(text, /ErgoSculpt 3D/, `${locale}: auteur absent`);
    assert.match(text, /CC BY 4\.0/, `${locale}: identifiant de licence absent`);
    assert.match(text, new RegExp(MODEL_LICENSE.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')), `${locale}: lien absent`);
    assert.match(text, /Berceau sous-occipital/, `${locale}: titre absurde`);
    assert.ok(!/\bTODO\b|<AUTEUR>|\{\{/.test(text), `${locale}: gabarit non résolu`);
  }
  assert.match(licenseBody('fr'), /commerciale/i, 'FR: usage commercial autorisé');
  assert.match(licenseBody('en'), /commercially/i, 'EN: usage commercial autorisé');
  assert.match(licenseBody('es'), /comercial/i, 'ES: uso comercial autorizado');
  assert.match(licenseBody('de'), /kommerziell/i, 'DE: kommerzielle Nutzung erlaubt');
  for (const locale of LOCALES) {
    const body = licenseBody(locale);
    assert.ok(!/Pas d’utilisation commerciale|NonCommercial|NoComercial|Nicht-kommerziell/i.test(body), `${locale}: clause non commerciale résiduelle`);
    assert.ok(!/partage à l’identique|ShareAlike|CompartirIgual|Weitergabe unter gleichen Bedingungen/i.test(body), `${locale}: clause de partage à l’identique résiduelle`);
  }
});

test('licence des modèles : attribution et noms de fichiers localisés', () => {
  const fr = attributionLine('fr', 'Berceau');
  assert.match(fr, /Créé par: Berceau/);
  assert.match(fr, /ErgoSculpt 3D/);
  assert.match(fr, new RegExp(MODEL_LICENSE.url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(attributionLine('de', 'Nacken'), /Erstellt von: Nacken/);

  const names = LOCALES.map((locale) => licenseFileName(locale));
  assert.deepEqual(names, ['LICENCE.txt', 'LICENSE.txt', 'LICENCIA.txt', 'LIZENZ.txt']);
  for (const name of names) assert.match(name, /^[A-Z]{4,8}\.txt$/);
});

test('licence des modèles : métadonnées 3MF et en-tête STL', () => {
  const meta = Object.fromEntries(licenseMetadata().map(({ name, value }) => [name, value]));
  assert.equal(meta.Designer, 'ErgoSculpt 3D');
  assert.match(meta.Copyright, /ErgoSculpt 3D/);
  assert.equal(meta['License Terms'], MODEL_LICENSE.url);
  assert.deepEqual([...meta['License Terms']].every((c) => c.charCodeAt(0) < 128), true);

  const header = stlHeader('Berceau sous-occipital');
  assert.ok(header.length <= 80, 'en-tête STL limité à 80 octets');
  assert.match(header, /^[\x20-\x7E]+$/, 'en-tête STL ASCII');
  assert.match(header, /CC BY 4\.0/);
  assert.ok(!/^solid/i.test(header), 'ne doit pas ressembler à un STL ASCII');
});

test('licence des modèles : câblage UI, exports et documentation', () => {
  const html = read('app/index.html');
  assert.match(html, /id="license-modal"/, 'modale de licence présente');
  assert.match(html, /data-action="openLicenseModal"/, 'déclencheur de la modale');
  assert.match(html, /CC BY 4\.0/, 'mention de licence visible');
  assert.ok(!/usage personnel/i.test(html), 'l’ancienne mention « usage personnel » doit disparaître');

  const app = read('src/app.js');
  const archives = read('src/export/archive-data.js');
  assert.match(archives, /from '\.\.\/license\/models\.js'/, 'archive-data.js importe le module de licence');
  assert.match(app, /openLicenseModal,/, 'action openLicenseModal déclarée dans UI_ACTIONS');
  assert.match(app, /closeLicenseModal,/, 'action closeLicenseModal déclarée dans UI_ACTIONS');
  assert.match(archives, /licenseFileName,/, 'archive-data.js injecte le nom de licence dans l’assembleur .ZIP');
  assert.match(read('src/export/zip-pipeline.js'), /licenseFileName\(/, 'archive .ZIP : fichier de licence');
  assert.match(archives, /licenseMetadata,/, 'archive-data.js injecte les métadonnées de licence dans l’assembleur .3MF');
  assert.match(read('src/export/pipeline.js'), /licenseMetadata\(\)/, '.3MF : métadonnées de licence');
  assert.match(archives, /stlHeader\(/, '.STL : en-tête d’attribution');

  assert.match(read('LICENSE-MODELS.md'), /CC BY 4\.0/);
  assert.match(read('LICENSE'), /MIT License/);
  assert.match(read('LICENSE'), /Copyright \(c\) 2026 Hollow Compass/, 'titulaire du code');
  assert.match(read('NOTICE.md'), /ErgoSculpt 3D/, 'périmètre nommé dans NOTICE.md');
  assert.match(read('NOTICE.md'), /CC BY 4\.0/, 'renvoi vers la licence des modèles');
});
