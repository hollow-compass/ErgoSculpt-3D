module.exports = function check(ctx) {
  const { exists, pass, warn, fail, rel, root, skipTests, skipSmoke } = ctx;

const fs = require('fs');
const { spawnSync } = require('child_process');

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
};
