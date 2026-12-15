module.exports = function versions(ctx) {
  const { read, exists, brokenLinks, pass, fail, root } = ctx;
  const fs = require('fs');

// --- 1. Version en lockstep -------------------------------------------------
const version = JSON.parse(read('package.json')).version;
const changelogApp = (read('src/changelog.js').match(/version:\s*'([^']+)'/) || [])[1];
const changelogMd = (read('CHANGELOG.md').match(/^##\s*\[([^\]]+)\]/m) || [])[1];
const htmlTitle = (read('app/index.html').match(/ErgoSculpt 3D v([0-9]+\.[0-9]+\.[0-9]+)/) || [])[1];
const readmeSource = read('README.md');
const readmeTitle = (
  readmeSource.match(/\*\*Version actuelle\s*:\s*v?([0-9]+\.[0-9]+\.[0-9]+)\*\*/i) ||
  readmeSource.match(/^#\s*ErgoSculpt 3D v([0-9]+\.[0-9]+\.[0-9]+)/m) ||
  []
)[1];
const notesFile = 'RELEASE_NOTES.md';

const lockstep = [
  ['package.json', version],
  ['src/changelog.js', changelogApp],
  ['CHANGELOG.md', changelogMd],
  ['app/index.html', htmlTitle],
  ['README.md', readmeTitle],
];
const divergent = lockstep.filter(([, v]) => v !== version);
if (divergent.length) {
  fail('Version en lockstep', divergent.map(([f, v]) => `${f} = ${v || 'introuvable'}`).join(', ') + ` (attendu ${version})`);
} else {
  pass(`Version ${version} en lockstep`, 'package.json, src/changelog.js, CHANGELOG.md, index.html, README.md');
}

// package-lock.json : version racine et dépendances doivent refléter package.json
{
  const pkg = JSON.parse(read('package.json'));
  let lock = null;
  try {
    lock = JSON.parse(read('package-lock.json'));
  } catch (_) {
    fail('package-lock.json', 'illisible — dépendances non reproductibles');
  }
  if (lock) {
    const lockRoot = lock.packages && lock.packages[''] ? lock.packages[''] : {};
    const lockVersion = lock.version || lockRoot.version;
    if (lockVersion !== version || lockRoot.version !== version) {
      fail('package-lock.json', `version ${lockVersion || 'absente'} ≠ ${version} (aligner le lock sur package.json)`);
    } else {
      pass('package-lock.json', `version ${lockVersion}`);
    }
    // La version verrouillée d'Electron doit satisfaire la plage déclarée : un lock qui
    // installe 45.x alors que package.json annonce 34.x casse un `npm ci` propre.
    const declared = (pkg.devDependencies || {}).electron;
    const locked = (lock.packages && lock.packages['node_modules/electron'] || {}).version;
    const triple = (v) => String(v).replace(/^[^0-9]*/, '').split('.').map(Number);
    if (declared && locked) {
      const [dmaj, dmin, dpatch] = triple(declared);
      const [lmaj, lmin, lpatch] = triple(locked);
      const satisfied = lmaj > dmaj
        || (lmaj === dmaj && lmin > dmin)
        || (lmaj === dmaj && lmin === dmin && lpatch >= dpatch);
      if (!satisfied) {
        fail('Dépendance Electron', `package.json demande ${declared}, le lock installe ${locked}`);
      } else {
        pass('Dépendance Electron', `${locked} (déclaré ${declared})`);
      }
    }
  }
}

// Notes de version : un seul fichier fusionné, section de la version courante en tête
if (!exists(notesFile)) {
  fail('Notes de version', `${notesFile} manquant (créer le fichier à la racine)`);
} else {
  const notes = read(notesFile);
  if (notes.includes(`## v${version}`)) pass(`Notes de version ${notesFile}`);
  else fail('Notes de version', `${notesFile} n’a pas de section « ## v${version} »`);
}

// Le README doit pointer vers les notes de la version courante
const readme = read('README.md');
const readmeBrokenLinks = brokenLinks('README.md', '.');
if (!readme.includes(notesFile)) {
  fail('Liens du README', `le README ne référence pas ${notesFile}`);
} else if (!readme.includes(`${version}-Portable.exe`)) {
  fail('Liens du README', `le README ne cite pas ErgoSculpt-3D-v${version}-Portable.exe`);
} else if (readmeBrokenLinks.length) {
  fail('Liens du README', `cible(s) absente(s) : ${readmeBrokenLinks.join(', ')}`);
} else {
  pass('Liens du README', 'notes + exe de la version courante, liens relatifs résolus');
}

// Notes de version fusionnées : une section `## v<version>` par version du CHANGELOG
// (depuis 1.8.1) et aucun fichier `RELEASE_NOTES_v*.md` ne doit réapparaître.
const changelogVersions = new Set(
  [...read('CHANGELOG.md').matchAll(/^##\s*\[([^\]]+)\]/gm)].map((m) => m[1])
);
const mergedNotes = read(notesFile);
const noteSections = new Set(
  [...mergedNotes.matchAll(/^##\s+v(\d+\.\d+\.\d+)\b/gm)].map((m) => m[1])
);
const requiredNotes = [...changelogVersions].filter((v) => v.localeCompare('1.8.1', 'en', { numeric: true }) >= 0);
const missingNotes = requiredNotes.filter((v) => !noteSections.has(v));
const unknownNotes = [...noteSections].filter((v) => !changelogVersions.has(v));
const strayNotes = fs.readdirSync(root).filter((n) => /^RELEASE_NOTES_v.+\.md$/.test(n));
if (strayNotes.length) {
  fail('Notes de version', `fichiers par version à fusionner : ${strayNotes.join(', ')}`);
} else if (missingNotes.length) {
  fail('Notes de version', `section(s) absente(s) : ${missingNotes.join(', ')}`);
} else if (unknownNotes.length) {
  fail('Notes de version', `section(s) sans entrée de CHANGELOG : ${unknownNotes.join(', ')}`);
} else {
  pass('Notes de version ↔ CHANGELOG', `${noteSections.size} section(s) fusionnée(s)`);
}

// --- 1b. Parité du changelog applicatif --------------------------------------
// `src/changelog.js` alimente la modale de l'application : il doit couvrir
// exactement les versions de `CHANGELOG.md` (seule la dernière était comparée).
const appChangelogVersions = new Set(
  [...read('src/changelog.js').matchAll(/version:\s*'([^']+)'/g)].map((m) => m[1])
);
const missingInApp = [...changelogVersions].filter((v) => !appChangelogVersions.has(v));
const extraInApp = [...appChangelogVersions].filter((v) => !changelogVersions.has(v));
if (missingInApp.length) {
  fail('Changelog applicatif ↔ CHANGELOG', `version(s) absente(s) de src/changelog.js : ${missingInApp.join(', ')}`);
} else if (extraInApp.length) {
  fail('Changelog applicatif ↔ CHANGELOG', `version(s) sans entrée de CHANGELOG.md : ${extraInApp.join(', ')}`);
} else {
  pass('Changelog applicatif ↔ CHANGELOG', `${appChangelogVersions.size} version(s) alignée(s)`);
}

// --- 1c. Suite des versions --------------------------------------------------
// Numéros volontairement non utilisés (saut documenté dans AGENTS.md, § Version bumps).
const ALLOWED_SKIPS = new Set(['2.4.0']);
const semver = (v) => v.split('.').map(Number);
const ordered = [...changelogVersions]
  .filter((v) => /^\d+\.\d+\.\d+$/.test(v))
  .sort((a, b) => {
    const [amaj, amin, apatch] = semver(a);
    const [bmaj, bmin, bpatch] = semver(b);
    return bmaj - amaj || bmin - amin || bpatch - apatch;
  });
const skipped = [];
for (let i = 1; i < ordered.length; i += 1) {
  const [maj, min] = semver(ordered[i - 1]);
  const [prevMaj, prevMin] = semver(ordered[i]);
  if (maj !== prevMaj) continue;
  for (let m = prevMin + 1; m < min; m += 1) skipped.push(`${maj}.${m}.0`);
}
const unexpectedSkips = skipped.filter((v) => !ALLOWED_SKIPS.has(v));
if (unexpectedSkips.length) {
  fail('Suite des versions', `numéro(s) sauté(s) sans justification : ${unexpectedSkips.join(', ')}`);
} else if (skipped.length) {
  pass('Suite des versions', `saut connu : ${skipped.join(', ')} (${ordered.length} versions)`);
} else {
  pass('Suite des versions', `${ordered.length} versions continues`);
}
  ctx.version = version;
};
