# Plan — audit final complet (phase 7, v3.0.0 « stabilisation »)

> **État : terminé en v3.0.0.** Outillage livré : `scripts/audit-final.cjs` et son rapport daté
> (`docs/audit-final-3.0.0.md`), `docs/architecture.md`, `.gitattributes`, `SHA256SUMS.txt`,
> tags annotés `v2.6.0` → `v3.0.0`, commandes de développement directes dans le README.
> Nettoyage i18n fait (1 185 clés) et recette manuelle consignée dans
> `docs/recette-finale-v3.0.0.md` (Lighthouse 1,00 / 1,00 / 1,00, 48 états Chromium).

> À exécuter **une fois toutes les phases livrées** (5 : web/dons/sécurité, 6 : i18n, D : dépendances).
> Objectif : qu'un tiers puisse reprendre le dépôt sans poser de question — et qu'aucune des négligences
> rencontrées pendant le développement (encodage PowerShell, fichiers temporaires, doublons de doc,
> versions désynchronisées) ne puisse subsister.

## 0. Définition de « terminé »

1. `git status --porcelain` **vide** ; tout est commité.
2. `node --test` vert ; `release-check` vert dans **tous** ses modes.
3. Chaque affirmation de la doc est **vérifiable** par une commande ou un fichier.
4. Le build est **reproductible** (lockfile, `npm ci`, versions épinglées).
5. Un lecteur externe peut installer, tester, publier et restaurer en suivant la doc seule.

## 1. Arborescence cible

```
ergosculpt-3d/
├── .githooks/            pre-commit (codemap à jour)
├── .github/              instructions agents
├── public/               icônes, _headers, .well-known/security.txt
├── deploy/               nginx + procédure
├── docs/
│   ├── roadmap.md        feuille de route vivante
│   ├── plan-web-dons-securite.md
│   ├── plan-i18n.md
│   ├── plan-audit-final.md     ← ce document
│   ├── deploy-web.md
│   └── architecture.md          ← à créer : vue d'ensemble en 1 page
├── electron/             main.cjs, preload.cjs
├── scripts/              generate-icon, generate-codemap, clean-release, release-check, audit-final
├── src/
│   ├── app.js            UI + état + orchestration
│   ├── bootstrap.js, changelog.js, style.css
│   ├── geometry/         modules purs (mesh, threads, shells, tube, dowels, cores, material)
│   ├── export/           mesh-validation, plate, stl, three-mf, zip, self-intersection
│   ├── data/             zones.js, zones.i18n.js
│   └── i18n/             index.js, fr.js, en.js, es.js, de.js
├── tests/                export.test.js, plate.test.js, i18n.test.js…
├── CHANGELOG.md  README.md  AGENTS.md  CLAUDE.md  GEMINI.md
├── RELEASE_NOTES.md      (notes de toutes les versions, fichier unique)
├── index.html  package.json  package-lock.json  vite.config.js  tailwind.config.js  postcss.config.js
└── (généré, non versionné) codemap.md, dist/, release/, build/, node_modules/
```

**Contrôles** : aucun fichier hors de cette liste ; aucun dossier vide ; aucun fichier de plus de 1 Mo
versionné ; `git ls-files` comparé à cette liste blanche.

## 2. Noms de fichiers et conventions

| Règle | Exemple / exception |
| --- | --- |
| `kebab-case.js` pour les modules | `mesh-validation.js`, `self-intersection.js` |
| `*.test.js` pour les tests, un fichier par domaine | `export.test.js`, `plate.test.js`, `i18n.test.js` |
| `RELEASE_NOTES.md` à la racine : **un seul fichier**, une section `## v<semver>` par version du CHANGELOG | `## v3.1.1` |
| `plan-<sujet>.md` dans `docs/` | `plan-i18n.md` |
| Pas d'accents, pas d'espaces, pas de majuscules dans les noms versionnés | `zones.i18n.js`, pas `Zones I18N.js` |
| Scripts en `.cjs` (CommonJS) dans `scripts/` | `release-check.cjs` |
| Un `id` DOM = `kebab-case` préfixé par le domaine | `plate-width`, `chk-print`, `btn-donate` |

**Contrôles** : `scripts/audit-final.cjs` vérifie les motifs, les extensions inattendues
(`.bak`, `.old`, `.tmp`, `~`), les noms non ASCII et la casse.

## 3. Documentation

- [ ] `CHANGELOG.md` = **source de vérité des versions** ; `src/changelog.js` = affichage in-app, entrées **identiques** (titre + version + date) — contrôle automatique.
- [ ] Une section `## v<x>` par version du CHANGELOG dans `RELEASE_NOTES.md`, aucun fichier `RELEASE_NOTES_v*.md` résiduel.
- [ ] `README.md` : fonctionnalités réelles, version, commandes, taille du bundle, liens résolus.
- [ ] `docs/roadmap.md` : chaque case cochée correspond à un commit identifiable (`git log --grep`).
- [ ] Plans terminés marqués ✅ avec leur version ; aucun plan « en cours » fantôme.
- [ ] **`docs/architecture.md`** (nouveau) : 1 page — modules, flux d'export, invariants, où ajouter une zone.
- [ ] Les 4 fichiers d'instructions (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `.github/copilot-instructions.md`) disent la même chose (commands, invariants, Git).
- [ ] `codemap.md` régénéré et `--check` vert (non versionné).
- [ ] Aucun doublon de `CHANGELOG.md` dans `release/documentation/`.
- [ ] Rechercher les restes : `TODO`, `FIXME`, `XXX`, `TEMP-DEBUG`, `console.log`, `debugger`.

## 4. Scripts

| Script | À vérifier |
| --- | --- |
| `generate-icon.cjs` | idempotent, sortie identique à l'exécution suivante |
| `generate-codemap.cjs` | `--check` fiable, `--quiet`, aucune écriture hors `codemap.md` |
| `clean-release.cjs` | ne supprime que les artefacts connus, **ne touche jamais** `settings/` |
| `release-check.cjs` | modes `--web`, `--release`, `--i18n`, `--deps`, `--fix` ; code retour correct ; aucune écriture hors `--fix` |
| `audit-final.cjs` (nouveau) | rapport daté, lecture seule |

- [ ] `node --check` sur tous les `.js`/`.cjs` (déjà dans `release-check`).
- [ ] Chaque script est **documenté** dans `AGENTS.md` et exposé dans `package.json` (`scripts`).
- [ ] Aucun script ne suppose le répertoire courant : tous utilisent `__dirname`.
- [ ] Encodage **UTF-8** partout : aucun aller-retour `Get-Content`/`Set-Content` sous PowerShell (piège rencontré : accents détruits, BOM ajouté). Contrôle : BOM absent, `file --mime` UTF-8, aucune séquence `Ã©` dans le dépôt.
- [ ] Un script lancé deux fois de suite donne le même résultat (idempotence).
- [ ] Aucun script ne dépend d'un paquet npm (Node natif uniquement).

## 5. Version et publication

- [ ] `package.json` = `package-lock.json` = `src/changelog.js` = `CHANGELOG.md` = `index.html` = `README.md`.
- [ ] Version d'Electron épinglée et cohérente (`^45.x` déclaré = installé).
- [ ] Historique semver relu : sauts documentés (`2.4.0`), aucune version publiée sans notes.
- [ ] **Tags Git annotés `v<version>`** pour toutes les versions publiées (vérifier `git tag --list`, créer les manquants depuis les commits de release).
- [ ] `SHA256SUMS.txt` généré à côté de l'exe, procédure de vérification dans le README.
- [ ] Décision : `3.0.0` marque la stabilisation (changelog « aucune nouveauté, consolidation »).

## 6. Sécurité

- [ ] **CSP** : meta du build + en-têtes serveur identiques ; `frame-ancestors` uniquement côté serveur ; aucun `unsafe-*`.
- [ ] **HSTS** + redirection 301 + TLS 1.2/1.3 ; SSL Labs **A+** ; renouvellement surveillé.
- [ ] **Electron** : sandbox, permissions refusées, `webview` off, réseau bloqué hors local, `openExternal` https ; **fuses** vérifiés (`RunAsNode`, `EnableNodeCliInspectArguments` désactivés) via `@electron/fuses`.
- [ ] **Dépendances** : `npm audit --omit=dev` = 0 vulnérabilité haute/critique ; `npm outdated` revu ; `three` à jour (lot D).
- [ ] **Secrets** : aucun jeton, aucune clé, aucun identifiant dans le dépôt ni dans `dist/` (`git rev-list --all | xargs grep` sur motifs de clés).
- [ ] **`.gitignore`** complet (`node_modules`, `dist`, `release`, `build`, `coverage`, `codemap.md`, `*.log`, `settings/`) et `.gitattributes` créé (LF, binaires).
- [ ] **`security.txt`** publié, `Referrer-Policy: no-referrer`, `Permissions-Policy` restrictive.
- [ ] **Aucune requête réseau** dans le bundle (déjà vérifié) ; aucun cookie hors consentement (T20).
- [ ] **Droits** : `settings/` lisible/écrivable par l'utilisateur seul ; sauvegarde/restauration documentées.

## 7. Git et commits

- [ ] Historique lisible : `git log --oneline` sans « wip », « fix », « maj » ; préfixes `release:`, `fix:`, `docs:`, `build:`, `feat:`.
- [ ] **Aucun commit ne mélange** version + fonctionnalité + doc (règle appliquée depuis 2.6.0).
- [ ] `git fsck` sans erreur ; aucune branche orpheline ; pas de stash résiduel.
- [ ] Hook `pre-commit` (codemap) actif et testé ; `.githooks` référencé par `core.hooksPath`.
- [ ] Aucun fichier > 1 Mo dans l'historique (`git count-objects -vH`, `git rev-list --objects --all`).
- [ ] Fin d'audit : **un seul commit final** `release: v3.0.0 — consolidation` + tag annoté.

## 8. Qualité, performance, accessibilité

- [ ] **Lighthouse** (build servi en HTTPS) : performance ≥ 90, accessibilité ≥ 95, bonnes pratiques ≥ 95, SEO ≥ 90.
- [ ] **Budget bundle** : après allègement des polices (v2.7.1 : `dist/` 0,98 Mo, ≈ 855 Ko transférés, ≈ 250 Ko compressés), ne pas dépasser **1 Mo transféré** ; toute nouvelle police est limitée au sous-ensemble latin.
- [ ] Premier rendu utile < 1,5 s en 4G simulée.
- [ ] **Accessibilité** : navigation clavier complète (69 contrôles), focus visible, `aria-*`, contrastes AA, `Échap` ferme les modals, `<html lang>` correct par langue.
- [ ] **Tests** : 37 + tests i18n/plate/self-intersection ; chaque zone × mode couverte par au moins un test de géométrie.
- [ ] **Matrice finale** : Chrome / Firefox / Safari × FR / EN, 12 variantes, 3 exports, 2 thèmes, 0 violation CSP, 0 erreur console.

## 9. Exploitation

- [ ] Procédure de release **testée à blanc** (build → vérifs → tag → upload → vérif en ligne).
- [ ] `docs/deploy-web.md` : DNS, TLS, nginx, `rsync`, rollback (2 builds), incident (cert expiré, 502, régression).
- [ ] Monitoring actif : uptime `/`, alerte certificat 21 j.
- [ ] Sauvegarde : `settings/` (poste utilisateur) et `dist/` de la version publiée archivable.
- [ ] Runbook « que faire si » : régression géométrique, export refusé, site indisponible.

## 10. Automatisation : `scripts/audit-final.cjs`

Rapport **lecture seule**, écrit dans `docs/audit-final-<version>.md` :

- arborescence réelle vs liste blanche (fichiers manquants / inattendus) ;
- noms non conformes, extensions douteuses, tailles ;
- versions en lockstep et tags Git manquants ;
- liens relatifs cassés dans **tous** les `.md` (pas seulement le README) ;
- encodage : BOM, séquences `Ã©`, CRLF/LF mélangés ;
- restes de debug (`console.log`, `TODO`, `TEMP`);
- tailles du bundle et des polices (budget) ;
- `git status`, dernier commit, tags, taille de l'objet le plus lourd.

Le rapport est **daté et versionné** : c'est la preuve d'audit jointe à la v3.0.0.

## 11. Runbook ordonné

```powershell
# 1. Propreté
git status --porcelain                       # doit être vide
node scripts/generate-codemap.cjs --check

# 2. Tests et contrôles
node --test
node scripts/release-check.cjs --web --i18n
node scripts/release-check.cjs --release

# 3. Audit consolidé
node scripts/audit-final.cjs                 # écrit docs/audit-final-<version>.md

# 4. Build reproductible
npm ci                                       # (ou node ../../npm/bin/npm-cli.js ci)
node node_modules/vite/bin/vite.js build
node node_modules/electron-builder/out/cli/cli.js --win portable
node scripts/clean-release.cjs

# 5. Vérifications serveur (une fois hébergé)
curl -I https://<domaine>
# SSL Labs : A+ attendu

# 6. Clôture
git add -A && git commit -m "release: v3.0.0 - consolidation"
git tag -a v3.0.0 -m "v3.0.0 - audit final"
```

## 12. Critères de sortie

1. Rapport d'audit sans **aucun** point rouge.
2. Tous les contrôles verts, `git status` propre, tag posé.
3. Doc : chaque fichier de `docs/` est soit à jour, soit marqué archivé.
4. Un relecteur externe refait la release en **< 15 minutes** avec la doc seule.

## 13. Effort

| Étape | Effort |
| --- | --- |
| `audit-final.cjs` (rapport + contrôles) | 0,5–1 j |
| Corrections issues de l'audit (doc, noms, liens, encodage) | 0,5–1 j |
| Passages manuels (Lighthouse, a11y, matrice navigateurs/langues) | 0,5 j |
| Rédaction `docs/architecture.md` + runbook + tag | 0,5 j |
| **Total** | **2–3 j** |
