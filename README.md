# ErgoSculpt 3D v3.16.1

**ErgoSculpt 3D** est un gÃ©nÃ©rateur paramÃ©trique 3D d'accessoires de **bien-Ãªtre, dÃ©tente musculaire et rÃ©cupÃ©ration sportive** imprimables en 3D (`.STL` et `.3MF`), livrÃ© sous forme d'exÃ©cutable Windows portable **100 % hors-ligne**.

> **Usage bien-Ãªtre non mÃ©dical :** Les objets gÃ©nÃ©rÃ©s ne sont pas des dispositifs mÃ©dicaux. Ils ne remplacent pas un avis ou un soin dispensÃ© par un professionnel de santÃ© qualifiÃ©.

---

## FonctionnalitÃ©s clÃ©s

- **10 variantes paramÃ©triques** : 5 zones (*Nuque & Cervicales*, *TrapÃ¨zes & Ã‰paules*, *Bas du dos / Lombaires*, *VoÃ»te plantaire*, *Jambes â€” cuisses & mollets*) Ã— 2 modes (*Auto-massage* et *Par un proche*). Les exports vÃ©rifient les triangles dÃ©gÃ©nÃ©rÃ©s, les arÃªtes ouvertes et lâ€™orientation des arÃªtes; ce contrÃ´le ne constitue pas une certification dâ€™imprimabilitÃ© ni un contrÃ´le des auto-intersections.
- **DÃ©coupe en `2 moitiÃ©s Ã  coller` (coupe et pose Ã  plat proposÃ©es; Ã  vÃ©rifier dans le slicer)** :
  - **Coupe longitudinale + goupilles dâ€™alignement Ã˜ 6 mm** proposÃ©e sur les outils manuels coplanaires (2 extrÃ©mitÃ©s + milieu, **4áµ‰ goupille dans la base de la Canne J-Hook** ; logements percÃ©s dans les deux plans de joint : aucun sens de montage possible). Les goupilles font **2 Ã— la profondeur du logement âˆ’ 1 mm** (9 mm pour un logement de 5 mm) : ce jeu axial laisse les 2 faces de collage se plaquer, sans jour visible.
  - **Coupe transversale + goupille cannelÃ©e 45Â°** proposÃ©e sur certains modÃ¨les de rÃ©volution.
  - Conservation automatique **sans dÃ©coupe en 2 moitiÃ©s** sur les modÃ¨les dÃ©jÃ  optimaux (*Berceau Sous-Occipital* â€” corps + 2 embouts TPU vissÃ©s â€” et rouleaux vissÃ©s TPU).
- **RÃ©glages rapides** :
  - *Arrondi des points de contact* sur 3 crans (`Large & Doux` Â· `Ã‰quilibrÃ©` Â· `CiblÃ© & Ferme`)
  - *Gabarit anatomique* sur 3 crans (`Compact (S)` Â· `Standard (M)` Â· `Large (L)`)
  - *Texture de surface* : **lisse uniquement** â€” l'option Â« TexturÃ©e Â» a Ã©tÃ© retirÃ©e en v3.3.0.
- **Mode bi-matiÃ¨re `Monobloc | Embouts vissÃ©s (TPU)`** :
  - Vis mÃ¢le gÃ©nÃ©rÃ©e dans le corps rigide (PLA+ / PETG, pas hÃ©licoÃ¯dal `2,4 mm` Ã  45Â°); supports et tolÃ©rances doivent Ãªtre vÃ©rifiÃ©s avec le slicer et lâ€™imprimante utilisÃ©s.
  - **Taraudage femelle dans les embouts / manchons souples TPU** (95A / 85A, bague moletÃ©e de serrage Ã  la main, plafond interne conique 45Â°).
  - Jeu de filetage rÃ©glable sur 3 crans (`SerrÃ© 0,15 mm` Â· `Standard 0,25 mm` Â· `Large 0,40 mm`) et vue 3D `AssemblÃ© | Ã‰clatÃ©`.
- **Berceau sous-occipital** : **embouts TPU vissÃ©s obligatoires** (pas d'option monobloc â€” un appui rigide direct sur la nuque est mal tolÃ©rÃ©) et option **Â« Empreintes pour patins antidÃ©rapants Â»** (4 logements Ã˜ 12,6 mm sous la semelle, dÃ©sactivÃ©e par dÃ©faut) pour des patins adhÃ©sifs Ã˜ 12 mm.
- **Visualisation 3D plein cadre adaptative & exports en objets sÃ©parÃ©s (pose suggÃ©rÃ©e, `Z = 0 mm`)** :
  - FenÃªtre 3D fluide s'adaptant automatiquement Ã  la taille de l'Ã©cran et de la fenÃªtre + bouton **`Agrandir`** plein cadre (`Ã‰chap`).
  - **`.STL`** : piÃ¨ce unique ou **archive `.ZIP` de fichiers `.STL` sÃ©parÃ©s** (1 fichier `.STL` indÃ©pendant par piÃ¨ce + tÃ©lÃ©chargement direct piÃ¨ce par piÃ¨ce), Ã  organiser dans votre slicer.
  - **`.3MF`** multi-objets : **1 `<object>` par piÃ¨ce physique**, centrÃ© Ã  l'origine avec sa pose d'impression. Le slicer arrange, oriente et supporte les objets.
- **Interface confort & sÃ©curitÃ© intÃ©grÃ©e** : Mode Jour / Nuit, bascule `Plein | Filaire`, validation obligatoire des 3 engagements *Mentions & SÃ©curitÃ©* avant tout tÃ©lÃ©chargement, et sauvegarde portable automatique dans `settings/settings.json`.
- **Durcissement (v2.6.0)** : politique de sÃ©curitÃ© **CSP stricte** injectÃ©e au build (`script-src 'self'`, `connect-src 'self'`, aucun script tiers possible), contrÃ´les pilotÃ©s par un dispatcher unique (aucun gestionnaire inline), et application Electron **sandboxÃ©e** avec permissions refusÃ©es, `webview` dÃ©sactivÃ©e et **aucune requÃªte rÃ©seau** possible.
- **Soutenir le projet** : carte dans lâ€™onglet *Ã€ propos & SÃ©curitÃ©*, modal dÃ©taillÃ©e et icÃ´ne â™¥ dans lâ€™en-tÃªte â€” un simple lien `https://` (aucun SDK, aucun cookie, aucune donnÃ©e collectÃ©e ; le paiement se fait chez PayPal). Lâ€™interface reste masquÃ©e tant quâ€™aucune adresse de don nâ€™est configurÃ©e (`DONATION_URL` dans `src/app.js`).
- **Cotes 3D** : affichage autour du modÃ¨le de la largeur, profondeur et hauteur en millimÃ¨tres, recalculÃ©es selon les paramÃ¨tres; bouton pour masquer les cotes, automatiquement masquÃ©es en vue Ã©clatÃ©e ou dans une petite fenÃªtre.
- **Pas de prÃ©-slicer** : l'application ne saisit pas la taille du plateau, ne range pas les piÃ¨ces et ne vÃ©rifie pas Â« Ã§a rentre Â». Elle fournit les modÃ¨les et les options ; le slicer arrange, oriente, ajoute les supports et signale ce qui dÃ©passe.
- **Zone Jambes** : rouleau Ã  poignÃ©e pistolet (une main, l'autre stabilise la jambe), tambour libre sur axe Ã˜ 12, contact **Monobloc** ou **TPU**, et option **roulements 6901** (12 Ã— 24 Ã— 6 mm) sur le tambour monobloc.

Les rÃ©glages et matÃ©riaux affichÃ©s sont des recommandations indicatives. La gÃ©omÃ©trie doit Ãªtre inspectÃ©e dans le slicer et la piÃ¨ce imprimÃ©e doit Ãªtre validÃ©e pour lâ€™usage et la machine envisagÃ©s. Les fichiers `.3MF` contiennent la gÃ©omÃ©trie et un mÃ©mo; ils ne configurent pas automatiquement le slicer.

---

## Utilisation rapide (Windows Portable)

1. Ouvrez le dossier `release/` et double-cliquez sur **`ErgoSculpt-3D-v3.16.1-Portable.exe`**.
2. Aucune installation ni connexion Internet n'est nÃ©cessaire.
3. Vos prÃ©fÃ©rences d'interface et de configuration sont enregistrÃ©es automatiquement dans `settings/settings.json` (les 3 cases de sÃ©curitÃ© restent toujours Ã  confirmer avant tÃ©lÃ©chargement).

### Version web

Le bundle statique (`dist/`) sert deux pages :

```text
/        â†’ prÃ©sentation (FR / EN / ES / DE)
/app/    â†’ application 3D
```

L'exÃ©cutable Windows ouvre directement `/app/` : la prÃ©sentation ne s'affiche que sur le
site. DÃ©ploiement et recette : [`deploy/truenas/README.md`](./deploy/truenas/README.md).

### Contenu du dossier portable (`release/`)

```text
release/
â”œâ”€â”€ ErgoSculpt-3D-v3.16.1-Portable.exe   # Application portable Windows (x64)
â”œâ”€â”€ SHA256SUMS.txt                      # Empreinte SHA-256 de l'exÃ©cutable
â”œâ”€â”€ ErgoSculpt-3D.ico                   # IcÃ´ne Windows dÃ©diÃ©e
â”œâ”€â”€ README.md                           # Ce guide rapide
â”œâ”€â”€ CHANGELOG.md                        # Historique complet des versions
â”œâ”€â”€ RELEASE_NOTES.md                    # Notes de version (section la plus rÃ©cente en tÃªte)
â”œâ”€â”€ LICENSE                             # Licence du code (MIT)
â”œâ”€â”€ LICENSE-MODELS.md                   # Licence des modÃ¨les (CC BY 4.0)
â”œâ”€â”€ THIRD_PARTY.md                      # BibliothÃ¨ques et ressources tierces
â”œâ”€â”€ OFL.txt                             # Licence SIL OFL 1.1 de la police Inter
â”œâ”€â”€ deploy/                             # Guides d'hÃ©bergement du bundle web (TrueNAS)
â”œâ”€â”€ documentation/                      # Feuille de route, plans et rapports d'audit
â””â”€â”€ settings/
    â””â”€â”€ settings.json                   # PrÃ©fÃ©rences utilisateur sauvegardÃ©es localement
```

**VÃ©rifier l'intÃ©gritÃ© du tÃ©lÃ©chargement** (PowerShell, depuis `release/`) :

```powershell
Get-FileHash .\ErgoSculpt-3D-v3.16.1-Portable.exe -Algorithm SHA256
Get-Content .\SHA256SUMS.txt
```

Les deux empreintes doivent Ãªtre identiques.

---

## Licence

- **ModÃ¨les gÃ©nÃ©rÃ©s** (`.STL`, `.3MF` exportÃ©s et objets imprimÃ©s) : [CC BY 4.0](./LICENSE-MODELS.md) â€” partage et modification autorisÃ©s, **y compris commercialement**, **attribution** obligatoire, signalement des modifications. La **vente** des fichiers et des impressions est ouverte Ã  tous, y compris Ã  l'auteur.
- **Code de l'application** : licence **MIT** â€” usage, modification et redistribution autorisÃ©s, y compris commercialement, avec conservation de la mention de copyright et du texte de la licence â€” voir [LICENSE](./LICENSE).
- Aucun droit n'est concÃ©dÃ© sur le nom, le logo ou les marques ErgoSculpt 3D.
- **Ressources tierces** (three.js, Electron, Vite, Tailwind CSS, police Inter) : voir [THIRD_PARTY.md](./THIRD_PARTY.md). La police Inter est livrÃ©e avec son texte OFL 1.1 dans [public/fonts/OFL.txt](./public/fonts/OFL.txt).

La licence est rappelÃ©e dans l'interface, dans le fichier `LICENCE.txt` des archives `.ZIP`, dans les mÃ©tadonnÃ©es `.3MF` et dans l'en-tÃªte des `.STL`.

---

## DÃ©veloppement & Compilation

`npm` peut Ãªtre bloquÃ© par la politique d'exÃ©cution PowerShell : les commandes
ci-dessous appellent Node directement. Node **26** est requis (`engines.node` :
`>=26 <27`) : une montÃ©e majeure dÃ©cale les empreintes figÃ©es de
`tests/variant-smoke.test.js` (V8 recalcule `Math.sin`/`Math.cos`).

```bash
node node_modules/vite/bin/vite.js              # Serveur de dÃ©veloppement Vite
node node_modules/vite/bin/vite.js build        # Build de production hors-ligne (dist/)
node --test                                      # Tests unitaires (111)
node node_modules/electron-builder/out/cli/cli.js --win portable  # exe portable
node scripts/clean-release.cjs                   # PrÃ©pare release/ (docs, SHA-256, settings/)
node scripts/release-check.cjs --web --i18n --strict  # ContrÃ´les avant/aprÃ¨s build
node scripts/release-check.cjs --deps            # Veille dÃ©pendances (versions + CVE, avertissements)
node scripts/audit-final.cjs                     # Rapport d'audit (docs/audit-final-<version>.md)
node scripts/generate-codemap.cjs                # RÃ©gÃ©nÃ¨re codemap.md
```

---

## Documentation

- [CHANGELOG.md](./CHANGELOG.md) - historique complet (`v1.0.0` â†’ `v3.16.1`).
- [RELEASE_NOTES.md](./RELEASE_NOTES.md) â€” toutes les notes de version, de la plus rÃ©cente Ã  la 1.8.1, dans un **fichier unique** (versions antÃ©rieures : voir le CHANGELOG) : Ã  la racine du dÃ©pÃ´t et du dossier portable.
- `docs/roadmap.md` - feuille de route produit (livrÃ©e dans `documentation/` ; source du dossier portable).
- `docs/backlog.md` - backlog priorisÃ© : P0 Ã  P3, Ã©tat prÃªt/bloquÃ©, effort et ordre recommandÃ©.
- `docs/etat-session.md` - Ã©tat livrÃ©, dÃ©cisions, points ouverts et ordre de release : point de reprise d'une session.
- `docs/architecture.md` (livrÃ© dans `documentation/`) â€” vue d'ensemble en une page : modules, flux d'export, invariants, ajouter une zone.
- `node scripts/audit-final.cjs` - rapport d'audit gÃ©nÃ©rÃ© Ã  la demande (versions, liens, encodage, bundle, tags, livrable) ; Ã©crit `docs/audit-final-<version>.md`, non versionnÃ©.
- [LICENSE-MODELS.md](./LICENSE-MODELS.md) - licence des modÃ¨les exportÃ©s (CC BY 4.0) en quatre langues, avec la forme d'attribution.
- `deploy/truenas/README.md` - hÃ©berger le bundle web sur TrueNAS SCALE (Docker, nginx, rÃ©seau local), avec la procÃ©dure de mise Ã  jour.
- `codemap.md` â€” index de navigation du code (ancres `fichier:ligne`, sections de `src/app.js` et `src/geometry/`, 10 variantes zone Ã— mode, contrat DOM). GÃ©nÃ©rÃ© par `node scripts/generate-codemap.cjs` ; fichier local non versionnÃ© (`.gitignore`) et non livrÃ© avec l'exe.
