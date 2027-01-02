# État de session et reprise — ErgoSculpt 3D

**Dernière mise à jour :** 2 janvier 2027 — **version 3.20.1 publiée** : finitions i18n
(derniers libellés EN/ES/DE, valeurs par défaut de `index.html` réalignées) et documentation
corrigée, exécutable portable reconstruit (voir §2). La 3.20.0 reste la version qui a retiré
définitivement le bundle web (`check-lan`, mode `--web`) ; la 3.19.2 avait complété les
traductions EN/ES/DE et la 3.19.0 livré le rouleau lombaire partenaire et son contact
TPU/rigide.

Ce fichier est le point de reprise : il résume l'état livré, les décisions prises et ce
qui reste ouvert. Pour le détail historique, voir [`roadmap.md`](./roadmap.md) ; pour la
file d'attente, [`backlog.md`](./backlog.md) ; pour le code, `codemap.md` ; pour les
incidents et le retour arrière, [`runbook.md`](./runbook.md).

---

## 1. Livrable courant

| Élément | Valeur |
| --- | --- |
| Version | **3.20.1** (lockstep : package.json, lock, changelog.js, CHANGELOG, app/index.html, README, notes) — publiée |
| Licence du code | **MIT** (`LICENSE`, titulaire « Hollow Compass ») — consignée dans les notes en 3.10.1 |
| Licence des modèles | **CC BY 4.0** (`LICENSE-MODELS.md`, 4 langues) — attribution obligatoire, usage commercial autorisé |
| Exe | `release/ErgoSculpt-3D-v3.20.1-Portable.exe` — **construite** le 2 janvier 2027 (Electron 45.8.3 du lock, Vite 8.4.6, notices Chromium embarquées), 110,1 Mo (115 416 895 octets) |
| SHA-256 | `17717f86ed6324a628766339bb879f2dce5d0a53c65c6ae96393261b7a97f5df` (`release/SHA256SUMS.txt`) |
| Tag | `v3.20.1` **posé** (tag annoté) et poussé — toutes les versions ≥ `2.6.0` couvertes |
| Tests | `node --test` - **184/184** au 2 janvier 2027 (dont 3 gardes i18n : clé déclarée deux fois, couverture de `src/data/zones.js`, libellés dynamiques et valeurs par défaut de `index.html`) |
| Contrôles | `release-check --i18n --strict` vert ; `--release --i18n --no-tests` vert (25 vérifications OK : exe, `release/documentation/`, liens du README livré, i18n) ; `audit-final` **12 conformes, 0 avertissement** (avant reconstruction du 27/12) |
| Audit | rapport généré à la demande par `node scripts/audit-final.cjs` (écrit `docs/audit-final-<version>.md`, non versionné) |
| Bundle | `dist/` application seule : `dist/app/index.html` + `app-*.js|css`, `three-*.js`, polices ; CSP vérifiée par le contrôle « Bundle application » |
| Dépôt | `origin` → `git@github.com:hollow-compass/ErgoSculpt-3D.git` (public), branche `main` synchronisée avec `origin` — arbre propre ; 63 tags poussés, toutes les versions ≥ `2.6.0` couvertes |
| Release GitHub | [`v3.20.1`](https://github.com/hollow-compass/ErgoSculpt-3D/releases/tag/v3.20.1) publiée le 2 janvier 2027, marquée *latest* (exe, `SHA256SUMS.txt`, README, app-preview, CHANGELOG, RELEASE_NOTES, licences) ; [`v3.20.0`](https://github.com/hollow-compass/ErgoSculpt-3D/releases/tag/v3.20.0) publiée le 12 décembre 2026, assets ré-uploadés le 2 janvier 2027 et corps réécrit en UTF-8 ; [`v3.19.2`](https://github.com/hollow-compass/ErgoSculpt-3D/releases/tag/v3.19.2) publiée le 12 décembre 2026 |
| About GitHub | description produit + homepage `https://hollowcompass.dev/projets/ergosculpt-3d/` (site public publié ; le dépôt pointe vers la page projet) |

---

## 2. Ce qui a été fait récemment

### 2 janvier 2027 — version 3.20.1 : finitions i18n, documentation et rebuild

- **Chaînes restées en français en EN/ES/DE** : clés ajoutées aux trois dictionnaires pour
  le bouton de vue (`Réduire`), le badge de sécurité (`1 / 3 validés`, `2 / 3 validés`,
  `3 / 3 validés ✓`), la note roulements (`+ 2 roulements 6901 (non imprimés)`) et les
  noms de cadre (`Cadre`, `Cadre pistolet`, `Cadre bi-poignée`). `safety.js`, `viewport.js`
  et `sync.js` passent explicitement par `t()`.
- **Valeurs par défaut de `app/index.html`** : titre, sous-titre et instructions d'usage
  réalignés sur `src/data/zones.js` (plus de français périmé avant hydratation).
- **Docs** : `architecture.md` ne prétend plus que l'historique des versions est traduit
  (il reste en français hors dictionnaires) et le commentaire de `en.js` ne cite plus un
  `data-i18n-ignore` absent du balisage ; compteurs de tests portés à **184**.
- **Garde ajoutée** : `tests/i18n-parity.test.js` vérifie les libellés dynamiques et
  l'alignement des valeurs par défaut de `index.html` sur `zones.js`.
- **Validation** : `node --test` 184/184, `eslint .`, `vite build`,
  `release-check --i18n --strict --no-tests` vert (23 vérifications), `codemap.md` régénéré.
- **Exe et release GitHub** : exe portable **3.20.1** construit par `npm.cmd run build:exe`
  (`release-check --release --i18n --no-tests` vert, 25 vérifications), 110,1 Mo
  (115 416 895 octets), SHA-256 `17717f86ed6324a628766339bb879f2dce5d0a53c65c6ae96393261b7a97f5df` ; release GitHub `v3.20.1` créée avec le corps
  UTF-8 (section des notes + empreinte) et les assets (exe, `SHA256SUMS.txt`, README,
  app-preview, CHANGELOG, RELEASE_NOTES, licences). La release `v3.20.0` avait été corrigée
  plus tôt dans la journée (corps UTF-8 et assets ré-uploadés, ancienne empreinte `8bd4ccc4`).

### 1er janvier 2027 — exe reconstruit avec Electron 45.8.3
- **Electron aligné sur le lock** : le lock est passé à Electron 45.8.3 sans que l'exe
  suive ; l'exe 3.20.0 est reconstruit par la même chaîne que `build:exe`
  (`generate-icon`, `release-check`, `eslint .`, `vite build`, `electron-builder --win
  portable` avec `-c.electronDist=<zip officiel 45.8.3 du cache Tools>`,
  `clean-release`, `release-check --release --i18n --no-tests`), sans téléchargement.
  Livré : `release/ErgoSculpt-3D-v3.20.0-Portable.exe`, 110,1 Mo (115 488 888 octets),
  SHA-256 `426b82769a159552e181e03e509d6b3c52ad214401dff71211143b87d6f82955` ; version
  3.20.0 et comportement inchangés (lockstep).
- **Preuve de version** : log de packaging « packaging platform=win32 arch=x64
  electron=45.8.3 » et « using custom electronDist zip file » ; fichier `version` extrait
  de l'exe = `45.8.3` (l'ancien exe contenait `45.5.0`) ; notices Chromium embarquées
  (`resources/LICENSES.chromium.html`).
- **Validation** : `eslint .`, `vite build`, 183/183 tests, `release-check --release
  --i18n --no-tests` vert (25 vérifications OK) ; `release/SHA256SUMS.txt` régénéré et
  identique à l'empreinte du fichier.

### 27 décembre 2026 — passe sûre des dépendances
- **Outils de build** : `vite` 8.4.0 → **8.4.6**, `eslint` 10.16.0 → **10.17.0**,
  `postcss` 8.5.34 → **8.5.35**, `globals` 17.15.0 → **17.15.1** (`package.json` +
  `package-lock.json`) ; `audit --omit=dev` : 0 vulnérabilité de production ; Electron
  reste 45.5.0. Aucun changement fonctionnel.
- **Rebuild** : le `dist/` produit par Vite 8.4.6 (`app-C-xBT9ML.js`, `three-BsKLpRzf.js`)
  n'était plus celui de l'exe publié (Vite 8.4.0) → exe 3.20.0 reconstruit par
  `npm.cmd run build:exe` : 110,1 Mo (115 443 886 octets), SHA-256
  `8bd4ccc4304413c44ff3bb75c2bfcc85c775e85fe80949e832e3524eb254a577` (Electron 45.5.0,
  VersionInfo 3.20.0, `resources/LICENSES.chromium.html` et bundle `app-C-xBT9ML.js` /
  `three-BsKLpRzf.js` vérifiés dans l'exe) ; release GitHub v3.20.0 ré-uploadée, empreinte
  vérifiée côté GitHub.

### 27 décembre 2026 — reconstruction de l'exe 3.20.0
- **Exe reconstruit** par le pipeline officiel `npm.cmd run build:exe` : l'exécutable publié
  le 12/12 ne contenait pas le refactor interne du 15/12. Livré :
  `release/ErgoSculpt-3D-v3.20.0-Portable.exe`, 110,1 Mo (115 443 886 octets), SHA-256
  `8bd4ccc4304413c44ff3bb75c2bfcc85c775e85fe80949e832e3524eb254a577` ; VersionInfo 3.20.0 ;
  numéro de version inchangé (lockstep).
- **Electron aligné sur le lock** : le premier build du 27/12 avait embarqué Electron
  45.6.1 (dépendance installée hors lock) ; `npm.cmd ci` puis `node node_modules/electron/install.js`
  (Electron 45 ne déclenche plus de postinstall : script `install-electron`) restaurent
  Electron **45.5.0** dans `node_modules/electron/dist`, et l'exe est reconstruit avec
  Electron 45.5.0, conforme à `package.json`, `package-lock.json` et `THIRD_PARTY.md`.
- **Notices Chromium** : `build.extraResources` embarque
  `node_modules/electron/dist/LICENSES.chromium.html` → `resources/LICENSES.chromium.html`
  dans l'application (5 705 935 octets, présent dans l'exe portable) ; `THIRD_PARTY.md`
  documente le fichier et ajoute `globals` 17.15.1 (MIT) aux outils de construction
  (version portée à 17.15.1 par la passe sûre des dépendances du 27/12, voir ci-dessus).
- **Notes et docs** : `RELEASE_NOTES.md` (section v3.20.0) et `app-preview.png` (v3.20.0)
  actualisées ; `docs/etat-session.md` corrige la mention `DONATION_URL`
  (`src/ui/dialogs.js`, plus `src/app.js`).
- **Validation** : `release-check --release --i18n --no-tests` vert (25 vérifications OK),
  136/136 tests, eslint, build Vite, fumée du bundle.
- **Release GitHub v3.20.0** : corps et assets (exe, `SHA256SUMS.txt`, docs, licences)
  mis à jour ; empreinte vérifiée côté GitHub.

### 15 décembre 2026 — découpage des gros fichiers (sans changement de version)
- **Découpage de `src/app.js`** : 3 224 → **333 lignes** d'orchestration (points d'entrée,
  `UI_ACTIONS`, verrou d'assemblage, démarrage, ré-exports pour les tests).
- **Nouveaux modules** : `src/state/{store,persistence,selectors}.js`,
  `src/ui/{theme,safety,toast,dialogs,slicer,sync}.js`,
  `src/scene/{context,viewport,model-graph}.js`,
  `src/export/{names,assembly,downloads,archive-data,triangle-triangle}.js`.
- **Variantes** : `src/geometry/variants.js` réparti en `src/geometry/variants/{neck,shoulders,lumbar,foot,legs,leg-parts}.js`
  (agrégateur `variants.js` conservé pour `VARIANTS` et les ré-exports).
- **Géométrie, CSS, scripts, tests** : `shells.js` → `threaded-shells.js`,
  `tube.js` → `tube-sections.js`, `style.css` → `styles/{base,tokens,components,layout,scale}.css`
  (CSS produit identique au hash près), `release-check.cjs` → `scripts/checks/*.cjs`,
  `tests/export.test.js` → `export.test.js` + `geometry-split.test.js` + `export-encoding.test.js`.
- **Validation** : `node --test` **136/136** (empreintes des variantes inchangées),
  `eslint .`, `vite build`, `node scripts/release-check.cjs --no-smoke` (18 vérifications)
  et `codemap.md` à jour. Modifications commitées sur `main` (commits non poussés vers
  `origin` ; arbre propre).
- **Décision** : `scripts/generate-codemap.cjs` reste un fichier unique (copie du moteur
  partagé `..\.codemap` du dossier parent ; le découper sans synchroniser la source parente
  ferait diverger la carte).

### 12 décembre 2026 - retrait définitif du bundle web (3.20.0)
- **Décision** : le bundle web est supprimé pour de bon. Un seul canal de distribution reste,
  l'exécutable portable ; le site `hollowcompass.dev` n'est plus produit ni alimenté par ce
  dépôt (son bundle existant reste en ligne jusqu'à sa mise à jour, hors dépôt).
- **Supprimé** : `index.html` (présentation), `src/landing/main.js`, `src/landing.css`,
  `scripts/check-lan.cjs`, `public/robots.txt`, la seconde entrée du build Vite, le mode
  `--web` de `release-check`, la pastille « Version web » et son bouton, la détection
  `data-runtime`, quatre clés i18n.
- **Remplacé** : les gardes utiles de `--web` deviennent le contrôle par défaut
  **« Bundle application »** — CSP présente dans `dist/app/index.html`, aucun `on*=`, aucun
  `eval`/`new Function`, aucune URL externe hors don, release et licence. La consigne de
  stockage de la modale de réglages est désormais une clé traduite
  (`settings/settings.json`, à côté de l'exécutable).
- **Build** : `dist/` ne contient que l'application (`dist/app/index.html`, `app-*.js|css`,
  `three-*.js`, polices) ; plus de chunk `main-*`.
- **Docs** : `AGENTS.md`, `architecture`, `runbook`, `backlog` (B28 et B30 retirés, B39 ajouté)
  réalignés ; `codemap.config.json` nettoyé des entrées de présentation.
- **Vérifications** : **136 tests** (le test de clé de langue partagée devient un test de
  stabilité), `eslint .`, `release-check --i18n --strict`, build Vite, fumée Electron.
- **Livraison** : exe `ErgoSculpt-3D-v3.20.0-Portable.exe` (110,0 Mo, SHA-256
  `2f141d6b…d123c3`), tag `v3.20.0` posé sur `7389fc4` et poussé, release GitHub *latest*
  avec 11 assets — empreinte vérifiée côté GitHub.

### 12 décembre 2026 — traductions complétées (3.19.2)
- **Défaut trouvé par sonde** : `dist/app/index.html` chargé dans Electron, langue forcée en
  EN/ES/DE, cinq zones × deux modes, matières de tambour, unités, `<details>` et modales
  parcourus. Vingt libellés restaient en français en anglais, espagnol et allemand, tous
  construits par interpolation — `5 parois min.`, `Jeu 0,25 mm`, `4 périmètres et 35% Gyroïde`,
  `PETG • 4 parois • 0,16–0,20 mm`, `Kit multi-pièces`, `Kit multi-pièces imprimé à plat :`,
  `Coupe longitudinale 360° + N goupilles…`, « Les 2 moitiés reposent à plat… », badge
  `L × P × H`, libellé de version.
- **Correction** : ces chaînes passent par `t()` avec `{n}`, `{infill}`, `{clear}`, `{mat}`,
  `{dims}`, `{version}`. **19 clés ajoutées** en EN/ES/DE, dont les six libellés des deux
  modèles « kit » (`src/data/zones.js`) : `supports` fuyait jusque dans les métadonnées `.3MF`
  et la fiche d'usage.
- **Typographie** : badge de cotes traduit (`W × D × H`, `An × F × Al`, `B × T × H`),
  `Current version:` / `Versión actual:` / `Aktuelle Version:` sans espace avant le deux-points,
  guillemets espagnols resserrés, apostrophe typographique du conseil slicer alignée sur les
  dictionnaires (le paragraphe n'était jamais traduit).
- **Hygiène** : `0,20 mm (buse 0,4 mm)` était déclarée deux fois dans les trois dictionnaires ;
  la seconde écrasait la première et la variante espagnole « boquilla de 0,4 mm » était perdue.
- **Gardes** : deux tests ajoutés à `tests/i18n-parity.test.js` — clé déclarée deux fois, et
  chaque libellé de `src/data/zones.js` présent dans les trois dictionnaires. **136/136**.
- **Livraison** : `release-check --web --i18n --strict` et `--release` verts, `audit-final` 11
  conformes, exe `ErgoSculpt-3D-v3.19.2-Portable.exe` (110,0 Mo, SHA-256 `8ddc009e…f00a791e`),
  tag `v3.19.2` posé sur `56691cd` et poussé, release GitHub *latest* avec 11 assets —
  empreinte de l'exe vérifiée côté GitHub (`8ddc009e…f00a791e`).

### 11 décembre 2026 — nouveau modèle : rouleau Peanut à cadre bi-poignée (3.18.0 → 3.19.0)
- **Bas du dos / par un proche** : `lumbarPartner` (`src/geometry/variants.js`) n'est plus une lame
  ailée coupée en deux, mais un **kit 4 pièces** — cadre bi-poignée, tambour Peanut libre, axe,
  capuchon. Le tambour reprend l'empreinte de contact du modèle autonome (gorge Ø 28,1, lobes
  Ø 72,7, cannelures) et tourne sur un axe traversant entre deux paliers.
- **Données & UI** : nouveau profil (`src/data/zones.js`, PETG seul, sans support, 240 g / 370 min
  estimés), `PRINT_VALIDATION['lumbar/partner']` en `partial` (kit imprimé en rigide, confort en
  binôme à valider), `isKitModel()` en source unique et `kitSplitDesc` par modèle.
- **Contact (3.19.0)** : points d'appui **TPU / rigide** dans « Options de fabrication »,
  `state.lumbarContact` persisté, alésage 0,347 (TPU) ou 0,353 (rigide) ; même tambour, même axe,
  toujours 4 unités — tambour étiqueté « Tambour TPU » ou « Tambour rigide ».
- **Découpe & exports** : `getEffectiveSplitKind()` renvoie `none` pour les kits ; `isScrewed` est
  neutralisé pour les kits dans les trois chemins d'export, plus de « corps dur + TPU vissé » sur
  un kit.
- **Recette** : empreintes `lumbar/partner/rigid` (`d2feaaf9162acbe6`) et `lumbar/partner/tpu`
  (`4ba7e8213a7d574c`) ; nouveau `tests/lumbar-kit.test.js` (axe du tambour, place entre les
  paliers, jeu avec les bras) ; les 4 unités d'export sortent nommées Cadre / Tambour / Axe /
  Capuchon, avec la fiche d'usage à jour.
- **Vérifications** : `node --test` **134/134**, `eslint .` 0 problème, `release-check --web
  --i18n --strict` vert, build Vite reconstruit.
- **Publication** : exe `ErgoSculpt-3D-v3.19.0-Portable.exe` (110,0 Mo,
  SHA-256 `1216fa08…78b16e`), tag `v3.19.0` poussé, release GitHub avec 11 assets ;
  `v3.18.0` tagué pour la couverture des versions (même modèle, sans l'option de contact).
- **3.19.1** : bouton de don actif sur Ko-fi (`https://ko-fi.com/hollowcompassdev`),
  exe `ErgoSculpt-3D-v3.19.1-Portable.exe` (110,0 Mo, SHA-256 `42173af1…d837c41`),
  tag `v3.19.1`, release GitHub *latest* avec 11 assets.
- **Reste ouvert** : retour d'usage en binôme (pression, écart des poignées) pour passer la
  pastille à `validated`, et essai de l'option TPU (backlog B37).
- **Bundle web** : **non redéployé** (décision du 11/12) — l'exe portable est le canal de
  diffusion ; le site `hollowcompass.dev` reste sur son bundle précédent et n'est plus suivi
  comme livrable à chaque version.

### 7 décembre 2026 — outillage : CI, linter, fumée des actions
- **CI** : `.github/workflows/ci.yml` rejoue sous Node 26.13.1 le linter, `node --test`, le build Vite et `release-check --web --i18n --strict --no-smoke` ; le binaire Electron n'est pas téléchargé (smoke local seulement). *(Trace datée : le mode `--web` a été retiré en 3.20.0 ; les options réelles de `scripts/release-check.cjs` sont `--release`, `--i18n`, `--strict`, `--deps`, `--no-tests`, `--no-smoke`, `--fix`, et la CI rejoue aujourd'hui `release-check --i18n --strict --no-smoke --no-tests` sous Node 26.15.1.)*
- **Linter** : `eslint.config.js` (config plate) limite le contrôle à `no-undef` et `no-unused-vars`. Huit imports morts de `src/app.js` et quatre variables inutilisées (dont `w0` dans `tube.js`) sont retirés ; `src/geometry/variants.js` désactive `no-unused-vars` car chaque builder déstructure le même `ctx`.
- **Fumée** : `scripts/smoke-bundle.cjs` clique le thème, change de zone et de mode, ouvre puis ferme les modales changelog et licence ; il échoue si le titre ne suit pas, si le thème ne bascule pas ou si une exception apparaît. Les actions sont jouées même sans WebGL.
- **Vérifications** : `node --test` **131/131**, `eslint .` **0 problème**, `release-check --web --i18n --strict` **26/26** (fumée avec actions), build Vite vert.
- **Version** : inchangée (**3.17.2**) ; aucune géométrie, aucun export, aucun réglage modifié.

### 7 décembre 2026 — relecture complète d'exactitude
- **Carte** : `codemap.md` fraîche (`--check` vert) et moteur local identique à `..\.codemap\`. Deux surcharges curées corrigées dans `codemap.config.json` : **131** ids DOM (et non 129) et invariant Git décrivant le remote `origin` (le « dépôt local, sans remote » était périmé).
- **Docs** : compteurs réalignés sur l'état réel — `runbook.md` 97 → **131** tests ; `etat-session.md` bundle 1,19 → **1,27 Mo**, i18n présentation 78 → **76** clés, parité changelog 49 → **77** versions ; `backlog.md` B12/B31 datés et `app.js` à **3 196** lignes ; `roadmap.md` **36** actions `data-action`, dernier audit **3.17.2** et note sur les cases historiques.
- **Identité Git** : `AGENTS.md` ne prétend plus l'absence d'identité globale (locale et globale existent, mêmes valeurs).
- **Sans changement** : version 3.17.2, aucune dépendance montée (patches seulement), structure inchangée.
- **Vérifications** : `node --test` **131/131**, `release-check` vert, `--check` de la carte vert.

### 7 décembre 2026 — dépôt distant, release GitHub, `NOTICE.md` livré
- **Doc corrigée** : le dépôt n'était plus « local, aucun remote » depuis l'ajout de `origin`
  (`git@github.com:hollow-compass/ErgoSculpt-3D.git`). `AGENTS.md` et ce fichier décrivent
  désormais le remote, les 57 tags poussés et la release GitHub comme canal de distribution.
- **Régression de test corrigée** : `5d291ac` avait déplacé le périmètre de licence dans
  `NOTICE.md`, mais `tests/license.test.js` exigeait encore « ErgoSculpt 3D » dans `LICENSE`
  (1 échec). Le test vérifie maintenant MIT + titulaire dans `LICENSE` et le périmètre dans
  `NOTICE.md` ; **131/131**.
- **Livraison complétée** : `scripts/clean-release.cjs` ne copiait pas `NOTICE.md` — le dossier
  portable livrait un `README.md` et une `LICENSE` renvoyant vers un fichier absent. Il est
  maintenant copié et contrôlé par `release-check --release` (**28/28**).
- **Release** `v3.17.2` publiée sur le tag existant, 7 assets à la publication puis
  complétée à 11 (README, capture, CHANGELOG, notes) ; procédure consignée dans
  `docs/runbook.md` §2 (étapes 8–9) pour les versions suivantes.
- **Reste** : build Linux ; B29 est clos (voir ci-dessous).

### 7 décembre 2026 — passe de présentation GitHub
- **README** : H1 sans numéro de version, capture d'écran `app-preview.png`, badges
  version/licences/plateforme, liens directs vers la release et `SHA256SUMS.txt`,
  section « Ce que l'outil ne fait pas », liens de documentation cliquables et section
  contribution. Le compteur de tests est aligné sur **131**.
- **Textes légaux** : notices MIT réelles dans `THIRD_PARTY.md` (plus de placeholders ni de
  mention Apache-2.0), périmètre de licence repris dans `NOTICE.md`, version de licence
  clarifiée dans `LICENSE-MODELS.md`.
- **Docs** : roadmap complétée jusqu'à la 3.17.2, architecture et `AGENTS.md` alignés sur
  131 tests.
- **Diffusion** : `WINDOWS_URL` pointe vers `https://github.com/hollow-compass/ErgoSculpt-3D/releases/latest`
  (B29 clos) ; le bouton « Télécharger pour Windows » est actif dans le bundle reconstruit.
  Le site est publié sur `https://hollowcompass.dev/projets/ergosculpt-3d/` et la homepage
  GitHub pointe sur cette page ; TrueNAS est abandonné.
- **GitHub** : About du dépôt renseigné (description + homepage page projet) et release
  `v3.17.2` complétée avec `README.md`, `app-preview.png`, `CHANGELOG.md` et
  `RELEASE_NOTES.md` (11 assets).
- **Vérifications** : `node --test` **131/131**, `release-check --web --i18n --strict`
  **26/26**, codemap régénéré, arbre propre.

### v3.17.2 — Vue éclatée : capuchon d'axe séparé
- **Corrigé** : l'axe glissait de 81 mm et le capuchon de 86,4 mm dans le même sens ; le
  capuchon restait sur le filetage. Il s'écarte maintenant de 103,5 mm — **14,6 mm au-delà** de
  l'extrémité de l'axe. Les trois combinaisons (TPU, rigide, roulements) sont couvertes.
- **Recette** : 3 tests dans `tests/legs-exploded.test.js` (écart ≥ 9 mm) ; **131/131**.
- **Vérifications** : `release-check --web --i18n --strict` **25/25**, packaging,
  `--release` **29/29**, fumée du bundle avec aperçu rendu (157 × 58 × 104 mm).

### v3.17.1 — Poignée fixe et verticale (B34 écartée)
- **Décision** : la poignée du cadre *Jambes / auto-massage* reste **fixe et verticale**. Une
  articulation ajoute des zones de rupture au raccord le plus sollicité (joues en travers des
  couches, alésage de pivot qui s'ovalise, denture qui fluage) et 30 mm de levier. Le cintre
  monobloc supprimait ces risques mais obligeait à réimprimer le cadre.
- **Portée** : aucun modèle, réglage ni pièce ne change ; seuls le changelog, les notes, le
  backlog et ce fichier bougent. La maquette 3D comparée a été retirée.
- **Vérifications** : **128 tests**, `release-check --web --i18n --strict`, packaging,
  `--release` **29/29**, fumée du bundle avec aperçu rendu (157 × 58 × 104 mm).

### v3.17.0 — Dix variantes retravaillées
- **Géométrie** : issue des planches de proposition. Nuque / auto : cuvette de 4 → 10 mm,
  piliers +12 mm avec anneau de rehausse sous l'embout TPU (monobloc toujours interdit).
  Nuque / proche : manche +27 mm, embouts +9 %, butée de profondeur à 25 mm. Épaules / auto :
  ouverture du crochet 58 → 79 mm. Épaules / proche : dôme +7 mm, bord de calotte relevé.
  Lombaires / auto : lobes +8 %, collerettes à six méplats. Lombaires / proche : lame +16 mm,
  bord droit épaissi de 3 mm. Plante / auto : collerettes Ø 71 → 84 mm, secteur à picots.
  Plante / proche : talon Ø 35 → 40 mm, manche +12 mm, collerette de garde. Jambes / auto :
  tambour barillet Ø 44–70 mm, 12 cannelures. Jambes / proche : têtes différenciées.
- **Sous-titres** : *Jambes / auto* annonçait « Ø 62 mm » pour un tambour devenu barillet —
  corrigé à « Ø 44–70 mm » dans la clé française et les trois dictionnaires.
- **Recette** : les 12 empreintes de `tests/variant-smoke.test.js` sont recalées ; **128/128**.
- **Hors périmètre, tranché** : la poignée articulée à trois positions (B34) est **écartée**
  (3 décembre 2026) — l'articulation ajoute des zones de rupture (joues chargées en travers des
  couches, alésage servant d'axe de flexion, denture de 0,9 mm qui fluage) et 30 mm de levier,
  pour un réglage de morphologie fait une fois ; le cintre monobloc restait possible mais imposait
  de réimprimer le cadre. La poignée reste **fixe et verticale**, telle que livrée.
- **Vérifications** : `release-check --web --i18n --strict` **26/26**, packaging,
  `--release` **29/29**, fumée du bundle avec aperçu rendu (157 × 58 × 104 mm).

### v3.16.3 — Filet de tests : pipelines, dispatch et parité
- **Aucun changement de comportement** : seuls des tests et la surface d'export de
  `src/app.js` changent (`UI_ACTIONS`, `runUiAction`, `coerceUiArg`, `isSafetyValid`
  exportés en lecture seule pour les tests).
- **17 tests ajoutés** (111 → **128**) : `tests/pipeline.test.js` (assembleurs `.3MF` /
  `.ZIP`, licence, refus d'un maillage ouvert, propagation des erreurs),
  `tests/app-dispatch.test.js` (résolution des actions, typage des arguments, blocage sans
  les trois engagements), `tests/i18n-parity.test.js` (mêmes clés, valeurs non vides,
  mêmes jetons de substitution) et `tests/changelog.test.js` (versions, ordre, dates
  alignés entre `CHANGELOG.md` et `src/changelog.js`).
- **Vérifications** : **128/128**, `release-check --web --i18n --strict` **26/26**,
  `--release` **29/29** après packaging, fumée du bundle avec aperçu rendu.

### v3.16.2 — Contraste des textes en mode jour et nuit
- **Méthode** : couleurs calculées lues sur le bundle réel (`dist/app/`) dans les deux
  thèmes après stabilisation, compositage des fonds translucides et conversion des `oklch()`
  via `canvas` (les utilitaires Tailwind v4 ne sont pas lisibles par un simple parse `rgb`).
  Seuils WCAG AA : 4,5:1, 3:1 pour le grand texte.
- **Thème jour** : `#bimaterial-specs-box summary > span` (`text-brand-200`) tombait à
  **1,49:1** — le remap `html:not(.dark) :is([class*="text-brand-"]…)` de `src/style.css`
  s'appliquait aussi aux cartes volontairement sombres. Exception limitée à
  `#bimaterial-specs-box` et `.export-action-dock` → **8,15:1**.
- **Thème nuit** : `#val-clearance` et « Taraudage femelle » (`dark:text-clay-400`) sur la
  carte du jeu de filetage = **4,03:1**. Token `--color-clay-300: #f0a189` ajouté et utilisé
  en `dark:` → **5,75:1** ; « Standard (0,25) » suit à **9,64:1**. Les deux textes clay du
  thème jour restent à 4,50:1 (seuil exact).
- **Revue** : un agent design a vérifié le périmètre de l'exception (aucun texte brand
  sombre légitime dans les deux surfaces), la place de `clay-300` dans la rampe terre cuite
  et l'absence de conflit avec les coches `brand-600/500` — verdict « ship ».
- **Vérifications** : **111/111**, `release-check --web --i18n --strict` **25/25** (fumée
  avec aperçu rendu), packaging puis `--release` **28/28** (29/29 avec les tests).

### v3.16.1 — Coches arrondies et libellés traduits
- **Coches des engagements** : `#safety-section input[type="checkbox"]` est dessiné par
  l'application (`appearance: none` ; un input natif ignore `border-radius`) — 18 px,
  rayon 5 px, coche blanche en `::after`, fond `--color-brand-600` (clair) /
  `--color-brand-500` (sombre), transition 140 ms. Comportement inchangé : le verrou des
  trois engagements et les `data-action` restent ceux de la 3.16.0.
- **Traductions complétées** : 21 libellés statiques manquaient dans EN/ES/DE — `Notes de
  version`, `Options de fabrication`, `Roulements à billes`, `Info .STL :`, `Réglages
  enregistrés`, `Exports`, les aria-labels `Configuration du modèle`, `Sécurité et export`,
  `Graphite`, et les fragments de la phrase « Passe les points d'appui en … ». Le badge
  `Tambour monobloc` / `Tambour TPU` de `syncLegsContactUI()` passe désormais par `t()`.
- **Dictionnaires** : **449 clés** par langue, jeux identiques (EN = ES = DE) ;
  `release-check --i18n --strict` à **121 littéraux** `t()`.
- **Encodage** : `Objets séparés — à organiser dans le slicer` (`app/index.html`) et un
  commentaire de `collectRoleTriangles()` avaient perdu leurs accents au profit de `?`.
- **Vérifications** : **111/111**, `release-check --web --i18n --strict` **25/25** (fumée
  avec aperçu rendu), packaging puis `--release` **28/28** (29/29 avec les tests).

### v3.16.0 — Interface : sélection annoncée, focus et préférences retrouvées
- **Sélections annoncées** : `aria-pressed` sur les boutons de zone (générés dans
  `syncUI()`) et sur les modes ; onglets Studio / À propos en `tablist` / `tab` /
  `tabpanel` avec `aria-selected`, `aria-controls` et `tabindex` mobile, tenus à jour par
  `switchTab()`.
- **Focus clavier** : un anneau `:focus-visible` unique (tokens `--color-brand-700` /
  `--color-brand-300`), rentré dans les colonnes défilantes et le viewport où un anneau
  extérieur serait coupé.
- **Cibles tactiles** : zones à 40 px de haut ; pastilles de filament 30 × 40 px
  (`::before` à `-8px -3px`). L'extension horizontale vaut la moitié du gap : au-delà, la
  cible d'une pastille recouvre la voisine et le clic change de couleur.
- **Fenêtre basse** : sous `max-height: 820px` et à partir de 1120 px, la page reprend le
  défilement au lieu d'empiler deux zones défilantes ; la cinquième zone est centrée.
- **Langue** : `changeLocale()` ne recharge que si `isLocalePersisted()` relit la
  préférence ; sinon `retranslateTree()` ramène le français source puis applique la langue
  choisie. `src/landing/main.js` entoure ses accès `localStorage` de `try/catch` et
  applique le choix même sans persistance.
- **Aperçu WebGL refusé** : `disableViewportControls()` désactive autorotation, recentrage,
  cotes, agrandissement et vue éclatée avec un titre explicite ; les gestionnaires sortent
  tôt au lieu de modifier un état sans effet.
- **Persistance** : `locale`, `unitSystem`, `dimensionsVisible` et `explodedView` entrent
  dans `settings/settings.json` (`electron/settings.cjs`) et sont réhydratés au démarrage ;
  la vue éclatée passe par `setExplodedView(..., { rebuild: false })` pour rester bornée par
  `canExplode` sans double reconstruction.
- **Retour d'export** : `#activity-status` est une région live permanente
  (`.activity-status:empty` la réduit à 1 px pour rester dans l'arbre d'accessibilité). Les
  quatre exports `.STL`/`.ZIP`/`.3MF` sont `async`, attendent une double
  `requestAnimationFrame` pour laisser peindre le bandeau et sont verrouillés par
  `exportInFlight`.
- **Contrats DOM** : `val-intensity` / `val-scale`, jamais présents dans le HTML, sont
  retirés de `STEP_CONFIG` ; `syncStepSliderUI()` tolère un `valId` manquant.
- **Présentation** : `print.lead` nuance la promesse de supports et précise que les réglages
  de tranchage sont rappelés, pas appliqués automatiquement.
- **Filet de tests** : **111 tests** (+1) — l'aller-retour des nouveaux réglages dans
  `electron/settings.cjs` et leur repli sur les défauts.
- **Vérifications** : **111/111**, `release-check --web --i18n --strict` **26/26** (fumée
  avec aperçu rendu), packaging puis `--release` **29/29** ; empreintes des 10 variantes
  inchangées.

### v3.15.0 — Statut de validation et fiche d'usage
- **Statut d'impression par variante** : `PRINT_VALIDATION` dans `src/data/zones.js` est la
  source unique de la pastille `#model-validation`, de la fiche d'export et de la métadonnée
  `PrintValidation` du `.3MF`. Jambes / auto-massage : **testé en monobloc rigide** ; TPU,
  roulements 6901 et mode « par un proche » restent à valider. Les neuf autres variantes
  affichent « Impression non testée : à valider. ».
- **Fiche d'usage dans le `.ZIP`** : le `LISEZMOI` porte le statut, les achats externes
  (roulements 6901 si l'option est active), le mode d'emploi effectif de la variante
  (patins, contact TPU/rigide) et le rappel « Écoutez votre corps ».
- **Réglages desktop réparés** : `legsContact`, `legsBearings` et `padPockets` sont
  désormais écrits dans `settings/settings.json`. Les fonctions pures de persistance
  sortent dans `electron/settings.cjs` (testables hors Electron) ; `texture` et `splitMode`
  disparaissent du fichier.
- **Présentation** : la statistique annonçait 6 zones pour un catalogue à 5 (et « Six
  areas » en anglais) — corrigé.
- **Jambes / auto-massage** : titre, sous-titre, mode d'emploi et estimation (205 g /
  310 min) ne sont plus recopiés dans `app.js` ; ils viennent de `zones.js`. La branche de
  densité `ABS` inatteignable est retirée et l'exposant d'estimation documenté.
- **Filet de tests** : **110 tests** (+13). Nouveaux : `tests/settings.test.js` (6),
  `tests/export-archive.test.js` (4, archive `.3MF`/`.ZIP` réelle et fiche),
  `tests/export-gating.test.js` (3, verrou des trois engagements) ; la fumée du bundle
  vérifie maintenant que chaque `data-action` a un gestionnaire et que les trois cases
  existent.
- **Vérifications** : **110/110**, `release-check --web --i18n --strict` **26/26**,
  packaging puis `--release` **29/29**, fumée du bundle avec aperçu rendu.

### v3.14.0 — Moules et transport retirés
- **Décision** : les moules de rangement et le transport sont **abandonnés**. Le moule ne
  pouvait être ni refermé ni porté — la rainure de liaison, parallèle au plan de joint, ne
  retenait que le glissement latéral. Refermer aurait demandé une rainure verticale, une clé
  et un arceau-poignée dimensionné à chaque variante ; l'utilisateur a tranché.
- **Retiré** : `src/geometry/molds.js` et `tests/molds.test.js`, le bouton d'export
  « Moule de rangement .STL » (`#btn-export-mold`) et la chaîne de l'archive ZIP du moule,
  le bouton « Moule » de la barre d'affichage (`#btn-mold-preview`, action
  `toggleMoldPreview`), son groupe `mold-preview` et sa mise en cache par variante, les
  17 entrées i18n du moule dans `en.js` / `es.js` / `de.js`, et les cinq maquettes
  `docs/mockup-etui-*` (non suivies).
- **Inchangé** : exports d'outils (`.STL`, `.ZIP`, `.3MF`), géométrie des 10 variantes,
  verrou nuque, licence ; le viewport et le cadrage reviennent au seul groupe d'outils.
- **Vérifications** : **97 tests** (les 9 tests du moule ont disparu avec leur fichier),
  `release-check` vert, `src/app.js` s'importe sans erreur ; documentation en lockstep.

### v3.13.0 — Aperçu du moule dans la vue 3D
- **Bouton « Moule »** dans la barre d'affichage du viewport (`app/index.html`, action
  `toggleMoldPreview`, avec `aria-pressed`) : il pose la **moitié basse du moule à côté de la
  pièce** — même plan de pose, alignée en Z, décalée de la largeur de la pièce + 18 mm — puis
  recadre la caméra sur l'ensemble pièce + moule.
- **Groupe séparé** `mold-preview` : `collectExportUnits()` ne le voit pas, les exports
  d'outils (`.STL`, `.ZIP`, `.3MF`) sont inchangés. Géométrie **mise en cache par variante**
  (zone, mode, échelle, intensité, assemblage, contacts, jeu de filetage, empreintes) et
  **invalidée dès qu'un réglage change** : l'aperçu s'éteint plutôt que de recalculer
  ~150 000 triangles à chaque mouvement de curseur.
- **Corrections** : le moule était calculé en millimètres puis ajouté à une scène où 1 unité =
  `mmPerUnit` mm (18 mm au gabarit 100 %), il arrivait donc **18 fois trop grand** (caméra dans
  la cavité) — les positions sont désormais remises à l'échelle de la scène ; et le cadrage ne
  prenait que le groupe d'outils, laissant le moule hors du champ.
- **Vérifications** : **106 tests**, `release-check` **15/15**, fumée du bundle avec aperçu
  rendu.

### v3.12.0 — Liaison entre moules : rainure et clé séparée
- **`src/geometry/molds.js`** : `createMoldKey()` et l'option `MOLD_JOINT` (activée par
  défaut). Les deux moitiés portent une **rainure en queue d'aronde** sur leurs deux joues
  longues — 2,4 mm de profondeur, 4 mm de haut, 0,6 mm de rentrée au droit du plan de joint,
  à 3 mm du dos plat, ouverte aux deux bouts. Les moules de bord restent nus.
- **Clé de liaison séparée** : 60 mm de long, section en os de chien (2,5 mm au plan de
  joint, 3,7 mm au fond), 1,1 g. Une clé par jonction, glissée dans les rainures de deux
  moules voisins ; l'archive du moule contient désormais **3 `.STL`** (moitié basse, moitié
  haute, clé) + LISEZMOI + licence.
- **Masses** : 1 973 g pour les 20 moitiés (la rainure ajoute ≈ 29 g aux 1 944 g de la
  3.11.0), de 48 à 349 g par moitié.
- **Correction** : la rive de la rainure est subdivisée aux mêmes stations sur la joue longue
  et sur la joue d'extrémité, et les sommets confondus sont soudés **avant** le calcul
  d'orientation (`fixWinding` traitait sinon la joue d'extrémité comme un composant séparé).
  Les 20 moitiés passent de 48 arêtes ouvertes à **0**.
- **Vérifications** : **106 tests**, dont **9** sur le moule (`tests/molds.test.js`), avec la
  revalidation des 3 `.STL` de l'archive et le contrôle des cotes de la clé contre celles de
  la rainure.

### v3.11.0 — Moule de rangement : deux moitiés calculées, archive séparée
- **`src/geometry/molds.js`** : `createMoldHalves(triangles, options)` construit deux moitiés
  — bloc plein autour de l'outil, forme soustraite, coupe à mi-hauteur — marge 4 mm, jeu
  0,3 mm, paroi 0,8 mm, maillage 0,8 mm, champ de hauteur lissé (2 passes binomiales bornées
  par le dessous : la cavité ne peut que s'élargir).
- **Moitiés distinctes** : la basse porte la cavité du dessous, la haute celle du dessus ;
  réutiliser deux fois la même met le dessus de l'outil en collision sur 8 variantes sur 10,
  jusqu'à 124 mm.
- **UI et export** : bouton `#btn-export-mold` dans le dock, même verrou des 3 cases de
  sécurité, archive ZIP séparée (2 `.STL` + LISEZMOI + licence), `buildMoldExportData()`
  exporté pour les tests. Masses : 46 à 347 g par moitié, ≈ 1 944 g pour les 20 moitiés.
- **Vérifications** : **104 tests**, dont 7 dans `tests/molds.test.js` (moitiés fermées et
  manifold, plan de joint partagé, `intrusion = 0`, empreintes figées, archive relue).

### Licence des modèles : CC BY 4.0 (01/12)
- Modèles exportés passés de **CC BY-NC-SA 4.0** à **CC BY 4.0** (licence 3.11.0) :
  partage, modification et vente autorisés, attribution obligatoire.
- `LICENSE-MODELS.md` (4 langues), `LICENSE`, `src/license/models.js`, interface,
  exports (`.ZIP`, `.3MF`, `.STL`), tests et `release-check` alignés.
- Les fichiers exportés ou distribués avant le 01/12 restent sous les termes NC : une
  licence Creative Commons est irrévocable.

### v3.10.1 - Mode jour : boutons STL et badges d'étape lisibles
- **Bouton « Télécharger le fichier .STL »** (modale des paramètres d’impression) : la règle
  de recolor des fonds de marque du thème jour capturait `[class*=" dark:bg-brand-"]` et
  repeignait en clair les éléments `bg-slate-900 dark:bg-brand-600` — texte blanc sur
  `#e8ebed`, **1,2:1**. Les variantes `dark:` ne sont plus prises en compte que par la règle
  `html.dark` : fond graphite conservé, **17,8:1**.
- **Badges d’étape** (1, 2, 3, 5) : `#a94f3b` → `#a34a36` sur `#f2e3dd`, **4,34:1 → 4,68:1**
  (AA 4,5:1 pour 12 px gras).
- **Vérifications** : 97 tests ; audit de contraste Electron sur **14 états × 2 thèmes**
  (5 zones, self/proche, monobloc/vissé, vue Concept, 5 modales) : **0 échec**, minimum
  4,68:1 de jour, 4,73:1 de nuit ; `release-check --release --web --i18n --strict` **29/29**.
- **Licence** : bascule MIT consignée dans `CHANGELOG.md`, `src/changelog.js` et
  `RELEASE_NOTES.md` (dette soldée).

### v3.10.0 — Récapitulatif de sortie dans le dock d’export
- Le **dock d’export** affiche ce que le fichier va contenir, sur deux lignes sous les boutons :
  nombre de pièces, assemblage, matières et estimation (`3 pièces · 2 moitiés à coller` /
  `PLA+ + TPU 95A · ~64g • 1h55`).
- Le nombre vient des **unités réellement exportées** (`collectExportUnits`) : un modèle coupé
  annonce ses moitiés **et** les goupilles qui les alignent. La mise à jour est différée de
  120 ms après chaque reconstruction et annoncée aux lecteurs d’écran (`aria-live`).
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **29/29** ;
  balayage des 10 variantes zone × mode dans le bundle (3 à 8 pièces, « 2 moitiés à coller »
  sur les 8 modèles coupés).

### v3.9.4 — Mentions lisibles et colonnes rééquilibrées
- **Mentions & sécurité à 15 px / 1,5** (contre 10,5 px / 1,14) : les trois engagements se lisent
  d’un trait avant l’export.
- **Échelle de lecture unique** — marque 24, section 18, libellé 15/600, courant 15/1,5,
  secondaire 14, légende 12, valeurs techniques 13 monospace. Plus rien sous 12 px, modales
  comprises.
- **Colonnes dès 1600 px** : 360 / centre flexible / 480, gouttière 16 px ; répartition
  intermédiaire conservée entre 1250 et 1600 px, empilement inchangé en dessous.
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **29/29** ;
  mesures à 1920×1080 (colonnes 360 / 981 / 480, aucun défilement de page, exports visibles,
  aperçu 714 px, zéro texte < 12 px) et à 1440, 1366, 1024, 768.

### v3.9.3 — Échelle d’interface et précautions en flux
- **Échelle unique** : texte, espacements, icônes et contrôles suivent la largeur (1× à 1440,
  1,5× dès 2040). En 1920×1080 : texte ≥ 14 px, zones 50 px, exports 69 px.
- **Coque en trois rangées** au-delà de 1120 px : ouvrir les précautions réduit la rangée de
  travail d’environ 150 px au lieu de la recouvrir ; sous 1120 px, panneau en fin de page.
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **28/28** ;
  mesures à 1024, 1280, 1440, 1920 et 2560 sans débordement horizontal ni texte coupé.

### v3.9.2 — Texte fluide et précautions toujours visibles
- **Typographie** : échelle dédiée à la largeur (0 px jusqu’à 1440, +6 px à 1920, plafond) ;
  le plus petit texte passe de 10 à 16 px en 1920×1080, sans toucher aux espacements `rem`.
- **Pied de page** : « Précautions importantes & Limites d’usage » est fixé 8 px au-dessus du
  bord, replié par défaut ; ouvert, il remonte et défile dans son panneau (48 vh au plus).
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **28/28** ;
  mesures à 1024, 1280, 1440, 1920 et 2560 de large, sans débordement horizontal, barre sans
  recouvrement avec l’export même page défilée au bas.

### v3.9.1 — Mise en page adaptative : plus de texte coupé
- **Hauteur respectée** : au-dessus de 1120 px, aucun défilement interne dans le rail de
  configuration ni dans la colonne de confirmation ; plus aucun texte coupé à 1440×900 et
  1280×800, engagements et exports visibles.
- **Un seul défilement** sous 1120 px : la page défile, les colonnes s'empilent sous 900 px et
  l'en-tête se replie sans débordement horizontal (vérifié jusqu'à 390 px).
- **Sections repliables** : guide d'usage, options de fabrication, détails d'impression,
  précautions — la barre « Précautions importantes & Limites d'usage » reste en bas de page.
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **28/28** ;
  mesures à 1440×900, 1280×800, 1100×800, 1024×700, 900×800, 760×900 et 390×844 sans
  débordement horizontal ; contraste reconstaté à 99 nœuds par thème, sections ouvertes.
- **Reste ouvert** : recette manuelle des 10 variantes sur le livrable ; en dessous de 1120 px
  l'export demande un défilement de page (assumé, la barre de sécurité reste en tête).

### v3.9.0 — Interface atelier : trois colonnes, graphite et terre cuite
- **Studio** : trois colonnes définir / inspecter / confirmer ; les trois engagements et les
  exports restent visibles sans défiler, le viewport occupe le centre.
- **Palette** : neutres graphite et accent terre cuite pour le TPU ; l'ambre reste seul sur la
  sécurité, les limites d'usage et le verrou d'export ; thèmes clair et sombre alignés.
- **Données** : couleur de filament par défaut passée au graphite, ancienne valeur sauge migrée
  à la lecture des réglages ; 126 IDs et `data-action` préservés.
- **Vérifications** : 97 tests ; `release-check --release --web --i18n --strict` **28/28** ;
  audit final **12/12** ; audit de contraste WCAG (877 nœuds par thème, aucune paire sous 4,5:1).

### v3.8.3 — Licences tierces : police Inter et composants documentés
- **`THIRD_PARTY.md`** : three.js, Electron, Vite, Tailwind CSS et police Inter (licence,
  titulaire, source) ; outils de construction non redistribués listés à part.
- **`public/fonts/OFL.txt`** : texte OFL 1.1 de la police Inter, livré dans `resources/`
  de l'application (`extraResources`), à la racine de `release/` et dans `dist/fonts/`.
- **Vérifications** : `release-check` exige désormais `THIRD_PARTY.md` et `OFL.txt` à la
  racine de `release/` ; 97 tests.

### v3.8.2 — Axe des jambes : tête à fond plat
- **Axe** : la tête démarrait par un amorçage en entonnoir (r 0,1 → 0,444 sur 0,5 mm) ; la
  collerette se retrouvait en surplomb au-dessus du plateau alors que la pièce ne reposait
  que sur un plot de Ø3,6 mm. Tête **plate dès la première couche** (Ø16).
- **Vérifications** : 97 tests ; surplomb de l'axe exporté **0 mm²** au-delà de 45° hors
  plan de pose.
- **Recette slicer (30/11)** : cadre et axe contrôlés dans PrusaSlicer — dessous posé,
  aucun surplomb résiduel, alésages débouchants.

### v3.8.1 — Cadre jambes : posé sur le plateau, alésages débouchants
- **Pose** : les calottes d'extrémité n'étaient pas rabattues sur le plan de pose ; le cadre
  reposait sur deux pointes et le fond plat flottait 1,8 mm au-dessus du plateau, d'où un
  surplomb continu. Calottes rabattues, bras remis à hauteur constante.
- **Section** : traverse et bras en `flatBedY` — fond plat, parois verticales, chanfrein
  3 mm, sommet arrondi — au lieu d'un cercle rogné aux flancs évasés.
- **Palier** : le bras finissait sur l'axe et remplissait l'alésage. `buildLegEyeGeometry`
  construit un tourillon foré au contour du bras, alésage **Ø12,4 traversant**.
- **Vérifications** : 97 tests (dont « aucune matière dans l'alésage »), 75 mm² de surplomb
  au-delà de 45° sur le STL exporté.

### v3.8.0 — Cinq zones : avant-bras retiré, cadre à fond plat
- **Zone Avant-bras & Poignets retirée** (option 3) : **5 zones × 2 modes, 10 variantes** ;
  présentation, catalogue, `VALID_ZONES`, tests et documentation suivent.
- **Jambes** : libellés « Monobloc » / « TPU » ; cadre à **fond plat** (bras, traverse,
  paliers) pour supprimer le remplissage de surplomb du slicer ; pied de poignée en cône 42°.
- **Vérifications** : 96 tests, `release-check --web --i18n --strict`, fumée Electron.

### v3.7.1 — Jambes : Monobloc en premier, poignée auto-portante
- **Points d'appui** : « Monobloc (rigide) » en premier et par défaut, « TPU souple » en second, comme les autres zones.
- **Pied de poignée** : le disque en surplomb au-dessus de la traverse (r 0,55 → 0,98)
  est remplacé par un cône à 42°. Le cadre s'imprime sans support ; les zones bleues
  du slicer sur les bras sont du **remplissage de surplomb interne**, pas du support.
- **Vérifications** : 100 tests, `release-check --web --i18n --strict`, fumée Electron.

### v3.7.0 — Modèles et options : retrait du pré-slicer
- **Retiré** : taille du plateau, contrôle de débordement, rapport et badge d'alerte,
  modale « Taille du plateau », placement des pièces dans l'aperçu et le `.3MF`,
  module `src/export/plate.js` et tests `plate.test.js` / `plate-preview.test.js`.
  Le `.3MF` contient les objets à l'origine ; le slicer les arrange. Le STL simple
  n'est proposé que pour une seule pièce.
- **Corrigé** : jambes / poignée pistolet — les bras du cadre passaient dans les
  extrémités du tambour. Bras et paliers écartés à ±3,78, axe allongé ; le tambour
  tourne sans traverser le cadre.
- **Vérifications** : 100 tests, `release-check --web --i18n --strict`, fumée Electron.

### v3.6.2 — Points d'appui : vocabulaire aligné
- Jambes / auto-massage : section **« Points d'appui »**, boutons **« TPU souple » /
  « Monobloc (rigide) »**, badge **« Tambour TPU » / « Tambour rigide »**. Le kit reste
  imprimé en 4 pièces ; aucune géométrie, cote ou export ne change.
- **Vérifications** : 115 tests, `release-check --web --i18n --strict`, fumée Electron.

### v3.6.1 — Vue éclatée : tambour à côté du cadre
- En vue éclatée, le tambour se translate **devant le cadre** (X) au lieu de monter
  au-dessus ; l'axe et le capuchon restent sur leur sortie axiale (Z). Aucun
  maillage, aucune cote d'impression ni export ne change.
- **Vérifications** : 115 tests, `release-check --web --i18n --strict`, fumée Electron.

### v3.6.0 — Jambes : poignée pistolet, contact TPU/rigide, roulements 6901
- **B seulement** : après la comparaison A/B, le prototype B (poignée pistolet) est
  retenu ; le bâton A et son sélecteur sont retirés. Le kit reste cadre + tambour +
  axe + capuchon (4 pièces), tambour libre sur axe Ø 12.
- **Contact TPU ou rigide** : TPU 95A (jeu radial 0,25 mm) ou PETG/PLA (0,35 mm),
  mémorisé dans les réglages. Le tambour TPU reste la version souple de référence.
- **Roulements 6901** (12 × 24 × 6 mm) en option sur le tambour rigide : deux
  chambrages Ø 23,9 × 6,2 mm aux extrémités, sans pièce imprimée en plus. Les
  roulements s'achètent ; l'export ne les crée pas. Le TPU est exclu (la bague
  extérieure fluerait).
- **Vue éclatée par pièce** : tambour levé, axe et capuchon sortis ; l'export reste
  assemblé (poses d'usage enregistrées avant l'éclatement).
- **Vérifications** : 115 tests (dont le chambrage mesuré et l'invariance de
  l'export), `release-check --web --i18n --strict`, fumée Electron ; `legs/partner`
  inchangée (empreinte `3a356f6ec2e03a38`).

### v3.5.9 — Repli d'aperçu honnête et contrôle de fumée du bundle
- **Repli classé** : `isWebGLContextError()` distingue le refus de contexte WebGL d'une
  erreur applicative ; une erreur applicative affiche « L'aperçu n'a pas pu démarrer ; les
  détails sont dans la console » et le panneau `#viewport-fallback` porte un texte neutre
  (la cause précise reste dans le toast). C'est ce message trompeur qui avait masqué la
  régression 3.5.7.
- **`window.__ergosculptPreviewError`** expose l'échec applicatif au contrôle de fumée.
- **`scripts/smoke-bundle.cjs`** charge `dist/app/index.html` dans Electron et échoue sur
  toute `ReferenceError`/`TypeError`, sur un repli affiché alors que WebGL est disponible,
  ou sur un échec applicatif signalé ; SKIP (jamais échec) sans WebGL sur la machine.
  Intégré à `release-check` (« Fumée du bundle », `--no-smoke` pour le sauter).
- **Contrôle négatif** : `ReferenceError` injecté dans `rebuild3DModel()` → FAIL code 1 ;
  retiré → OK. `node --test` ne lançait pas l'interface : la 3.5.7 passait 104/104.

### v3.5.8 — Aperçu 3D réparé (régression de la 3.5.7)
- **Cause** : la 3.5.7 a déclaré `plateFitTimer` dans `src/export/units.js` alors que
  `src/app.js` (anti-rebond du contrôle de plateau, appelé depuis `rebuild3DModel()`) le lit.
  En module ES strict, la lecture d'un identifiant non déclaré lève
  `ReferenceError: plateFitTimer is not defined` ; l'exception tombait dans le `catch` réservé
  à WebGL et affichait « Aperçu 3D indisponible » **sur toutes les machines**.
- **Correctif** : déclaration remise dans `src/app.js` avec l'état de scène, doublon mort
  retiré de `src/export/units.js`. Aucun maillage, aucune cote, aucun export ne change.
- **Ombres** : `renderer.shadowMap.type` passe de `PCFSoftShadowMap` (retiré de three r187,
  avertissement console) à `PCFShadowMap`. Rendu d'ombre très légèrement moins doux, exports
  inchangés.
- **Vérification** : build de production chargé dans Electron (`probe` CDP) — `#viewport-fallback`
  masqué, canvas présent, cotes calculées, aucune erreur console ; le même test reproduisait
  l'erreur avant correctif.

### v3.5.7 — Entretien : code mort retiré, outillage Node 26 (aucun changement visible)
- **14 imports jamais utilisés** retirés (`app.js`, `geometry/variants.js`, `export/zip-pipeline.js`) ;
  bornes de triangles accumulées par `makeBounds()`/`addTriTo()` (`src/export/units.js`) au lieu
  d'une boucle recopiée ; slug de zone des archives nommé (`zoneNameSlug`, distinct de `fileSlug()`
  qui traduit) ; jeu de plateau pris dans `DEFAULT_UNIT_GAP_MM`.
- **Équivalence vérifiée** : 24 combinaisons zone × mode × assemblage, **1 512 640 triangles**
  comparés sommet par sommet et bornes identiques. **104 tests** au vert.
- **Outillage** : `release-check` lit aussi le résumé du lanceur `spec` (Node 26) ; `engines.node`
  = `>=26 <27` ; **3 empreintes recalées** après la montée V8 (écart reproduit sur un dépôt propre
  au commit `6171ac1` : pas une régression géométrique).

### v3.5.6 — Le pipeline d'export sort de `app.js` (aucun changement visible)
- Collecte des pièces → `src/export/units.js`, contrôle de maillage → `validation.js`,
  assemblage `.3MF` → `pipeline.js`, archive `.ZIP` des `.STL` séparés → `zip-pipeline.js`.
  Il ne reste dans `app.js` que le déclenchement du téléchargement. `app.js` : 3 535 → **3 231** lignes.
- Vérifié par **24 digestes d'unités**, **6 archives `.3MF`** et **4 archives `.ZIP`**
  identiques au bit près ; **104 tests** au vert.

### v3.5.5 — Intérieur : `app.js` dégraissé (aucun changement visible)
- Les **12 variantes** sortent dans `src/geometry/variants.js` (`VARIANTS['zone/mode']`) ;
  `rebuild3DModel()` ne garde que l'aiguillage et l'épilogue. `app.js` : 4 920 → **3 535** lignes.
- Builders purs (ni `state`, ni `document`, ni `window`) : matériaux et outils par contexte.
- Vérifié par **127 empreintes** avant/après (combos × assemblage × intensité × échelle,
  empreintes antidérapantes et vue éclatée) : 0 différence. 12 états en navigateur, 0 erreur.

### v3.5.4 — Pose plateau fidèle et `app.js` dégraissé
- **Pose « plateau » de l'aperçu** alignée sur le planificateur d'export : elle rangeait sur
  ses propres constantes (12,96 mm d'écartement, rangées de 243 mm) et dépassait la largeur
  utile (237,5 mm mesurés pour 225 mm). Elle appelle désormais `packUnitsOnPlate()` comme
  le `.3MF`.
- **Découpage interne** (B32, sans effet sur la géométrie) : `addPart()` pour les 16 poses,
  profils de pièces → `src/geometry/profiles.js`, filetage mâle → `appendThreadedStudRings()`.
  Les 12 empreintes sont **identiques au bit près**.
- **101 tests** (98 avant) : `tests/plate-preview.test.js` contrôle chevauchement et largeur
  utile de la pose plateau.

### v3.5.3 — Export vissé réparé et modèle sans WebGL
- **Recette des 12 variantes** (`tests/variant-smoke.test.js`) : `buildVariantScene()`
  rejoue le vrai `rebuild3DModel()` **sans navigateur ni WebGL**, en monobloc et en vissé,
  avec une empreinte figée par combinaison. 74 → **98 tests**.
- Elle a révélé un **défaut d'export** : en vissé, *Épaules / Auto-massage*,
  *Nuque / Par un proche* et *Avant-bras / Par un proche* portaient des triangles d'aire
  nulle sur la face de joint des parties taraudées, donc `.STL` / `.3MF` refusés.
  Correctif : `separateJointFacePoints()` écarte de 0,002 mm les sommets confondus
  **dans le plan de joint** ; surface et plan de collage inchangés.
- **Modèle indépendant du renderer** : `ensureModelGraph()` crée scène logique, matériaux
  et `toolGroup` avant `WebGLRenderer`. Contexte refusé → `#viewport-fallback` remplace
  l'aperçu, le réglage et l'export continuent.
- Message d'erreur corrigé (il parlait de « connexion Internet ») en FR/EN/ES/DE.

### v3.5.2 — Licence freeware explicite
- `LICENSE` : usage **gratuit** (personnel et professionnel), exécutable officiel
  **redistribuable à l'identique** avec son fichier de licence, **code source non
  licencié** (ni réutilisation, ni version modifiée, ni revente).
- Les **modèles générés** restent sous **CC BY-NC-SA 4.0** (usage non commercial).
- README, architecture, état de session et portfolio alignés ; aucun changement de
  géométrie, d'export ni d'interface.

### v3.1.0 — Licence des modèles (CC BY-NC-SA 4.0)
- Modèles exportés (`.STL`, `.3MF`, impressions) sous **CC BY-NC-SA 4.0** : partage et
  modification non commerciale, attribution, partage à l'identique.
- **Vente réservée à l'auteur** ; autorisations commerciales séparées possibles.
- Source unique **`src/license/models.js`** (4 langues) : interface, `.ZIP`
  (`LICENCE.txt`), `.3MF` (`Designer` / `Copyright` / `License Terms` +
  `Metadata/LICENSE.txt`) et en-tête `.STL`.
- Code applicatif sous licence **freeware explicite** : **`LICENSE`** (usage gratuit,
  exécutable redistribuable à l'identique, code source non licencié) ; licence des
  modèles : **`LICENSE-MODELS.md`**.

### v3.1.1 — Licence visible + notes fusionnées
- Pastille `CC BY-NC-SA` dans l'en-tête, ligne de licence dans les modales `.STL` / `.3MF`,
  encadré sous les boutons d'export ; modale accessible (focus piégé, `Échap`).
- Les **notes de version** sont fusionnées dans **`RELEASE_NOTES.md`** (sections
  `## v<semver>`, plus récente en tête ; 38 sections aujourd'hui).
  Plus aucun `RELEASE_NOTES_v*.md`.
- `release-check`, `audit-final`, `clean-release`, README, AGENTS, plans alignés.

### v3.2.0 — Nuque : TPU obligatoire et mode d'emploi
- **Retour d'impression** : les 4 logements de patins et le pont de 12,6 mm sont
  **conformes**.
- **Nausées** constatées avec l'appui rigide : le berceau sous-occipital
  (`neck` / `self`) est le **seul modèle sans option monobloc**. `isScrewOnlyModel()`
  (`src/data/zones.js`) + `enforceAssemblyMode()` (`src/app.js`) forcent les **embouts TPU
  vissés** ; le sélecteur est masqué, remplacé par « Contact souple obligatoire ».
  Le choix précédent est restauré en quittant le modèle.
- **Deux modes d'emploi** selon l'option empreintes : sol dur et lisse avec patins, tapis
  ou serviette sans patins ; arrêt immédiat en cas de vertige, nausée ou douleur.
- Précaution générale **« Écoutez votre corps »** ajoutée.
- Tests dédiés : `tests/neck.test.js` (3 tests).

### v3.3.0 — Texture retirée (lisse uniquement)
- Curseur **Texture de surface** et crans `Lisse` / `Texturée` **supprimés** : la texture
  imprimée n'était pas viable.
- Géométrie **toujours lisse** : ondulations retirées du tube, des embouts TPU et des
  manchons ; cannelures et nervure dorsale conservées.
- Ancien réglage `texture` ignoré ; clés i18n mortes supprimées ; test de non-régression
  `tests/texture-removed.test.js`.

### Documentation et hébergement
- **`docs/archive/truenas/`** (archivé) : compose nginx + `nginx.conf` + procédure,
  chemins `/mnt/tank/AppData/ErgoSculpt3D`, port `8088`, réseau local sans TLS.
- **`docs/backlog.md`** : P0 → P3, états prêt/bloqué, efforts, ordre recommandé.
- **`docs/runbook.md`** : publication, vérification de livraison, rollback exe,
  incidents typiques.
- `roadmap.md` remis à jour (v3.2.0, phase 7 recadrée, section 9 licence/dépôt/hébergement).

### v3.5.1 — Langue du navigateur et deux versions en vitrine
- **Langue au premier lancement** : `navigator.languages` décide (FR/EN/ES/DE, repli FR) ;
  seul un choix enregistré la précède. `tests/locale.test.js` verrouille l'ordre de priorité.
- **Clé de langue partagée** entre la présentation et l'application (`ergosculpt.locale`) :
  choisir EN sur le site ouvre l'app en anglais.
- Présentation : section **« Deux façons de l'utiliser »** — navigateur (aucune installation)
  vs application Windows portable (hors-ligne, Linux annoncé) ; téléchargement « bientôt ».

### v3.5.0 — Page de présentation, application sous `/app/`
- **`/`** : présentation statique (FR/EN/ES/DE, choix mémorisé) — promesse, 3 étapes, 6 zones,
  réglages d'impression, sécurité, licence.
- **`/app/`** : l'application, inchangée ; l'exe Electron charge `dist/app/index.html`.
- Deux entrées Vite ; `release-check --web` et `check-lan` (19 contrôles) couvrent les deux
  pages ; `clean-release` ne copie plus `deploy/` (archive TrueNAS depuis la 3.17.2).
- Téléchargement Windows de la présentation **masqué** tant que l'exe n'est pas hébergé.

### Dette technique — three 0.187 (livré en 3.4.0)
- **`three` 0.128 → 0.187** : imports nommés dans `src/app.js`, `src/geometry/*` et les
  tests ; garde `typeof THREE` remplacée par un `try/catch` autour de `initThree()`.
- **Étalonnage visuel** : `toneMappingExposure` 1,08 → 4. La gestion des couleurs sRGB et
  l'éclairage physique rendaient la scène plus sombre ; captures avant/après à l'appui
  (luminance de l'objet 147 → 150, saturation accentuée, aucun pixel saturé), thèmes clair
  et sombre vérifiés.
- **Bundle** : tree-shaking réel mais gain marginal (`WebGLRenderer` tire l'essentiel) ; les
  polices ont été réduites aux 5 woff2 latin (270 → 118 Ko). Total 1,26 → **1,12 Mo**.
- **Chaîne de build** : Vite 6 → **8** (Rolldown, `manualChunks` en prédicat) et Tailwind
  CSS 3 → **4** (`@theme`, `@source`, `autoprefixer` retiré) ; rendu vérifié clair/sombre.

---

## 3. Décisions à ne pas rouvrir sans raison

| Sujet | Décision |
| --- | --- |
| Licence des modèles | **CC BY 4.0** depuis le 01/12 (licence 3.11.0), après CC BY-NC-SA 4.0 jusqu'à la 3.10.1 : partage, modification et vente autorisés, attribution obligatoire. Auteur crédité « ErgoSculpt 3D », **aucune URL** pour l'instant. |
| Licence du code | **MIT** (`LICENSE`) : usage, modification et redistribution autorisés, y compris commercialement, avec conservation de la mention de copyright et du texte de la licence. Remplace le freeware explicite de la v3.5.2. |
| Calibration plateau / pré-slicer | **Retirés** (v3.5.2 pour la calibration, **v3.7.0** pour le pré-slicer) : l'app ne saisit ni taille de plateau, ni placement, ni débordement ; le slicer arrange, oriente, ajoute les supports et vérifie « ça rentre ». La morphologie par photo reste sans méthode fiable ni cadre de confidentialité. |
| Nuque auto-massage | **Pas de monobloc**, uniquement embouts TPU vissés (retour nausées). |
| Texture de surface | **Lisse uniquement** : le réglage et la texture imprimée sont supprimés (v3.3.0). |
| Notes de version | **Un seul fichier** `RELEASE_NOTES.md`, nouvelle section en tête. |
| Langues UI | FR source, EN/ES/DE ; historique et docs restent en français. |
| Exports | Toujours en **millimètres** ; `in` = affichage seulement. |
| Modales | `role="dialog"`, focus piégé, `Échap` rend le focus ; jamais d'`alert()`/`confirm()`. |
| Hébergement | Site portfolio **hollowcompass.dev** (hors dépôt) ; GitHub = code + release. TrueNAS abandonné, `docs/archive/truenas/` conservé comme archive. |
| Structure du site | **`/` = présentation**, **`/app/` = application** ; l'exe ouvre directement l'application. |
| Bundle | CSP stricte, zéro `on*=`, zéro requête réseau hors licence/don (liens statiques). |
| Moule de rangement | **Retiré en 3.14.0** : le moule ne pouvait être ni refermé ni porté — la rainure de liaison, parallèle au plan de joint, n'empêchait que le glissement latéral, et le refermer aurait demandé une rainure verticale, une clé et un arceau-poignée par variante. |

---

## 4. Ce qui reste ouvert

### P0 — actionnable tout de suite
- **Recette jambes 3.7.1** : le **kit monobloc rigide a été imprimé le 3 décembre 2026** — c'est ce que déclare le statut `legs/self`. Restent à essayer : **contact TPU**, **roulements 6901** (mise en place et jeu axial) et **jambes / par un proche** ; vérifier à chaque essai le jeu du tambour sur l'axe Ø 12 et l'absence de contact avec les bras du cadre, puis mettre `PRINT_VALIDATION` à jour dans `src/data/zones.js`.
- **Retest nuque 3.5.3** (TPU + surface lisse) : **bloqué**, aucun filament TPU en stock ; prévoir un échantillon avant toute session de 1–2 min.
- **Recette manuelle** : [`docs/archive/recette-manuelle-3.5.4.md`](./archive/recette-manuelle-3.5.4.md) — navigateur vérifié le 29/11 (12 variantes, verrou nuque, pose plateau 220 mm, exports vissés) ; restent le repli WebGL en navigateur de bureau, l'impression, le slicer, le LAN et Lighthouse hébergé.
- **Hébergement** : page publiée sur `hollowcompass.dev` ; HSTS et `security.txt` ne sont plus suivis (retirés du backlog le 11/12).
- **URL de don** → `DONATION_URL` dans `src/ui/dialogs.js` active le bouton de don ; le libellé « Soutenir via Ko-fi » et le texte de la modal suivent dans la même livraison. Lien fourni : `https://ko-fi.com/hollowcompassdev` (11/12).

### P1 — publication
- Hébergeur : HSTS + `security.txt` (TLS, 301, mentions légales et absence de traqueur déjà vérifiés sur `hollowcompass.dev`).
- Firefox bureau et Safari (non testables ici : WebGL headless / Windows).

### Dette technique
- ~~Bascule MIT hors notes de version~~ : consignée en **3.10.1** dans `CHANGELOG.md`,
  `src/changelog.js` et `RELEASE_NOTES.md`, et dans le tableau §1 de ce fichier.
- ~~Migration `three` 0.128 → r18x~~ : faite (0.187) et livrée en 3.4.0.
- Budget bundle : tree-shaking puis polices réduites (polices 118 Ko) ; total **1,27 Mo** avec la page de présentation, cible 800 Ko abandonnée.
- Lighthouse : accessibilité / bonnes pratiques / SEO à 1,0. Performance mesurée le
  29/11 (Lighthouse 12.8, Edge headless, mobile simulé, serveur local) : présentation
  **99**, application **64** (LCP 3,7 s, CLS 0,33, TBT 0, 398 Ko) ; à revérifier en
  conditions réelles après hébergement.
- Page `/app/` : LCP 3,7 s et CLS 0,33 en mobile simulé, dominés par le CSS bloquant
  et le chunk `three` — optimisable (préchargement CSS, réservation du canevas), non
  bloquant pour la publication.
- Runbook incident/rollback : rédigé ([`runbook.md`](./runbook.md)).
- Parité des traductions de la présentation (B30) et du changelog applicatif
  `CHANGELOG.md` ↔ `src/changelog.js` (B31) : **figées dans `release-check`** —
  `i18n présentation` (76 clés × EN/ES/DE) et `Changelog applicatif ↔ CHANGELOG`
  (77 versions).
- **Découpage de `src/app.js`** (B32, clos en 3.5.6) : le moteur est sorti
  (`src/geometry/*`, `src/export/*`, `src/data`, `src/i18n`, `src/license`), aucune
  géométrie de pièce n'est construite à la main dans `app.js`, et le bundle est déjà
  séparé par Vite (`main-*` / `app-*` / `three-*`). La dette restante est **interne** :
  la synchro UI (contrôles, vues, modales) autour de l'état unique. Aucune classe dans
  `src/` et aucune à ajouter : `state` unique + `UI_ACTIONS` conviennent. Le **prérequis
  est levé** en 3.5.3 (recette des 12 combinaisons, empreintes figées) : le découpage peut
  avancer sans filet manquant. **Complément du 15 décembre 2026** : `app.js` réduit à
  333 lignes ; scène/modèle/synchro UI/état/exports/styles/scripts/tests découpés en modules
  dédiés (voir §2 et `architecture.md`) ; seuls `generate-codemap.cjs` (moteur partagé
  parent) et les données pures restent volontairement d'un seul tenant.

### Produit (P2/P3)
Body map, assistant 3 questions, gravure, lestage/thermo, PWA,
Liberapay/Stripe, Click & Print, B2B, SEO multilingue. Détail et critères
dans [`backlog.md`](./backlog.md).

---

## 5. Reprendre le travail

1. Lire **`AGENTS.md`** (règles du dépôt), puis **ce fichier** et **`docs/backlog.md`**.
2. Pour le code, ouvrir **`codemap.md`** (ancres `fichier:ligne`) — le régénérer après
   toute modification structurelle : `node scripts/generate-codemap.cjs`.
3. Commandes (`npm.cmd run <script>` ou équivalent Node direct — npm 12.2.3 ; jamais `npm.ps1`, bloqué par la politique PowerShell) :

```bash
npm.cmd run test        # = node --test
npm.cmd run build       # = node node_modules/vite/bin/vite.js build
npm.cmd run lint
node scripts/release-check.cjs --i18n --strict
node node_modules/electron-builder/out/cli/cli.js --win portable
node scripts/clean-release.cjs
node scripts/release-check.cjs --release --i18n --strict
node scripts/audit-final.cjs
```

### Ordre d'une release (appris à la v3.1.x / v3.2.0)
1. Bump lockstep : `package.json`, `package-lock.json`, `src/changelog.js`,
   `CHANGELOG.md`, **section en tête de `RELEASE_NOTES.md`**, `<title>` de
   `app/index.html`, README.
2. `vite build`, puis `release-check --i18n --strict`.
3. Packaging, `clean-release`, puis `release-check --release --i18n --strict`.
4. Commit de release + tag annoté.
5. `audit-final` : il réécrit son rapport → régénérer `codemap.md`, commiter le rapport,
   relancer l'audit ; répéter jusqu'à stabilité (les compteurs s'auto-incluent).
6. Si le rapport d'audit a changé après le packaging : relancer `clean-release` pour
   rafraîchir `release/documentation/`.

### Pièges connus
- Le `catch` autour de `initThree()` ne distingue pas WebGL d'une autre erreur : toute
  exception survenue dans la construction de l'aperçu s'affiche comme « WebGL refusé »
  (régression 3.5.7, `ReferenceError` sur un identifiant déplacé). Depuis 3.5.9 le repli
  est classé par `isWebGLContextError()` et le contrôle de fumée refuse ce cas ; en cas de
  doute, lire la console avant de croire le message. Même classe de défaut pour les
  constantes du plateau (`platePreviewUnits`, `PLATE_MIN_MM`/`PLATE_MAX_MM`) qui ont causé
  des régressions jusqu'à la 3.6.2 ; le pré-slicer est **retiré en 3.7.0** (plus de
  plateau, plus de `plateFitTimer`, plus de `platePreviewUnits`).
- `release-check` lance Electron pour la « Fumée du bundle » : sur une machine sans WebGL
  c'est un avertissement (SKIP), pas un échec ; `--no-smoke` le saute.
- Le hook `pre-commit` refuse un `codemap.md` périmé : régénérer, jamais `--no-verify`.
- Empreintes de `tests/variant-smoke.test.js` : sensibles à la version majeure de Node (V8
  `Math.sin`/`Math.cos`, hachage des float32 bruts). Recalées sous **Node 26.13.1** ; en cas
  d'écart, rejouer sur un worktree propre au commit précédent avant de conclure à une régression.
- `release-check` exige `RELEASE_NOTES.md` à la racine avec `## v<version>` et **aucun**
  fichier `RELEASE_NOTES_v*.md`.
- Écritures de fichiers sous PowerShell : éviter `Get-Content`/`Set-Content` (BOM, accents).
- `audit-final` est en lecture seule hors son rapport ; ne pas le lancer en boucle sans
  régénérer le codemap.
- Le README est copié dans `release/` : ne pas y mettre de liens vers `docs/`.

---

## 6. Fichiers clés

| Fichier | Rôle |
| --- | --- |
| `src/app.js` | orchestration : points d'entrée, `UI_ACTIONS`, verrou nuque, `DOMContentLoaded` |
| `src/scene/{context,viewport,model-graph}.js` | état Three.js partagé, scène/viewport, reconstruction des 10 variantes |
| `src/ui/{sync,theme,safety,toast,dialogs,slicer}.js` | synchro UI, thème, sécurité, toasts, modales, slicer |
| `src/state/{store,persistence,selectors}.js` | `state`, sélecteurs, persistance portable |
| `src/styles/*` | base, tokens, composants, responsive, échelle UI |
| `scripts/checks/*.cjs` | contrôles de `release-check` (versions, fichiers, i18n, licence, release, deps, tests) |
| `src/data/zones.js` | 5 zones × 2 modes, instructions (2 variantes nuque), `isScrewOnlyModel()` |
| `src/license/models.js` | licence CC BY 4.0, attribution, métadonnées 3MF, en-tête STL |
| `src/geometry/*` | géométrie pure (aucun `state`/`document`), variantes par zone, sections du tube |
| `src/export/*` | validation, STL, 3MF (objets à l'origine), ZIP, assembly, downloads, archive-data, self-intersection |
| `src/i18n/{en,es,de}.js` | dictionnaires (clé = texte français exact) |
| `tests/license.test.js`, `tests/neck.test.js`, `tests/texture-removed.test.js` | garde-fous licence, nuque et texture |
| `docs/archive/truenas/` | archive de l'hébergement TrueNAS abandonné |
| `docs/backlog.md`, `docs/roadmap.md`, `docs/architecture.md` | pilotage, historique, invariants |

---

## 7. Limites assumées

- Safari non testable sous Windows ; Firefox headless sans WebGL (tester en bureau).
- Lighthouse performance : mesuré le 29/11 (99 / 64, serveur local, mobile simulé) ; à
  revérifier en conditions réelles après hébergement.
- Licence : texte rédigé sans juriste ; l'auteur conserve les droits commerciaux.
- Le retour « nausées » ne vaut pas avis médical : en cas de gêne persistante, arrêter.
