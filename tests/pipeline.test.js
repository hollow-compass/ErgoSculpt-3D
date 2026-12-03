import test from 'node:test';
import assert from 'node:assert/strict';
import { build3mfArchive } from '../src/export/pipeline.js';
import { buildSeparatedZipArchive } from '../src/export/zip-pipeline.js';
import { build3mfObjectXml, escapeXml } from '../src/export/three-mf.js';
import { buildBinaryStl } from '../src/export/stl.js';
import { findInvalidUnits } from '../src/export/validation.js';
import {
  attributionLine,
  licenseFileName,
  licenseMetadata,
  modelLicenseText,
  stlHeader,
} from '../src/license/models.js';
import { LOCALES, t, setLocale } from '../src/i18n/index.js';
import { slug } from '../src/i18n/slug.js';

// Fixtures partagées avec les autres tests d'export : tétraèdre fermé décrit en
// points `{x,y,z}` (même géométrie que tests/export-validation.test.js).
const v = [
  { x: 0, y: 0, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
  { x: 0, y: 0, z: 1 },
];
const closedTetrahedron = [
  [v[0], v[2], v[1]],
  [v[0], v[1], v[3]],
  [v[1], v[2], v[3]],
  [v[0], v[3], v[2]],
];

const fileSlug = (frText) => slug(t(frText));

function makeUnit(overrides = {}) {
  return {
    id: 'corps',
    nameSuffix: '_Corps',
    label: 'Corps',
    materialRole: 'rigid',
    triangles: closedTetrahedron,
    bounds: { minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1 },
    ...overrides,
  };
}

/** Contexte 3MF minimal, calqué sur build3MFArchiveData() de src/app.js. */
function make3mfCtx(overrides = {}) {
  const units = overrides.collectUnits ? null : [makeUnit()];
  return {
    slicer: { name: 'PrusaSlicer', fileTag: 'PrusaSlicer' },
    zone: { name: 'Nuque & Cervicales' },
    profile: { title: 'Berceau sous-occipital', infill: 'Gyroïde', perimeters: 4, instructions: 'Mode d’emploi de test.' },
    isScrewed: false,
    splitKind: 'none',
    perimeters: 4,
    activeMat: 'PETG',
    clearText: '0,25 mm',
    baseName: 'ErgoSculpt_3D_Nuque',
    locale: 'fr',
    locales: LOCALES,
    t,
    fileSlug,
    escapeXml,
    buildObjectXml: build3mfObjectXml,
    licenseMetadata,
    attributionLine,
    licenseFileName,
    modelLicenseText,
    collectUnits: () => units,
    validate: (list) => findInvalidUnits(list).length === 0,
    validation: { status: 'none', note: 'Non testée' },
    ...overrides,
  };
}

/** Contexte ZIP minimal, calqué sur buildSeparatedStlZipData() de src/app.js. */
function makeZipCtx(overrides = {}) {
  const units = overrides.collectUnits ? null : [makeUnit()];
  return {
    zone: { name: 'Nuque & Cervicales' },
    zoneSlug: 'Nuque',
    profile: { title: 'Berceau sous-occipital', infill: 'Gyroïde', perimeters: 4, instructions: 'Mode d’emploi de test.' },
    isScrewed: false,
    splitKind: 'none',
    materials: ['PETG'],
    locale: 'fr',
    t,
    fileSlug,
    attributionLine,
    licenseFileName,
    modelLicenseText,
    buildStlExport: (solidName, triangles) => buildBinaryStl(stlHeader(solidName), triangles),
    fmtNum: (n, digits = 0) => Number(n).toFixed(digits).replace('.', ','),
    threadClearance: 0.25,
    collectUnits: () => units,
    validate: (list) => findInvalidUnits(list).length === 0,
    validation: { status: 'none', note: 'Non testée' },
    ...overrides,
  };
}

test('pipeline 3MF : extension, nom de base et balises de découpe / bi-matière', () => {
  setLocale('fr', { persist: false });

  const plain = build3mfArchive(make3mfCtx());
  assert.ok(plain);
  assert.match(plain.fileName, /^ErgoSculpt_3D_Nuque_.*\.3mf$/);
  assert.equal(plain.fileName.endsWith('.3mf'), true);

  const tagged = build3mfArchive(make3mfCtx({ splitKind: 'transverse', isScrewed: true }));
  assert.ok(tagged);
  assert.equal(
    tagged.fileName,
    `ErgoSculpt_3D_Nuque_${fileSlug('2 moitiés')}_${fileSlug('Bi-matière')}_PrusaSlicer.3mf`
  );
});

test('pipeline 3MF : licence et métadonnées sont embarquées dans le modèle et l’archive', () => {
  setLocale('fr', { persist: false });
  const archive = build3mfArchive(make3mfCtx());
  assert.ok(archive);

  const meta = Object.fromEntries(licenseMetadata().map(({ name, value }) => [name, value]));
  assert.match(archive.modelXml, new RegExp(`<metadata name="Designer">${meta.Designer}</metadata>`));
  assert.match(archive.modelXml, /<metadata name="License Terms">https:\/\/creativecommons\.org\/licenses\/by\/4\.0\/<\/metadata>/);
  assert.ok(archive.modelXml.includes(`<metadata name="Copyright">${escapeXml(meta.Copyright)}</metadata>`));

  const licenseEntry = archive.zipEntries.find((entry) => entry.path === `Metadata/${licenseFileName('fr')}`);
  assert.ok(licenseEntry, 'fichier de licence présent dans l’archive');
  assert.match(licenseEntry.content, /CC BY 4\.0/);

  const recommendations = archive.zipEntries.find((entry) => entry.path.endsWith('Recommandations.txt'));
  assert.ok(recommendations, 'recommandations présentes');
  assert.ok(recommendations.content.includes(attributionLine('fr', 'ErgoSculpt_3D_Nuque')));
});

test('pipeline ZIP : extension, un .STL par unité et licence incluse', () => {
  setLocale('fr', { persist: false });
  const ctx = makeZipCtx({ collectUnits: () => [makeUnit(), makeUnit({ id: 'tpu', nameSuffix: '_TPU', label: 'Appui TPU', materialRole: 'tpu' })] });
  const archive = buildSeparatedZipArchive(ctx);
  assert.ok(archive);
  assert.match(archive.fileName, /^ErgoSculpt_3D_Nuque_.*\.zip$/);
  assert.equal(archive.unitCount, 2);
  assert.equal(archive.zipEntries.filter((entry) => entry.path.endsWith('.stl')).length, 2);
  assert.ok(archive.zipEntries.some((entry) => entry.path === licenseFileName('fr')));
  assert.ok(archive.zipEntries.some((entry) => /^LISEZMOI/.test(entry.path)));
});

test('pipeline : un maillage ouvert fait refuser l’archive (validateTriangleMesh)', () => {
  const openUnit = makeUnit({ triangles: [closedTetrahedron[0]] });
  assert.equal(build3mfArchive(make3mfCtx({ collectUnits: () => [openUnit] })), null);
  assert.equal(buildSeparatedZipArchive(makeZipCtx({ collectUnits: () => [openUnit] })), null);
});

test('pipeline : les erreurs du collecteur et du validateur se propagent', () => {
  const boom = () => { throw new Error('collecteur en échec'); };
  assert.throws(() => build3mfArchive(make3mfCtx({ collectUnits: boom })), /collecteur en échec/);
  assert.throws(() => buildSeparatedZipArchive(makeZipCtx({ collectUnits: boom })), /collecteur en échec/);

  const validateBoom = () => { throw new Error('validateur en échec'); };
  assert.throws(() => build3mfArchive(make3mfCtx({ validate: validateBoom })), /validateur en échec/);
  assert.throws(() => buildSeparatedZipArchive(makeZipCtx({ validate: validateBoom })), /validateur en échec/);
});

test('pipeline : une entrée vide produit une archive valide à zéro pièce', () => {
  const ctx3mf = make3mfCtx({ collectUnits: () => [], validate: () => true });
  const archive = build3mfArchive(ctx3mf);
  assert.ok(archive);
  assert.equal(archive.partMeta.length, 0);
  assert.match(archive.modelXml, /<metadata name="SeparateObjects">0<\/metadata>/);
  assert.equal((archive.modelXml.match(/<object\b/g) || []).length, 0);

  const zip = buildSeparatedZipArchive(makeZipCtx({ collectUnits: () => [], validate: () => true }));
  assert.ok(zip);
  assert.equal(zip.unitCount, 0);
  assert.equal(zip.zipEntries.filter((entry) => entry.path.endsWith('.stl')).length, 0);
  assert.ok(zip.zipEntries.some((entry) => /^LISEZMOI/.test(entry.path)));
  assert.ok(zip.zipEntries.some((entry) => entry.path === licenseFileName('fr')));
});
