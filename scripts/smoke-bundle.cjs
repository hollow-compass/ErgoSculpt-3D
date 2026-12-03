/**
 * smoke-bundle.cjs — contrôle de fumée du bundle, exécuté par Electron.
 *
 * Un build peut se compiler, passer `node --test` et rester cassé dans le navigateur :
 * la régression 3.5.7 (`ReferenceError` sur un identifiant déplacé) n'apparaissait qu'au
 * démarrage de l'aperçu, et son message ressemblait à un refus WebGL. Ce script charge
 * `dist/app/index.html` dans une fenêtre invisible et vérifie trois choses :
 *   1. aucune exception JavaScript (`ReferenceError`, `TypeError`…) n'est levée ;
 *   2. quand WebGL est disponible sur la machine, l'aperçu est réellement rendu
 *      (`#viewport-fallback` masqué, canvas dans `#viewport-container`) ;
 *   3. sinon, l'échec vient bien du contexte WebGL et non d'un défaut applicatif
 *      (`window.__ergosculptPreviewError`, posé par `src/app.js`).
 *
 * Lancement direct (le binaire Electron est fourni par `node_modules/electron`) :
 *   node scripts/smoke-bundle.cjs --print-binary   # chemin du binaire, pour release-check
 *   <electron> scripts/smoke-bundle.cjs            # contrôle complet
 *
 * Sortie : une ligne `SMOKE OK|SKIP|FAIL {json}` ; code 0 pour OK/SKIP, 1 pour FAIL.
 * Pas de dépendance à `dist/` : sans `dist/app/index.html`, la sortie est FAIL explicite.
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const APP_HTML = path.join(__dirname, '..', 'dist', 'app', 'index.html');
const TIMEOUT_MS = 45000;
const SETTLE_MS = 2500;

// `node scripts/smoke-bundle.cjs --print-binary` : release-check a besoin du chemin du
// binaire sans lancer Electron lui-même (`require('electron')` renvoie un chemin).
if (process.argv.includes('--print-binary')) {
  try {
    console.log(require('electron'));
  } catch (error) {
    console.error(String(error && error.message ? error.message : error));
    process.exit(2);
  }
  process.exit(0);
}

const { app, BrowserWindow } = require('electron');

const finish = (status, payload) => {
  console.log(`SMOKE ${status} ${JSON.stringify(payload || {})}`);
  app.exit(status === 'FAIL' ? 1 : 0);
};

if (!fs.existsSync(APP_HTML)) {
  console.log(`SMOKE FAIL ${JSON.stringify({ reason: 'dist/app/index.html absent — lancer vite build' })}`);
  process.exit(1);
}

app.setPath('userData', path.join(os.tmpdir(), `ergosculpt-smoke-${process.pid}`));
app.commandLine.appendSwitch('disable-background-timer-throttling');

const messages = [];
const watchdog = setTimeout(() => finish('FAIL', { reason: 'délai dépassé' }), TIMEOUT_MS);
watchdog.unref();

app.whenReady().then(async () => {
  const win = new BrowserWindow({
    show: false,
    width: 1280,
    height: 800,
    webPreferences: { sandbox: true, contextIsolation: true },
  });

  // Deux signatures coexistent selon la version d'Electron : objet de détails (≥ 34)
  // ou arguments positionnels (déprécié). On accepte les deux.
  win.webContents.on('console-message', (...args) => {
    const first = args[0];
    const entry = first && typeof first === 'object' && 'message' in first
      ? { level: String(first.level), message: String(first.message) }
      : { level: String(args[1]), message: String(args[2]) };
    messages.push(entry);
  });
  win.webContents.on('render-process-gone', (_event, details) => {
    finish('FAIL', { reason: 'processus de rendu terminé', details });
  });

  try {
    await win.loadFile(APP_HTML);
  } catch (error) {
    finish('FAIL', { reason: 'chargement impossible', error: String(error && error.message ? error.message : error) });
    return;
  }

  await new Promise((resolve) => setTimeout(resolve, SETTLE_MS));

  let probe;
  try {
    probe = await win.webContents.executeJavaScript(`(() => {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      const fallback = document.getElementById('viewport-fallback');
      const actionNames = [...document.querySelectorAll('[data-action],[data-enter-action]')]
        .map((el) => el.dataset.action || el.dataset.enterAction)
        .filter(Boolean);
      return {
        webglAvailable: Boolean(gl),
        fallbackHidden: Boolean(fallback && fallback.classList.contains('hidden')),
        viewportCanvas: Boolean(document.querySelector('#viewport-container canvas')),
        dims: (document.getElementById('dim-badge') || {}).textContent || null,
        previewError: window.__ergosculptPreviewError || null,
        missingActions: [...new Set(actionNames)].filter((name) => typeof window[name] !== 'function'),
        safetyBoxes: ['chk-medical', 'chk-anatomy', 'chk-print']
          .every((id) => Boolean(document.getElementById(id))),
        lockBanner: Boolean(document.getElementById('export-lock-banner')),
      };
    })()`, true);
  } catch (error) {
    finish('FAIL', { reason: 'évaluation impossible', error: String(error && error.message ? error.message : error) });
    return;
  }

  const crashes = messages
    .filter((m) => /ReferenceError|TypeError|is not defined|is not a function|Cannot read/.test(m.message))
    .map((m) => m.message.slice(0, 200));

  if (probe.previewError) {
    finish('FAIL', { reason: 'défaut applicatif dans l’aperçu', error: String(probe.previewError).split('\n')[0].slice(0, 240) });
    return;
  }
  // Un `data-action` sans fonction ne lève rien au chargement : le bouton est mort
  // au clic. C'est la classe de défaut des régressions 3.5.7 et 3.6.2.
  if (probe.missingActions.length) {
    finish('FAIL', { reason: 'actions UI sans gestionnaire', actions: probe.missingActions.slice(0, 8) });
    return;
  }
  if (!probe.safetyBoxes || !probe.lockBanner) {
    finish('FAIL', { reason: 'verrou de sécurité incomplet dans le DOM', safetyBoxes: probe.safetyBoxes, lockBanner: probe.lockBanner });
    return;
  }
  if (crashes.length) {
    finish('FAIL', { reason: 'exception JavaScript au chargement', errors: crashes.slice(0, 3) });
    return;
  }
  if (!probe.webglAvailable) {
    finish('SKIP', { reason: 'WebGL indisponible sur cette machine : repli attendu', fallbackHidden: probe.fallbackHidden });
    return;
  }
  if (!probe.fallbackHidden || !probe.viewportCanvas) {
    finish('FAIL', {
      reason: 'aperçu absent alors que WebGL est disponible',
      fallbackHidden: probe.fallbackHidden,
      viewportCanvas: probe.viewportCanvas,
    });
    return;
  }

  finish('OK', { dims: probe.dims, messages: messages.length });
}).catch((error) => {
  finish('FAIL', { reason: 'initialisation Electron', error: String(error && error.message ? error.message : error) });
});
