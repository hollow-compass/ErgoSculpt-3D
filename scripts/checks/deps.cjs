module.exports = function deps(ctx) {
  const { root, pass, warn, fail, wantDeps } = ctx;

const { spawnSync } = require('child_process');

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
};
