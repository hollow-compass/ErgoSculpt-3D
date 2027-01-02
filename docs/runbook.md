# Runbook — incident et rollback

**Périmètre :** publication d'une version (`.exe` portable), vérification d'une
livraison, retour arrière. Les procédures s'appuient uniquement sur les scripts du dépôt.

**Principe :** une release est **reproductible depuis un tag** ; on ne « répare » jamais une
livraison à la main, on reconstruit depuis une source identifiée.

---

## 1. Commandes de référence

Convention d'atelier sous Windows : `npm.cmd` fonctionne (npm 12.2.3) — `npm.cmd run <script>`
(`test`, `lint`, `build`, `verify`, `audit`, `build:exe`) ; **jamais `npm.ps1`**, bloqué par la
politique d'exécution PowerShell. Les commandes ci-dessous appellent `node` directement (voie
équivalente, portable) ; `scripts/checks/deps.cjs:11` appelle déjà `npm.cmd`.

Les outils de l'atelier (Node, npm, Git/MinGit, GitHub CLI `gh`) sont hors dépôt : inventaire
et politique dans `..\HUB-OUTILS.md` → `I:\IA Apps\REGLES-PARTAGEES.md` (dossier partagé
`I:\IA Apps Tools\`). Règle : **aucun téléchargement sans accord préalable de l'utilisateur**.

```bash
node --test                                    # suite de tests (184)
node scripts/release-check.cjs                 # contrôles avant build (docs, scripts, dist, tests)
node node_modules/vite/bin/vite.js build       # bundle application dans dist/
node scripts/generate-codemap.cjs              # régénère codemap.md (jamais commité)
node scripts/audit-final.cjs                   # rapport d'audit lecture seule
```

Pipeline complet (défini dans `package.json`, script `build:exe`) :

```bash
node scripts/generate-icon.cjs
node scripts/release-check.cjs
node node_modules/vite/bin/vite.js build
node node_modules/electron-builder/out/cli/cli.js --win portable
node scripts/clean-release.cjs
node scripts/release-check.cjs --release --i18n --no-tests
```

---

## 2. Publier une version (ordre imposé)

1. **Version en lockstep** (sept emplacements, tous contrôlés par `release-check`) :
   `package.json` → `package-lock.json` → `src/changelog.js` → `CHANGELOG.md` → nouvelle
   section en tête de `RELEASE_NOTES.md` → `<title>` de `app/index.html` → `README.md`.
2. `node scripts/generate-codemap.cjs` (dès qu'un fichier de code ou de doc change :
   la carte compte les fichiers et leurs lignes).
3. `node scripts/release-check.cjs` — doit être **vert avant** le build.
4. Pipeline `build:exe` ci-dessus.
5. `git commit` puis tag annoté : `git tag -a v<version> -m "v<version>"`.
6. `node scripts/audit-final.cjs` — signale tout tag manquant.
7. Vérifier `release/SHA256SUMS.txt` et la taille de
   `release/ErgoSculpt-3D-v<version>-Portable.exe`.
8. `git push origin main --tags` — dépôt distant `hollow-compass/ErgoSculpt-3D` ; les tags
   poussés alimentent la page Releases.
9. **Release GitHub** sur le tag (canal de distribution de l'exe, `release/` restant ignoré
   par Git) : titre `v<version>`, corps = section correspondante de `RELEASE_NOTES.md` suivie
   de la ligne d'empreinte, assets = `ErgoSculpt-3D-v<version>-Portable.exe`,
   `SHA256SUMS.txt`, `README.md`, `app-preview.png`, `CHANGELOG.md`, `RELEASE_NOTES.md`,
   `LICENSE`, `NOTICE.md`, `LICENSE-MODELS.md`, `THIRD_PARTY.md`, `OFL.txt`.
   GitHub CLI (`gh` **2.108.0**) est installé hors dépôt :
   `"C:\Program Files\GitHub CLI\gh.exe"` (voir `I:\IA Apps\REGLES-PARTAGEES.md`, section
   « Outils système (hors dossier partagé) » ; `gh` n'est pas garanti dans le `PATH` d'un
   shell déjà ouvert). Avec `gh` authentifié :
   `"C:\Program Files\GitHub CLI\gh.exe" release upload v<version> README.md app-preview.png
   CHANGELOG.md RELEASE_NOTES.md --clobber` complète une release existante.
   Repli sans `gh` : `POST /repos/hollow-compass/ErgoSculpt-3D/releases`, puis
   `POST https://uploads.github.com/repos/hollow-compass/ErgoSculpt-3D/releases/<id>/assets?name=<fichier>`
   avec un jeton *fine-grained* **Contents: Read and write**. L'empreinte SHA-256 renvoyée par
   GitHub doit être celle de `release/SHA256SUMS.txt`.

Un `release-check` rouge **arrête** la publication : le message nomme le contrôle fautif.

---

## 3. Vérifier une livraison

```powershell
Get-FileHash release\ErgoSculpt-3D-v<version>-Portable.exe -Algorithm SHA256
Get-Content release\SHA256SUMS.txt
```

L'empreinte du fichier doit correspondre à la ligne du `.exe`. À la racine de `release/` :
`ErgoSculpt-3D-v<version>-Portable.exe`, `SHA256SUMS.txt`, `ErgoSculpt-3D.ico`, `CHANGELOG.md`,
`RELEASE_NOTES.md`, `LICENSE`, `LICENSE-MODELS.md`, `NOTICE.md`, `THIRD_PARTY.md`, `OFL.txt`,
`README.md`, `app-preview.png`, `documentation/`, `settings/`. `release/documentation/` ne
contient que `docs/*` (changelog, notes de version et licences restent **à la racine**, sans
second exemplaire). Un écart = livraison non conforme, on reconstruit.

---

## 4. Rollback

### Exécutable portable

1. `git checkout v<version-précédente>` (tag annoté, jamais un commit nu).
2. `node scripts/release-check.cjs` — le dépôt d'un tag doit être vert.
3. Reconstruire : pipeline `build:exe`.
4. Redistribuer le nouvel `.exe` et **régénérer** `SHA256SUMS.txt` (fait par
   `clean-release.cjs`).

### Page de présentation

Le retrait du bundle web est **définitif** (3.20.0) : le dépôt ne produit plus que
l'application Electron et n'héberge plus le site public. Il n'y a donc plus de rollback web
ici — l'ancien bundle reste en ligne sur `hollowcompass.dev`, hors de ce dépôt. Pour une
vérification locale de l'application, `node node_modules/vite/bin/vite.js build` puis
ouvrir `dist/app/index.html` : les noms de bundle étant hachés, relancer le build suffit.

**Ne jamais** éditer un fichier de `dist/` ou de `release/` à la main : ces dossiers sont
générés et écrasés au build suivant.

---

## 5. Incidents typiques

| Symptôme | Diagnostic | Action |
|---|---|---|
| `release-check` : « version en lockstep » | un des sept emplacements de version n'a pas suivi | aligner `package.json`, `package-lock.json`, `src/changelog.js`, `CHANGELOG.md`, `RELEASE_NOTES.md`, `app/index.html`, `README.md` |
| `release-check` : « notes ↔ CHANGELOG » | section ajoutée d'un seul côté | une section `## v<semver>` dans `RELEASE_NOTES.md`, une section `## [<semver>]` dans `CHANGELOG.md` |
| `release-check` : « codemap.md périmé » | modification structurelle non régénérée | `node scripts/generate-codemap.cjs` |
| `release-check` : « dist/ postérieur » | bundle plus ancien que les sources | rebuild `vite build` |
| `release-check` : fichiers temporaires | reste de `.tmp`, brouillons | `node scripts/release-check.cjs --fix` |
| `node --test` rouge | régression géométrie / export / unités | lire le test nommé ; ne pas relancer le build avant correction |
| Build Electron rouge | `dist/` absent ou `electron-builder` bloqué | rebuild `dist/`, vérifier `release/` non verrouillé (fermer l'exe) |
| Exe trop volumineux / nom inattendu | `clean-release` non exécuté après packaging | relancer `clean-release.cjs` puis `release-check --release` |
| Page blanche dans l'application | CSP ou chemin d'asset | `release-check` (contrôle « Bundle application » : CSP, chemins relatifs) ; inspecter la console |
| « Aperçu 3D indisponible » | contexte WebGL refusé (pilote, GPU absent, VM, headless) | l'aperçu est masqué, le modèle reste réglable et exportable ; `initThree()` est sous `try/catch`, lire la console |
| Page du site indisponible | l'hébergeur `hollowcompass.dev` est hors dépôt | plus de recette ici : le bundle web a été retiré définitivement en 3.20.0 et le site n'est plus alimenté par ce dépôt |
| Modèle exporté refusé | `validateExportUnits` / `validateTriangleMesh` | mesh ouvert, non-manifold ou dégénéré : identifier la zone/mode et le réglage fautif ; la recette `tests/variant-smoke.test.js` couvre les 12 combinaisons |

---

## 6. Après l'incident

- Mettre à jour `docs/etat-session.md` (décision, état, prochaine étape).
- Si un défaut est structurel, ouvrir un item dans `docs/backlog.md` avec sa condition de
  démarrage — pas de correctif « au passage » sans trace.
- Vérifier que `git status` est propre et que `codemap.md` n'est pas commité.
