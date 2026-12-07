#!/usr/bin/env node
/**
 * Audit final — rapport en lecture seule.
 *
 * Vérifie ce qu'aucun autre script ne couvre : arborescence versionnée, cohérence
 * des versions, notes de version, liens relatifs des `.md`, encodage, restes de
 * débogage, budget de bundle, état Git (tags compris) et taille de l'historique.
 *
 * Écrit `docs/audit-final-<version>.md` et sort en erreur s'il reste un point rouge.
 *
 * Usage : node scripts/audit-final.cjs
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { spawnSync } = require('node:child_process');

const ROOT = path.resolve(__dirname, '..');
const rel = (p) => path.relative(ROOT, p).split(path.sep).join('/');

const errors = [];
const warnings = [];
const ok = [];

const pass = (label, detail) => ok.push({ label, detail });
const warn = (label, detail) => warnings.push({ label, detail });
const fail = (label, detail) => errors.push({ label, detail });

const read = (file) => fs.readFileSync(path.join(ROOT, file), 'utf8');
const exists = (file) => fs.existsSync(path.join(ROOT, file));

function git(args, options = {}) {
  const res = spawnSync('git', args, { cwd: ROOT, encoding: 'utf8', ...options });
  if (res.status !== 0) throw new Error(`git ${args.join(' ')} : ${(res.stderr || '').trim()}`);
  return res.stdout;
}

// ── 1. Versions en lockstep ────────────────────────────────────────────────
function firstMatch(text, regex) {
  const match = text.match(regex);
  return match ? match[1] : null;
}

const versions = {};
try {
  versions.package = JSON.parse(read('package.json')).version;
  const lock = JSON.parse(read('package-lock.json'));
  versions.lock = lock.version;
  versions.lockRoot = lock.packages && lock.packages[''] ? lock.packages[''].version : null;
  versions.changelogJs = firstMatch(read('src/changelog.js'), /version:\s*'([\d.]+)'/);
  versions.changelogMd = firstMatch(read('CHANGELOG.md'), /^## \[(\d+\.\d+\.\d+)\]/m);
  versions.indexHtml = firstMatch(read('app/index.html'), /<title>ErgoSculpt 3D v([\d.]+)/);
  versions.readme =
    firstMatch(read('README.md'), /\*\*Version actuelle\s*:\s*v?([\d.]+)\*\*/i) ||
    firstMatch(read('README.md'), /^# ErgoSculpt 3D v([\d.]+)/m);
} catch (err) {
  fail('Versions', `lecture impossible : ${err.message}`);
}

const version = versions.package || versions.changelogMd || '0.0.0';
const versionEntries = Object.entries(versions).filter(([, value]) => value !== undefined);
const mismatched = versionEntries.filter(([, value]) => value !== version);
if (!versionEntries.length) {
  fail('Versions', 'aucune version lue');
} else if (mismatched.length) {
  fail('Versions', `divergence : ${mismatched.map(([key, value]) => `${key}=${value ?? 'absent'}`).join(', ')} (attendu ${version})`);
} else {
  pass('Versions', `${version} en lockstep sur ${versionEntries.length} emplacements`);
}

// ── 2. Arborescence versionnée ─────────────────────────────────────────────
let tracked = [];
try {
  tracked = git(['ls-files']).split('\n').filter(Boolean);
  const tempPattern = /(\.(bak|old|tmp|orig|rej|log|swp)$)|(~$)|(^|\/)\.DS_Store$/i;
  const badNames = tracked.filter((file) => tempPattern.test(file) || /[^\x20-\x7e]/.test(file) || /\s/.test(file));
  if (badNames.length) {
    fail('Arborescence', `${badNames.length} nom(s) non conforme(s) : ${badNames.slice(0, 3).join(', ')}`);
  } else {
    pass('Arborescence', `${tracked.length} fichiers versionnés, aucun nom temporaire ou non ASCII`);
  }
  const heavy = [];
  for (const file of tracked) {
    const stats = fs.statSync(path.join(ROOT, file));
    if (stats.size > 1024 * 1024) heavy.push(`${file} (${(stats.size / 1048576).toFixed(1)} Mo)`);
  }
  if (heavy.length) fail('Arborescence', `fichier(s) > 1 Mo versionné(s) : ${heavy.join(', ')}`);
  else pass('Arborescence', 'aucun fichier versionné de plus de 1 Mo');
} catch (err) {
  fail('Arborescence', err.message);
}

// ── 3. Notes de version ────────────────────────────────────────────────────
try {
  const changelog = read('CHANGELOG.md');
  const published = [...changelog.matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)].map((m) => m[1]);
  const merged = exists('RELEASE_NOTES.md') ? read('RELEASE_NOTES.md') : '';
  const sections = new Set([...merged.matchAll(/^## v(\d+\.\d+\.\d+)\b/gm)].map((m) => m[1]));
  const required = published.filter((v) => v.localeCompare('1.8.1', 'en', { numeric: true }) >= 0);
  const missing = required.filter((v) => !sections.has(v));
  const unknown = [...sections].filter((v) => !published.includes(v));
  const stray = tracked.filter((file) => /^RELEASE_NOTES_v\d+\.\d+\.\d+\.md$/.test(file));
  if (!published.length) fail('Notes de version', 'aucune version détectée dans CHANGELOG.md');
  else if (!exists('RELEASE_NOTES.md')) fail('Notes de version', 'RELEASE_NOTES.md absent');
  else if (stray.length) fail('Notes de version', `fichiers par version à fusionner : ${stray.join(', ')}`);
  else if (missing.length) warn('Notes de version', `${missing.length} version(s) sans section : ${missing.slice(-4).join(', ')}${missing.length > 4 ? '…' : ''}`);
  else if (unknown.length) warn('Notes de version', `section(s) sans entrée de CHANGELOG : ${unknown.join(', ')}`);
  else pass('Notes de version', `fichier unique, ${sections.size} sections pour ${published.length} versions`);
} catch (err) {
  fail('Notes de version', err.message);
}

// ── 4. Liens relatifs des fichiers Markdown ───────────────────────────────
let brokenLinks = [];
try {
  const mdFiles = tracked.filter((file) => file.endsWith('.md'));
  for (const file of mdFiles) {
    const text = read(file);
    for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const target = match[1];
      if (/^(https?:|mailto:|#)/i.test(target)) continue;
      const clean = decodeURI(target.split('#')[0].split('?')[0]);
      if (!clean || clean.startsWith('/')) continue;
      const resolved = path.resolve(path.dirname(path.join(ROOT, file)), clean);
      if (!fs.existsSync(resolved)) brokenLinks.push(`${file} → ${target}`);
    }
  }
  if (brokenLinks.length) fail('Liens Markdown', `${brokenLinks.length} cassé(s) : ${brokenLinks.slice(0, 3).join(' ; ')}`);
  else pass('Liens Markdown', `${mdFiles.length} fichiers, aucun lien relatif cassé`);
} catch (err) {
  fail('Liens Markdown', err.message);
}

// ── 5. Encodage ────────────────────────────────────────────────────────────
try {
  const textFiles = tracked.filter((file) => /\.(js|cjs|json|md|html|css|txt)$/.test(file));
  const bom = [];
  const mojibake = [];
  const mixedEol = [];
  // Ces fichiers documentent la vérification elle-même et citent la séquence fautive.
  const mojibakeExempt = new Set(['docs/archive/plan-audit-final.md', 'scripts/audit-final.cjs']);
  for (const file of textFiles) {
    const content = read(file);
    if (content.charCodeAt(0) === 0xfeff) bom.push(file);
    if (!mojibakeExempt.has(file) && /Ã[©¨¢¤´]/.test(content)) mojibake.push(file);
    const crlf = (content.match(/\r\n/g) || []).length;
    const lf = (content.match(/(?<!\r)\n/g) || []).length;
    if (crlf && lf) mixedEol.push(file);
  }
  if (bom.length) fail('Encodage', `BOM présent : ${bom.slice(0, 3).join(', ')}`);
  if (mojibake.length) fail('Encodage', `séquences « Ã© » : ${mojibake.slice(0, 3).join(', ')}`);
  if (mixedEol.length) warn('Encodage', `fins de ligne mixtes : ${mixedEol.slice(0, 3).join(', ')}`);
  if (!bom.length && !mojibake.length) pass('Encodage', `${textFiles.length} fichiers texte en UTF-8 sans BOM`);
} catch (err) {
  fail('Encodage', err.message);
}

// ── 6. Restes de débogage ─────────────────────────────────────────────────
try {
  const sources = tracked.filter((file) => /^(src|electron)\/.*\.(js|cjs)$/.test(file));
  const leftovers = [];
  for (const file of sources) {
    const text = read(file);
    const hits = [];
    if (/\bconsole\.log\(/.test(text)) hits.push('console.log');
    if (/\bdebugger\b/.test(text)) hits.push('debugger');
    const todo = text.match(/\b(TODO|FIXME|XXX|TEMP-DEBUG)\b/);
    if (todo) hits.push(todo[1]);
    if (hits.length) leftovers.push(`${file} (${hits.join(', ')})`);
  }
  if (leftovers.length) warn('Débogage', `${leftovers.length} fichier(s) : ${leftovers.slice(0, 3).join(' ; ')}`);
  else pass('Débogage', `${sources.length} sources sans console.log, debugger ni marqueur TODO`);
} catch (err) {
  fail('Débogage', err.message);
}

// ── 7. Bundle ──────────────────────────────────────────────────────────────
try {
  const distDir = path.join(ROOT, 'dist');
  if (!fs.existsSync(distDir)) {
    warn('Bundle', 'dist/ absent — lancer vite build');
  } else {
    const files = [];
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(full);
        else files.push({ file: rel(full), size: fs.statSync(full).size });
      }
    };
    walk(distDir);
    const total = files.reduce((sum, f) => sum + f.size, 0);
    const largest = files.slice().sort((a, b) => b.size - a.size)[0];
    const fonts = files.filter((f) => f.file.endsWith('.woff2'));
    const detail = `${(total / 1048576).toFixed(2)} Mo, ${files.length} fichiers, plus gros : ${largest.file} (${Math.round(largest.size / 1024)} Ko), ${fonts.length} police(s) woff2`;
    if (total > 2 * 1048576) fail('Bundle', detail);
    else if (total > 1.25 * 1048576) warn('Bundle', detail);
    else pass('Bundle', detail);
  }
} catch (err) {
  fail('Bundle', err.message);
}

// ── 8. État Git et tags ───────────────────────────────────────────────────
try {
  const statusLines = git(['status', '--porcelain'])
    .split('\n')
    .filter((line) => line.trim() && !/docs\/audit-final-[0-9.]+\.md$/.test(line));
  const status = statusLines.join('\n').trim();
  if (status) warn('Git', `arbre non propre (${statusLines.length} entrée(s))`);
  else pass('Git', 'arbre propre');

  // Le hash du dernier commit n'est pas écrit dans le rapport : le commit du rapport
  // le rendrait obsolète à chaque exécution. Il reste visible dans la console.
  const last = git(['log', '-1', '--format=%h %s']).trim();
  console.log(`  · dernier commit : ${last}`);

  const tags = git(['tag', '--list']).split('\n').filter(Boolean);
  const recent = [...read('CHANGELOG.md').matchAll(/^## \[(\d+\.\d+\.\d+)\]/gm)]
    .map((m) => m[1])
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .filter((v) => v.localeCompare('2.6.0', 'en', { numeric: true }) >= 0);
  const missingTags = recent.filter((v) => !tags.includes(`v${v}`));
  if (missingTags.length) warn('Tags Git', `${missingTags.length} version(s) sans tag : ${missingTags.slice(0, 6).join(', ')}`);
  else pass('Tags Git', `${tags.length} tag(s), versions ≥ 2.6.0 couvertes`);

  const loose = git(['count-objects', '-vH']).split('\n').find((line) => line.startsWith('size:'));
  const pack = git(['count-objects', '-vH']).split('\n').find((line) => line.startsWith('size-pack:'));
  const looseSize = loose ? loose.split(':')[1].trim() : '?';
  const packSize = pack ? pack.split(':')[1].trim() : '?';
  console.log(`  · historique : ${looseSize} (pack ${packSize})`);

  const objects = git(['rev-list', '--objects', '--all']);
  const batch = spawnSync('git', ['cat-file', '--batch-check=%(objecttype) %(objectsize) %(rest)'], {
    cwd: ROOT,
    input: objects,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  });
  if (batch.status === 0) {
    const blobs = batch.stdout
      .split('\n')
      .map((line) => line.match(/^blob (\d+) (.+)$/))
      .filter(Boolean)
      .map((m) => ({ size: Number(m[1]), name: m[2] }))
      .sort((a, b) => b.size - a.size)
      .slice(0, 3);
    const heaviest = blobs[0];
    if (heaviest && heaviest.size > 1024 * 1024) {
      warn('Git', `plus gros objet : ${heaviest.name} (${(heaviest.size / 1048576).toFixed(1)} Mo)`);
    } else if (heaviest) {
      pass('Git', `plus gros objet : ${heaviest.name} (${Math.round(heaviest.size / 1024)} Ko)`);
    }
  }
} catch (err) {
  fail('Git', err.message);
}

// ── 9. Livrable portable ──────────────────────────────────────────────────
try {
  const releaseDir = path.join(ROOT, 'release');
  const exes = fs.existsSync(releaseDir)
    ? fs.readdirSync(releaseDir).filter((name) => name.endsWith('-Portable.exe'))
    : [];
  const expected = `ErgoSculpt-3D-v${version}-Portable.exe`;
  if (!exes.includes(expected)) {
    warn('Livrable', `release/${expected} absent — lancer la fabrication`);
  } else {
    const size = fs.statSync(path.join(releaseDir, expected)).size;
    pass('Livrable', `${expected} (${(size / 1048576).toFixed(1)} Mo)`);
  }
  const others = exes.filter((name) => name !== expected);
  if (others.length) warn('Livrable', `ancien(s) exécutable(s) conservé(s) : ${others.join(', ')}`);
} catch (err) {
  fail('Livrable', err.message);
}

// ── Rapport ────────────────────────────────────────────────────────────────
const date = new Date().toISOString().slice(0, 10);
const lines = [
  `# Audit final — v${version}`,
  '',
  `**Date :** ${date}  `,
  `**Commande :** \`node scripts/audit-final.cjs\`  `,
  `**Résultat :** ${errors.length} erreur(s), ${warnings.length} avertissement(s), ${ok.length} point(s) conforme(s)`,
  '',
];
const section = (title, items, icon) => {
  if (!items.length) return;
  lines.push(`## ${title}`, '');
  for (const item of items) lines.push(`- ${icon} **${item.label}** — ${item.detail}`);
  lines.push('');
};
section('Erreurs', errors, '✗');
section('Avertissements', warnings, '⚠');
section('Conformité', ok, '✓');

const reportPath = path.join(ROOT, 'docs', `audit-final-${version}.md`);
fs.mkdirSync(path.dirname(reportPath), { recursive: true });
fs.writeFileSync(reportPath, `${lines.join('\n')}\n`, 'utf8');

for (const item of errors) console.error(`  ✗ ${item.label} — ${item.detail}`);
for (const item of warnings) console.warn(`  ⚠ ${item.label} — ${item.detail}`);
for (const item of ok) console.log(`  ✓ ${item.label} — ${item.detail}`);
console.log(`\nRapport : ${rel(reportPath)}`);
console.log(`Résultat : ${errors.length ? 'ÉCHEC' : 'OK'} (${ok.length} conforme(s), ${warnings.length} avertissement(s), ${errors.length} erreur(s))`);
process.exit(errors.length ? 1 : 0);
