import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

/**
 * Verrou de câblage : les trois engagements doivent être revérifiés au moment du
 * téléchargement, pas seulement à l'ouverture d'une modale. Aucun test ne couvrait
 * `isSafetyValid()` ; une refonte de ces cinq entrées pouvait retirer le verrou en
 * silence (l'interface resterait « désactivée » sans que rien ne le prouve).
 */
test('export : chacune des cinq entrées revérifie les 3 engagements', () => {
  const app = read('src/app.js');
  const entries = [
    'handleExportClick',
    'confirmStlExport',
    'confirmStlZipExport',
    'confirmSingleUnitStlExport',
    'confirmSlicerExport',
  ];

  for (const name of entries) {
    const match = app.match(new RegExp(`function ${name}\\([^]*?\\n    \\}`));
    assert.ok(match, `fonction ${name} introuvable`);
    assert.match(match[0], /isSafetyValid\(\)/, `${name} doit appeler isSafetyValid()`);
  }
});

test('export : le refus renvoie vers la section de sécurité', () => {
  const app = read('src/app.js');
  const occurrences = (app.match(/scrollToSafetySection\(\)/g) || []).length;
  assert.ok(occurrences >= 5, `scrollToSafetySection doit être appelé par les cinq refus (${occurrences})`);
});

test('export : les trois cases de sécurité sont dans le DOM contractuel', () => {
  const html = read('app/index.html');
  for (const id of ['chk-medical', 'chk-anatomy', 'chk-print']) {
    assert.ok(html.includes(`id="${id}"`), `${id} présent dans app/index.html`);
  }
  assert.ok(html.includes('id="export-lock-banner"'), 'bannière de verrou présente');
});
