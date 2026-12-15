module.exports = function files(ctx) {
  const { read, exists, pass, warn, fail, rel, root, collectJs, SKIP_DIRS, wantRelease, fixTemp } = ctx;

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');
const TEMP_FILE = /(\.tmp|\.temp|\.log|\.bak|\.orig|\.rej)$|~$|^(Thumbs\.db|desktop\.ini|\.DS_Store)$/i;

// --- 2. Syntaxe des scripts et modules --------------------------------------
// Découverte automatique : tout nouveau module (src/**, tests/) est contrôlé sans
// avoir à tenir une liste à la main.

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

// --- 5bis. Bundle applicatif -----------------------------------------------
// Le HTML est chargé par Electron depuis `file://` : la CSP, l'absence de
// gestionnaires inline et de code dynamique restent les invariants du livrable.
// (Le bundle web statique et son hébergement ont été retirés en 3.20.0.)
{
  const page = 'dist/app/index.html';
  if (!exists(page)) {
    warn('Bundle application', `${page} absent — lancer vite build`);
  } else {
    const html = read(page);
    const metaMatch = html.match(/<meta http-equiv="Content-Security-Policy"[^>]*content="([^"]*)"/);
    const csp = metaMatch ? metaMatch[1].replace(/&#39;/g, "'").replace(/&quot;/g, '"') : '';
    if (!csp) fail('CSP', `${page} : méta absente`);
    else if (!/script-src 'self'/.test(csp)) fail('CSP', `${page} : script-src 'self' absent`);
    else if (/unsafe-inline|unsafe-eval/.test(csp)) fail('CSP', `${page} : politique permissive (unsafe-*)`);
    else pass('CSP', "script-src 'self' + style-src 'self' — application");

    const inlineHandlers = (html.match(/\son[a-z]+=/g) || []).length;
    if (inlineHandlers) fail('Gestionnaires inline', `${page} : ${inlineHandlers} attribut(s) — dispatcher data-action attendu`);
    else pass('Gestionnaires inline', 'aucun — dispatcher data-action');

    const jsAssets = fs.readdirSync(rel('dist/assets')).filter((n) => n.endsWith('.js'));
    const bundleSource = jsAssets.map((n) => ({ n, s: fs.readFileSync(rel(`dist/assets/${n}`), 'utf8') }));

    const dynamicCode = bundleSource.filter(({ s }) => /\beval\(|new Function\(/.test(s)).map(({ n }) => n);
    if (dynamicCode.length) fail('Code dynamique', `eval / new Function dans ${dynamicCode.join(', ')}`);
    else pass('Code dynamique', 'aucun eval / new Function');

    // Seuls les espaces de noms XML et les liens de don, de release et de licence
    // sont admis : toute autre URL serait une dépendance réseau (contraire au
    // « 100 % hors-ligne » et à connect-src 'self').
    const NAMESPACE_OK = /^https?:\/\/(www\.w3\.org|schemas\.(microsoft|openxmlformats|xmlsoap)\.(com|org))\//;
    const DONATION_LINK_OK = /^https:\/\/(www\.)?(ko-fi\.com|paypal\.com|paypal\.me|liberapay\.com|buy\.stripe\.com)\//;
    const LICENSE_LINK_OK = /^https:\/\/creativecommons\.org\/(licenses|licences)\//;
    const RELEASE_LINK_OK = /^https:\/\/github\.com\/hollow-compass\/ErgoSculpt-3D\/releases\//;
    const external = new Set();
    for (const { s } of bundleSource) {
      for (const m of s.matchAll(/https?:\/\/[^\s"'\`)<]+/g)) {
        if (!NAMESPACE_OK.test(m[0]) && !DONATION_LINK_OK.test(m[0]) && !LICENSE_LINK_OK.test(m[0]) && !RELEASE_LINK_OK.test(m[0])) external.add(m[0]);
      }
    }
    if (external.size) fail('Dépendances externes', [...external].slice(0, 4).join(', '));
    else pass('Aucune URL externe', 'espaces de noms XML, liens de don, release du projet et licence Creative Commons uniquement');
  }
}
};
