import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Même source de vérité que scripts/release-check.cjs : les deux fichiers sont lus
// comme du texte (src/changelog.js importe package.json, qui exige un import attribute
// JSON côté Node — on évite ainsi toute dépendance Electron/build).
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

const MONTHS = {
  janvier: '01', février: '02', mars: '03', avril: '04', mai: '05', juin: '06',
  juillet: '07', août: '08', septembre: '09', octobre: '10', novembre: '11', décembre: '12',
};

/** « 3 décembre 2026 » / « 1er décembre 2026 » -> « 2026-12-03 ». */
function frenchDateToIso(text) {
  const match = String(text).trim().match(/^(\d{1,2})(?:er)?\s+([a-zéûô]+)\s+(\d{4})$/i);
  assert.ok(match, `date française illisible : ${text}`);
  const day = String(Number(match[1])).padStart(2, '0');
  const month = MONTHS[match[2].toLowerCase()];
  assert.ok(month, `mois inconnu : ${match[2]}`);
  return `${match[3]}-${month}-${day}`;
}

function appChangelogEntries() {
  const source = read('src/changelog.js');
  const entries = [];
  const re = /\{\s*\n\s*version:\s*'([^']+)',\s*\n\s*date:\s*'([^']+)'/g;
  let match;
  while ((match = re.exec(source))) entries.push({ version: match[1], date: match[2] });
  assert.ok(entries.length > 0, 'aucune entrée lue dans src/changelog.js');
  return entries;
}

function markdownChangelogEntries() {
  const source = read('CHANGELOG.md');
  const entries = [];
  const re = /^## \[([^\]]+)\] [–—-] (\d{4}-\d{2}-\d{2})/gm;
  let match;
  while ((match = re.exec(source))) entries.push({ version: match[1], date: match[2] });
  assert.ok(entries.length > 0, 'aucune section lue dans CHANGELOG.md');
  return entries;
}

test('changelog : les mêmes versions sont présentes dans src/changelog.js et CHANGELOG.md', () => {
  const app = appChangelogEntries();
  const md = markdownChangelogEntries();
  const appVersions = new Set(app.map((entry) => entry.version));
  const mdVersions = new Set(md.map((entry) => entry.version));

  const missingInApp = [...mdVersions].filter((version) => !appVersions.has(version));
  const extraInApp = [...appVersions].filter((version) => !mdVersions.has(version));

  assert.deepEqual(missingInApp, [], 'version(s) absente(s) de src/changelog.js');
  assert.deepEqual(extraInApp, [], 'version(s) sans entrée de CHANGELOG.md');
  assert.equal(appVersions.size, mdVersions.size);
});

test('changelog : l’ordre des versions est identique de part et d’autre', () => {
  const app = appChangelogEntries().map((entry) => entry.version);
  const md = markdownChangelogEntries().map((entry) => entry.version);
  assert.deepEqual(app, md, 'ordre des versions divergent');
});

test('changelog : chaque version porte la même date', () => {
  const app = new Map(appChangelogEntries().map((entry) => [entry.version, frenchDateToIso(entry.date)]));
  const md = markdownChangelogEntries();
  for (const { version, date } of md) {
    assert.ok(app.has(version), `${version} : date absente de src/changelog.js`);
    assert.equal(app.get(version), date, `${version} : date divergente`);
  }
});
