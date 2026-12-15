#!/usr/bin/env node
/**
 * release-check.cjs — vérification de recompilation d'ErgoSculpt 3D.
 *
 * À lancer avant ET après chaque build :
 *   node scripts/release-check.cjs                 # docs + scripts + fichiers temporaires + tests
 *   node scripts/release-check.cjs --release       # + contrôle du dossier release/ (exe, documentation)
 *   node scripts/release-check.cjs --deps          # + veille dépendances (npm outdated + npm audit)
 *   node scripts/release-check.cjs --no-tests      # saute la suite node --test (2e passage)
 *   node scripts/release-check.cjs --no-smoke      # saute le contrôle de fumée du bundle (Electron)
 *   node scripts/release-check.cjs --fix           # supprime les fichiers temporaires détectés
 *
 * Code de sortie : 0 = tout est cohérent, 1 = au moins une vérification a échoué.
 */
const { createContext } = require('./checks/context.cjs');

const ctx = createContext(process.argv.slice(2));

require('./checks/versions.cjs')(ctx);
require('./checks/files.cjs')(ctx);
require('./checks/i18n.cjs')(ctx);
require('./checks/license.cjs')(ctx);
require('./checks/release.cjs')(ctx);
require('./checks/deps.cjs')(ctx);
require('./checks/tests-smoke.cjs')(ctx);

const { results, wantRelease } = ctx;
// --- Rapport ----------------------------------------------------------------
const icon = { ok: '✓', warn: '!', fail: '✗' };
console.log(`\nErgoSculpt 3D — vérification de recompilation${wantRelease ? ' (release)' : ''}\n`);
for (const r of results) {
  console.log(`  ${icon[r.level]} ${r.label}${r.detail ? ` — ${r.detail}` : ''}`);
}
const failures = results.filter((r) => r.level === 'fail').length;
const warnings = results.filter((r) => r.level === 'warn').length;
console.log(
  `\nRésultat : ${failures ? `${failures} problème(s)` : 'OK'} (${results.length - failures - warnings} vérification(s) OK` +
  `${warnings ? `, ${warnings} avertissement(s)` : ''})${failures ? ' — recompilation à corriger' : ''}\n`
);
process.exit(failures ? 1 : 0);
