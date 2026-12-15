module.exports = function i18n(ctx) {
  const { read, exists, pass, warn, fail, argv, wantI18n, collectJs, rel, root } = ctx;

const { spawnSync } = require('child_process');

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

  // Présentation : retirée avec le bundle web en 3.20.0 — plus de dictionnaire
  // embarqué à comparer aux clés de `index.html`.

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
};
