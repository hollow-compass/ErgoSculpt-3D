# ErgoSculpt 3D v3.13.0

**ErgoSculpt 3D** est un générateur paramétrique 3D d'accessoires de **bien-être, détente musculaire et récupération sportive** imprimables en 3D (`.STL` et `.3MF`), livré sous forme d'exécutable Windows portable **100 % hors-ligne**.

> **Usage bien-être non médical :** Les objets générés ne sont pas des dispositifs médicaux. Ils ne remplacent pas un avis ou un soin dispensé par un professionnel de santé qualifié.

---

## Fonctionnalités clés

- **10 variantes paramétriques** : 5 zones (*Nuque & Cervicales*, *Trapèzes & Épaules*, *Bas du dos / Lombaires*, *Voûte plantaire*, *Jambes — cuisses & mollets*) × 2 modes (*Auto-massage* et *Par un proche*). Les exports vérifient les triangles dégénérés, les arêtes ouvertes et l’orientation des arêtes; ce contrôle ne constitue pas une certification d’imprimabilité ni un contrôle des auto-intersections.
- **Découpe en `2 moitiés à coller` (coupe et pose à plat proposées; à vérifier dans le slicer)** :
  - **Coupe longitudinale + goupilles d’alignement Ø 6 mm** proposée sur les outils manuels coplanaires (2 extrémités + milieu, **4ᵉ goupille dans la base de la Canne J-Hook** ; logements percés dans les deux plans de joint : aucun sens de montage possible). Les goupilles font **2 × la profondeur du logement − 1 mm** (9 mm pour un logement de 5 mm) : ce jeu axial laisse les 2 faces de collage se plaquer, sans jour visible.
  - **Coupe transversale + goupille cannelée 45°** proposée sur certains modèles de révolution.
  - Conservation automatique **sans découpe en 2 moitiés** sur les modèles déjà optimaux (*Berceau Sous-Occipital* — corps + 2 embouts TPU vissés — et rouleaux vissés TPU).
- **Réglages rapides** :
  - *Arrondi des points de contact* sur 3 crans (`Large & Doux` · `Équilibré` · `Ciblé & Ferme`)
  - *Gabarit anatomique* sur 3 crans (`Compact (S)` · `Standard (M)` · `Large (L)`)
  - *Texture de surface* : **lisse uniquement** — l'option « Texturée » a été retirée en v3.3.0.
- **Mode bi-matière `Monobloc | Embouts vissés (TPU)`** :
  - Vis mâle générée dans le corps rigide (PLA+ / PETG, pas hélicoïdal `2,4 mm` à 45°); supports et tolérances doivent être vérifiés avec le slicer et l’imprimante utilisés.
  - **Taraudage femelle dans les embouts / manchons souples TPU** (95A / 85A, bague moletée de serrage à la main, plafond interne conique 45°).
  - Jeu de filetage réglable sur 3 crans (`Serré 0,15 mm` · `Standard 0,25 mm` · `Large 0,40 mm`) et vue 3D `Assemblé | Éclaté`.
- **Berceau sous-occipital** : **embouts TPU vissés obligatoires** (pas d'option monobloc — un appui rigide direct sur la nuque est mal toléré) et option **« Empreintes pour patins antidérapants »** (4 logements Ø 12,6 mm sous la semelle, désactivée par défaut) pour des patins adhésifs Ø 12 mm.
- **Visualisation 3D plein cadre adaptative & exports en objets séparés (pose suggérée, `Z = 0 mm`)** :
  - Fenêtre 3D fluide s'adaptant automatiquement à la taille de l'écran et de la fenêtre + bouton **`Agrandir`** plein cadre (`Échap`).
  - **`.STL`** : pièce unique ou **archive `.ZIP` de fichiers `.STL` séparés** (1 fichier `.STL` indépendant par pièce + téléchargement direct pièce par pièce), à organiser dans votre slicer.
  - **`.3MF`** multi-objets : **1 `<object>` par pièce physique**, centré à l'origine avec sa pose d'impression. Le slicer arrange, oriente et supporte les objets.
  - **Moule de rangement** (`.STL`, deux moitiés + clé de liaison) : archive séparée contenant la moitié basse (cavité du dessous de l'outil) et la moitié haute (cavité du dessus), chacune fermée et manifold, plus la clé qui glisse dans les rainures en queue d'aronde de leurs deux joues longues. **Aperçu dans la vue 3D** : le bouton *Moule* pose la moitié basse à côté de la pièce et recadre la caméra, sans toucher aux exports d'outils.
- **Interface confort & sécurité intégrée** : Mode Jour / Nuit, bascule `Plein | Filaire`, validation obligatoire des 3 engagements *Mentions & Sécurité* avant tout téléchargement, et sauvegarde portable automatique dans `settings/settings.json`.
- **Durcissement (v2.6.0)** : politique de sécurité **CSP stricte** injectée au build (`script-src 'self'`, `connect-src 'self'`, aucun script tiers possible), contrôles pilotés par un dispatcher unique (aucun gestionnaire inline), et application Electron **sandboxée** avec permissions refusées, `webview` désactivée et **aucune requête réseau** possible.
- **Soutenir le projet** : carte dans l’onglet *À propos & Sécurité*, modal détaillée et icône ♥ dans l’en-tête — un simple lien `https://` (aucun SDK, aucun cookie, aucune donnée collectée ; le paiement se fait chez PayPal). L’interface reste masquée tant qu’aucune adresse de don n’est configurée (`DONATION_URL` dans `src/app.js`).
- **Cotes 3D** : affichage autour du modèle de la largeur, profondeur et hauteur en millimètres, recalculées selon les paramètres; bouton pour masquer les cotes, automatiquement masquées en vue éclatée ou dans une petite fenêtre.
- **Pas de pré-slicer** : l'application ne saisit pas la taille du plateau, ne range pas les pièces et ne vérifie pas « ça rentre ». Elle fournit les modèles et les options ; le slicer arrange, oriente, ajoute les supports et signale ce qui dépasse.
- **Zone Jambes** : rouleau à poignée pistolet (une main, l'autre stabilise la jambe), tambour libre sur axe Ø 12, contact **Monobloc** ou **TPU**, et option **roulements 6901** (12 × 24 × 6 mm) sur le tambour monobloc.

Les réglages et matériaux affichés sont des recommandations indicatives. La géométrie doit être inspectée dans le slicer et la pièce imprimée doit être validée pour l’usage et la machine envisagés. Les fichiers `.3MF` contiennent la géométrie et un mémo; ils ne configurent pas automatiquement le slicer.

---

## Utilisation rapide (Windows Portable)

1. Ouvrez le dossier `release/` et double-cliquez sur **`ErgoSculpt-3D-v3.13.0-Portable.exe`**.
2. Aucune installation ni connexion Internet n'est nécessaire.
3. Vos préférences d'interface et de configuration sont enregistrées automatiquement dans `settings/settings.json` (les 3 cases de sécurité restent toujours à confirmer avant téléchargement).

### Version web

Le bundle statique (`dist/`) sert deux pages :

```text
/        → présentation (FR / EN / ES / DE)
/app/    → application 3D
```

L'exécutable Windows ouvre directement `/app/` : la présentation ne s'affiche que sur le
site. Déploiement et recette : [`deploy/truenas/README.md`](./deploy/truenas/README.md).

### Contenu du dossier portable (`release/`)

```text
release/
├── ErgoSculpt-3D-v3.13.0-Portable.exe   # Application portable Windows (x64)
├── SHA256SUMS.txt                      # Empreinte SHA-256 de l'exécutable
├── ErgoSculpt-3D.ico                   # Icône Windows dédiée
├── README.md                           # Ce guide rapide
├── CHANGELOG.md                        # Historique complet des versions
├── RELEASE_NOTES.md                    # Notes de version (section la plus récente en tête)
├── LICENSE                             # Licence du code (MIT)
├── LICENSE-MODELS.md                   # Licence des modèles (CC BY 4.0)
├── THIRD_PARTY.md                      # Bibliothèques et ressources tierces
├── OFL.txt                             # Licence SIL OFL 1.1 de la police Inter
├── deploy/                             # Guides d'hébergement du bundle web (TrueNAS)
├── documentation/                      # Feuille de route, plans et rapports d'audit
└── settings/
    └── settings.json                   # Préférences utilisateur sauvegardées localement
```

**Vérifier l'intégrité du téléchargement** (PowerShell, depuis `release/`) :

```powershell
Get-FileHash .\ErgoSculpt-3D-v3.13.0-Portable.exe -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

Les deux empreintes doivent être identiques.

---

## Licence

- **Modèles générés** (`.STL`, `.3MF` exportés et objets imprimés) : [CC BY 4.0](./LICENSE-MODELS.md) — partage et modification autorisés, **y compris commercialement**, **attribution** obligatoire, signalement des modifications. La **vente** des fichiers et des impressions est ouverte à tous, y compris à l'auteur.
- **Code de l'application** : licence **MIT** — usage, modification et redistribution autorisés, y compris commercialement, avec conservation de la mention de copyright et du texte de la licence — voir [LICENSE](./LICENSE).
- Aucun droit n'est concédé sur le nom, le logo ou les marques ErgoSculpt 3D.
- **Ressources tierces** (three.js, Electron, Vite, Tailwind CSS, police Inter) : voir [THIRD_PARTY.md](./THIRD_PARTY.md). La police Inter est livrée avec son texte OFL 1.1 dans [public/fonts/OFL.txt](./public/fonts/OFL.txt).

La licence est rappelée dans l'interface, dans le fichier `LICENCE.txt` des archives `.ZIP`, dans les métadonnées `.3MF` et dans l'en-tête des `.STL`.

---

## Développement & Compilation

`npm` peut être bloqué par la politique d'exécution PowerShell : les commandes
ci-dessous appellent Node directement. Node **26** est requis (`engines.node` :
`>=26 <27`) : une montée majeure décale les empreintes figées de
`tests/variant-smoke.test.js` (V8 recalcule `Math.sin`/`Math.cos`).

```bash
node node_modules/vite/bin/vite.js              # Serveur de développement Vite
node node_modules/vite/bin/vite.js build        # Build de production hors-ligne (dist/)
node --test                                      # Tests unitaires (106)
node node_modules/electron-builder/out/cli/cli.js --win portable  # exe portable
node scripts/clean-release.cjs                   # Prépare release/ (docs, SHA-256, settings/)
node scripts/release-check.cjs --web --i18n --strict  # Contrôles avant/après build
node scripts/release-check.cjs --deps            # Veille dépendances (versions + CVE, avertissements)
node scripts/audit-final.cjs                     # Rapport d'audit (docs/audit-final-<version>.md)
node scripts/generate-codemap.cjs                # Régénère codemap.md
```

---

## Documentation

- [CHANGELOG.md](./CHANGELOG.md) - historique complet (`v1.0.0` → `v3.13.0`).
- [RELEASE_NOTES.md](./RELEASE_NOTES.md) — toutes les notes de version, de la plus récente à la 1.8.1, dans un **fichier unique** (versions antérieures : voir le CHANGELOG) : à la racine du dépôt et du dossier portable.
- `docs/roadmap.md` - feuille de route produit (livrée dans `documentation/` ; source du dossier portable).
- `docs/backlog.md` - backlog priorisé : P0 à P3, état prêt/bloqué, effort et ordre recommandé.
- `docs/etat-session.md` - état livré, décisions, points ouverts et ordre de release : point de reprise d'une session.
- `docs/architecture.md` (livré dans `documentation/`) — vue d'ensemble en une page : modules, flux d'export, invariants, ajouter une zone.
- `docs/audit-final-3.10.1.md` - dernier rapport d'audit (versions, liens, encodage, bundle, tags, livrable), généré par `node scripts/audit-final.cjs`.
- [LICENSE-MODELS.md](./LICENSE-MODELS.md) - licence des modèles exportés (CC BY 4.0) en quatre langues, avec la forme d'attribution.
- `deploy/truenas/README.md` - héberger le bundle web sur TrueNAS SCALE (Docker, nginx, réseau local), avec la procédure de mise à jour.
- `codemap.md` — index de navigation du code (ancres `fichier:ligne`, sections de `src/app.js` et `src/geometry/`, 10 variantes zone × mode, contrat DOM). Généré par `node scripts/generate-codemap.cjs` ; fichier local non versionné (`.gitignore`) et non livré avec l'exe.
