# Plan détaillé — version web, bouton « Dons » et durcissement sécurité

> Plan d'exécution de la phase 5 (`docs/roadmap.md` §5). État de référence : **v2.5.1**, 37 tests,
> `release-check` vert. Chaque lot se termine par un commit et une version (règle de lockstep du dépôt).

## 0. Constat : une seule base de code, deux cibles

L'application est déjà **100 % cliente** : géométrie, exports `.STL` / `.3MF` / `.ZIP` et réglages
calculés dans le navigateur, sans backend, sans compte, sans upload.

| Point | Constat | Conséquence |
| --- | --- | --- |
| Build | `vite build` → site statique, `base: './'` | hébergeable à la racine ou en sous-dossier |
| Téléchargements | `URL.createObjectURL()` + `<a download>` (4 sites) | fonctionnent tels quels sur le web |
| Réglages | `window.ergoSculptStorage` sinon `localStorage` | mode web déjà fonctionnel |
| Géométrie | `src/geometry/*` pur, matériau injecté | aucun accès `window`/`document` à neutraliser |
| Electron | `contextIsolation`, `sandbox: true`, `nodeIntegration: false`, navigation et popups bloqués | base saine, à compléter (CSP, permissions, réseau) |

**Le web n'est pas un portage** : c'est le même `dist/`, servi en HTTPS. Aucun fork, aucun module à réécrire.

## 1. Décisions

| Sujet | Décision | Conséquence sur le plan |
| --- | --- | --- |
| Hébergement | **à décider** | le plan reste **agnostique** : aucun lot ne dépend d'un hébergeur ; les deux jeux de configuration (T13a `_headers`, T13b nginx) sont prêts à être choisis |
| Domaine | **à décider** | idem : rien à coder ; le nom n'apparaît que dans les mentions légales (T16) et la procédure de déploiement (T17) |
| Dons | **particulier, PayPal seul** dans un premier temps | lien PayPal hébergé unique (`DONATION_URL`) ; Liberapay / Stripe restent au backlog (T9) ; pas de reçu fiscal, pas de TVA |
| Statut | **particulier** | mentions légales allégées (nom + contact, pas d'adresse professionnelle) ; libellé « don libre, sans contrepartie » obligatoire ; les dons restent un revenu à déclarer le cas échéant |
| Mesure d'audience | **aucune** | pas de cookie, pas de bandeau de consentement, `connect-src 'self'` inchangé |
| Numérotation | `2.4.0` sauté volontairement | déjà déclaré dans `ALLOWED_SKIPS` |

> **Aucune décision d'hébergement ne bloque le code** : les lots A, B et C.1–C.4 se font en local ; seuls
> T13 (choix du jeu d'en-têtes), T17 (procédure) et T18 (surveillance) attendent l'hébergeur et le domaine.


## 2. Lot A — Version web (v2.6.0, ≈ 1 j)

### T1. Détection de cible à un seul endroit
- **Objectif** : une seule vérité `desktop` / `web`, jamais re-testée dans le code.
- **Fichiers** : `src/app.js` (boot) → `document.documentElement.dataset.runtime`.
- **Recette** : dev / `dist` servi → `data-runtime="web"` ; exe Electron → `"desktop"`.

### T2. Textes conditionnels
- **Objectif** : ne plus promettre `settings/settings.json` dans un navigateur.
- **Fichiers** : `index.html` (id `settings-storage-hint`, panneau « Mentions & Sécurité »), `src/app.js` (texte au boot).
- **Textes** : *desktop* « Sauvegarde portable dans `settings/settings.json` » · *web* « Réglages conservés dans ce navigateur (localStorage) ».
- **Recette** : les deux modes affichent la bonne phrase.

### T3. Repère « version web »
- **Objectif** : l'utilisateur sait où sont ses réglages et ce qu'il utilise.
- **Fichiers** : `index.html` (pastille `#web-pill` dans l'en-tête, masquée par défaut), `src/app.js` (affichage + mémorisation du masquage dans `localStorage`).
- **Recette** : visible sur le web, masqué en Electron, réapparaît après effacement du stockage.

### T4. Recette des exports + correctifs de téléchargement
- **Objectif** : 3 exports × 3 navigateurs, zéro régression.
- **Fichiers** : `src/app.js` (4 sites `createObjectURL` : libération différée pour Safari, `a.download` explicite, `rel` inutile en local).
- **Recette** : Chrome / Firefox / Safari — `.STL` pièce unique, `.3MF`, `.ZIP` de `.STL` séparés ; noms de fichiers corrects, aucune erreur console. Test aussi en **sous-dossier** (`/app/`) pour valider `base: './'`.

### T5. Garde-fou statique sur `dist/`
- **Objectif** : détecter un build inutilisable pour le web.
- **Fichiers** : `scripts/release-check.cjs` (mode `--web`).
- **Contrôles** : `dist/index.html` présent, aucune URL absolue `/assets/` (tout doit être relatif), aucun `http://` dans les bundles, aucune occurrence de `eval(`, `new Function`, `new Worker(`.

### T6. PWA — **hors périmètre** de ce lot
- Noté au backlog : manifest + service worker pour un usage hors ligne, sans inscription.

## 3. Lot B — Bouton « Dons » (v2.7.0, ≈ 0,5–1 j)

### T7. Lien statique, zéro SDK
- **Objectif** : encaisser un don sans introduire un script tiers (CSP intacte, aucun cookie).
- **Fichiers** : `src/app.js` (constante `DONATION_URL`, vide par défaut), `index.html` (`<a id="btn-donate">` dans l'en-tête, après le bouton Plateau).
- **Règles** : `target="_blank" rel="noopener noreferrer"` ; `hidden` si `DONATION_URL` est vide ; libellé FR « Soutenir le projet » ; `aria-label` explicite.
- **Recette** : URL vide → aucun bouton ; URL renseignée → ouverture dans un onglet, aucun script chargé (onglet Réseau : 1 document, 0 requête tierce).

### T8. Encart + modal « Soutenir le projet »
- **Objectif** : expliquer le don, sans pression ni contrepartie.
- **Fichiers** : `index.html` (section dans `#view-concept`, modal `#donate-modal` calqué sur `#changelog-modal`), `src/app.js` (`openDonateModal` / `closeDonateModal` ajoutés à l'API `window`).
- **Contenu** : projet libre et non médical, don libre **sans contrepartie**, aucun reçu fiscal (statut particulier), contact, aucune donnée collectée.
- **Recette** : ouverture/fermeture clavier (`Échap`), focus piégé comme les autres modals, textes FR.

### T9. Alternatives de paiement — **backlog** (décision : PayPal seul d'abord)
- **Objectif** : pouvoir ajouter Liberapay / Stripe sans retoucher la mise en page.
- **Fichiers (plus tard)** : `src/app.js` (`DONATION_LINKS` : `{ paypal, liberapay, stripe }`, seuls les non-vides s'affichent).
- **Recette** : 1, 2 puis 3 liens configurés → mise en page stable.

### T10. Sécurité du lien
- **Contrôles** : aucun paramètre lu depuis l'URL (`location.search`) dans les liens, domaine en dur, pas de `javascript:` possible ; `release-check --web` vérifie qu'aucune URL de don n'est injectée par `location`.

## 4. Lot C — Durcissement sécurité (v2.8.0, ≈ 1,5–2 j)

### T11. CSP réelle : supprimer les 71 gestionnaires inline
- **Problème mesuré** : `index.html` contient **71 attributs `on*=`** (31 fonctions distinctes, dont les fermetures de modals par clic sur le fond). Avec `script-src 'self'`, **tous les boutons cessent de fonctionner**.
- **Solution** : un écouteur délégué unique.
  - `index.html` : `onclick="toggleTheme()"` → `data-action="toggleTheme"` ; avec argument → `data-action="setUsageMode" data-value="self"` ; fonds de modals → `data-close="changelog-modal"`.
  - `src/app.js` : table `const UI_ACTIONS = { toggleTheme, toggleDimensions, setUsageMode, … }` + `document.addEventListener('click', …)` qui lit `dataset.action`, appelle l'action avec `dataset.value`, et **refuse tout nom inconnu** (console.warn).
  - Conserver les `addEventListener` déjà posés (sliders, cases) : seuls les attributs `on*` disparaissent.
- **Recette** : les 71 contrôles testés un par un (zone, mode, découpe, assemblage, plateau, exports, thème, cimaises, cotes, modals) ; `release-check --web` échoue si `dist/index.html` contient encore `on[a-z]+=`.

### T12. CSP injectée au build
- **Fichiers** : `vite.config.js` (plugin maison `apply: 'build'`, `transformIndexHtml` → `<meta http-equiv="Content-Security-Policy">`), ou `public/_headers` seul si hébergement avec en-têtes.
- **Politique cible** : `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`.
- **Nuances** : `style-src 'self'` doit être **testé** (aucun attribut `style=` dans le HTML ; si une bibliothèque injecte un `<style>`, repli sur `'unsafe-inline'` documenté) ; `blob:` reste nécessaire pour les téléchargements ; le meta ne porte pas `frame-ancestors` (en-tête serveur).
- **Recette** : console sans violation sur les 12 variantes, les 3 exports et les modals ; `dist/index.html` contient la meta ; le dev (HMR) reste inchangé.

### T13. En-têtes HTTP (les deux hébergements)
- **Fichiers** : `public/_headers` (Netlify / Cloudflare Pages), `deploy/nginx/ergosculpt.conf`.
- **Valeurs** :

| En-tête | Valeur |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` |
| `Content-Security-Policy` | politique de T12 (identique au meta) |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `no-referrer` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |
| `Cache-Control` (sur `/assets/*`) | `public, max-age=31536000, immutable` |

- **Recette** : `curl -I https://<domaine>` → 6 en-têtes présents ; `http://` → 301 ; SSL Labs **A+**.

### T14. Electron : fermeture des surfaces restantes
- **Fichiers** : `electron/main.cjs`.
- `app.enableSandbox()` avant `app.whenReady()`.
- `session.defaultSession.setPermissionRequestHandler(() => false)` + `setPermissionCheckHandler(() => false)`.
- `webPreferences` : `webviewTag: false`, `allowRunningInsecureContent: false`, `spellcheck: false`.
- `setWindowOpenHandler` : `https:` → `shell.openExternal(url)` puis `deny`, tout le reste `deny`.
- `webRequest.onBeforeRequest` : bloquer toute requête hors `file://` (garantit « 100 % hors-ligne »).
- **Recette** : app démarre, exports et `settings.json` OK, clic sur le lien Dons → navigateur système, onglet Réseau des DevTools vide.

### T15. `release-check` : deux nouveaux modes
- `--web` : meta CSP présente, `_headers`, `security.txt`, zéro `on*=` inline, zéro `http://` dans les bundles, zéro `eval(`/`new Function`.
- `--deps` : `npm.cmd outdated --json` + `npm.cmd audit --omit=dev --json` (npm bloqué en direct sous PowerShell, mais `npm.cmd` fonctionne via `spawnSync`), avec liste d'exceptions justifiées.
- **Recette** : les deux modes échouent volontairement quand on retire un artefact, puis passent une fois rétabli.

### T16. Légal & RGPD — éditeur **particulier**
- **Fichiers** : `index.html` (`#legal-modal`, `#privacy-modal`), liens dans le pied de page et dans « Mentions & Sécurité ».
- **Contenu** : nom de l'éditeur particulier + moyen de contact (pas d'adresse professionnelle), hébergeur (complété quand il sera choisi) ; **aucune donnée collectée, aucun cookie, aucun compte** ; `localStorage` local effaçable ; disclaimer non médical rappelé ; texte du don : libre, sans contrepartie, **aucun reçu fiscal**.
- **Recette** : accessibles au clavier, `Échap` ferme, aucune requête déclenchée à l'ouverture.

### T17. Procédure de déploiement
- **Fichier** : `docs/deploy-web.md`.
- **Contenu** : DNS, certbot, copie nginx, `rsync` du `dist/`, rollback (garder les 2 derniers builds), test `curl -I`, SSL Labs, renouvellement (timer systemd), incident (certificat expiré, 502).

### T18. Surveillance
- Uptime (1 sonde HTTP 200 sur `/`), alerte certificat à 21 jours, revue trimestrielle `release-check --deps`.

## 5. Lot D — Dépendances (v2.9.0, ≈ 1–2 j)

### T19. `three` 0.128 → 0.16x (le seul vrai écart)
- **Pourquoi** : version de 2021 ; Electron 45.5 et Vite 6.2 sont déjà à jour.
- **Méthode** : branche dédiée, captures « avant » des 12 variantes (usage + plateau), migration
  (`outputEncoding` → `outputColorSpace`, `sRGBEncoding` → `SRGBColorSpace`, `useLegacyLights`,
  `physicallyCorrectLights`), captures « après », comparaison visuelle, `node --test` + `release-check`.
- **Sortie** : soit version montée, soit retour arrière documenté (lock conservé) si le rendu change trop.
- **Note CSP** : three n'utilise ni `eval` ni `Function` — la politique stricte reste compatible.

### T20. Outillage
- Vite 6 → 7 (majeure), Tailwind 3.4 → 4 (refonte de configuration, lot séparé).
- `npm ci` pour les builds reproductibles ; `SHA256SUMS.txt` à côté de l'exe ; tag Git par version.

## 6. Portes de sortie (à chaque lot)

```powershell
node --test                                  # 37/37 attendu
node scripts/release-check.cjs               # doc, scripts, temp, dist, tests
node scripts/release-check.cjs --web         # artefacts web + CSP + zéro inline
node scripts/release-check.cjs --release     # exe + release/documentation
node node_modules/vite/bin/vite.js build     # bundle
```

Recette navigateur (agent) : `dist` servi, 12 variantes, 3 exports, 4 modals, **0 violation CSP** en console.
Recette serveur : `curl -I`, SSL Labs A+, redirection 301, cache `immutable` sur `/assets/*`.

## 7. Artefacts à créer

| Fichier | Rôle |
| --- | --- |
| `public/_headers` | en-têtes de sécurité *(si hébergement managé)* |
| `public/.well-known/security.txt` | contact sécurité (RFC 9116) |
| `deploy/nginx/ergosculpt.conf` | vhost TLS + en-têtes + cache *(si VPS nginx)* |
| `docs/deploy-web.md` | procédure de mise en ligne et de rollback *(complétée après choix de l'hébergeur)* |
| `vite.config.js` (modifié) | plugin CSP au build |
| `electron/main.cjs` (modifié) | sandbox, permissions, réseau, `openExternal` |
| `index.html` + `src/app.js` (modifiés) | bouton et modal Dons, textes web, `data-action` |
| `scripts/release-check.cjs` (modifié) | modes `--web` et `--deps` |

Aucune dépendance npm ajoutée.

## 8. Risques

| Risque | Parade |
| --- | --- |
| Refonte `on*=` → `data-action` : un contrôle oublié | liste de 31 actions, recette exhaustive, garde-fou `release-check --web` (zéro `on*=`) |
| CSP cassant un export (`blob:`) ou une police | recette des 3 exports sous CSP, `blob:` autorisé, polices auto-hébergées |
| Migration `three` : couleurs / ombres | captures avant/après, branche dédiée, retour arrière |
| Fiscalité des dons (statut particulier) | pas de reçu fiscal annoncé, libellé « don libre sans contrepartie », montants laissés à l'appréciation de l'utilisateur |
| Deux cibles divergentes | une seule base, `release-check` commun, aucun code conditionnel hors T1/T2/T3 |
| CSP meta ignorée en `file://` | test sur l'exe ; si nécessaire, injecter aussi par `onHeadersReceived` |

## 9. Hors périmètre (backlog)

PWA / hors-ligne, comptes utilisateurs, paiement in-app, mesure d'audience, backend de partage de modèles,
Click & Print, Liberapay / Stripe (T9 — PayPal seul dans un premier temps).
