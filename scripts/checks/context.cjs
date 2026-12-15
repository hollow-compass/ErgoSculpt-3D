/**
 * Contexte partagé de release-check : chemins, helpers de lecture, résultats.
 */
const fs = require('fs');
const path = require('path');

function createContext(args) {
  const root = path.resolve(__dirname, '..', '..');
  const argv = new Set(args);
  const wantRelease = argv.has('--release');
  const wantI18n = argv.has('--i18n');
  const skipTests = argv.has('--no-tests');
  const skipSmoke = argv.has('--no-smoke');
  const fixTemp = argv.has('--fix');
  const wantDeps = argv.has('--deps');

  const rel = (p) => path.join(root, p);
  const read = (p) => fs.readFileSync(rel(p), 'utf8');
  const exists = (p) => fs.existsSync(rel(p));
  const brokenLinks = (file, baseDir) =>
    [...read(file).matchAll(/\]\(\.\/([^)#]+)\)/g)]
      .map((m) => m[1])
      .filter((target) => !fs.existsSync(path.join(root, baseDir, target)));

  const results = [];
  const pass = (label, detail = '') => results.push({ level: 'ok', label, detail });
  const warn = (label, detail = '') => results.push({ level: 'warn', label, detail });
  const fail = (label, detail = '') => results.push({ level: 'fail', label, detail });

  const SKIP_DIRS = new Set(['node_modules', '.git', '.githooks', 'dist', 'build', 'release']);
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
  const collectJsFromContext = collectJs;

  return {
    root, argv, wantRelease, wantI18n, skipTests, skipSmoke, fixTemp, wantDeps,
    rel, read, exists, brokenLinks, results, pass, warn, fail, SKIP_DIRS,
    collectJs: collectJsFromContext,
  };
}

module.exports = { createContext };
