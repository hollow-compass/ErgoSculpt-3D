#!/usr/bin/env node
/**
 * Recette automatisée d'un bundle statique servi en HTTP (local ou distant).
 *
 *   node scripts/check-lan.cjs http://<hote>:<port>
 *
 * Vérifie ce qu'un simple coup d'œil ne prouve pas : en-têtes de sécurité, cache,
 * gzip, 404 réels, intégrité des assets référencés par index.html. Lecture seule,
 * aucune dépendance, aucun accès sortant hors de l'URL fournie.
 *
 * Sortie : une ligne par contrôle, code de sortie 1 si un contrôle échoue.
 */

const http = require('node:http');
const https = require('node:https');
const zlib = require('node:zlib');

const base = (process.argv[2] || '').replace(/\/+$/, '');
if (!/^https?:\/\//.test(base)) {
  console.error('Usage : node scripts/check-lan.cjs http://<hote>:<port>');
  process.exit(2);
}

const results = [];
function pass(label, detail) {
  results.push({ ok: true, label, detail });
}
function fail(label, detail) {
  results.push({ ok: false, label, detail });
}

function request(pathname, { method = 'GET', gzip = true } = {}) {
  const url = new URL(base + pathname);
  const mod = url.protocol === 'https:' ? https : http;
  return new Promise((resolve, reject) => {
    const req = mod.request(
      url,
      {
        method,
        headers: {
          'Accept-Encoding': gzip ? 'gzip' : 'identity',
          'User-Agent': 'ergosculpt-lan-check',
        },
        timeout: 10000,
      },
      (res) => {
        const chunks = [];
        res.on('data', (c) => chunks.push(c));
        res.on('end', () => {
          let body = Buffer.concat(chunks);
          if ((res.headers['content-encoding'] || '').includes('gzip')) {
            try {
              body = zlib.gunzipSync(body);
            } catch {
              /* corps non gzip malgré l'en-tête : laissé tel quel */
            }
          }
          resolve({ status: res.statusCode, headers: res.headers, body });
        });
      },
    );
    req.on('timeout', () => req.destroy(new Error('délai dépassé')));
    req.on('error', reject);
    req.end();
  });
}

function headerIs(headers, name, expected) {
  const value = headers[name.toLowerCase()];
  return typeof value === 'string' && value.toLowerCase().includes(expected.toLowerCase());
}

function assetPaths(html) {
  const found = new Set();
  const re = /(?:src|href)="(?:\.\/|\.\.\/)?(assets\/[^"]+|\/assets\/[^"]+)"/g;
  let match;
  while ((match = re.exec(html))) found.add('/' + match[1].replace(/^\/+/, ''));
  return [...found];
}

async function checkAppPage() {
  let app;
  try {
    app = await request('/app/');
  } catch (error) {
    fail('Application — /app/', error.message);
    return;
  }
  if (app.status !== 200) {
    fail('Application — /app/', `reçu ${app.status}`);
    return;
  }
  const html = app.body.toString('utf8');
  if (/id="viewport-container"/.test(html)) pass('Application — /app/');
  else fail('Application — /app/', 'page servie mais conteneur 3D absent');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || '';
  if (/ErgoSculpt 3D v\d+\.\d+\.\d+/.test(title)) pass('Application — titre de version', title);
  else fail('Application — titre de version', title || 'titre absent');
}

(async () => {
  let home;
  try {
    home = await request('/');
  } catch (error) {
    console.error(`✗ ${base} injoignable — ${error.message}`);
    process.exit(1);
  }

  // 1. Page d'accueil
  if (home.status === 200) pass('Accueil — 200', '/');
  else fail('Accueil — 200', `reçu ${home.status}`);
  if (headerIs(home.headers, 'content-type', 'text/html')) pass('Accueil — type HTML');
  else fail('Accueil — type HTML', home.headers['content-type'] || 'absent');

  const html = home.body.toString('utf8');
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] || '';
  if (/ErgoSculpt 3D/.test(title)) pass('Titre de la présentation', title);
  else fail('Titre de la présentation', title || 'titre absent');

  // 2. CSP stricte dans la page (les guillemets sont encodés en entités par le minifieur)
  const decodeEntities = (value) =>
    value
      .replace(/&#39;|&apos;/g, "'")
      .replace(/&quot;/g, '"')
      .replace(/&amp;/g, '&');
  const csp = decodeEntities(
    html.match(/<meta[^>]+Content-Security-Policy[^>]+content="([^"]+)"/i)?.[1] || '',
  );
  const scriptSrc = csp.match(/script-src([^;]*)/)?.[1] || '';
  if (scriptSrc.includes("'self'") && !scriptSrc.includes('unsafe-inline') && !scriptSrc.includes('unsafe-eval')) {
    pass('CSP — script-src \'self\'');
  } else {
    fail('CSP — script-src \'self\'', csp || 'méta absente');
  }

  // 3. En-têtes de sécurité posés par nginx
  const expectedHeaders = [
    ['x-content-type-options', 'nosniff'],
    ['x-frame-options', 'deny'],
    ['referrer-policy', 'no-referrer'],
    ['permissions-policy', 'geolocation=()'],
  ];
  for (const [name, value] of expectedHeaders) {
    if (headerIs(home.headers, name, value)) pass(`En-tête ${name}`, value);
    else fail(`En-tête ${name}`, home.headers[name] || 'absent');
  }

  const server = home.headers.server || '';
  if (server && /\d/.test(server)) fail('En-tête Server — version masquée', server);
  else pass('En-tête Server — version masquée', server || 'absent');

  // 4. Politique de cache
  const cacheHome = (home.headers['cache-control'] || '').toLowerCase();
  if (cacheHome.includes('no-cache') || cacheHome.includes('no-store') || cacheHome.includes('max-age=0')) {
    pass('Cache index.html — revalidation', cacheHome);
  } else {
    fail('Cache index.html — revalidation', cacheHome || 'absent');
  }

  // 5. Assets référencés : présents, gzip, cache long
  const assets = assetPaths(html);
  if (!assets.length) fail('Assets référencés', 'aucun asset trouvé dans index.html');
  for (const path of assets) {
    let res;
    try {
      res = await request(path);
    } catch (error) {
      fail(`Asset ${path}`, error.message);
      continue;
    }
    if (res.status !== 200) {
      fail(`Asset ${path}`, `reçu ${res.status}`);
      continue;
    }
    const encoding = (res.headers['content-encoding'] || '').toLowerCase();
    const cache = (res.headers['cache-control'] || '').toLowerCase();
    const compressible = /\.(js|css|svg)$/.test(path);
    const cached = cache.includes('max-age=') && !cache.includes('max-age=0');
    if (compressible && !encoding.includes('gzip') && res.body.length > 1024) {
      fail(`Asset ${path} — gzip`, 'non compressé');
    } else if (!cached) {
      fail(`Asset ${path} — cache long`, cache || 'absent');
    } else {
      pass(`Asset ${path}`, `${(res.body.length / 1024).toFixed(1)} Ko${encoding ? ', ' + encoding : ''}`);
    }
  }

  // 6. robots.txt et 404 réels (pas de repli SPA)
  try {
    const robots = await request('/robots.txt');
    if (robots.status === 200) pass('robots.txt — 200');
    else fail('robots.txt — 200', `reçu ${robots.status}`);
  } catch (error) {
    fail('robots.txt — 200', error.message);
  }

  try {
    const missing = await request('/__recette-chemin-inexistant__');
    if (missing.status === 404) pass('Chemin inconnu — 404');
    else fail('Chemin inconnu — 404', `reçu ${missing.status} (repli SPA inattendu)`);
  } catch (error) {
    fail('Chemin inconnu — 404', error.message);
  }

  // 7. Aucun script/style chargé depuis un autre domaine
  const external = [...html.matchAll(/<(?:script|link)[^>]*(?:src|href)="(https?:\/\/[^"]+)"/g)]
    .map((m) => m[1])
    .filter((u) => new URL(u).host !== new URL(base).host);
  if (!external.length) pass('Aucune dépendance externe bloquante');
  else fail('Aucune dépendance externe bloquante', external.join(', '));

  // 8. L'application sous /app/ répond et sert bien son entrée.
  await checkAppPage();

  // Rapport
  const failed = results.filter((r) => !r.ok);
  console.log(`\nRecette LAN — ${base}\n`);
  for (const r of results) {
    console.log(`  ${r.ok ? '✓' : '✗'} ${r.label}${r.detail ? ` — ${r.detail}` : ''}`);
  }
  console.log(
    `\nRésultat : ${failed.length} échec(s) sur ${results.length} contrôle(s)` +
      `${failed.length ? ' — corriger avant d’ouvrir le port' : ' — bundle servi conformément'}\n`,
  );
  process.exit(failed.length ? 1 : 0);
})().catch((error) => {
  console.error(`✗ recette interrompue — ${error.stack || error.message}`);
  process.exit(1);
});
