import test from 'node:test';
import assert from 'node:assert/strict';
import { Group, Mesh, BufferGeometry, Float32BufferAttribute } from 'three';
import { build3mfArchive } from '../src/export/pipeline.js';
import { buildSeparatedZipArchive } from '../src/export/zip-pipeline.js';
import { build3mfObjectXml, escapeXml } from '../src/export/three-mf.js';
import { buildBinaryStl } from '../src/export/stl.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { findInvalidUnits } from '../src/export/validation.js';
import { validateExportUnits } from '../src/export/assembly.js';
import { collectExportUnits } from '../src/export/units.js';
import { attributionLine, licenseFileName, licenseMetadata, modelLicenseText, stlHeader } from '../src/license/models.js';
import { LOCALES, t, setLocale } from '../src/i18n/index.js';
import { slug } from '../src/i18n/slug.js';

/**
 * Fuzz des entrées malformées vers les fabriques d'archives et le contrôle d'export :
 * pièce vide, pièce nulle, liste non-tableau, noms spéciaux, unités en double,
 * `toolGroup` nul, `units = []` avec/sans `toolGroup`.
 *
 * Contrat : refus contrôlé (`null`) ou sortie assainie, jamais d'archive silencieuse
 * vide/corrompue ni de TypeError non maîtrisé ; `validateExportUnits` reste en échec
 * fermé quand `toolGroup` manque.
 */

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

test('exports : un maillage sans facette est refusé (validateTriangleMesh + findInvalidUnits)', () => {
  assert.equal(validateTriangleMesh([]).ok, false, 'un maillage vide n’est pas un solide');
  const failures = findInvalidUnits([{ label: 'Pièce vide', triangles: [] }]);
  assert.equal(failures.length, 1, 'une pièce vide est signalée invalide');
  assert.equal(failures[0].label, 'Pièce vide');
});

test('fuzz exports : pièce vide ou nulle, liste non-tableau → refus contrôlé (null), jamais d’archive vide', () => {
  const malformed = [
    ['pièce vide (triangles [])', [makeUnit({ triangles: [] })]],
    ['pièce nulle', [null]],
    ['pièce sans facettte ni bornes', [{}]],
    ['liste non-tableau', 'pas-un-tableau'],
    ['liste nulle', null],
  ];
  for (const [label, units] of malformed) {
    for (const [flavor, build] of [
      ['3MF', (extra) => build3mfArchive(make3mfCtx({ collectUnits: () => units, ...extra }))],
      ['ZIP', (extra) => buildSeparatedZipArchive(makeZipCtx({ collectUnits: () => units, ...extra }))],
    ]) {
      // Même avec un validateur permissif, la fabrique refuse une entrée malformée.
      assert.equal(build({ validate: () => true }), null, `${flavor} / ${label} : doit renvoyer null`);
      // Validateur réel : le refus vient aussi de findInvalidUnits.
      assert.equal(build({}), null, `${flavor} / ${label} : doit renvoyer null (validateur réel)`);
    }
  }
});

test('fuzz exports : noms avec caractères spéciaux — XML échappé, chemin ZIP assaini et unique', () => {
  setLocale('fr', { persist: false });
  const special = makeUnit({
    nameSuffix: '_/../../<&>"\' accents_éà😀',
    label: 'Pièce <spéciale> & "test"',
  });
  const archive = build3mfArchive(make3mfCtx({ collectUnits: () => [special] }));
  assert.ok(archive, 'archive 3MF produite');
  assert.equal(archive.partMeta.length, 1);
  assert.match(
    archive.modelXml,
    /<object id="1" name="ErgoSculpt_3D_Nuque_[^"<>]*&lt;&amp;&gt;&quot;&apos;[^"<>]*" type="model">/,
    'nom d’objet échappé dans l’attribut XML (aucun caractère brut < > & " \')'
  );
  assert.equal(archive.partMeta[0].name, `ErgoSculpt_3D_Nuque${special.nameSuffix}`);

  const zip = buildSeparatedZipArchive(makeZipCtx({ collectUnits: () => [special] }));
  assert.ok(zip, 'archive ZIP produite');
  const stlPaths = zip.zipEntries.filter((entry) => entry.path.endsWith('.stl')).map((entry) => entry.path);
  assert.equal(stlPaths.length, 1);
  assert.match(stlPaths[0], /^01_ErgoSculpt_3D_Nuque_[A-Za-z0-9_-]+\.stl$/, 'chemin ZIP assaini');
  for (const entry of zip.zipEntries) {
    assert.equal(entry.path.includes('..'), false, `pas de traversal dans ${entry.path}`);
    assert.equal(/[<>:"|?*]/.test(entry.path), false, `pas de caractère réservé dans ${entry.path}`);
  }
});

test('fuzz exports : unités en double — identifiants 3MF et chemins ZIP distincts', () => {
  setLocale('fr', { persist: false });
  const twin = () => makeUnit({ id: 'corps', nameSuffix: '_Corps' });
  const archive = build3mfArchive(make3mfCtx({ collectUnits: () => [twin(), twin()] }));
  assert.ok(archive);
  assert.equal(archive.partMeta.length, 2);
  const ids = [...archive.modelXml.matchAll(/<object id="(\d+)"/g)].map((m) => m[1]);
  assert.deepEqual(ids, ['1', '2'], 'identifiants d’objets uniques');

  const zip = buildSeparatedZipArchive(makeZipCtx({ collectUnits: () => [twin(), twin()] }));
  assert.ok(zip);
  const paths = zip.zipEntries.map((entry) => entry.path);
  assert.equal(new Set(paths).size, paths.length, 'chemins ZIP uniques');
  assert.equal(zip.unitCount, 2);
});

test('fuzz exports : toolGroup nul et units=[] — collecte vide propre, validateExportUnits en échec fermé', () => {
  assert.deepEqual(collectExportUnits(null), [], 'toolGroup nul → aucune unité');
  const group = new Group();
  const mesh = new Mesh(new BufferGeometry());
  mesh.geometry.setAttribute('position', new Float32BufferAttribute([], 3));
  mesh.userData.role = 'body';
  group.add(mesh);
  assert.deepEqual(collectExportUnits(group), [], 'géométrie sans facette → aucune unité');

  const previousDocument = globalThis.document;
  const previousRaf = globalThis.requestAnimationFrame;
  const previousTimeout = globalThis.setTimeout;
  globalThis.document = {
    getElementById: (id) => (id === 'toast-container' ? { appendChild() {} } : null),
    createElement: () => ({ className: '', innerHTML: '', classList: { remove() {}, add() {} } }),
  };
  globalThis.requestAnimationFrame = (callback) => callback();
  globalThis.setTimeout = () => 0;
  try {
    // `units=[]` : rien à valider avec un groupe réel, mais échec fermé sans toolGroup.
    assert.equal(validateExportUnits([], new Group()), true, 'units=[] avec toolGroup valide');
    assert.equal(validateExportUnits([], null), false, 'units=[] sans toolGroup → refus');
    assert.equal(validateExportUnits([]), false, 'units=[] toolGroup omis → refus');
    assert.equal(validateExportUnits(null, new Group()), true, 'units nulles : aucune pièce invalide (pas de crash)');
  } finally {
    globalThis.setTimeout = previousTimeout;
    if (previousRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = previousRaf;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});
