# ErgoSculpt 3D — Agent notes

## Read this first: `codemap.md`
`codemap.md` is the navigation index for audits: task → `file:line` anchors, `src/app.js` section map, the 10 zone×mode variant builders (`src/geometry/variants.js`), the DOM id contract and the export validation chain. **Read it instead of grepping/exploring the repo.** Regenerate it after any change to code or docs (the map counts files and lines):
- `node scripts/generate-codemap.cjs` — rewrites `codemap.md` from the sources (fast, deterministic, no dependency). Line numbers and anchors are re-located on every run, so the map cannot silently drift.

## Git

- **Remote** `origin` → `git@github.com:hollow-compass/ErgoSculpt-3D.git` (public). Branch `main` tracks `origin/main`; version tags `v*` are pushed, and a GitHub Release per version carries the portable `.exe` (`release/` stays git-ignored). Identity lives in the repo's **local** config (`git config user.name` / `user.email`), not globally.
- `git` is MinGit (`%LOCALAPPDATA%\Programs\MinGit\cmd`): missing from PATH in already-open shells, available in new ones.
- Never committed (`.gitignore`): `node_modules/`, `dist/`, `release/`, `build/`, `coverage/`, `*.tsbuildinfo`, `codemap.md`.
- `codemap.md` is **generated**: after any change run `node scripts/generate-codemap.cjs --check` (exit 1 = stale), regenerate — do not commit the map.
- `pre-commit` hook (`.githooks/`): blocks any commit while `codemap.md` is stale. Regenerate instead of bypassing with `--no-verify`.
- **Commit scope**: only this repository. Work stays uncommitted nowhere: at the end of a session `git status` is clean here. Sibling projects under `I:\IA Apps` are out of scope.

## What it is
Electron portable app generating 3D print assets (.STL/.3MF) for "bien-être / détente musculaire" accessories; 5 zones (neck, shoulders, lumbar, foot, legs) x 2 modes (self / partner).

The same UI ships twice: `app/index.html` is the application (loaded by Electron from `dist/app/index.html`), and the repository-root `index.html` is the static presentation page served at `/` (`src/landing/main.js`), with a two-entry Vite build (`main` → `/`, `app` → `/app/`). Shared code stays in `src/`; the presentation only links to it.

## Run commands (invoke `node` directly — `npm` is blocked by the PowerShell execution policy here)
- `node --test` - tests (**128** ; `src/export/*` dont l'analyseur d'auto-intersection, `src/data/zones.js`, les générateurs de `src/geometry/*` ré-exportés par `src/app.js`, **la recette des 10 variantes zone × mode via `buildVariantScene()`**, **les archives `.3MF`/`.ZIP` réelles et la fiche d'usage**, **le câblage des `data-action` et le verrou des trois engagements**, **la persistance `electron/settings.cjs`**, **la parité stricte des dictionnaires et l'alignement `CHANGELOG.md` ↔ `src/changelog.js`**, les unités mm/in, les slugs de fichiers, les empreintes du berceau, le verrou nuque, la non-régression texture, la sélection de langue, et la licence des modèles).
- **Empreintes figées** (`tests/variant-smoke.test.js`) calculées sous **Node 26.13.1** (`engines.node` : `>=26 <27`) : le hachage porte sur les tampons float32 bruts, donc une montée majeure de Node (V8 change `Math.sin`/`Math.cos`) décale certaines valeurs — 3 sur 12 au passage 22 → 26. Avant de conclure à une régression, rejouer la suite sur un worktree propre au commit précédent ; si l'écart vient du moteur, recaler les valeurs dans le même commit et noter la version de Node.
- `node scripts/audit-final.cjs` — **rapport d'audit** : écrit `docs/audit-final-<version>.md` (généré, **non versionné**), qui vérifie versions en lockstep, arborescence, liens `.md`, encodage, restes de debug, bundle, tags Git et livrable. Sort en erreur s'il reste un point rouge.
- `node scripts/generate-codemap.cjs` — regenerate `codemap.md` (navigation index; run after structural edits).
- Curated overrides live in `codemap.config.json` (roles, anchor table, invariants) — the engine re-locates every anchor on each run, so the map cannot silently drift.
- `node node_modules/vite/bin/vite.js` — dev server (port 5173).
- `node node_modules/vite/bin/vite.js build` — production build into `dist/` (chunks: `main-*.js` / `main-*.css` for the presentation, `app-*.js` / `app-*.css` plus the shared `three-*.js`, `fonts-*.js`, `fonts-*.css`).
- `node scripts/generate-icon.cjs` — regenerate `build/icon.png`, `public/icon.png`, `build/icon.ico`.
- `node node_modules/electron-builder/out/cli/cli.js --win portable` — build `release/ErgoSculpt-3D-v<version>-Portable.exe` (needs fresh `dist/`).
- `node scripts/clean-release.cjs` — finalize `release/` (copies `CHANGELOG.md`, `RELEASE_NOTES.md` and the licence files at the root of `release/`, writes `SHA256SUMS.txt`, and `docs/*` — dont `roadmap.md` — into `release/documentation/`, which never receives a second copy of the changelog or the release notes; preserves existing `settings/`).
- `node scripts/release-check.cjs` — **run before and after every rebuild**: version lockstep (package.json / changelog / index.html / README / notes), `package-lock.json` + cohérence de la version d'Electron, script syntax, `codemap.md` freshness, stray temp files (`--fix` deletes them), `dist/` freshness (toutes les sources de `src/`), and the test suite (`--no-tests` to skip), plus a **bundle smoke check** (`scripts/smoke-bundle.cjs`: charges `dist/app/index.html` dans Electron, échoue sur exception JS ou aperçu masqué alors que WebGL est disponible, SKIP sans WebGL ; `--no-smoke` pour le sauter). Add `--release` after packaging to also verify the exe name/size and `release/documentation/`; add `--web` to verify the web bundle (strict CSP, zero inline `on*=`, relative asset paths, no `eval`, no external URL); add `--i18n` to validate the dictionaries (`src/i18n/en|es|de.js`), the `<html lang>`, the absence of locale read from the URL and of hard-coded decimal separators; add `--deps` for the quarterly dependency review (`npm outdated` + `npm audit --omit=dev`, warnings only, ignored offline); add `--strict` (used together with `--i18n`) so every literal passed to `t()` must exist in the three dictionaries. It also compares the `CHANGELOG.md` and `src/changelog.js` version sets, and `--i18n` checks the presentation dictionaries (`src/landing/main.js`) against the keys used in `index.html`. Wired into `build:exe` on both sides of the build.
- `node scripts/check-lan.cjs http://<hote>:8088` — recette LAN en lecture seule (19 contrôles : en-têtes de sécurité, CSP, cache, gzip, 404 réels, assets référencés, page `/app/`). Code de sortie 1 si un contrôle échoue.

## Current state — read before changing behaviour
`docs/etat-session.md` records the delivered version, the decisions not to reopen, the open
items and the exact release order. `docs/backlog.md` holds the prioritised queue; `docs/roadmap.md`
holds the history. Update the handoff file at the end of any session that changes direction.

## Version bumps (per release, in lockstep)
`package.json` → `package-lock.json` → `src/changelog.js` → `CHANGELOG.md` → new section at the top of `RELEASE_NOTES.md` → `<title>` of `app/index.html` (the version-bearing fallback title; the runtime title is set by `renderChangelog()` and `BrowserWindow.title`; the presentation page title has no version) → `README.md`. Then run the build pipeline; `dist/` should be regenerated (hashes change when version changes).

`node scripts/release-check.cjs` must be green **before** the build (docs, scripts, temp files, tests) and again with `--release --no-tests` after `scripts/clean-release.cjs` (exe + `release/documentation/`). It fails on any divergence, so a forgotten doc is caught at build time instead of at release time.

- **Tag** : après le commit de release, poser un tag annoté `git tag -a v<version> -m "v<version>"` (créé pour toutes les versions ≥ 2.6.0). `node scripts/audit-final.cjs` signale tout tag manquant.
- **Empreinte** : `scripts/clean-release.cjs` écrit `release/SHA256SUMS.txt` ; la procédure de vérification est dans le README (section « Utilisation rapide »).

- **Numérotation** : `2.4.0` n'a jamais été utilisé (saut volontaire `2.3.0` → `2.5.0`), déclaré dans `ALLOWED_SKIPS` (`scripts/release-check.cjs`). Tout autre numéro manquant dans la suite des versions du `CHANGELOG.md` fait échouer le contrôle.

## Gotchas
- `src/app.js` is the largest file, 3 024 lines (exact count in `codemap.md` §2): state, theme, safety, Three.js scene, the `rebuild3DModel()` dispatch (the 10 variants live in `src/geometry/variants.js`) and the export flows. The geometry engine lives in `src/geometry/*` (pure, no DOM/state) and is re-exported by `app.js` so tests and imports keep working. Use `codemap.md` §3/§4/§5 instead of scrolling `app.js`.
- `src/app.js` runs in the browser (`window`, `document`, `localStorage`); its `window` usages are guarded, so it can be imported by Node for geometry regression tests (it re-exports the geometry generators: `createSculptedTube`, `createAlignmentDowelMesh`, `appendSocketRings`, `findBlockedDowelsInPieces`… — see codemap §7 for the full list).
- `src/geometry/*` must stay free of `state` / `document` / `window`: the rigid-body material is injected at runtime through `setGeometryMaterial()` (`src/geometry/material.js`), which is what keeps `node --test` able to build real meshes.
- Exports are blocked by `validateExportUnits()` → `validateTriangleMesh()` (tolerance 1e-5 mm; open / non-manifold / degenerate triangles). `findSelfIntersections()` (`src/export/self-intersection.js`) is the independent self-intersection check used by the tests, not an export gate.
- **Le modèle ne dépend pas de WebGL** : `ensureModelGraph()` (`src/app.js`) crée la scène logique, les matériaux et `toolGroup` avant le renderer. Si le contexte graphique est refusé, l'aperçu affiche un message (`#viewport-fallback`) et le réglage comme l'export continuent. Ne pas remettre cette création dans `initThree()` après le renderer.
- **Bandeau d'activité et exports asynchrones** : `#activity-status` est une région live permanente (jamais `hidden`, `.activity-status:empty` la réduit à 1 px pour rester dans l'arbre d'accessibilité). Les quatre exports `.STL`/`.ZIP`/`.3MF` sont `async` et attendent une double `requestAnimationFrame` pour laisser peindre le bandeau ; `exportInFlight` empêche un second téléchargement concurrent. Ne pas les rendre synchrones ni retirer ce verrou.
- **Face de joint des demi-pièces** : dans `src/geometry/tube.js`, `separateJointFacePoints()` écarte de 1e-4 unité (0,002 mm) les sommets confondus d'un anneau de filetage, **dans le plan de la face**. Sans ce décalage, deux sommets coïncident, le triangle d'aire nulle bloque l'export vissé (Épaules / Auto-massage, Nuque / Par un proche).
- `tests/variant-smoke.test.js` fige une empreinte par combinaison zone × mode : toute modification de géométrie doit mettre à jour ces empreintes dans le même commit.
- **Pas de pré-slicer** : l'application ne gère pas la taille du plateau, le rangement des pièces ni le contrôle « ça rentre ». Elle fournit les modèles et les options ; le slicer arrange, oriente et vérifie. Ne pas réintroduire de planificateur de plateau dans `rebuild3DModel()` ou le `.3MF`.
- **Empreintes antidérapantes** (`state.padPockets`) : option propre au berceau `neck`/`self`. Le fond de semelle est triangulé avec quatre trous (`buildPocketedBottomCap`, `src/geometry/shells.js`) et, quand l'option est active, le pied des piliers est remonté à `baseYMin + 0.35` — sinon leur rayon de ~23 mm traverse les logements. Ne pas retirer ce décalage.
- **Cadre jambes / self** : la traverse et les bras utilisent `flatBedY: -0.45` (`createSculptedTube`), pas `flatBaseY`. `flatBaseY` rogne un cercle : le point le plus bas reste le bas du cercle et la face plate flotte au-dessus du plateau. `flatBedY` construit la section dans le plan XZ avec U = +Y (`evalFlatCrossSection`) : fond plat, parois verticales, chanfrein 45°, sommet arrondi — zéro surplomb. Le tourillon d'axe (`buildLegEyeGeometry`) est un bloc extrudé foré : son contour reprend la section du bras (même fond, même sommet, même largeur) et le bras s'arrête 1 mm avant l'alésage. Contrôle : `cadre bbox min y` doit valoir exactement le plan de pose, et aucune matière dans le volume libre de l'alésage.
- UI text must stay in French; avoid `alert()`/`confirm()` (use modals + `showToast`).
- 3 safety checkboxes (`chk-medical`, `chk-anatomy`, `chk-print`) required before any .STL/.3MF download (`isSafetyValid()`).
