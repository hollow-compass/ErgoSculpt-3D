#!/usr/bin/env node
/**
 * release-check.cjs — vérification de recompilation d'ErgoSculpt 3D.
 *
 * À lancer avant ET après chaque build :
 *   node scripts/release-check.cjs                 # docs + scripts + fichiers temporaires + tests
 *   node scripts/release-check.cjs --web           # + bundle web (CSP, zéro inline, chemins relatifs)
 *   node scripts/release-check.cjs --release       # + contrôle du dossier release/ (exe, documentation)
 *   node scripts/release-check.cjs --deps          # + veille dépendances (npm outdated + npm audit)
 *   node scripts/release-check.cjs --no-tests      # saute la suite node --test (2e passage)
 *   node scripts/release-check.cjs --no-smoke      # saute le contrôle de fumée du bundle (Electron)
 *   node scripts/release-check.cjs --fix           # supprime les fichiers temporaires détectés
 *
 * Code de sortie : 0 = tout est cohérent, 1 = au moins une vérification a échoué.
 */
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const root = path.join(__dirname, '..');
const argv = new Set(process.argv.slice(2));
const wantRelease = argv.has('--release');
const wantWeb = argv.has('--web');
const wantI18n = argv.has('--i18n');
const skipTests = argv.has('--no-tests');
const skipSmoke = argv.has('--no-smoke');
const fixTemp = argv.has('--fix');
const wantDeps = argv.has('--deps');

const rel = (p) => path.join(root, p);
const read = (p) => fs.readFileSync(rel(p), 'utf8');
const exists = (p) => fs.existsSync(rel(p));

// Valeur d'un littéral objet (`const X = { … }`) sans exécuter le module : les
// dictionnaires de la présentation sont déclarés dans un fichier qui importe du CSS
// et touche au DOM, donc impossible à importer sous Node. Le littéral vient du
// dépôt (aucune entrée externe) : l'évaluer ici reste sans risque.
const readObjectLiteral = (source, marker) => {
  const start = source.indexOf(marker);
  if (start === -1) return null;
  const open = source.indexOf('{', start + marker.length);
  if (open === -1) return null;
  let depth = 0;
  let quote = null;
  let lineComment = false;
  let blockComment = false;
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i];
    const next = source[i + 1];
    if (lineComment) { if (ch === '\n') lineComment = false; continue; }
    if (blockComment) { if (ch === '*' && next === '/') { blockComment = false; i += 1; } continue; }
    if (quote) {
      if (ch === '\\') i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '/' && next === '/') { lineComment = true; i += 1; continue; }
    if (ch === '/' && next === '*') { blockComment = true; i += 1; continue; }
    if (ch === "'" || ch === '"' || ch === '`') { quote = ch; continue; }
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth === 0) {
        try {
          return new Function(`return (${source.slice(open, i + 1)});`)();
        } catch {
          return null;
        }
      }
    }
  }
  return null;
};

// Liens relatifs markdown `](./cible)` d'un fichier, résolus dans un dossier de référence.
const brokenLinks = (file, baseDir) =>
  [...read(file).matchAll(/\]\(\.\/([^)#]+)\)/g)]
    .map((m) => m[1])
    .filter((target) => !fs.existsSync(path.join(root, baseDir, target)));

const results = [];
const pass = (label, detail = '') => results.push({ level: 'ok', label, detail });
const warn = (label, detail = '') => results.push({ level: 'warn', label, detail });
const fail = (label, detail = '') => results.push({ level: 'fail', label, detail });

const SKIP_DIRS = new Set(['node_modules', '.git', '.githooks', 'dist', 'build', 'release']);
const TEMP_FILE = /(\.tmp|\.temp|\.log|\.bak|\.orig|\.rej)$|~$|^(Thumbs\.db|desktop\.ini|\.DS_Store)$/i;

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

// --- 2. Syntaxe des scripts et modules --------------------------------------
// Découverte automatique : tout nouveau module (src/**, tests/) est contrôlé sans
// avoir à tenir une liste à la main.
const collectJs = (dir, out = []) => {
  for (const entry of fs.readdirSync(rel(dir), { withFileTypes: true })) {
    const relPath = `${dir}/${entry.name}`;
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectJs(relPath, out);
    } else if (entry.name.endsWith('.js')) {
      out.push(relPath);
    }
  }
  return out;
};

const syntaxTargets = [
  ...collectJs('src'),
  ...collectJs('tests'),
  ...fs.readdirSync(rel('scripts')).filter((n) => n.endsWith('.cjs')).map((n) => `scripts/${n}`),
  ...fs.readdirSync(rel('electron')).filter((n) => n.endsWith('.cjs')).map((n) => `electron/${n}`),
  'vite.config.js',
  'tailwind.config.js',
  'postcss.config.js',
].filter(exists);

const syntaxErrors = [];
for (const file of syntaxTargets) {
  const res = spawnSync(process.execPath, ['--check', file], { cwd: root, encoding: 'utf8' });
  if (res.status !== 0) {
    syntaxErrors.push(`${file}: ${(res.stderr || '').trim().split('\n')[0]}`);
  }
}
if (syntaxErrors.length) fail('Syntaxe des scripts', syntaxErrors.join(' ; '));
else pass('Syntaxe des scripts', `${syntaxTargets.length} fichiers`);

// --- 3. codemap.md à jour ---------------------------------------------------
if (!exists('codemap.md')) {
  fail('codemap.md', 'absent — lancer : node scripts/generate-codemap.cjs');
} else {
  const res = spawnSync(process.execPath, ['scripts/generate-codemap.cjs', '--check'], { cwd: root, encoding: 'utf8' });
  if (res.status === 0) pass('codemap.md à jour', 'ancres re-localisées');
  else fail('codemap.md périmé', 'lancer : node scripts/generate-codemap.cjs');
}

// --- 4. Fichiers temporaires ------------------------------------------------
const junk = [];
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (SKIP_DIRS.has(entry.name)) continue;
      walk(path.join(dir, entry.name));
    } else if (TEMP_FILE.test(entry.name)) {
      junk.push(path.relative(root, path.join(dir, entry.name)));
    }
  }
};
walk(root);

// release/ : artefacts electron-builder résiduels (le dossier release/ n'est pas parcouru ci-dessus)
if (exists('release')) {
  for (const entry of fs.readdirSync(rel('release'))) {
    if (/^win-unpacked|^builder-|\.tmp$|\.blockmap$/.test(entry)) junk.push(`release/${entry}`);
  }
}

if (junk.length) {
  if (fixTemp) {
    for (const file of junk) fs.rmSync(rel(file), { recursive: true, force: true });
    pass('Fichiers temporaires supprimés', junk.join(', '));
  } else {
    fail('Fichiers temporaires', `${junk.join(', ')} — relancer avec --fix pour les supprimer`);
  }
} else {
  pass('Aucun fichier temporaire');
}

// --- 5. dist/ postérieur aux sources ---------------------------------------
if (exists('dist/assets')) {
  const assets = fs.readdirSync(rel('dist/assets')).filter((n) => n.endsWith('.js'));
  // Toutes les sources qui entrent dans le bundle : un module de src/geometry/ ou
  // src/export/ modifié doit aussi rendre dist/ obsolète.
  const sourceFiles = [
    ...collectJs('src'),
    'index.html',
    'app/index.html',
    'vite.config.js',
    'postcss.config.js',
  ].filter(exists);
  const newestSource = Math.max(...sourceFiles.map((f) => fs.statSync(rel(f)).mtimeMs));
  if (!assets.length) {
    warn('dist/ vide', 'lancer : node node_modules/vite/bin/vite.js build');
  } else {
    const oldestAsset = Math.min(...assets.map((n) => fs.statSync(rel(`dist/assets/${n}`)).mtimeMs));
    if (oldestAsset < newestSource) {
      (wantRelease ? fail : warn)('dist/ obsolète', 'un bundle est plus ancien qu’une source — relancer le build');
    } else {
      pass('dist/ postérieur aux sources', `${assets.length} bundle(s), ${sourceFiles.length} source(s)`);
    }
  }
}

// --- 5bis. Bundle web (--web) ----------------------------------------------
// Vérifie que `dist/` est servable tel quel par un hébergeur statique, avec une
// CSP stricte : c'est la recette « version web » (phase 5, lot A/C.1).
if (wantWeb) {
  const pages = ['dist/index.html', 'dist/app/index.html'];
  const missingPages = pages.filter((page) => !exists(page));
  if (missingPages.length) {
    fail('Bundle web', `${missingPages.join(', ')} absent(s) — lancer le build`);
  } else {
    const cspProblems = [];
    const inlineProblems = [];
    const absoluteProblems = [];
    for (const page of pages) {
      const html = read(page);
      const metaMatch = html.match(/<meta http-equiv="Content-Security-Policy"[^>]*content="([^"]*)"/);
      const csp = metaMatch ? metaMatch[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"') : '';
      if (!csp) {
        cspProblems.push(`${page} : méta absente`);
      } else if (!/script-src 'self'/.test(csp)) {
        cspProblems.push(`${page} : script-src 'self' absent`);
      } else if (/unsafe-inline|unsafe-eval/.test(csp)) {
        cspProblems.push(`${page} : politique permissive (unsafe-*)`);
      }

      const inlineHandlers = (html.match(/\son[a-z]+=/g) || []).length;
      if (inlineHandlers) inlineProblems.push(`${page} : ${inlineHandlers} attribut(s)`);

      const absolute = (html.match(/"\/assets\//g) || []).length;
      if (absolute) absoluteProblems.push(`${page} : ${absolute} référence(s) absolue(s)`);
    }

    if (cspProblems.length) fail('CSP', cspProblems.join(' ; '));
    else pass('CSP', "script-src 'self' + style-src 'self' — présentation et application");

    if (inlineProblems.length) fail('Gestionnaires inline', `${inlineProblems.join(' ; ')} — dispatcher data-action attendu`);
    else pass('Gestionnaires inline', 'aucun — dispatcher data-action');

    if (absoluteProblems.length) fail('Chemins du bundle', `${absoluteProblems.join(' ; ')} — cassé dans un sous-dossier`);
    else pass('Chemins du bundle', 'relatifs (base: ./)');

    const jsAssets = fs.readdirSync(rel('dist/assets')).filter((n) => n.endsWith('.js'));
    const bundleSource = jsAssets.map((n) => ({ n, s: fs.readFileSync(rel(`dist/assets/${n}`), 'utf8') }));

    const dynamicCode = bundleSource.filter(({ s }) => /\beval\(|new Function\(/.test(s)).map(({ n }) => n);
    if (dynamicCode.length) fail('Code dynamique', `eval / new Function dans ${dynamicCode.join(', ')}`);
    else pass('Code dynamique', 'aucun eval / new Function');

    // Seuls les espaces de noms XML et les liens de don (ouverture externe, jamais
    // chargés comme ressource) sont autorisés : toute autre URL serait une dépendance
    // réseau (contraire au « 100 % hors-ligne » et à connect-src 'self').
    const NAMESPACE_OK = /^https?:\/\/(www\.w3\.org|schemas\.(microsoft|openxmlformats|xmlsoap)\.(com|org))\//;
    const DONATION_LINK_OK = /^https:\/\/(www\.)?(ko-fi\.com|paypal\.com|paypal\.me|liberapay\.com|buy\.stripe\.com)\//;
    const LICENSE_LINK_OK = /^https:\/\/creativecommons\.org\/(licenses|licences)\//;
    const RELEASE_LINK_OK = /^https:\/\/github\.com\/hollow-compass\/ErgoSculpt-3D\/releases\//;
    const external = new Set();
    for (const { s } of bundleSource) {
      for (const m of s.matchAll(/https?:\/\/[^\s"'`)<]+/g)) {
        if (!NAMESPACE_OK.test(m[0]) && !DONATION_LINK_OK.test(m[0]) && !LICENSE_LINK_OK.test(m[0]) && !RELEASE_LINK_OK.test(m[0])) external.add(m[0]);
      }
    }
    if (external.size) fail('Dépendances externes', [...external].slice(0, 4).join(', '));
    else pass('Aucune URL externe', 'espaces de noms XML, liens de don, release du projet et licence Creative Commons uniquement');

    // Fichiers de serveur facultatifs (lot C.2) : vérifiés seulement s'ils existent.
    if (exists('public/_headers')) {
      const headers = read('public/_headers');
      const missing = ['Strict-Transport-Security', 'Content-Security-Policy', 'X-Content-Type-Options', 'Referrer-Policy', 'Permissions-Policy']
        .filter((h) => !headers.includes(h));
      if (missing.length) fail('public/_headers', `en-tête(s) manquant(s) : ${missing.join(', ')}`);
      else pass('public/_headers', 'en-têtes de sécurité présents');
    }
    if (exists('public/.well-known/security.txt')) {
      const sec = read('public/.well-known/security.txt');
      if (/^Contact:/m.test(sec)) pass('security.txt', 'Contact renseigné');
      else fail('security.txt', 'champ Contact absent');
    }
  }
}

// --- 5ter. Internationalisation (--i18n) -----------------------------------
// Dictionnaires : clés = texte français exact (espaces normalisées), valeurs non vides.
if (wantI18n) {
  const { pathToFileURL } = require('url');
  const normalize = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const codes = ['en', 'es', 'de'];
  let emptyDicts = 0;
  let totalKeys = 0;

  for (const code of codes) {
    const file = `src/i18n/${code}.js`;
    if (!exists(file)) {
      fail('Dictionnaire i18n', `${file} manquant`);
      continue;
    }
    const probe = spawnSync(process.execPath, [
      '--input-type=module',
      '-e',
      `import d from ${JSON.stringify(pathToFileURL(rel(file)).href)}; process.stdout.write(JSON.stringify(d ?? {}));`,
    ], { cwd: root, encoding: 'utf8' });

    if (probe.status !== 0) {
      fail('Dictionnaire i18n', `${file} illisible : ${(probe.stderr || '').trim().split('\n')[0]}`);
      continue;
    }
    let dict;
    try {
      dict = JSON.parse(probe.stdout || '{}');
    } catch {
      fail('Dictionnaire i18n', `${file} n'exporte pas un objet`);
      continue;
    }
    const entries = Object.entries(dict);
    totalKeys += entries.length;
    if (!entries.length) emptyDicts++;

    const badKeys = entries.filter(([k, v]) =>
      typeof k !== 'string' || !k.trim() || k !== normalize(k) || typeof v !== 'string' || !v.trim());
    if (badKeys.length) {
      fail('Dictionnaire i18n', `${file} : ${badKeys.length} clé(s) ou valeur(s) invalide(s) — espaces superflus, valeur vide ?`);
    }
  }

  if (emptyDicts === codes.length) {
    warn('Dictionnaires i18n', 'en/es/de vides — lots I2/I3 à venir (socle I1 livré)');
  } else if (emptyDicts) {
    pass('Dictionnaires i18n', `${totalKeys} clé(s), ${emptyDicts} langue(s) encore vide(s)`);
  } else {
    pass('Dictionnaires i18n', `${totalKeys} clé(s) sur ${codes.length} langues`);
  }

  // `--strict` : chaque littéral passé à `t('…')` doit exister dans les 3 dictionnaires.
  if (argv.has('--strict')) {
    const literals = new Set();
    for (const file of collectJs('src').concat(['electron/main.cjs'])) {
      const source = read(file);
      for (const match of source.matchAll(/\bt\(\s*(['"`])((?:(?!\1)[^\\]|\\.)*)\1/g)) {
        literals.add(match[2].replace(/\\'/g, "'").replace(/\\"/g, '"'));
      }
    }
    const normalize = (s) => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    let checked = 0;
    for (const code of ['en', 'es', 'de']) {
      const mod = spawnSync(process.execPath, [
        '--input-type=module',
        '-e',
        `import d from ${JSON.stringify(pathToFileURL(rel(`src/i18n/${code}.js`)).href)}; process.stdout.write(JSON.stringify(d ?? {}));`,
      ], { cwd: root, encoding: 'utf8' });
      if (mod.status !== 0) { fail('i18n strict', `${code}.js illisible`); continue; }
      const dict = JSON.parse(mod.stdout || '{}');
      const missing = [...literals].filter((key) => !Object.prototype.hasOwnProperty.call(dict, normalize(key)));
      checked++;
      if (missing.length) {
        fail(`i18n strict (${code})`, `${missing.length} clé(s) absente(s) : ${missing.slice(0, 3).map((k) => JSON.stringify(k.slice(0, 40))).join(', ')}`);
      }
    }
    if (checked === 3) pass('i18n strict', `${literals.size} littéraux t() présents dans les 3 dictionnaires`);
  }

  // Présentation (`index.html` racine) : les dictionnaires embarqués dans
  // `src/landing/main.js` doivent couvrir exactement les clés utilisées.
  {
    const landingSource = read('src/landing/main.js');
    const langs = readObjectLiteral(landingSource, 'const LANGS =');
    const html = read('index.html');
    const used = new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map((m) => m[1]));
    const special = ['title', 'meta'].filter((key) => new RegExp(`dict\\.${key}\\b`).test(landingSource));
    const required = new Set([...used, ...special]);
    const reference = new Set(Object.keys((langs && langs.en) || {}));

    if (!reference.size) {
      fail('i18n présentation', 'table LANGS (ou dictionnaire EN) illisible dans src/landing/main.js');
    } else {
      const missingKeys = [...required].filter((key) => !reference.has(key));
      const unusedKeys = [...reference].filter((key) => !required.has(key));
      const drifting = [];
      for (const code of ['es', 'de']) {
        const set = new Set(Object.keys(langs[code] || {}));
        const missing = [...reference].filter((key) => !set.has(key));
        const extra = [...set].filter((key) => !reference.has(key));
        if (missing.length || extra.length) drifting.push(`${code} : ${missing.length} manquante(s), ${extra.length} en trop`);
      }
      if (missingKeys.length) {
        fail('i18n présentation', `${missingKeys.length} clé(s) utilisée(s) dans index.html sans traduction : ${missingKeys.slice(0, 3).join(', ')}`);
      } else if (unusedKeys.length) {
        fail('i18n présentation', `${unusedKeys.length} clé(s) déclarée(s) mais inutilisée(s) dans index.html : ${unusedKeys.slice(0, 3).join(', ')}`);
      } else if (drifting.length) {
        fail('i18n présentation', `dictionnaires désalignés — ${drifting.join(' ; ')}`);
      } else {
        pass('i18n présentation', `${required.size} clé(s) sur EN/ES/DE, toutes utilisées dans index.html`);
      }
    }
  }

  // `<html lang>` doit désigner une langue supportée.
  const langMatch = read('app/index.html').match(/<html[^>]*\slang="([^"]+)"/i);
  if (!langMatch) {
    fail('Langue du document', '<html lang="…"> absent de index.html');
  } else if (!codes.includes(langMatch[1]) && langMatch[1] !== 'fr') {
    fail('Langue du document', `lang="${langMatch[1]}" n'est pas une langue supportée`);
  } else {
    pass('Langue du document', `lang="${langMatch[1]}"`);
  }

  // La langue ne doit jamais venir de l'URL, et les nombres passent par fmtNum.
  const i18nSources = collectJs('src').filter((f) => f.startsWith('src/i18n/')).map((f) => ({ f, s: read(f) }));
  const urlReads = i18nSources.filter(({ s }) => /location\.search|URLSearchParams/.test(s));
  if (urlReads.length) fail('Langue depuis l’URL', urlReads.map(({ f }) => f).join(', '));
  else pass('Langue depuis l’URL', 'aucune lecture de location.search');

  const commaHacks = collectJs('src').filter((f) => !f.startsWith('src/i18n/') && /replace\(\s*['"]\.['"]\s*,\s*['"],['"]\s*\)/.test(read(f)));
  if (commaHacks.length) {
    fail('Nombres formatés à la main', `${commaHacks.join(', ')} — utiliser fmtNum()`);
  } else {
    pass('Nombres formatés', 'aucun séparateur décimal codé en dur');
  }
}

// --- 5quater. Licence des modèles ------------------------------------------
// La licence CC BY 4.0 est une promesse faite à l'utilisateur : elle doit être
// présente dans le module, la documentation, les exports et l'interface, en 4 langues.
{
  const licenseFiles = ['src/license/models.js', 'LICENSE', 'LICENSE-MODELS.md'];
  const missingLicense = licenseFiles.filter((p) => !exists(p));
  if (missingLicense.length) {
    fail('Licence des modèles', `fichier(s) absent(s) : ${missingLicense.join(', ')}`);
  } else {
    const models = read('src/license/models.js');
    const licenseDoc = read('LICENSE-MODELS.md');
    const problems = [];
    if (!/CC-BY-4\.0/.test(models)) problems.push('identifiant CC-BY-4.0 absent du module');
    if (!/creativecommons\.org\/licenses\/by\/4\.0\//.test(models)) problems.push('URL Creative Commons absente');
    if (/\bTODO\b|<AUTEUR>/.test(models + licenseDoc)) problems.push('gabarit non résolu');
    for (const locale of ['fr', 'en', 'es', 'de']) {
      if (!licenseDoc.includes(`deed.${locale}`)) problems.push(`section ${locale} absente de LICENSE-MODELS.md`);
    }
    if (!/data-action="openLicenseModal"/.test(read('app/index.html'))) problems.push('aucun déclencheur dans index.html');
    const exportSources = read('src/app.js') + read('src/export/pipeline.js') + read('src/export/zip-pipeline.js');
    if (!/licenseFileName\(|licenseFileName,/.test(exportSources)) problems.push('les exports ne joignent pas la licence');
    if (problems.length) fail('Licence des modèles', problems.join(' ; '));
    else pass('Licence des modèles', 'CC BY 4.0 — module, documentation, exports, interface');
  }
}

// --- 6. Dossier release/ (uniquement après packaging) ----------------------
if (wantRelease) {
  if (!exists('release')) {
    fail('Dossier release/', 'absent — lancer electron-builder puis scripts/clean-release.cjs');
  } else {
    const exe = `release/ErgoSculpt-3D-v${version}-Portable.exe`;
    const exes = fs.readdirSync(rel('release')).filter((n) => /^ErgoSculpt-3D-v.+\.exe$/i.test(n));
    if (!exists(exe)) {
      fail('Exécutable portable', `${exe} manquant`);
    } else if (fs.statSync(rel(exe)).size < 10 * 1024 * 1024) {
      fail('Exécutable portable', `${exe} suspect (${fs.statSync(rel(exe)).size} octets)`);
    } else if (exes.length > 1) {
      fail('Exécutable portable', `plusieurs exe dans release/ : ${exes.join(', ')}`);
    } else {
      pass('Exécutable portable', `v${version} — ${(fs.statSync(rel(exe)).size / 1048576).toFixed(1)} Mo`);
    }

    const docDir = 'release/documentation';
    const expected = ['roadmap.md'];
    if (!exists(docDir)) {
      fail('release/documentation/', 'absent — lancer scripts/clean-release.cjs');
    } else {
      const present = fs.readdirSync(rel(docDir));
      const missing = expected.filter((n) => !present.includes(n));
      const staleNotes = present.filter((n) => /^RELEASE_NOTES/.test(n));
      if (missing.length) fail('release/documentation/', `manquant : ${missing.join(', ')}`);
      else if (staleNotes.length) fail('release/documentation/', `notes de version en double : ${staleNotes.join(', ')}`);
      else pass('release/documentation/', expected.join(', '));
    }

    for (const copy of ['CHANGELOG.md', 'README.md', 'RELEASE_NOTES.md', 'LICENSE', 'LICENSE-MODELS.md', 'NOTICE.md', 'THIRD_PARTY.md', 'OFL.txt']) {
      if (!exists(`release/${copy}`)) fail('Copies dans release/', `${copy} manquant`);
    }
    if (exists('release/RELEASE_NOTES.md') && !read('release/RELEASE_NOTES.md').includes(`## v${version}`)) {
      fail('Copies dans release/', `RELEASE_NOTES.md ne contient pas la section v${version}`);
    }

    // Le README livré doit résoudre ses liens relatifs dans release/ (notes dans documentation/)
    if (exists('release/README.md')) {
      const releaseBrokenLinks = brokenLinks('release/README.md', 'release');
      if (releaseBrokenLinks.length) {
        fail('Liens du README livré', `cible(s) absente(s) de release/ : ${releaseBrokenLinks.join(', ')}`);
      } else {
        pass('Liens du README livré', 'liens relatifs résolus dans release/');
      }
    }
  }
}

// --- 6bis. Dépendances (--deps) ---------------------------------------------
// Veille manuelle : `npm outdated` signale les versions installées en retard,
// `npm audit --omit=dev` les vulnérabilités des dépendances de production.
// Un poste hors ligne ne doit pas faire échouer la vérification (avertissement).
if (wantDeps) {
  const npmBin = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  const npm = (args) => spawnSync(`${npmBin} ${args}`, {
    cwd: root, encoding: 'utf8', shell: true, timeout: 120000,
  });
  const unreachable = (res) => !res || res.error ||
    /ENOTFOUND|EAI_AGAIN|ECONNREFUSED|ECONNRESET|ETIMEDOUT|network|offline/i.test(`${res.stderr || ''}${res.stdout || ''}`);

  const outdated = npm('outdated --json');
  if (unreachable(outdated)) {
    warn('Dépendances — versions', 'npm indisponible ou hors ligne : contrôle ignoré');
  } else {
    let entries = [];
    try {
      entries = Object.entries(JSON.parse(outdated.stdout || '{}') || {});
    } catch {
      entries = [];
    }
    const newer = (a, b) => {
      const pa = String(a).split(/[.-]/).map((n) => Number(n) || 0);
      const pb = String(b).split(/[.-]/).map((n) => Number(n) || 0);
      for (let i = 0; i < Math.max(pa.length, pb.length); i += 1) {
        if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) > (pb[i] || 0);
      }
      return false;
    };
    const lagging = entries
      .filter(([, i]) => i && i.current && i.wanted && newer(i.wanted, i.current))
      .map(([name, i]) => `${name} ${i.current} → ${i.wanted}`);
    const behind = entries
      .filter(([, i]) => i && i.current && i.latest && newer(i.latest, i.current))
      .map(([name, i]) => `${name} ${i.current} < ${i.latest}`);
    if (lagging.length) {
      warn('Dépendances — installation', `${lagging.join(', ')} — relancer npm install`);
    }
    if (behind.length) {
      warn('Dépendances — versions', `${behind.join(', ')} — montées de version à décider`);
    }
    if (!lagging.length && !behind.length) pass('Dépendances — versions', 'aucune obsolescence détectée');
  }

  const audit = npm('audit --omit=dev --json');
  if (unreachable(audit)) {
    warn('Dépendances — vulnérabilités', 'npm audit indisponible ou hors ligne : contrôle ignoré');
  } else {
    let counts = null;
    try {
      const parsed = JSON.parse(audit.stdout || '{}');
      counts = parsed.metadata && parsed.metadata.vulnerabilities;
    } catch {
      counts = null;
    }
    if (!counts) {
      warn('Dépendances — vulnérabilités', 'réponse npm audit illisible');
    } else if (counts.critical || counts.high) {
      fail('Dépendances — vulnérabilités', `${counts.critical} critique(s), ${counts.high} élevée(s) — npm audit`);
    } else if (counts.moderate || counts.low) {
      warn('Dépendances — vulnérabilités', `${counts.moderate} modérée(s), ${counts.low} faible(s)`);
    } else {
      pass('Dépendances — vulnérabilités', 'aucune sur les dépendances de production');
    }
  }
}

// --- 7. Tests ---------------------------------------------------------------
if (!skipTests) {
  const res = spawnSync(process.execPath, ['--test'], { cwd: root, encoding: 'utf8' });
  const out = `${res.stdout || ''}\n${res.stderr || ''}`;
  // Résumé du lanceur : « # pass N » (TAP) ou « ℹ pass N » (rapport spec), selon la version de Node.
  const passed = (out.match(/^(?:#|\u2139)\s*pass (\d+)/m) || [])[1];
  const failed = (out.match(/^(?:#|\u2139)\s*fail (\d+)/m) || [])[1];
  if (res.status === 0 && failed === '0') pass(`Tests node --test (${passed}/${Number(passed) + Number(failed)})`);
  else fail('Tests node --test', `${failed || '?'} échec(s) — relancer : node --test`);
}

// --- 8. Fumée du bundle (Electron) ------------------------------------------
// `node --test` couvre la géométrie, pas le démarrage de l'interface : la régression
// 3.5.7 passait les 104 tests et cassait l'aperçu. Le bundle est donc chargé pour de
// vrai dans Electron (`scripts/smoke-bundle.cjs`). Un poste sans WebGL est un SKIP, pas
// un échec ; un poste sans binaire Electron est un avertissement.
if (!skipSmoke) {
  if (!exists('dist/app/index.html')) {
    warn('Fumée du bundle', 'dist/app/index.html absent — lancer vite build');
  } else {
    const binaryProbe = spawnSync(process.execPath, [rel('scripts/smoke-bundle.cjs'), '--print-binary'], {
      cwd: root, encoding: 'utf8', timeout: 60000,
    });
    const binary = (binaryProbe.stdout || '').trim().split(/\r?\n/).pop();
    if (binaryProbe.status !== 0 || !binary || !fs.existsSync(binary)) {
      warn('Fumée du bundle', 'binaire Electron absent — contrôle ignoré');
    } else {
      const smoke = spawnSync(binary, [rel('scripts/smoke-bundle.cjs')], {
        cwd: root, encoding: 'utf8', timeout: 120000, windowsHide: true,
      });
      const out = `${smoke.stdout || ''}\n${smoke.stderr || ''}`;
      const line = out.match(/^SMOKE (OK|SKIP|FAIL) (.*)$/m) || [];
      let payload = {};
      try {
        payload = JSON.parse(line[2] || '{}');
      } catch (_) {
        payload = {};
      }
      if (line[1] === 'OK') pass('Fumée du bundle', `aperçu rendu — ${payload.dims || 'cotes calculées'}`);
      else if (line[1] === 'SKIP') warn('Fumée du bundle', payload.reason || 'contrôle ignoré (WebGL indisponible)');
      else fail('Fumée du bundle', `${payload.reason || 'échec sans diagnostic'} — lancer : <electron> scripts/smoke-bundle.cjs`);
    }
  }
}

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
