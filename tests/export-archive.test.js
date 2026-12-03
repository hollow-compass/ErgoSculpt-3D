import test from 'node:test';
import assert from 'node:assert/strict';

// Chaîne réelle d'export, sans navigateur : les deux recettes déjà câblées dans
// `src/app.js` rejouent `rebuild3DModel()` puis l'assembleur d'archive.
import { build3mfArchiveForTest, buildSeparatedZipForTest } from '../src/app.js';

test('3MF : une archive réelle, en millimètres, un objet par pièce', () => {
  const archive = build3mfArchiveForTest({ zoneId: 'legs', mode: 'self', legsContact: 'rigid' });
  assert.ok(archive, 'archive 3MF produite');

  assert.match(archive.modelXml, /<model unit="millimeter"/);
  assert.ok(archive.partMeta.length >= 1, 'au moins une pièce');

  // Un `<object>` par pièce physique : c'est le contrat du 3MF multi-objets.
  const objectCount = (archive.modelXml.match(/<object\b/g) || []).length;
  assert.equal(objectCount, archive.partMeta.length);

  // Les pièces restent à l'origine : le slicer arrange, l'application ne range pas.
  assert.ok(
    archive.zipEntries.some((entry) => entry.path === '3D/3dmodel.model'),
    'modèle 3D présent'
  );
  assert.ok(
    archive.zipEntries.some((entry) => entry.path.startsWith('Metadata/') && entry.path.endsWith('.txt')),
    'recommandations présentes'
  );
});

test('3MF : le statut de validation est une métadonnée machine et une ligne lisible', () => {
  const validated = build3mfArchiveForTest({ zoneId: 'legs', mode: 'self', legsContact: 'rigid' });
  assert.equal(validated.partMeta.length > 0, true);
  assert.match(validated.modelXml, /<metadata name="PrintValidation">partial:monobloc<\/metadata>/);

  const recommendations = validated.zipEntries.find((entry) => entry.path.includes('Recommandations'));
  assert.ok(recommendations);
  assert.match(recommendations.content, /Statut d’impression/);

  const untested = build3mfArchiveForTest({ zoneId: 'lumbar', mode: 'self' });
  assert.match(untested.modelXml, /<metadata name="PrintValidation">none<\/metadata>/);
});

test('ZIP : un .STL par pièce, la licence et la fiche d’usage', () => {
  const archive = buildSeparatedZipForTest({
    zoneId: 'legs',
    mode: 'self',
    legsContact: 'rigid',
    legsBearings: true,
  });
  assert.ok(archive, 'archive ZIP produite');

  const stls = archive.zipEntries.filter((entry) => entry.path.endsWith('.stl'));
  assert.equal(stls.length, archive.unitCount, 'un .STL par unité exportée');
  assert.ok(archive.zipEntries.some((entry) => /licence/i.test(entry.path)), 'licence présente');

  const readme = archive.zipEntries.find((entry) => /LISEZMOI/i.test(entry.path));
  assert.ok(readme, 'LISEZMOI présent');
  assert.match(readme.content, /Fiche d’usage/);
  assert.match(readme.content, /Statut d’impression/);
  assert.match(readme.content, /Mode d’emploi/);
  // Achat externe cohérent avec l'option roulements activée.
  assert.match(readme.content, /2 roulements 6901/);
});

test('ZIP : la fiche d’usage décrit l’assemblage des modèles coupés', () => {
  const archive = buildSeparatedZipForTest({ zoneId: 'shoulders', mode: 'partner' });
  assert.ok(archive);
  const readme = archive.zipEntries.find((entry) => /LISEZMOI/i.test(entry.path));
  assert.ok(readme);
  assert.match(readme.content, /Assemblage par collage/);
  assert.match(readme.content, /cyanoacrylate/);
});
