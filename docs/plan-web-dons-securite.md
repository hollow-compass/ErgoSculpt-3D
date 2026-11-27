# Plan — version web, bouton « Dons » et durcissement sécurité

> Feuille de route détaillée de la phase 5 (voir `docs/roadmap.md` §5).
> État de référence : **v2.5.1** — 37 tests, `release-check` vert.

## 0. État des lieux : pourquoi le web est presque gratuit

L'application est déjà **100 % cliente** : la géométrie, les exports `.STL` / `.3MF` et les archives `.ZIP`
sont calculés dans le navigateur, sans backend, sans compte, sans upload.

| Point | Constat | Conséquence |
| --- | --- | --- |
| Build | `vite build` produit un site statique ; `base: './'` | hébergeable à la racine **ou** dans un sous-dossier |
| Téléchargements | `URL.createObjectURL()` + `<a download>` | fonctionnent tels quels sur le web |
| Réglages | `window.ergoSculptStorage` si Electron, sinon `localStorage` | mode web déjà fonctionnel, sans code dédié |
| Géométrie | `src/geometry/*` pur (matériau injecté par `setGeometryMaterial()`) | aucun accès `window`/`document` à neutraliser |
| Electron | `contextIsolation`, `sandbox: true`, `nodeIntegration: false`, navigation et popups bloqués | base saine, à compléter par une CSP |

**Conclusion : une seule base de code, deux cibles.** Le web = le même `dist/`, servi en HTTPS.
Pas de fork, pas de seconde application à maintenir.

## 1. Décisions à prendre (bloquantes)

| Sujet | Options | Recommandation |
| --- | --- | --- |
| Hébergement | Cloudflare Pages / Netlify / GitHub Pages (gratuit, HTTPS auto) · VPS nginx + certbot · mutualisé OVH | Pages static **si** pas de besoin serveur ; VPS si tu veux tout maîtriser (nginx, logs, sauvegardes) |
| Nom de domaine | ex. `ergosculpt3d.fr` (~10 €/an) | domaine dédié, redirection `www` → apex |
| Dons | PayPal (bouton hébergé) · Stripe Payment Link · Liberapay · GitHub Sponsors | **lien PayPal hébergé**, zéro SDK (cf. §3) |
| Statut | particulier · association loi 1901 · « pourboire » assumé | à trancher : fiscalité des dons et mentions légales en dépendent |
| Mesure d'audience | aucune · Plausible/Umami auto-hébergé | **aucune** (pas de cookie, pas de bandeau) |
| Mode `2.4.0` | sauté volontairement | déjà déclaré dans `ALLOWED_SKIPS` (`scripts/release-check.cjs`) |

## 2. Phase A — Version web (≈ 1 j)

Aucun changement de moteur : uniquement de la vérification, des textes et deux détails d'interface.

1. **Build servi en HTTPS local** (`vite preview` + certificat local) puis sur le domaine de test.
2. **Matrice de recette** : Chrome / Firefox / Safari — 1 export `.3MF`, 1 export `.STL` pièce unique,
   1 archive `.ZIP` de `.STL` séparés, 1 changement de zone / mode / découpe. Critère : noms de fichiers
   corrects, aucune erreur console.
3. **Textes conditionnels** : en mode web, ne pas promettre `settings/settings.json` (le panneau
   « À propos & Sécurité » et la ligne d'aide doivent dire « réglages conservés dans ce navigateur »).
   Détection : `!!window.ergoSculptStorage`.
4. **Bandeau discret** « version web — vos réglages restent dans ce navigateur » (une ligne, refermable).
5. **Smoke test** du bundle (script Node + navigateur piloté) : ouvre `dist/`, vérifie le titre, exporte
   un `.STL`, contrôle la taille > 0. Rejoint `release-check.cjs` si le coût reste < 2 s.
6. **Option (phase suivante)** : PWA (manifest + service worker) pour l'usage hors ligne, sans inscription.

## 3. Phase B — Bouton « Dons » (≈ 0,5 j)

1. **Lien statique, pas de SDK** :
   `https://www.paypal.com/donate/?hosted_button_id=XXXX` (ou `paypal.me/<compte>`), ouvert avec
   `target="_blank" rel="noopener noreferrer"`. Aucun script tiers → la CSP reste `script-src 'self'`,
   aucun cookie, aucun bandeau de consentement.
2. **Emplacement** : en-tête (à côté de Mode jour / nuit) + rappel dans « À propos & Sécurité ».
   Style sobre, libellé FR (« Soutenir le projet »), icône cœur. Constante `DONATION_URL` : bouton masqué
   si vide (pas de lien mort).
3. **Page / section « Soutenir le projet »** : don libre et sans contrepartie, projet non médical,
   hébergement, contact. Aucun avantage fiscal annoncé sauf association.
4. **Alternatives évaluées** : Stripe Payment Link (carte bancaire, frais ~1,4 % + 0,25 €),
   Liberapay (0 %, open source), GitHub Sponsors (public dev). PayPal retenu par simplicité ; un second
   lien peut coexister dans le même encart.
5. **Aucune mesure** : pas de pixel, pas de « conversion ». Éventuellement un compteur local non transmis.

## 4. Phase C — Durcissement sécurité (≈ 1 j + veille)

### C.1 En-têtes HTTP (serveur web)

| En-tête | Valeur |
| --- | --- |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains; preload` |
| `Content-Security-Policy` | `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; object-src 'none'` |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `no-referrer` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=(), payment=()` |
| `Cross-Origin-Opener-Policy` | `same-origin` |

`style-src 'unsafe-inline'` est requis par les styles en ligne (Tailwind + jauges SVG) : c'est le seul
assouplissement, il ne permet pas d'exécuter du script. Redirection **301 http → https** systématique.

### C.2 TLS

Let's Encrypt via certbot (VPS) ou TLS managé (Pages) ; TLS 1.2 minimum, 1.3 privilégié ; renouvellement
automatique **surveillé** (alerte à 21 jours). Objectif : **A+** sur SSL Labs, aucun contenu mixte.

### C.3 Electron

- **CSP du document** : `<meta http-equiv="Content-Security-Policy">` en secours + injection par
  `session.defaultSession.webRequest.onHeadersReceived` (seule méthode fiable, le meta est contournable).
- Refus par défaut des permissions (`session.setPermissionRequestHandler((_, __, cb) => cb(false))`).
- `app.enableSandbox()`, `webviewTag: false`, `webSecurity: true` (déjà), `allowRunningInsecureContent: false`.
- `setWindowOpenHandler` : n'autoriser que `https:` vers l'extérieur via `shell.openExternal` (le bouton
  Dons en dépend), tout le reste `deny`.
- Vérifier qu'aucun `innerHTML` ne reçoit de donnée externe (le changelog et les libellés sont internes).

### C.4 Dépendances (« socle à jour »)

| Paquet | Version | Écart | Action |
| --- | --- | --- | --- |
| `three` | 0.128.0 (2021) | **majeur** | migration dédiée (cf. ci-dessous) |
| `electron` | ^45.5.0 | à jour | suivre les mises à jour stables |
| `vite` | ^6.2.0 | mineur | passer à la dernière majeure après passage des tests |
| `tailwindcss` | ^3.4.17 | majeur (v4) | à planifier séparément (refonte config) |

Migration `three` (0.128 → 0.16x) : `outputEncoding` → `outputColorSpace`, `sRGBEncoding` →
`SRGBColorSpace`, `useLegacyLights`, `WebGLRenderer.physicallyCorrectLights`, arrêt de
`Geometry`/`Face3` (non utilisés). **Procédure** : branche dédiée, captures « avant » des 12 variantes,
migration, captures « après » comparées, `node --test` + `release-check` verts, retour arrière possible
(0.128 reste dans le lock). Aucune API `eval` dans three : la CSP stricte reste compatible.

Automatisation : étendre `release-check.cjs` d'un mode `--deps` (`npm outdated` + `npm audit --omit=dev`
via `node node_modules/npm/bin/npm-cli.js`, npm étant bloqué en direct sous PowerShell).

### C.5 Chaîne de build et publication

`package-lock.json` versionné et vérifié (déjà), `npm ci` pour les builds reproductibles, **SHA-256 de
l'exe publié** (fichier `SHA256SUMS.txt`), tag Git par version. Le site web est un simple artefact de
build : conserver le `dist/` de la version publiée à côté du tag.

### C.6 Surveillance

Disponibilité (UptimeRobot gratuit), alerte expiration du certificat, revue trimestrielle des dépendances
(`release-check --deps`), journal des changements de sécurité dans `CHANGELOG.md`.

## 5. Phase D — Légal & publication (≈ 0,5 j)

- **Mentions légales** (éditeur, contact, hébergeur), **politique de confidentialité** (aucune donnée
  collectée, aucun cookie, `localStorage` local, aucun compte), **CGU** courte.
- Conserver le disclaimer « usage bien-être non médical » déjà présent (3 cases de sécurité inchangées).
- Page « Soutenir le projet » : don libre, pas de contrepartie, pas de reçu sauf association.
- Procédure de publication écrite dans `AGENTS.md` (build → release-check → tag → upload).

## 6. Séquence recommandée

| Étape | Contenu | Effort |
| --- | --- | --- |
| 1 | Décisions (§1) + domaine + hébergement HTTPS | 0,5 j |
| 2 | Phase A : recette navigateurs + textes web | 1 j |
| 3 | Phase B : bouton Dons (lien + encart) | 0,5 j |
| 4 | Phase C.1–C.3 : en-têtes, TLS, Electron CSP | 1 j |
| 5 | Phase C.4 : migration `three` (isolée, réversible) | 1–2 j |
| 6 | Phase D + monitoring + procédure | 0,5 j |

## 7. Risques

| Risque | Parade |
| --- | --- |
| Migration `three` : rendu (couleurs, ombres) différent | gel visuel par captures des 12 variantes, branche dédiée |
| CSP stricte cassant les styles en ligne | `'unsafe-inline'` limité à `style-src` |
| Fiscalité des dons (particulier) | trancher le statut avant d'afficher le bouton |
| Lien de don cassé / compte suspendu | bouton masqué si `DONATION_URL` vide, test manuel à chaque release |
| Deux cibles à maintenir | une seule base, `release-check` commun, pas de branche web |
