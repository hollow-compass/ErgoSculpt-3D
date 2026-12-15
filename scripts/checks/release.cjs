module.exports = function release(ctx) {
  const { read, exists, pass, fail, rel, brokenLinks, wantRelease } = ctx;

const fs = require('fs');
const version = ctx.version;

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
};
