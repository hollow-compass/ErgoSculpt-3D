# Architecture — ErgoSculpt 3D

Vue d'ensemble en une page. Pour les ancres `fichier:ligne`, utiliser **`codemap.md`**
(généré : `node scripts/generate-codemap.cjs`), jamais ce document.

## Rôle

Application Electron qui génère des accessoires de bien-être
imprimables en 3D : **5 zones × 2 modes d'usage** (soi-même / partenaire), export
`.STL` (pièce, archive `.ZIP` de pièces séparées) et `.3MF` multi-objets.
Interface en français par défaut, traduite en anglais, espagnol et allemand.

## Modules

```
app/index.html        DOM de l'application (UI, modales, id contractuels)
src/bootstrap.js      démarrage : polices, styles, version, puis importe app.js
src/app.js            état, thème, sécurité, scène Three.js, rebuild3DModel(),
                      aiguillage des 10 variantes, exports, modales
src/changelog.js      historique affiché dans l'application (laissé en français, hors dictionnaires)
src/data/zones.js     catalogue 5 zones × 2 modes (titres, instructions, cotes)
src/geometry/*        géométrie pure : tubes, coques, filetages, goupilles, noyaux,
                      profils de demi-pièces (profiles.js) et les 10 variantes
                      zone × mode (variants.js, sorties de app.js)
src/export/*          validation de maillage, STL, 3MF, ZIP, collecte des unités
                      (units.js), contrôle (validation.js), assembleurs 3MF
                      (pipeline.js) et ZIP (zip-pipeline.js), auto-intersection
src/license/models.js licence des modèles exportés (CC BY 4.0, 4 langues) :
                      attribution, texte, métadonnées 3MF, en-tête STL
src/i18n/index.js     t(), translateTree(), watchTranslations(), fmtNum(),
                      findMissingTranslations()
src/i18n/{en,es,de}.js dictionnaires — la clé EST le texte français exact
src/i18n/{units,slug}.js unités d'affichage (mm/in) et slug ASCII des fichiers
electron/main.cjs     fenêtre, navigation verrouillée, permissions, sauvegarde settings
scripts/*.cjs         icône, codemap, release, nettoyage, audit
```

Le dépôt ne livre plus qu'une application Electron. Le build Vite a **une seule entrée**
(`app/index.html` → `dist/app/index.html`, chunk `app-*` partageant `three-*`) et l'exe
Electron charge ce fichier. Le bundle web statique et la page de présentation ont été
retirés définitivement en 3.20.0 : le dépôt n'héberge plus aucun site.

### Découpage acquis et dette restante

- **Déjà séparé** : `src/geometry/*` (pur, sans `state`/`document`/`window`, matériau
  injecté), `src/export/*`, `src/data/zones.js`, `src/i18n/*`, `src/license/models.js`,
  `src/state/*` (état partagé, sélecteurs, persistance), `src/ui/*` (thème, sécurité,
  toasts, modales, slicers, synchro UI), `src/scene/*` (contexte partagé, viewport Three.js,
  graphe modèle). `src/app.js` ne construit **aucune géométrie de pièce** : les
  10 variantes (`src/geometry/variants/<zone>.js`, table `VARIANTS` dans `variants.js`) appellent `src/geometry/*` et assemblent un
  `THREE.Group` ; les objets de scène (caméra, lumières, plan d'ombre) sont créés dans
  `src/scene/viewport.js`.
- **Dans `src/app.js`** : l'orchestration seulement — points d'entrée (`handleExportClick`,
  `confirm*`), verrou d'assemblage (`enforceAssemblyMode`, `setAssemblyMode`), table
  `UI_ACTIONS` + dispatcher `data-action`, démarrage `DOMContentLoaded` et ré-exports
  pour les tests. L'état unique vit dans `src/state/store.js`, les sélecteurs dans
  `src/state/selectors.js`, la persistance dans `src/state/persistence.js`, le thème /
  la sécurité / les toasts / les modales dans `src/ui/`. Le pipeline d'export est réparti
  dans `src/export/*` (`units`, `validation`, `assembly`, `pipeline`, `zip-pipeline`,
  `stl`, `three-mf`, `names`, `downloads`, `archive-data`, `triangle-triangle`) ; les profils
  d'anneaux des demi-pièces sont dans `src/geometry/profiles.js`, les profils de section du
  tube dans `src/geometry/tube-sections.js` et les pièces filetées dans
  `src/geometry/threaded-shells.js`.
- **Instanciation** : aucune classe, et c'est volontaire — un objet `state` muté en place,
  des fonctions à paramètres explicites et une table de délégation `UI_ACTIONS` pour le DOM.
  L'état mutable de la scène Three.js est regroupé dans `src/scene/context.js`
  (`sceneState`) ; le convertir en POO serait du remaniement sans gain.
- **Bundle** : rien à découper côté build, Vite sépare déjà `app-*` et `three-*`.
  Les styles (`src/styles/*`), scripts de vérification (`scripts/checks/*`) et tests sont
  découpés ; seuls `scripts/generate-codemap.cjs` (moteur partagé parent) et les données
  pures (`changelog`, dictionnaires i18n) restent volontairement d'un seul tenant.

## Flux d'un export

1. `state` (zone, mode, morphologie, assemblage, découpe, unités) pilote
   `rebuild3DModel()` → un `THREE.Group` (`toolGroup`) avec `userData`
   (`printQuaternion`, quaternions des moitiés, `splitKind`).
2. `collectExportUnits()` découpe le groupe en **unités physiques indépendantes**
   (corps/moitiés, goupilles, écrous, appuis TPU), chacune centrée localement,
   posée à `Z = 0 mm`, avec dimensions et rôle matière.
3. `validateExportUnits()` refuse l'export si un maillage est ouvert /
   non-manifold / dégénéré (`mesh-validation.js`) ou si une goupille traverse
   une autre pièce (`dowels.js`).
4. `.STL` : un fichier par unité dans un `.ZIP` (STORE, sans compression) ou
   pièce seule (si une seule unité). `.3MF` : un `<object>` par unité, centré à
   l'origine avec sa pose d'impression, métadonnées `xml:lang` / description /
   matériaux. **Le slicer arrange les objets** ; l'application ne gère ni plateau
   ni contrôle de débordement.

## Invariants

- **Unités** : la géométrie et les fichiers exportés sont **toujours en mm**.
  `metric`/`imperial` ne change que l'affichage (`fmtLength`, `fmtPlateDims`,
  `displayFieldValue`) ; la saisie est reconvertie par `parseLengthToMm`.
- **Géométrie pure** : `src/geometry/*` n'utilise ni `state`, ni `document`, ni
  `window`. Le matériau Three.js est injecté par `setGeometryMaterial()` : c'est
  ce qui permet à `node --test` de construire de vrais maillages.
- **Modèle sans WebGL** : `ensureModelGraph()` crée la scène logique, les matériaux et
  `toolGroup` **avant** le renderer. Un contexte WebGL refusé masque l'aperçu
  (`#viewport-fallback`) mais laisse le réglage et l'export fonctionner.
- **Face de joint** : les sommets rabattus sur le plan de collage d'une demi-pièce qui
  se confondent (filetage modulant le rayon) sont écartés de 1e-4 unité **dans le plan**
  (`separateJointFacePoints`, `src/geometry/tube-sections.js`) : le plan reste exact et le
  maillage fermé.
- **Sécurité** : trois cases (`chk-medical`, `chk-anatomy`, `chk-print`) et
  `isSafetyValid()` conditionnent tout téléchargement. Pas d'`alert()` ni de
  `confirm()` : modales + `showToast()`.
- **Traduction par fragments** : les textes à balises (gras, couleurs) sont
  passés à `t()` par morceau ; `data-t` reste l'exception. Une clé absente
  retombe sur le français.
- **Licence** : chaque export porte la licence **CC BY 4.0** des modèles —
  fichier de licence localisé dans le `.ZIP` (`LICENCE.txt` en français, `LICENSE.txt`
  en anglais), métadonnées `Designer` / `Copyright` / `License Terms` et
  `Metadata/<fichier de licence>` dans le `.3MF`, en-tête de 80 octets
  du `.STL`. `src/license/models.js` est l'unique source pour l'interface et les
  exports, en quatre langues ; `LICENSE-MODELS.md` est un texte statique, dont la
  présence et les quatre sections sont vérifiées par `release-check`. Le code de l'application
  est sous licence **MIT** (`LICENSE`) : usage, modification et redistribution autorisés,
  avec conservation de la mention de copyright et du texte de la licence.
- **Nuque / auto-massage** : seul modèle **sans option monobloc**. `isScrewOnlyModel()`
  (`src/data/zones.js`) force les embouts TPU vissés, `enforceAssemblyMode()`
  (`src/app.js`) verrouille aussi un réglage persisté. Ne pas réintroduire le monobloc :
  un appui rigide direct est mal toléré (vertiges, nausées).
- **Noms de fichiers** : `fileSlug(texteFR)` = `t()` puis translittération ASCII,
  ≤ 48 caractères, séparateurs propres.

## Ajouter une zone

1. Ajouter l'entrée dans `src/data/zones.js` (2 modes : titres, instructions,
   supports, réglages d'impression).
2. Ajouter le builder de géométrie dans `src/geometry/variants/<zone>.js` et l'entrée
   `'zone/mode'` dans `VARIANTS` (`src/geometry/variants.js`) ; `rebuild3DModel()` (`src/scene/model-graph.js`) n'aiguille que ;
   prévoir le rendu de vignette de la carte de zone si nécessaire.
3. Ajouter les textes dans `src/i18n/{en,es,de}.js` (clé = texte FR).
4. Ajouter un test de géométrie (au moins : maillage fermé, volume > 0) et
   régénérer `codemap.md`.
5. `node --test` puis `node scripts/release-check.cjs --i18n --strict`.

## Vérifications

| Commande | Rôle |
| --- | --- |
| `node --test` | tests unitaires (184) : export et sa validation, auto-intersection, recette des 10 variantes, géométrie du kit lombaire, archives `.3MF`/`.ZIP` réelles, fiche d'usage, câblage UI, persistance desktop, parité i18n, alignement du changelog, i18n et langues, unités, slug, nuque, empreintes, licence |
| `node node_modules/eslint/bin/eslint.js .` | linter minimal (`no-undef` / `no-unused-vars`) ; rejoué par la CI GitHub Actions avec les tests, le build et `release-check --i18n --strict --no-smoke --no-tests` |
| `node scripts/release-check.cjs` | syntaxe, versions, codemap, tests, parité `CHANGELOG.md` ↔ `src/changelog.js`, et contrôle « Bundle application » par défaut (CSP présente dans `dist/app/index.html`, aucun `on*=`, aucun `eval`/`new Function`, aucune URL externe hors liens de don/release/licence) |
| `node scripts/release-check.cjs --release` | exe, documentation, notes |
| `node scripts/release-check.cjs --i18n --strict` | chaque littéral `t()` présent dans les 3 dictionnaires |
| `node scripts/release-check.cjs --deps` | veille dépendances : versions installées en retard et vulnérabilités de production (avertissements ; ignoré hors ligne) |
| `node scripts/audit-final.cjs` | rapport d'audit (versions, liens, encodage, tags, bundle) |

## Construction

```
vite build            → dist/ (app-*.js|css, three-*.js, fonts-*.css, polices)
electron-builder      → release/ErgoSculpt-3D-v<version>-Portable.exe
clean-release.cjs     → documentation/, SHA256SUMS.txt, settings/ préservé
```

Le bundle applicatif est chargé depuis `file://`, sans requête réseau, avec une CSP stricte
dans `dist/app/index.html` (vérifiée par `release-check`, contrôle « Bundle application »)
et aucun `on*=` inline.
