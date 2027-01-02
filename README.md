# ErgoSculpt 3D

[![Version](https://img.shields.io/github/v/release/hollow-compass/ErgoSculpt-3D?label=version)](https://github.com/hollow-compass/ErgoSculpt-3D/releases/latest)
[![CI](https://github.com/hollow-compass/ErgoSculpt-3D/actions/workflows/ci.yml/badge.svg)](https://github.com/hollow-compass/ErgoSculpt-3D/actions/workflows/ci.yml)
![Licence du code : MIT](https://img.shields.io/badge/code-MIT-blue)
![Modèles : CC BY 4.0](https://img.shields.io/badge/models-CC%20BY%204.0-lightgrey)
![Windows x64](https://img.shields.io/badge/platform-Windows%20x64-0078D6)

![Aperçu d'ErgoSculpt 3D en thème clair : berceau sous-occipital autonome en 3D, cotes et panneau d'export](./app-preview.png)

**Générateur paramétrique 3D d'accessoires de bien-être, de détente musculaire et de
récupération sportive, imprimables en 3D (`.STL` / `.3MF`).** L'application est livrée en
exécutable Windows portable **100 % hors-ligne**.

**Version actuelle : 3.20.0**

**Site du projet :** [hollowcompass.dev/projets/ergosculpt-3d](https://hollowcompass.dev/projets/ergosculpt-3d/)

> **Usage bien-être non médical :** les objets générés ne sont pas des dispositifs
> médicaux. Ils ne remplacent pas un avis ou un soin dispensé par un professionnel de
> santé qualifié.

---

## Télécharger

- **Windows portable** — [ErgoSculpt-3D-v3.20.0-Portable.exe](https://github.com/hollow-compass/ErgoSculpt-3D/releases/download/v3.20.0/ErgoSculpt-3D-v3.20.0-Portable.exe)
  · Windows 10/11 x64 · environ 110 Mo · aucune installation · fonctionne hors-ligne.
- **Empreinte SHA-256** : le fichier `SHA256SUMS.txt` est joint à la
  [release](https://github.com/hollow-compass/ErgoSculpt-3D/releases/tag/v3.20.0) ;
  la procédure de vérification est ci-dessous.
- **Exécutable non signé** : Windows SmartScreen peut demander une confirmation.
  Vérifiez l'empreinte avant de lancer le fichier.

La [page Releases](https://github.com/hollow-compass/ErgoSculpt-3D/releases) contient
l'exécutable, les licences et les sommes de contrôle de la version courante.

## Fonctionnalités clés

- **10 variantes paramétriques** : 5 zones (*Nuque & Cervicales*, *Trapèzes & Épaules*,
  *Bas du dos / Lombaires*, *Voûte plantaire*, *Jambes — cuisses & mollets*) × 2 modes
  (*Auto-massage* et *Par un proche*). Les exports vérifient les triangles dégénérés, les
  arêtes ouvertes et l'orientation des arêtes ; ce contrôle ne constitue ni une
  certification d'imprimabilité ni un contrôle des auto-intersections.
- **Découpe en 2 moitiés à coller**, avec coupe et pose à plat proposées (à vérifier dans
  le slicer) :
  - coupe longitudinale et **goupilles d'alignement Ø 6 mm** sur les outils manuels
    coplanaires (2 extrémités + milieu, **4ᵉ goupille dans la base de la Canne J-Hook**) ;
    les logements sont percés dans les deux plans de joint ;
  - goupilles de **2 × la profondeur du logement − 1 mm** (9 mm pour un logement de
    5 mm) : ce jeu axial laisse les deux faces de collage se plaquer sans jour visible ;
  - coupe transversale et **goupille cannelée à 45°** proposées sur certains modèles de
    révolution ;
  - conservation automatique **sans découpe** sur les modèles déjà optimaux
    (*Berceau Sous-Occipital* — corps + 2 embouts TPU vissés — et rouleaux vissés TPU).
- **Réglages rapides** : arrondi des points de contact, gabarit anatomique et jeu de
  filetage sur 3 crans chacun. La texture de surface est **lisse uniquement** :
  l'option « Texturée » n'est plus proposée.
- **Mode bi-matière `Monobloc | Embouts vissés (TPU)`** :
  - vis mâle générée dans le corps rigide (PLA+ / PETG), **filetage hélicoïdal au pas de
    2,4 mm, flancs à 45°** ; supports et tolérances restent à vérifier avec le slicer et
    l'imprimante utilisés ;
  - **taraudage femelle dans les embouts ou manchons souples TPU** (95A / 85A, bague
    moletée de serrage à la main, plafond interne conique à 45°) ;
  - jeu de filetage réglable (`Serré 0,15 mm` · `Standard 0,25 mm` · `Large 0,40 mm`) et
    vue 3D `Assemblé | Éclaté`.
- **Berceau sous-occipital** : **embouts TPU vissés obligatoires** (un appui rigide direct
  sur la nuque est mal toléré), avec l'option **« Empreintes pour patins antidérapants »**
  (4 logements Ø 12,6 mm sous la semelle, désactivée par défaut) pour des patins adhésifs
  Ø 12 mm.
- **Visualisation 3D adaptative** : fenêtre qui suit la taille de l'écran et de la
  fenêtre, bouton **`Agrandir`** plein cadre (`Échap`), vue `Plein | Filaire`, vue
  `Assemblé | Éclaté` et cotes L × P × H en millimètres recalculées à chaque réglage.
- **Exports en objets séparés** :
  - **`.STL`** : pièce unique, ou **archive `.ZIP` de fichiers `.STL` séparés** (un
    fichier par pièce, plus le téléchargement direct pièce par pièce) ;
  - **`.3MF`** : un `<object>` par pièce physique, centré en X/Y et posé sur le plateau
    (`Z = 0 mm`). Le fichier transporte la géométrie, une **fiche de recommandations** et
    la licence ; le slicer arrange, oriente et ajoute les supports.
- **Zone Jambes** : rouleau à poignée pistolet (une main, l'autre stabilise la jambe),
  tambour libre sur axe Ø 12 mm, contact **Monobloc** ou **TPU**, option **roulements
  6901** (12 × 24 × 6 mm) sur le tambour monobloc.
- **Interface confort & sécurité** : mode Jour / Nuit, bascule `Plein | Filaire`,
  validation obligatoire des 3 engagements *Mentions & Sécurité* avant tout
  téléchargement, et sauvegarde automatique des préférences dans
  `settings/settings.json`.

Les réglages et matériaux affichés sont des recommandations indicatives. La géométrie doit
être inspectée dans le slicer, et la pièce imprimée validée pour l'usage et la machine
envisagés. Les fichiers `.3MF` ne configurent pas automatiquement le slicer.

## Ce que l'outil ne fait pas

- **Pas de pré-slicer** : l'application ne saisit pas la taille du plateau, ne range pas
  les pièces et ne vérifie pas « ça rentre ». Elle fournit les modèles et les options ; le
  slicer arrange, oriente, ajoute les supports et signale ce qui dépasse.
- **Pas de certification d'impression** : le contrôle de maillage ne détecte pas toutes
  les auto-intersections et ne garantit ni la solidité ni l'aptitude à un usage donné.
- **Pas un dispositif médical** : les accessoires sont des objets de confort.
- **Pas de compte ni de réseau** : l'application ne collecte aucune donnée et ne charge
  aucune ressource distante.

## Utilisation rapide (Windows portable)

1. Téléchargez l'exécutable depuis la [release](https://github.com/hollow-compass/ErgoSculpt-3D/releases/latest).
2. Vérifiez son empreinte SHA-256 (voir ci-dessous).
3. Double-cliquez sur le fichier : aucune installation ni connexion Internet n'est
   nécessaire. Windows SmartScreen peut afficher un avertissement car l'exécutable n'est
   pas signé.
4. Vos préférences sont enregistrées dans `settings/settings.json`, à côté de
   l'exécutable. Les 3 cases de sécurité restent toujours à confirmer avant un
   téléchargement.

### Vérifier l'intégrité du téléchargement

PowerShell, depuis le dossier qui contient le fichier :

```powershell
Get-FileHash .\ErgoSculpt-3D-v3.20.0-Portable.exe -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

Les deux empreintes doivent être identiques.

### Contenu du dossier portable (build local)

Le dossier ci-dessous est produit par `node scripts/clean-release.cjs` pour une diffusion
locale. La release GitHub, elle, contient l'exécutable, les licences et `SHA256SUMS.txt` :

```text
release/
├── ErgoSculpt-3D-v3.20.0-Portable.exe   # Application portable Windows (x64)
├── SHA256SUMS.txt                      # Empreinte SHA-256 de l'exécutable
├── ErgoSculpt-3D.ico                   # Icône Windows dédiée
├── app-preview.png                     # Capture utilisée par ce README
├── README.md                           # Ce guide
├── CHANGELOG.md                        # Historique complet des versions
├── RELEASE_NOTES.md                    # Notes de version (section la plus récente en tête)
├── LICENSE                             # Licence du code (MIT)
├── LICENSE-MODELS.md                   # Licence des modèles (CC BY 4.0)
├── NOTICE.md                           # Périmètre de la licence
├── THIRD_PARTY.md                      # Bibliothèques et ressources tierces
├── OFL.txt                             # Licence SIL OFL 1.1 de la police Inter
├── documentation/                      # Roadmap, backlog, architecture et rapports d'audit
└── settings/
    └── settings.json                   # Préférences utilisateur sauvegardées localement
```

## Application de bureau uniquement

Le dépôt ne produit plus de bundle web : la page de présentation et la seconde entrée du build
Vite ont été retirées en **3.20.0**. Le build génère uniquement `dist/app/index.html`, que
l'exécutable Electron ouvre directement.

Le bouton de don est actif : le bouton d'en-tête, la carte « Soutenir le projet » et la modal
pointent vers **Ko-fi** (`https://ko-fi.com/hollowcompassdev`), l'URL câblée dans `DONATION_URL`
(`src/ui/dialogs.js`). Le paiement se fait chez Ko-fi, hors application, sans SDK ni cookie.

## Développement & compilation

Convention d'atelier sous Windows : `npm.cmd` fonctionne (npm 12.2.3) pour les scripts de
`package.json` (`npm.cmd run test`, `npm.cmd run build`, `npm.cmd run verify` …) ; ne jamais
appeler `npm.ps1` (bloqué par la politique d'exécution PowerShell). Les commandes ci-dessous
appellent Node directement (`node node_modules/...`), ce qui reste la voie la plus portable —
`scripts/checks/deps.cjs` appelle déjà `npm.cmd`. Node **26** est requis
(`engines.node` : `>=26 <27`) : une montée majeure décale les empreintes figées de
`tests/variant-smoke.test.js` (V8 recalcule `Math.sin` / `Math.cos`).

Les outils de l'atelier (Node, npm, Git/MinGit, GitHub CLI `gh`) sont hors dépôt : inventaire
et politique dans `HUB-OUTILS.md` → `I:\IA Apps\REGLES-PARTAGEES.md` (dossier partagé
`I:\IA Apps Tools\`).
Règle : **aucun téléchargement sans accord préalable de l'utilisateur**.

```bash
node node_modules/vite/bin/vite.js              # Serveur de développement Vite
node node_modules/vite/bin/vite.js build        # Build de production hors-ligne (dist/)
node --test                                      # Tests unitaires (184)
node node_modules/eslint/bin/eslint.js .         # Linter minimal (no-undef / no-unused-vars)
node node_modules/electron-builder/out/cli/cli.js --win portable  # exe portable
node scripts/clean-release.cjs                   # Prépare release/ (docs, SHA-256, settings/)
node scripts/release-check.cjs --i18n --strict  # Contrôles avant/après build
node scripts/release-check.cjs --deps            # Veille dépendances (versions + CVE)
node scripts/audit-final.cjs                     # Rapport d'audit (docs/audit-final-<version>.md)
node scripts/generate-codemap.cjs                # Régénère codemap.md
```

Les mêmes étapes existent en scripts : `npm.cmd run test`, `npm.cmd run lint`,
`npm.cmd run build`, `npm.cmd run verify`, `npm.cmd run audit`, `npm.cmd run build:exe`.

La CI GitHub Actions (`.github/workflows/ci.yml`) rejoue le linter, `node --test`, le build
et `release-check --i18n --strict --no-smoke --no-tests` (les tests sont lancés par l'étape
précédente) sous Node 26.15.1.

Structure du dépôt :

```text
app/            interface de l'application (HTML, modales, identifiants du DOM)
src/            code partagé : géométrie, exports, i18n
electron/       fenêtre, navigation verrouillée, persistance settings
tests/          suite de tests node --test
scripts/        build, vérifications, codemap, audit
docs/           architecture, roadmap, backlog, runbook, état de session
```

## Documentation

- [CHANGELOG.md](./CHANGELOG.md) - historique complet (`v1.0.0` → `v3.20.0`).
- [RELEASE_NOTES.md](./RELEASE_NOTES.md) — notes de version, de la plus récente à la
  1.8.1, dans un fichier unique.
- [Roadmap produit](./docs/roadmap.md) — historique produit et cadre réglementaire.
- [Backlog](./docs/backlog.md) — priorités P0 à P3, état, effort et ordre recommandé.
- [État de session](./docs/etat-session.md) — état livré, décisions, points ouverts et
  ordre de release.
- [Architecture](./docs/architecture.md) — vue d'ensemble en une page : modules, flux
  d'export, invariants, ajout d'une zone.
- [Licence des modèles](./LICENSE-MODELS.md) — CC BY 4.0 en quatre langues, avec la forme
  d'attribution.
- [Site du projet](https://hollowcompass.dev/projets/ergosculpt-3d/) — page de présentation
  publiée sur hollowcompass.dev, avec le lien vers ce dépôt.

`codemap.md` est un index de navigation généré localement par
`node scripts/generate-codemap.cjs` : il n'est pas versionné et n'est pas livré avec
l'exécutable.

## Licence

- **Modèles générés** (`.STL`, `.3MF` exportés et objets imprimés) :
  [CC BY 4.0](./LICENSE-MODELS.md) — partage et modification autorisés, **y compris
  commercialement**, **attribution** obligatoire, signalement des modifications. La vente
  des fichiers et des impressions est autorisée pour tous, sous réserve d'attribution.
- **Code de l'application** : licence **MIT** — usage, modification et redistribution
  autorisés, y compris commercialement, avec conservation de la mention de copyright et
  du texte de la licence — voir [LICENSE](./LICENSE). Le périmètre exact et ce que la
  licence ne couvre pas sont décrits dans [NOTICE.md](./NOTICE.md).
- Aucun droit n'est concédé sur le nom, le logo ou les marques ErgoSculpt 3D.
- **Ressources tierces** (three.js, Electron, Tailwind CSS, Vite pour le build, police
  Inter) :
  [THIRD_PARTY.md](./THIRD_PARTY.md). La police Inter est livrée avec son texte OFL 1.1
  dans [public/fonts/OFL.txt](./public/fonts/OFL.txt).

La licence est rappelée dans l'interface, dans le fichier `LICENCE.txt` des archives
`.ZIP`, dans les métadonnées `.3MF` et dans l'en-tête des `.STL`.

## Contribuer et signaler un problème

Les rapports de bogues et les demandes passent par les
[issues GitHub](https://github.com/hollow-compass/ErgoSculpt-3D/issues). Les pull requests
sont examinées au cas par cas, sans engagement de délai.

Pour un problème de sécurité, ne publiez pas les détails dans une issue publique :
contactez le mainteneur depuis son [profil GitHub](https://github.com/hollow-compass).
