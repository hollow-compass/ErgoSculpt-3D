# Notes de version — ErgoSculpt 3D

Toutes les notes de version, de la plus récente à la plus ancienne. Les versions
antérieures à la version 1.8.1 n'ont pas de notes séparées : voir le
[`CHANGELOG.md`](./CHANGELOG.md).

Ce fichier est mis à jour à chaque version : la nouvelle section est ajoutée en tête,
juste après ce préambule.

## v3.20.1 — 2 janvier 2027

**Distribution :** application Windows portable x64.

Finitions i18n et documentation. Les derniers libellés restés en français en anglais, espagnol et allemand sont traduits : bouton de vue (« Réduire »), badge de sécurité (« 1 / 3 validés », « 2 / 3 validés », « 3 / 3 validés ✓ »), note des roulements 6901 et noms de cadre. Les valeurs par défaut d'`app/index.html` sont réalignées sur `src/data/zones.js` (plus de français périmé avant hydratation). Documentation corrigée (historique des versions laissé en français, compteurs de tests à 184) et nouvelle garde de test sur les libellés dynamiques.

L'exécutable a été reconstruit le 2 janvier 2027 avec ces corrections (Electron 45.8.3, Vite 8.4.6), sans autre changement de comportement.

## v3.20.0 — 12 décembre 2026

**Distribution :** application Windows portable x64.

Le bundle web est retiré définitivement. Le dépôt ne produit plus que l'application Electron : la page de présentation, la seconde entrée du build Vite, la recette HTTP (`check-lan`), le mode `--web` de `release-check` et la pastille « Version web » disparaissent. Les gardes de sécurité du livrable — CSP présente, aucun attribut `on*=`, aucun `eval`, aucune URL externe — restent vérifiées par défaut sur `dist/app/index.html`. Un seul canal de distribution demeure : l'exécutable portable, publié ici.

L'exécutable a été recompilé le 27/12/2026 depuis le refactor interne du 15/12 (sans changement de comportement) ; `app-preview.png` est actualisée (v3.20.0) et les notices de licences Chromium et composants tiers accompagnent désormais l'application (`resources/LICENSES.chromium.html`). L'exécutable a été reconstruit le 1er janvier 2027 avec Electron 45.8.3 (alignement sur le lock, aucun changement fonctionnel).

Maintenance des outils de construction (aucun changement fonctionnel) : Vite 8.4.6, ESLint 10.17.0, PostCSS 8.5.35, globals 17.15.1 ; l'exécutable 3.20.0 a été reconstruit en conséquence avec ces versions.

## v3.19.2 — 12 décembre 2026

**Distribution :** application Windows portable x64.

Traductions complétées. Vingt libellés restaient en français en anglais, espagnol et allemand : cotes, pastille de jeu, conseils d'impression, badge `L × P × H`, libellé de version, et toute la fiche des deux modèles « kit » (titre, sous-titre, consigne, description de découpe, supports — ce dernier fuyait jusque dans les métadonnées `.3MF`). Les chaînes composées passent désormais par le mécanisme de traduction avec paramètres ; la typographie suit la langue (deux-points, guillemets espagnols). Deux tests verrouillent les clés dupliquées et la couverture des libellés des données.

## v3.19.1 — 11 décembre 2026

**Distribution :** application Windows portable x64.

Le bouton **Soutenir le projet** est actif : le don se fait sur Ko-fi (`https://ko-fi.com/hollowcompassdev`), hors application, sans SDK, sans cookie et sans collecte de données. Le libellé de la modal et son texte suivent.

## v3.19.0 — 11 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le rouleau lombaire à cadre bi-poignée gagne un **choix de contact** : tambour PETG (monobloc) ou tambour TPU 95A. Même forme, même axe, toujours 4 pièces — le TPU adoucit le contact sur un dos sensible. Seul le kit rigide a été imprimé à ce jour.

## v3.18.0 — 11 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Nouveau modèle pour le bas du dos en mode « par un proche » : un **rouleau Peanut à cadre bi-poignée**, kit de 4 pièces en PETG imprimé sans support. Le contact est celui de la version autonome — gorge rachidienne Ø 28,1 mm, lobes Ø 72,7 mm — mais le tambour tourne libre sur un axe tenu à deux mains. Imprimé en matériau rigide à l'échelle 100 % ; le confort en binôme reste à valider.

## v3.17.2 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correction de la vue éclatée du rouleau *Jambes / auto-massage* : le capuchon d'axe restait collé au bout de la tige.

L'axe glissait de 81 mm vers l'extérieur et le capuchon de 86,4 mm dans le même sens — 5 mm de plus, alors que le filetage de l'axe dépasse de plus que ça une fois l'axe décalé. Les deux pièces se retrouvaient donc bout à bout, comme une seule. Le capuchon s'écarte désormais de 103,5 mm, soit 14,6 mm après l'extrémité de l'axe ; la vue éclatée montre bien la tige sortie, puis le capuchon détaché au-delà.

Trois tests rejoignent la suite : ils vérifient l'écart dans les trois combinaisons (TPU, rigide, roulements) et échoueraient si l'on rapprochait à nouveau les deux décalages.

**Comment c'est vérifié :** **131 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## v3.17.1 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Décision, pas modification : la poignée du cadre *Jambes / auto-massage* reste **fixe et verticale**. La piste d'une poignée articulée à trois positions (B34) est écartée.

Les maquettes 3D comparées ont tranché. Une articulation au pied de la poignée ajoute quatre zones de rupture là où la pièce est déjà la plus sollicitée : les joues de 6 mm travaillent en travers des couches, l'alésage du pivot s'ovalise, une denture de 0,9 mm fluage sous le couple de la main, et le pivot ajoute 30 mm de bras de levier au raccord. Le cintre monobloc, imprimé à l'angle choisi, supprimait ces risques mais obligeait à réimprimer le cadre pour changer d'angle.

Rien ne change dans l'application : ni modèle, ni réglage, ni pièce. La décision est consignée au backlog (B34 barrée) et dans [`docs/etat-session.md`](./docs/etat-session.md).

**Comment c'est vérifié :** **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## v3.17.0 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les dix variantes sont retravaillées à partir des propositions comparées en 3D : chaque changement répond à un constat mesuré sur la géométrie livrée, pas à un choix esthétique.

Sur la nuque, la cuvette occipitale passe de 4 à 10 mm de creux et les piliers gagnent 12 mm, avec un anneau de rehausse sous l'embout TPU : une seule empreinte de pilier couvre désormais plusieurs lordoses. Le monobloc reste interdit.

Sur les outils tenus à deux mains, les manches s'allongent (nuque +27 mm, plante +12 mm), les embouts grandissent et une butée de profondeur apparaît sur la fourche occipitale. Le crochet scapulaire s'ouvre de 58 à 79 mm, le dôme palmaire gagne 7 mm et son bord se relève.

Sur les rouleaux, les lobes lombaires s'élargissent de 8 %, la lame ailée s'allonge de 16 mm avec un bord épaissi, les collerettes plantaires passent de Ø 71 à Ø 84 mm et l'arche reçoit un secteur à picots. Le tambour des jambes devient un barillet de Ø 44 à 70 mm à 12 cannelures, et l'outil double tête reçoit deux têtes de tailles différentes.

**Comment c'est vérifié :** **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging. Les 12 empreintes de la recette sont recalées sur la nouvelle géométrie.

## v3.16.3 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Aucun changement de comportement : cette version consolide le **filet de tests** avant la suite du produit.

Dix-sept tests rejoignent la suite. Ils couvrent les assembleurs `.3MF` et `.ZIP` (nom de fichier, découpe, licence embarquée, refus d'un maillage ouvert, propagation des erreurs), le dispatcher `data-action` (chaque action connue résout vers une fonction, les arguments `data-value` sont typés, et l'export reste bloqué sans les trois engagements), la parité exacte des dictionnaires EN/ES/DE (mêmes clés, valeurs non vides, mêmes jetons de substitution) et l'alignement `CHANGELOG.md` ↔ `src/changelog.js` (versions, ordre, dates).

Pour rendre ces contrôles possibles sans navigateur, `UI_ACTIONS`, `runUiAction`, `coerceUiArg` et `isSafetyValid` sont désormais exportés par `src/app.js` — en lecture seule, sans effet sur l'application.

**Comment c'est vérifié :** **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## v3.16.2 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Deux **contrastes insuffisants** sont corrigés après mesure sur le bundle réel, dans les deux thèmes.

En **mode jour**, la fiche `.STL` séparée (`#bimaterial-specs-box`) reste volontairement sombre — mais le remap global des classes `text-brand-*` y repeignait le libellé en graphite sur fond graphite : **1,49:1**. Une exception limitée aux surfaces sombres dans les deux thèmes (`#bimaterial-specs-box`, `.export-action-dock`) rétablit **8,15:1** sans toucher aux cartes claires.

En **mode nuit**, `#val-clearance` et « Taraudage femelle » en `clay-400` tombaient à **4,03:1** sur la carte du jeu de filetage. Un pas `clay-300` (#f0a189) rejoint l'échelle terre cuite et ces textes passent à **5,75:1** ; le libellé d'étape « Standard (0,25) » suit à 9,64:1.

**Comment c'est vérifié :** **111 tests**, `release-check --web --i18n --strict` (fumée avec aperçu rendu), contrastes recalculés sur le bundle dans les deux thèmes (paires mesurées ci-dessus) et audit Lighthouse `color-contrast` sans échec, puis `--release` après packaging.

## v3.16.1 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les **trois coches de Mentions & Sécurité** sont désormais dessinées par l'application : un `input` natif ignore `border-radius`, la boîte est donc rendue à la main — 18 px, coins arrondis, coche blanche sur fond brand, transition de 140 ms, avec les contrastes clair/sombre et l'anneau de focus déjà en place. L'apparence change, le comportement non : même case, même verrou des trois engagements avant export.

Côté **langues**, 21 libellés statiques manquaient dans EN/ES/DE : « Options de fabrication », « Roulements à billes », « Info .STL : », « Notes de version », les aria-labels « Configuration du modèle », « Sécurité et export » et « Graphite », entre autres. Le badge « Tambour monobloc » / « Tambour TPU » était écrit en français sans passer par `t()` : il est maintenant traduit. Les dictionnaires restent strictement alignés (449 clés chacun). Au passage, un libellé de l'interface et un commentaire avaient perdu leurs accents au profit de `?` — corrigés.

**Comment c'est vérifié :** **111 tests**, `release-check --web --i18n --strict` (121 littéraux `t()`, dictionnaires 1347 clés), fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## v3.16.0 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

L'interface **dit désormais son état**. Les sélections de zone et de mode exposent `aria-pressed`, les onglets Studio / À propos forment un vrai `tablist` (`tab`, `tabpanel`, `aria-selected`, `tabindex` mobile), et un anneau `:focus-visible` cohérent, rentré dans les panneaux défilants, remplace l'absence de repère clavier. Les zones et les pastilles de filament gagnent une cible de 40 px de haut sans grossir leur apparence ; la cinquième zone est centrée, et sous 820 px de haut la page reprend le défilement au lieu d'empiler deux zones défilantes.

Les **préférences survivent au lancement** : langue, unités, affichage des cotes et vue éclatée entrent dans le schéma `settings/settings.json` — la vue éclatée reste recalée quand la variante ne la permet pas. Pendant un export, un bandeau `#activity-status` annonce le travail en cours et le viewport porte `aria-busy` pendant une reconstruction.

Deux défauts silencieux sont corrigés. **Changer de langue** ne ramène plus à la langue du navigateur quand `localStorage` refuse l'écriture : le choix s'applique dans la session et le rechargement n'a lieu que si la préférence est relue ; la page de présentation applique elle aussi la langue malgré un stockage indisponible. Et quand **WebGL est refusé**, les contrôles propres à l'aperçu (rotation auto, recentrage, cotes, agrandir, éclaté) sont désactivés avec un titre explicite au lieu de rester actifs sans effet.

Enfin, les promesses de la présentation sont alignées sur le produit : les modèles tiennent sur un plateau courant, certaines variantes peuvent demander des supports, et les réglages de tranchage sont rappelés dans l'export — pas appliqués automatiquement.

**Comment c'est vérifié :** **111 tests** (dont l'aller-retour des nouveaux réglages dans `electron/settings.cjs`), `release-check --web --i18n --strict` vert, fumée du bundle avec aperçu rendu.

## v3.15.0 — 3 décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le produit dit désormais **ce qu'il a réellement été essayé**. Une pastille dans la barre du viewport et une métadonnée `PrintValidation` dans le `.3MF` donnent le statut d'impression de la variante : jambes / auto-massage est testé en monobloc rigide, tandis que le contact TPU, les roulements 6901 et le mode « par un proche » restent à valider. Les neuf autres variantes sont annoncées « non testées » plutôt que présentées comme validées.

Le `LISEZMOI` du `.ZIP` devient une **fiche d'usage** : statut d'impression, achats externes (roulements 6901 quand l'option est active), mode d'emploi de la variante et rappel d'écoute du corps. Elle est générée depuis la même source que l'interface (`src/data/zones.js`), donc elle ne peut pas diverger.

Quatre défauts sont corrigés au passage. Les réglages desktop `legsContact`, `legsBearings` et `padPockets` n'étaient pas écrits dans `settings/settings.json` et revenaient aux défauts à chaque lancement. La présentation annonçait « 6 zones » pour un catalogue à cinq. Les libellés, le mode d'emploi et l'estimation des jambes étaient recopiés dans `app.js` en plus de `zones.js`. Enfin, les clés persistées mortes `texture` et `splitMode` disparaissent, et la branche de densité `ABS` inatteignable est retirée.

**Comment c'est vérifié :** **110 tests** — dont l'archive `.3MF` / `.ZIP` réelle, le câblage de chaque `data-action` et le verrou des trois engagements avant export —, `release-check --web --i18n --strict` **26/26**, fumée du bundle avec aperçu rendu.

## v3.14.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les **moules de rangement et le transport** quittent l'application. Le moule ne pouvait être ni refermé ni porté : sa rainure de liaison court parallèlement au plan de joint et ne retenait que le glissement latéral. Refermer aurait demandé une rainure verticale, une clé et un arceau-poignée dimensionné pour chaque variante ; le surcoût de calcul, de pièces et de réglages n'était pas à la hauteur du service rendu.

Disparaissent donc le module de calcul des deux moitiés, la clé de liaison, l'archive ZIP dédiée, le bouton d'export **Moule de rangement .STL**, le bouton *Moule* de la barre d'affichage, son groupe de vue séparé, sa mise en cache par variante et les dix-sept traductions du moule. Le viewport et le cadrage reviennent au seul groupe d'outils, et les exports (`.STL`, `.ZIP`, `.3MF`) restent identiques.

**Comment c'est vérifié :** **97 tests**, `release-check` vert, exports d'outils inchangés.

## v3.13.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

La barre d’affichage du viewport gagne un **bouton Moule** : il pose la moitié basse du moule de rangement **à côté** de la pièce, sur le même plan de pose, alignée en Z et décalée de la largeur de la pièce plus 18 mm, puis recadre la caméra sur l’ensemble pièce + moule. On voit enfin ce qui va sortir de l’archive sans quitter l’aperçu.

Le moule est rendu dans un **groupe séparé** (`mold-preview`) que `collectExportUnits()` ne voit pas : les exports d’outils (`.STL`, `.ZIP`, `.3MF`) restent identiques au bit près. La géométrie est **mise en cache par variante** (zone, mode, échelle, intensité, assemblage, contacts, jeu de filetage, empreintes) et invalidée dès qu’un réglage change : l’aperçu s’éteint plutôt que de recalculer 150 000 triangles à chaque mouvement de curseur.

Deux défauts sont corrigés au passage. Le moule était calculé en millimètres puis ajouté à une scène où 1 unité vaut 18 mm au gabarit 100 %, il arrivait donc **18 fois trop grand**, caméra dans la cavité ; les positions sont désormais remises à l’échelle de la scène. Et le cadrage ne prenait que le groupe d’outils, laissant le moule hors du champ : il englobe maintenant les deux.

**Comment c’est vérifié :** **106 tests**, `release-check` **15/15**, fumée du bundle avec aperçu rendu.

## v3.12.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les deux moitiés du moule de rangement portent désormais une **rainure en queue d’aronde** sur leurs deux joues longues : 2,4 mm de profondeur, 4 mm de haut, 0,6 mm de rentrée au droit du plan de joint, à 3 mm du dos plat et ouverte aux deux bouts. Les moules de bord restent nus — aucune attache n’est imposée à une joue libre.

La **clé de liaison est une pièce séparée** : 60 mm de long, section en os de chien (2,5 mm au plan de joint, 3,7 mm au fond), 1,1 g. Elle glisse dans les rainures de deux moules voisins, une par jonction, et l’archive du moule contient désormais **trois `.STL`** (moitié basse, moitié haute, clé) en plus du LISEZMOI et de la licence.

La rainure ajoute environ 29 g aux 1 944 g de la 3.11.0 : les vingt moitiés pèsent **1 973 g**, de 48 à 349 g chacune. Le maillage des joues rainurées laissait 48 arêtes ouvertes ; la rive de la rainure est maintenant subdivisée aux mêmes stations sur la joue longue et sur la joue d’extrémité, et les sommets confondus sont soudés **avant** le calcul d’orientation (`fixWinding` traitait sinon la joue d’extrémité comme un composant séparé). Les **20 moitiés sont fermées et manifold, 0 arête ouverte**.

**Comment c’est vérifié :** **106 tests**, dont 9 sur le moule — archive relue et revalidée, cotes de la clé contrôlées contre celles de la rainure.

## v3.11.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le dock d’export gagne un bouton de **moule de rangement** : il produit une archive séparée de deux `.STL`, la moitié basse portant la cavité du dessous de l’outil et la moitié haute celle du dessus. Chaque moitié est un bloc plein autour de l’outil, forme soustraite et coupe à mi-hauteur, avec 4 mm de marge, 0,3 mm de jeu, 0,8 mm de paroi, un maillage de 0,8 mm et un champ de hauteur lissé.

Les deux moitiés sont **différentes**, et c’est mesuré : imprimer deux fois la même ne referme pas le moule, le dessus de l’outil traversant la copie retournée sur 8 variantes sur 10, jusqu’à 124 mm. La cavité ne mord jamais sur l’outil.

Chaque moitié sort **fermée et manifold** du validateur du projet (tolérance 1e-5 mm), et le LISEZMOI de l’archive indique une masse indicative de 46 g à 347 g par moitié.

**Comment c’est vérifié :** **104 tests**, dont 7 nouveaux sur le module de moule et l’archive `.STL` relue et revalidée.

**Licence des modèles :** les `.STL` / `.3MF` exportés passent de **CC BY-NC-SA 4.0** à **CC BY 4.0** — attribution seule, usage commercial autorisé, partage sans obligation de même licence. La licence reste non exclusive : l’auteur conserve le droit de commercialiser les modèles et les impressions, comme n’importe quel utilisateur. Le code de l’application reste sous **MIT**, hors du périmètre de cette licence. La modale, l’en-tête `.STL`, l’archive `.ZIP`, le `.3MF`, la landing et la documentation lisent la même source unique.

## v3.10.1 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le bouton de téléchargement du `.STL` redevient lisible en mode jour, et les pastilles
d’étape passent le seuil de contraste AA.

### Ce qui est corrigé

- **Télécharger le fichier .STL** (modale des paramètres d’impression) : la règle de recolor des fonds de marque du thème jour attrapait les variantes `dark:bg-brand-*`, pourtant inactives de jour, et repeignait le bouton en clair sous un texte blanc (**1,2:1**). Il garde son fond graphite : **17,8:1**.
- **Badges d’étape** (1, 2, 3, 5) : `#a94f3b` → `#a34a36` sur `#f2e3dd`, soit **4,34:1 → 4,68:1** (AA exige 4,5:1 pour 12 px gras).

### Documentation

- Licence du code consignée : **MIT** (`LICENSE`), en remplacement du freeware explicite de la v3.5.2.

### Comment c’est vérifié

- **97 tests** ; `release-check --release --web --i18n --strict` **29/29**.
- Audit de contraste Electron sur le bundle réel — **14 états × 2 thèmes** (5 zones, self/proche, monobloc/vissé, vue Concept, 5 modales) : **0 échec**, minimum 4,68:1 de jour et 4,73:1 de nuit.
- Fumée du bundle : aperçu rendu (157 × 58 × 93 mm).

## v3.10.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le bloc d’export dit enfin ce qu’on télécharge, à l’endroit exact où on clique.

### Ce qui change

- **Récapitulatif de sortie** sous les deux boutons : nombre de pièces, assemblage, matières et estimation — `3 pièces · 2 moitiés à coller` puis `PLA+ + TPU 95A · ~64g • 1h55`.
- Le nombre **vient des unités réellement exportées** : un modèle coupé annonce ses deux moitiés **et** les goupilles qui les alignent.
- La ligne est **annoncée aux lecteurs d’écran** (`aria-live="polite"`) et mise à jour 120 ms après chaque reconstruction, pour ne pas doubler le coût du rendu.

### Comment c’est vérifié

- **97 tests** ; `release-check --release --web --i18n --strict` **29/29**.
- Balayage des **10 variantes** zone × mode dans le bundle : de 3 à 8 pièces, « 2 moitiés à coller » sur les 8 modèles coupés, absent du berceau autonome et du kit jambes.

## v3.9.4 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les engagements de sécurité se lisent enfin sans effort, et chaque colonne a la largeur de son contenu.

### Ce qui change

- **Mentions & sécurité à 15 px** (contre 10,5 px) avec un interligne de 1,5 : les trois cases et leurs explications se lisent d'un trait avant de télécharger.
- **Échelle de lecture cohérente** : marque 24 px, titres de section 18 px, libellés 15 px, texte secondaire 14 px, légendes 12 px. Aucun texte d'interface ne descend sous **12 px**, modales comprises.
- **Colonnes rééquilibrées** dès 1600 px de large : 360 px pour la configuration, l'aperçu 3D au centre, 480 px pour la sécurité et les exports, 16 px entre les colonnes.
- **Valeurs d'impression** (matériau, remplissage, parois, estimation) en 13 px monospace, pour ne plus les confondre avec les libellés.

### Ce qui est corrigé

- Les modales (choix du slicer, paramètres .STL, notes de version, licence, soutien) n'ont plus de textes à 10 ou 11 px.
- Le sous-titre du modèle et les libellés des curseurs suivent la même échelle que le reste de l'interface.

### Comment c'est vérifié

- **97 tests** au vert ; `release-check --release --web --i18n --strict` **29/29**.
- Mesures à 1920×1080 : colonnes 360 / 981 / 480, aucun défilement de page, exports entièrement visibles, aperçu 3D de 714 px, aucun texte sous 12 px. Contrôlé aussi à 1440, 1366, 1024 et 768 px.

## v3.9.3 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Toute l’interface grandit avec la fenêtre, et les précautions prennent leur place au lieu de recouvrir.

### Ce qui change

- **Échelle d’interface** : texte, espacements, icônes et contrôles suivent la largeur (1× jusqu’à 1440 px, 1,5× dès 2040 px). En 1920×1080, le plus petit texte mesure 14 px, les zones 50 px, les exports 69 px.
- **Précautions en flux** : au-delà de 1120 px la coque est en trois rangées ; ouvrir le panneau réduit l’espace de travail d’environ 150 px au lieu de le couvrir. En dessous, il reste à la fin de la page.

### Ce qui est corrigé

- Plus de panneau superposé à l’aperçu ou aux rails.
- Les barres de défilement latérales n’apparaissent que si le panneau ouvert réduit la hauteur.

### Comment c'est vérifié

- **97 tests** au vert ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : pas de débordement horizontal, aucun texte coupé ; 1280 et 1440 inchangés.

## v3.9.2 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le texte grandit avec l’écran, et les précautions ne quittent plus le bas de la fenêtre.

### Ce qui change

- **Échelle typographique fluide** : 0 px d’ajout jusqu’à 1440 px de large, +6 px à 1920 px, plafonnée ensuite. À 1920×1080, le plus petit texte passe de 10 à 16 px et les titres restent à 24 px ; seuls les textes grossissent, pas les marges.
- **Précautions épinglées** : la barre « Précautions importantes & Limites d’usage » reste au bas de la fenêtre, repliée par défaut. Ouverte, elle remonte et défile dans son panneau, sans jamais passer sous le bord.

### Ce qui est corrigé

- Le panneau de précautions ne déborde plus sous la fenêtre.
- Sous 1120 px, une réserve de 60 px empêche la barre de masquer les derniers contrôles.

### Comment c'est vérifié

- **97 tests** au vert ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : aucun débordement horizontal, aucun texte coupé à 1440 et 1280, barre à 8 px du bord sans recouvrement avec l’export.

## v3.9.1 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

La mise en page suit la taille de la fenêtre : plus rien n’est coupé en bas.

### Ce qui change

- À partir de **1120 px de large**, les trois colonnes tiennent dans la hauteur : aucun défilement interne dans le rail de configuration ni dans la colonne de confirmation, plus aucun texte coupé à 1440×900 comme à 1280×800, engagements et exports visibles.
- En dessous, la page devient le **seul défilement** ; sous 900 px les colonnes s’empilent et l’en-tête se replie sans débordement horizontal.
- Guide d’usage, options de fabrication, détails d’impression et précautions deviennent des **sections repliables**, avec la barre « Précautions importantes & Limites d’usage » toujours accessible en bas.

### Ce qui est corrigé

- Contraste des libellés `Info .STL` et « Réglages enregistrés » dans la carte d’export (thème clair).
- « Impression séparée » reste déplié par défaut quand les embouts vissés sont actifs.

### Comment c'est vérifié

- **97 tests** au vert ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1440×900, 1280×800, 1100×800, 1024×700, 900×800, 760×900 et 390×844 : aucun débordement horizontal, aucun défilement interne au-dessus de 1120 px.
- Contraste : 99 nœuds par thème sections ouvertes, aucune paire sous 4,5:1.

## v3.9.0 — 1er décembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Une interface d’atelier : trois colonnes, palette graphite et terre cuite.

### Ce qui change

- **Trois colonnes** : définir (zones, mode, forme), inspecter (aperçu 3D), confirmer (mentions & sécurité, export). Les trois engagements et les boutons d’export restent visibles sans défiler.
- **Palette** : le vert sauge laisse place aux neutres graphite, avec un accent terre cuite réservé aux appuis TPU. L’ambre reste seul sur la sécurité, les limites d’usage et le verrou d’export.
- **Couleur de filament** par défaut au graphite ; l’ancienne valeur sauge est migrée à la lecture des réglages enregistrés.

### Ce qui est corrigé

- Contraste des valeurs de la carte d’export, de l’étiquette de format, des titres du changelog, de la pastille « Kit multi-pièces », du cercle d’étape, du sous-titre du modèle et de la carte « Comment utiliser l’objet » : **4,5:1 minimum** dans les deux thèmes.
- Aperçu 3D : la pastille de mode ne recouvre plus le bouton « Cotes » ; la légende TPU masque l’aide au geste au lieu d’être tronquée.
- Les boutons d’export verrouillés retrouvent un état visuellement distinct.

### Comment c'est vérifié

- **97 tests** au vert ; `release-check --web --i18n --strict` **26/26**, fumée Electron comprise.
- Audit de contraste WCAG 2.1 : **877 nœuds de texte par thème**, aucune paire sous 4,5:1 (3:1 pour le grand texte).
- Contrat DOM : **126 IDs** et attributs `data-action` préservés.

## v3.8.3 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Complète la distribution avec les mentions et textes de licence des ressources tierces.

### Ce qui est ajouté

- **`THIRD_PARTY.md`** : bibliothèques embarquées (three.js, Electron, Vite, Tailwind CSS) et police **Inter**, avec licence, titulaire et source.
- **Texte OFL 1.1** de la police Inter (`public/fonts/OFL.txt`) : livré dans `resources/` de l’application, à la racine du dossier `release/`, et dans le bundle web (`dist/fonts/OFL.txt`).

### Comment c'est vérifié

- `release-check` exige désormais `THIRD_PARTY.md` et `OFL.txt` à la racine de `release/`.
- **97 tests** au vert ; `release-check --release --web --i18n --strict` et fumée Electron.

## v3.8.2 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif de l’axe : la tête ne flotte plus au-dessus du plateau.

### Ce qui est corrigé

- **Tête d’axe à fond plat** : la tête démarrait par un amorçage en entonnoir (r 0,1 → 0,444 sur 0,5 mm). Toute la collerette se retrouvait en surplomb au-dessus du plateau alors que la pièce ne reposait que sur un plot de Ø3,6 mm. Elle est maintenant plate dès la première couche, sur toute sa surface (Ø16).

### Comment c'est vérifié

- **97 tests** au vert.
- Surplomb mesuré sur l’axe exporté : **0 mm²** au-delà de 45° hors plan de pose.

## v3.8.1 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif du cadre jambes : il se pose enfin à plat, et les trous d’axe sont réellement débouchants.

### Ce qui est corrigé

- **Pose sur le plateau** : les calottes d’extrémité n’étaient pas rabattues sur le plan de pose. Le point le plus bas du cadre descendait **1,8 mm sous le fond plat**, qui flottait au-dessus du plateau : tout le dessous devenait un surplomb continu, d’où la zone bleue du slicer.
- **Section à parois verticales** (`flatBedY`) pour la traverse et les bras : fond plat, flancs droits, chanfrein de 3 mm, sommet arrondi. Les bras sont ramenés à hauteur constante, sans rampe sous le corps.
- **Alésages débouchants** : le bras finissait sur l’axe du tambour et sa matière remplissait le trou du palier. Un tourillon foré prend le relais, avec le contour exact de la section du bras et un alésage **Ø12,4 traversant** sur toute l’épaisseur.

### Comment c'est vérifié

- **97 tests** au vert, dont un contrôle « aucune matière dans le volume libre de l’alésage ».
- Surplomb mesuré sur le STL exporté : **75 mm²** au-delà de 45° sur une pièce de 132 × 152 × 108 mm.

## v3.8.0 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le catalogue passe à **5 zones** et le cadre jambes s'imprime à plat.

### Ce qui a été retiré

- **Zone Avant-bras & Poignets** : l'auto-massage en C était peu utile ; la zone entière est retirée (option 3). Il reste 5 zones × 2 modes, 10 variantes.

### Ce qui a changé

- **Jambes** : libellés « Monobloc » et « TPU ».
- **Cadre à fond plat** (D-section) : bras, traverse et paliers posés à plat ; le remplissage de surplomb du slicer disparaît. Le pied de poignée reste un cône à 42°.

### Comment c'est vérifié

- **96 tests** au vert ; `release-check --web --i18n --strict` et fumée Electron.

## v3.7.1 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Deux ajustements sur le modèle jambes.

### Ce qui change

- **Points d'appui** : « Monobloc (rigide) » passe en premier et par défaut, « TPU souple » en second, comme les autres zones.
- **Pied de poignée** : le disque en surplomb au-dessus de la traverse est remplacé par un cône à 42°. Le cadre s'imprime sans support. Les zones bleues que le slicer montre sur les bras sont du **remplissage de surplomb interne**, pas du support externe.

### Comment c'est vérifié

- **100 tests** au vert ; `release-check --web --i18n --strict` et fumée Electron.

## v3.7.0 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Changement de périmètre : l'application fournit les modèles et les options, le slicer gère le plateau.

### Ce qui a été retiré

- La taille du plateau, le contrôle « ça rentre », le rapport et le badge d'alerte, la modale « Taille du plateau ».
- Le placement des pièces dans l'aperçu et le `.3MF` : les objets sont à l'origine, le slicer les arrange. Le STL simple n'est proposé que pour une seule pièce.
- Le module `src/export/plate.js` et les tests associés.

### Ce qui a été corrigé

- **Jambes / poignée pistolet** : les bras du cadre passaient dans les extrémités du tambour. Les bras et paliers sont écartés à ±3,78 et l'axe allongé ; le tambour tourne sans traverser le cadre.

### Comment c'est vérifié

- **100 tests** au vert ; `release-check --web --i18n --strict` et fumée Electron ; audit final.

## v3.6.2 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif de libellés : le modèle jambes reprend le vocabulaire des autres zones.

### Ce qui change

- Section **« Points d'appui »**, boutons **« TPU souple » / « Monobloc (rigide) »**, badge **« Tambour TPU » / « Tambour rigide »**. Le kit reste imprimé en 4 pièces ; aucune géométrie, cote ou export ne change.

### Comment c'est vérifié

- **115 tests** au vert ; `release-check --web --i18n --strict` et fumée Electron ; `legs/partner` inchangée.

## v3.6.1 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif d'affichage uniquement : en **vue éclatée**, le tambour part **devant le cadre** au lieu de monter au-dessus. L'axe et le capuchon sortent toujours axialement. Aucun maillage, aucune cote d'impression, aucun export ne change.

### Comment c'est vérifié

- **115 tests** au vert ; `release-check --web --i18n --strict` et fumée Electron ; `legs/partner` inchangée.

## v3.6.0 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Cette version concentre le travail sur **Jambes / auto-massage**.

### Ce qui a été ajouté

- **Poignée pistolet retenue.** Après comparaison A/B, seul le prototype B reste. Le tambour libre tourne sur un axe Ø 12 ; l'autre main stabilise la jambe.
- **Contact TPU ou rigide** : tambour TPU 95A (jeu 0,25 mm) ou PETG/PLA (jeu 0,35 mm), au choix et mémorisé.
- **Roulements à billes 6901** (12 × 24 × 6 mm) en option, tambour rigide uniquement : deux chambrages Ø 23,9 × 6,2 mm aux extrémités. Les roulements ne sont pas imprimés et n'ajoutent aucune pièce à l'export.
- **Vue éclatée** par pièce : le tambour se lève, l'axe et le capuchon sortent ; l'export reste assemblé.

### Ce qui change

- Le sélecteur A/B disparaît. Le cadre s'exporte sous « Cadre pistolet » ; le tambour sous « Tambour rigide (roulements) » quand l'option est active.

### Comment c'est vérifié

- **115 tests** au vert, dont le chambrage Ø 24 × 6,2 mm, la vue éclatée et l'invariance de l'export ; `release-check --web --i18n --strict` et fumée Electron ; `legs/partner` inchangée.

## v3.5.9 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Suite directe de la 3.5.8 : le correctif de l'aperçu reste identique, et l'application ne prétend plus que « WebGL est en cause » quand ce n'est pas vrai.

### Ce qui a été corrigé

- **Message de repli honnête.** Quand l'aperçu ne démarre pas, l'application distinguait mal un refus de contexte WebGL d'une erreur de son propre code : les deux affichaient « le contexte graphique WebGL n'a pas pu être créé ». C'est ce message qui a rendu la régression de la 3.5.7 difficile à trouver. Désormais, une erreur applicative affiche « L'aperçu n'a pas pu démarrer ; les détails sont dans la console », et le panneau de repli porte un texte neutre. Aucun réglage, aucune cote, aucun export ne change.
- **Cause précise visible dans le message** pour le cas WebGL, conservée.

### Ce qui a été ajouté (outillage)

- **Contrôle de fumée du bundle** : le build de production est chargé dans Electron, fenêtre invisible, et le contrôle échoue si l'aperçu est masqué alors que WebGL est disponible, ou si une exception JavaScript survient au démarrage. Il tourne dans `release-check` et sort en « ignoré » sur une machine sans WebGL, jamais en échec. Motif : `node --test` ne lance pas l'interface, d'où une 3.5.7 verte en tests et cassée à l'écran.
- Le contrôle a été **validé par un échec provoqué** : une référence volontairement inexistante dans le code de reconstruction fait sortir le contrôle en échec (code 1) avec l'erreur ; retirée, il repasse au vert.

### Comment c'est vérifié

- **104 tests** au vert, `release-check --release --web --i18n` et `audit-final` sans erreur, contrôle de fumée vert sur le build livré.

---

## v3.5.8 — 30 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif : **l'aperçu 3D s'affiche de nouveau**. Les réglages, les cotes et les exports étaient déjà bons — c'est la fenêtre de prévisualisation qui manquait.

### Ce qui a été corrigé

- **Aperçu 3D absent depuis la 3.5.7.** Un minuteur interne (celui qui diffère le contrôle « le modèle rentre-t-il sur le plateau ? ») avait changé de module en 3.5.7 sans que son usage suive. Au démarrage, cette référence introuvable interrompait la construction de l'aperçu, et l'application affichait « Aperçu 3D indisponible — le contexte graphique WebGL n'a pas pu être créé » **même sur une machine où WebGL fonctionne**. Le message était donc trompeur : WebGL n'était pas en cause. La déclaration est revenue dans `src/app.js`, le doublon mort est supprimé de `src/export/units.js`. Aucun maillage, aucune cote, aucun fichier exporté ne change.
- **Avertissement d'ombres au démarrage.** Le code demandait `PCFSoftShadowMap`, retiré de three r187 : la console affichait un avertissement à chaque lancement. L'aperçu demande maintenant `PCFShadowMap`. Les ombres sont très légèrement moins douces à l'écran ; la géométrie et les exports sont identiques.

### Comment c'est vérifié

- **Build de production relancé dans Electron** avec capture de la console : plus aucune `ReferenceError`, `#viewport-fallback` masqué, canvas présent, contexte ANGLE/D3D11 obtenu. Avant correctif, le même test reproduisait l'erreur et le repli.
- **104 tests** au vert ; `release-check --release --web --i18n` puis `audit-final` sans erreur.

---

## v3.5.7 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version d'entretien : **rien ne change pour vous**. C'est vérifié par comparaison de maillages, pas supposé.

### Ce qui a été fait

- **Nettoyage interne** : 14 imports jamais utilisés retirés, une seule fonction pour accumuler les bornes de triangles (au lieu d'une boucle recopiée), slug de zone des archives nommé, jeu de plateau pris dans sa constante. Aucune cote, aucun maillage, aucun fichier exporté ni libellé ne bouge.
- **Outillage aligné sur Node 26** : `engines.node` déclaré, `release-check` lit le résumé du nouveau lanceur de tests, et **3 empreintes de tests recalées** après la montée de moteur (V8 recalcule `Math.sin`/`Math.cos`). L'écart a été reproduit sur un dépôt propre au commit précédent : ce n'était pas une régression de géométrie.

### Comment c'est vérifié

- **24 combinaisons** zone × mode × assemblage, **1 512 640 triangles** comparés sommet par sommet avant et après la déduplication : identiques, bornes identiques.
- **104 tests** au vert ; `release-check --release --web --i18n --strict` **28/28** ; `audit-final` 0 erreur.

---

## v3.5.6 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version d'entretien : **rien ne change pour vous**. C'est vérifié par comparaison d'archives, pas supposé.

### Ce qui a été fait

- La fabrication des fichiers quitte le fichier principal : collecte des pièces, contrôle de maillage, assemblage `.3MF` et archive `.ZIP` des `.STL` séparés vivent désormais dans `src/export/`. `app.js` passe de 3 535 à **3 232 lignes** (4 920 au début du chantier).
- Seul le déclenchement du téléchargement reste dans l'application : plus aucun contenu de fichier n'y est construit.

### Comment c'est vérifié

- **24 digestes d'unités**, **6 archives `.3MF`** et **4 archives `.ZIP`** comparés avant et après le déplacement : identiques au bit près (noms, entrées, métadonnées, contenu).
- **104 tests** au vert.

---

## v3.5.5 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version d'entretien : **rien ne change pour vous**. Aucune cote, aucun maillage, aucun
fichier exporté ni libellé d'interface ne bouge — c'est vérifié, pas supposé.

### Ce qui a été fait

- Le code des **12 variantes** (6 zones × 2 modes) quitte le fichier principal pour
  `src/geometry/variants.js`. Le fichier de l'application passe de 4 920 à **3 535 lignes**
  depuis le début du chantier : il redevient un fichier d'orchestration, pas un catalogue
  de géométrie.
- Les builders de variantes sont **purs** : ils ne lisent ni l'état de l'interface, ni le DOM.
  C'est ce qui permet de les rejouer hors navigateur dans les tests.

### Comment c'est vérifié

- **127 empreintes** de maillages relevées avant et après le déplacement — 12 combinaisons
  × 2 assemblages × 3 intensités × 3 échelles, plus les empreintes antidérapantes et la vue
  éclatée : **aucune différence**, pas même un sommet.
- 12 états rendus en navigateur, **0 erreur console**.
- **101 tests** au vert.

---

## v3.5.4 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version de correctif : l'aperçu « Pose plateau » range maintenant les pièces exactement
comme le fichier exporté. Aucun modèle ne change.

### Pose plateau fidèle

- L'aperçu utilisait son propre rangement (12,96 mm d'écartement, rangées de 243 mm) au lieu
  du planificateur de l'export. Avec un plateau de 220 mm, des pièces apparaissaient **hors
  du plateau** alors que le `.3MF` les plaçait correctement : jusqu'à **237,5 mm de large
  pour 225 mm utiles**.
- L'aperçu appelle désormais le même planificateur que l'export (`packUnitsOnPlate`,
  écartement 10 mm, largeur utile du plateau saisi). Une seule règle pour l'image et le
  fichier.

### Intérieur : `app.js` dégraissé, géométrie inchangée

- Les 16 blocs identiques de pose d'une pièce passent par un helper `addPart()`.
- Les profils de pièces quittent `app.js` pour **`src/geometry/profiles.js`** : demi-peanut,
  demi-rouleau plantaire et dôme thumb-saver (calotte, sortie de logement, couronne, cône,
  collerette, extrémité vissée ou pointue).
- La construction du filetage mâle, dupliquée entre les moitiés et la pièce d'un seul tenant,
  est réunie dans `appendThreadedStudRings()`.
- **Vérification** : les 12 empreintes de variantes sont identiques au bit près avant et
  après. Aucune cote, aucune surface, aucun fichier exporté ne change.

### Recette

- **101 tests** (98 auparavant) : nouveau contrôle de la pose plateau — chevauchement 2D
  nul et largeur totale dans la largeur utile.

---

## v3.5.3 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version de correctif : deux défauts corrigés, trouvés en écrivant une recette
automatique des 12 variantes (6 zones × 2 modes).

### Export vissé réparé

- En **assemblage vissé**, trois combinaisons refusaient le téléchargement `.STL` / `.3MF` :
  *Épaules / Auto-massage*, *Nuque / Par un proche* et *Avant-bras / Par un proche*.
  Leur face de joint portait 2 à 6 **triangles d'aire nulle**, refusés par le validateur
  de maillage avant export.
- Ces sommets sont désormais écartés de **0,002 mm dans le plan de joint** : le plan de
  collage reste exact, le maillage reste fermé, et aucun autre modèle ne change.

### L'application fonctionne sans aperçu 3D

- Le modèle, les réglages et les exports **ne dépendent plus du moteur graphique** : si le
  contexte **WebGL** est refusé (pilote, GPU absent, machine virtuelle, navigateur headless),
  l'aperçu est remplacé par un message et tout le reste continue de fonctionner.
- Le message d'erreur ne parle plus d'une « connexion Internet » — la bibliothèque 3D est
  embarquée — mais du contexte graphique refusé, dans les quatre langues.

### Recette

- Nouvelle recette des **12 variantes** (zone × mode) qui rejoue le vrai moteur sans
  navigateur : maillages fermés en monobloc comme en vissé, et empreintes figées pour
  détecter toute dérive de géométrie.
- **98 tests** (74 auparavant).

---

## v3.5.2 — 29 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le code de l'application change de modèle de licence : l'usage reste gratuit et
l'exécutable officiel peut être redistribué à l'identique, mais le code source reste
fermé. Aucun changement de comportement, de géométrie ni d'export.

### Licence

- **Usage gratuit**, personnel comme professionnel, sans limite de durée.
- **Exécutable officiel redistribuable à l'identique**, avec son fichier de licence.
- **Code source non licencié** : ni réutilisation, ni version modifiée, ni revente.
- Les **modèles générés** restent sous **CC BY-NC-SA 4.0** (usage non commercial).

### Documentation

- README, architecture, état de session et portfolio alignés sur ce modèle.

### Vérifications

- Tests : **74/74**. Contrôles `release-check` et `audit-final` verts.

---

## v3.5.1 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Deux ajustements nés de la mise en ligne : l'application parle la langue du navigateur, et la
présentation distingue clairement les deux façons de l'utiliser.

### Application

- **Langue du navigateur au premier lancement** (FR / EN / ES / DE, repli français) ; un choix
  enregistré reste prioritaire.
- La présentation et l'application **partagent le choix de langue** : ouvrir l'app depuis un
  site en anglais démarre l'app en anglais.

### Présentation

- Nouvelle section **« Deux façons de l'utiliser »** : dans le navigateur, ou application
  Windows portable hors-ligne (version Linux annoncée). Téléchargement affiché comme
  bientôt disponible tant que l'exécutable n'est pas hébergé.

### Vérifications

- Tests **74/74** (dont la sélection de langue) ; CSP vérifiée sur les deux pages.

## v3.5.0 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le site gagne une page d'accueil ; l'application reste identique, simplement servie sous
`/app/`. Rien ne change dans les fichiers exportés.

### Présentation

- Page d'accueil à la racine : promesse, trois étapes, six zones, réglages d'impression,
  sécurité et licence — en **français, anglais, espagnol et allemand**.
- Le bouton principal ouvre la version web ; le téléchargement Windows apparaîtra quand
  l'exécutable sera hébergé.

### Application

- Servie sous **`/app/`** ; l'application portable Windows l'ouvre directement.
- Aucun changement de géométrie, d'export ou de comportement.

### Recette

- Recette LAN étendue aux deux pages (**19 contrôles**) ; CSP vérifiée sur chacune.
- Tests **68/68**.

## v3.4.0 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le moteur de rendu passe de Three.js **0.128 (2021)** à **0.187** : couleurs sRGB et éclairage
physique. Rien ne change dans les fichiers exportés — seule la façon dont les modèles
s'affichent évolue, recalibrée pour rester fidèle.

### Moteur 3D

- `three` **0.128 → 0.187**, avec les imports nommés pour ne garder que le code utilisé.
- Exposition de la scène recalibrée (**1,08 → 4**) afin de retrouver la luminosité
  précédente ; thèmes clair et sombre vérifiés par captures avant/après.
- Le message « Moteur 3D indisponible » ne s'affiche plus que si l'initialisation WebGL
  échoue réellement.

### Bundle

- **Polices** : seuls les **5 woff2 latin** sont livrés (270 → **118 Ko**) ; les `.woff` de
  secours n'étaient téléchargés par aucun navigateur ciblé.
- Bundle web : **1,26 → 1,12 Mo** brut (≈ 277 Ko compressés), dont 118 Ko de polices.

### Chaîne de build

- **Vite 8** (Rolldown) et **Tailwind CSS 4** : thème en `@theme`, variante sombre
  explicite, détection limitée aux sources ; `autoprefixer` retiré (le plugin Tailwind 4
  préfixe lui-même). Rendu vérifié en thème clair et sombre.

### Documentation

- Nouveau **runbook** (`docs/runbook.md`) : publier, vérifier une livraison, revenir en
  arrière, diagnostiquer les incidents courants.
- Backlog remis à jour (dette technique soldée, budget bundle réévalué).

### Vérifications

- Tests **67/67** à chaque étape ; bundle web contrôlé (CSP stricte, aucune erreur console).

## v3.3.0 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le réglage de texture ne tenait pas ses promesses à l'impression : il disparaît, les modèles
sortent **lisses**.

### Réglages

- Curseur **Texture de surface** et crans `Lisse` · `Texturée` **supprimés**.
- Géométrie **toujours lisse** : les ondulations de contact sont retirées du tube, des embouts
  TPU et des manchons. Les cannelures de préhension et la nervure dorsale restent.
- Un réglage `texture` encore enregistré est ignoré sans erreur.

### Nettoyage

- Clés de traduction mortes retirées en anglais, espagnol et allemand.
- Test de non-régression `tests/texture-removed.test.js` : plus aucun curseur, état, paramètre
  de géométrie ni clé de dictionnaire lié à la texture.
- `node --test` — **67/67**.

## v3.2.0 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Test d'impression et retour d'usage sur le berceau sous-occipital : les logements de patins
sont bons, mais l'appui rigide direct provoque des nausées. Le modèle change de nature.

### Berceau sous-occipital

- **Option monobloc supprimée** : `Nuque & Cervicales` / `Auto-massage` n'existe qu'avec des
  **embouts TPU vissés**.
- Le sélecteur est remplacé par une note **« Contact souple obligatoire »** ; un réglage
  monobloc persisté est ignoré, et le choix précédent revient en quittant le modèle.
- Les **quatre logements** et le **pont de 12,6 mm** sont validés à l'impression : pas de
  pattes rapportées.

### Mode d'emploi

- Deux textes selon l'option **empreintes pour patins** : sol dur et lisse sans tapis avec
  patins, tapis ou serviette non glissante sans patins.
- Position, durée (1 à 2 minutes) et **arrêt immédiat en cas de vertige, nausée ou douleur**
  rappelés dans les deux variantes.
- Nouvelle précaution générale **« Écoutez votre corps »**.

### Vérifications

- `node --test` — **64/64**, dont `tests/neck.test.js` (verrou monobloc, variantes de texte,
  câblage UI).
- Parcours Chromium : sélecteur masqué, TPU forcé, note visible, texte qui change avec les
  patins, retour au monobloc sur une autre zone, 0 erreur console.
- Géométrie des 11 autres variantes, licence et exports inchangés.

## v3.1.1 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

La licence existait déjà mais restait **difficile à trouver** : elle est désormais visible
là où l'on exporte, et depuis l'en-tête.

### Interface

- Pastille **CC BY-NC-SA** dans l'en-tête, à côté du numéro de version.
- Ligne de licence et lien **« Licence des modèles »** dans les modales `.STL` et `.3MF`.
- Encadré lisible sous les boutons d'export : mention CC BY-NC-SA 4.0, lien vers la
  licence et rappel des conditions de sécurité.

### Sans changement

Aucune modification de la licence, de la géométrie ni des formats d'export.

---

## v3.1.0 — 28 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Cette version ne change **ni la géométrie ni les formats d'export** : elle ajoute une
**licence explicite pour les modèles produits** et l'inscrit dans chaque fichier.

### Licence des modèles : CC BY-NC-SA 4.0

Les fichiers `.STL` et `.3MF` exportés, ainsi que les objets imprimés à partir d'eux,
sont distribués sous **Creative Commons Attribution - Pas d'Utilisation Commerciale -
Partage dans les mêmes conditions 4.0 International**.

- **Partage et modification** autorisés, y compris le don du fichier, **à des fins non
  commerciales**.
- **Vente interdite aux tiers** : ni les fichiers, ni les impressions. Toute utilisation
  commerciale nécessite une autorisation écrite d'ErgoSculpt 3D, qui conserve ses droits
  commerciaux.
- **Attribution obligatoire** : « ErgoSculpt 3D », le titre du modèle, la licence avec son
  lien et l'indication des modifications. Pour un objet imprimé, la mention figure dans la
  page de partage, la fiche produit ou le fichier distribué.
- **Partage à l'identique** : une version modifiée doit rester sous CC BY-NC-SA 4.0.

Le **code de l'application** n'est pas concerné : il reste propriétaire, tous droits
réservés (fichier `LICENSE`). Aucun droit n'est concédé sur le nom, le logo ou les marques.

### Où la licence apparaît

| Support | Contenu |
| --- | --- |
| Interface | Modale « Licence des modèles » (clavier, focus piégé, `Échap`) + mention sous les boutons d'export |
| Archive `.ZIP` | `LICENCE.txt` (nom localisé) + attribution dans le LISEZMOI |
| `.3MF` | Métadonnées `Designer`, `Copyright`, `License Terms` + `Metadata/LICENSE.txt` |
| `.STL` | En-tête de 80 octets avec attribution (informatif selon le logiciel) |
| Documentation | `LICENSE-MODELS.md` (FR/EN/ES/DE), `LICENSE`, `README.md` |

Source unique : `src/license/models.js`. Interface, exports et documentation lisent le même
texte — aucune divergence possible entre les langues.

### Vérifications

- `node --test` — **61/61**, dont `tests/license.test.js` (textes, liens, métadonnées,
  en-tête STL, câblage UI et exports).
- `release-check --web --i18n --strict` — inclut une vérification **Licence des modèles**
  (module, 4 langues, interface, exports) ; les URL Creative Commons sont autorisées dans
  le bundle, sans requête réseau.
- `dist/` reconstruit, exe portable régénéré, `SHA256SUMS.txt` à jour.

### Points d'attention

- Les fichiers **déjà téléchargés** avant cette version ne sont pas concernés
  rétroactivement.
- La licence ne rend pas les modèles « libres » au sens commercial : un maker ne peut pas
  les revendre, même au prix du filament.
- Le contrôle du respect de la licence reste civil : aucun verrou technique n'est ajouté.

---

## v3.0.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version de **consolidation** : aucune nouveauté de conception, uniquement de la qualité
d'usage et de la tenue du dépôt. Les modèles, la géométrie et les formats d'export sont
inchangés depuis la v2.14.1.

### Accessibilité

- Les cinq **modales** sont de vrais dialogues : `role="dialog"`, `aria-modal`, focus placé
  à l'ouverture, **piège de tabulation**, et retour du focus au bouton déclencheur à la
  fermeture — y compris avec `Échap`.
- **Contrastes** corrigés sur les sous-titres de mode, les libellés inactifs des curseurs et
  l'aide de persistance ; les **cibles tactiles** passent à **24 px** (curseurs, libellés,
  pastilles de filament).
- L'interrupteur d'empreintes expose `role="switch"` + `aria-checked`, sans attribut ARIA
  incompatible.
- Résultat Lighthouse : **accessibilité 1,00** en thème clair **et** sombre.

### SEO et bonnes pratiques

- Ajout d'une `<meta name="description">` et d'un `robots.txt` ; navigation d'onglets sans
  rôle ARIA incohérent.
- Lighthouse : **SEO 1,00**, **bonnes pratiques 1,00**.

### Dépôt et reproductibilité

- `scripts/audit-final.cjs` : rapport daté en lecture seule (`docs/audit-final-3.0.0.md`).
- `docs/architecture.md` : modules, flux d'export, invariants, ajouter une zone.
- **12 tags annotés** (v2.6.0 → v3.0.0), `SHA256SUMS.txt` à côté de l'exe, `.gitattributes`.
- Dictionnaires nettoyés : **1 185 clés**, jeux identiques en anglais, espagnol et allemand.

### Recette

- `node --test` — **56/56** ; `release-check --release --web --i18n --strict` — **25/25** ;
  audit — **0 erreur, 0 avertissement**.
- **48 états** Chromium (4 langues × 6 zones × 2 modes) sans erreur console ; exports `.STL`,
  `.ZIP` et `.3MF` vérifiés.
- **Edge** : interface et modèle 3D rendus. **Firefox headless** : interface rendue, WebGL
  indisponible sans GPU dans ce mode. **Safari** non testable sous Windows — limite écrite,
  pas contournée.
- Détail et preuves : `docs/recette-finale-v3.0.0.md`.

### Ce qui reste hors périmètre

En-têtes TLS/HSTS, bandeau RGPD et mentions légales (hébergeur, domaine, éditeur), URL de don,
et retour d'impression des logements de patins (pont de 12,6 mm).

---

## v2.14.1 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Correctif ciblé des empreintes antidérapantes livrées en v2.14.0.

### Ce qui n'allait pas

Le pied des deux piliers du berceau descend jusqu'au fond de la semelle et son rayon atteint environ 23 mm. Les quatre logements de patins tombaient dans cette zone : une paroi de pilier traversait chaque cavité, rendant les patins inutilisables.

### Correctif

Quand l'option **« Empreintes pour patins antidérapants »** est active, le pied des piliers est remonté de **4,5 mm** dans la semelle (il reste entièrement noyé dans la matière). Le plafond des logements se trouve ainsi **4,5 mm sous le pied des piliers** : les quatre cavités sont dégagées.

- Silhouette extérieure, dessus et encombrement du berceau inchangés.
- **Option désactivée** : géométrie strictement identique à la v2.14.0.
- Positions, diamètre (Ø 12,6 mm), profondeur (1,8 mm) et marge au bord inchangés.

### Vérifications

- `node --test` — **56/56**.
- Contrôle du dessous dans l'application, option active : les quatre logements sont dégagés.
- Export `.STL` généré avec l'option active : validation topologique au vert.

---

## v2.14.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Le berceau sous-occipital peut recevoir quatre patins adhésifs : une option, désactivée par défaut, ajoute des logements sous la semelle. Les onze autres modèles et tous les exports existants sont inchangés.

### Une option, un seul modèle

Le berceau sous-occipital est le seul accessoire qui travaille au sol, avec le poids du corps. Un interrupteur **« Empreintes pour patins antidérapants »** apparaît donc uniquement sur *Nuque & Cervicales / Auto-massage*, dans les réglages de morphologie.

- **Désactivé par défaut** : la semelle reste pleine, strictement identique à la version précédente.
- **Activé** : quatre logements **Ø 12,6 mm × 1,8 mm** sont creusés sous la semelle pour des patins silicone adhésifs Ø 12 mm.
- Le choix est mémorisé dans les réglages, comme les autres options.

### Géométrie

Le fond de la semelle est désormais triangulé lorsqu'un logement est demandé : les quatre cavités ont une **entrée chanfreinée à 0,4 mm**, une **paroi verticale** et un **fond plat**. Le bord extérieur réutilise les sommets de l'anneau de chanfrein, ce qui garantit un maillage fermé.

- Diamètre réel **12,6 mm** (patin Ø 12 + jeu 0,3 mm) quel que soit le gabarit choisi.
- Logements à au moins **4 mm du bord**, hors du chanfrein d'impression.
- La semelle reste **100 % plane au contact** : seules les quatre cavités sont en retrait.

| Option | Triangles de la semelle | Maillage |
| --- | --- | --- |
| Désactivée | 4 032 | identique à la v2.13.2 |
| Activée | 4 566 | fermé, 0 non-manifold, 0 dégénéré |

### Vérifications

- `node --test` — **56/56**, dont 4 nouveaux tests : fermeture du maillage, volume retiré conforme à 4 × π r² h, fonds à 1,8 mm aux positions attendues, normales tournées vers l'extérieur du solide.
- Export `.STL` généré avec l'option active : validation topologique au vert.
- Libellés et aide traduits en anglais, espagnol et allemand.
- Aucune autre variante touchée : la branche géométrique est propre au berceau.

### Impression

Les logements s'ouvrent vers le bas : leur plafond forme un **pont de 12,6 mm** au-dessus du plateau. Vérifiez ce pont sur votre machine ; à défaut, la semelle pleine (option désactivée) reste disponible, et la consigne « surface non glissante » s'applique toujours.

---

## v2.13.2 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Dernier bloc de traduction livré, deux corrections d'interface, et la texture de surface ramenée à l'essentiel. Géométrie, cotes et formats d'export inchangés.

### Modales d'export et archives dans la langue active

Tout ce qui était encore généré en français à la volée suit désormais la langue choisie :

- **liste des pièces** : noms, dimensions, matériau, nombre d'objets, bouton « Télécharger les N .STL séparés (.ZIP) » ;
- **alertes de plateau** : « Ce modèle ne rentre pas sur le plateau déclaré », dépassement chiffré (« largeur +21 mm »), pièces trop grandes, marges ;
- **mémo texte des archives** `.3MF` et `.ZIP` — et son nom de fichier : `LISEZMOI_Reglages_impression.txt` (FR), `README_Print_Settings.txt` (EN), `LEEME_Ajustes_de_impresion.txt` (ES), `LIESMICH_Druckeinstellungen.txt` (DE) ;
- **descriptions et badges des slicers**, toasts de confirmation, erreurs d'export (maillage invalide, goupille bloquée).

### Correctif : sélecteur d'unités

Le sélecteur affichait **« in » deux fois**. La mise à jour réécrivait la valeur de chaque `<option>`, si bien que `mm` et `in` finissaient avec le même libellé et la même valeur. Les options du DOM sont maintenant conservées telles quelles ; `mm` et `in` restent distincts après rechargement.

### Interface

- **Texture de surface** : deux crans seulement, `Lisse` et `Texturée`. Le choix intermédiaire `Ondulée` est supprimé pour rester lisible ; une valeur enregistrée à mi-course revient sur `Lisse`.
- La valeur **affichée à droite** des curseurs d'arrondi, de gabarit et de texture est retirée : le libellé actif sous la piste la remplace. Le jeu de filetage garde son relevé chiffré.

### Vérifications

- `node --test` — **52/52**.
- `release-check --web --i18n --strict` — vert ; **125 textes** comparés aux trois dictionnaires.
- Recette réelle en allemand, espagnol et anglais : modales `.STL` et `.3MF`, rapport de plateau, noms de fichiers et **contenu des archives** relus après génération.
- Français inchangé par défaut.

### Reste assumé

Les **notes de version antérieures à la 2.13.1** restent en français (journal de publication) ; une mention l'indique dans l'application.

---

## v2.13.1 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Version de contrôle : la couverture des traductions devient **vérifiée automatiquement**.

### `--i18n --strict`

`node scripts/release-check.cjs --i18n --strict` compare désormais **chaque texte passé par `t(...)`** dans le code aux trois dictionnaires. Une clé manquante fait échouer le contrôle au lieu de retomber silencieusement sur le français.

Le contrôle a trouvé deux oublis réels dès sa première exécution :

- la **description `.3MF`** (« Usage bien-être non médical ») ;
- la mention de l'**historique des versions**.

Les deux sont corrigés dans cette version.

### Historique

Les **titres des deux dernières versions** sont traduits, et une mention précise que les notes antérieures restent en français — c'est un journal de publication, pas de l'interface.

### Vérifications

- `node --test` — **52/52**.
- `release-check --web --i18n --strict` — vert ; **892 clés** sur les trois dictionnaires.
- Noms de fichiers, rapport de plateau et métadonnées `.3MF` restent traduits (v2.13.0).

### Reste connu

Les **textes des modales d'export** (listes de pièces, encarts d'alerte, mémo `.STL`/`.3MF`) restent partiellement en français : ils sont générés à la volée et nécessitent une passe dédiée avec paramètres (`t('…{x}…')`). Prochaine version.

---

## v2.13.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Les **noms de fichiers exportés** et le **rapport de plateau** suivent désormais la langue choisie. Modèles, géométrie et exports sont inchangés.

### Noms de fichiers dans la langue active

| Langue | Archive `.ZIP` de `.STL` séparés |
| --- | --- |
| FR | `ErgoSculpt_3D_Nuque_Cervicales_2_moities_STL_separes.zip` |
| EN | `ErgoSculpt_3D_Neck_Cervical_2_halves_Separate_STL.zip` |
| DE | `ErgoSculpt_3D_Nacken_Halswirbel_2_Halften_Einzelne_STL.zip` |

Le nom de chaque pièce suit la même règle : moitiés, goupilles d'alignement et de centrage, écrous rigides, appuis TPU, corps rigide. La translittération est **ASCII** (accents, `ß`, `Ø`, `œ`), les séparateurs sont propres et la longueur bornée : les noms restent lisibles et sûrs sur tous les systèmes, y compris dans les archives.

### Rapport de plateau

« Tient » / « Dépasse », dépassement chiffré, pièces trop grandes, zone utile, marge de sécurité et mention du contrôle indicatif s'affichent dans la langue active, avec les nombres et unités au format local. « Calcul du modèle en cours… » est traduit aussi.

### Métadonnées d'export

Le `.3MF` déclare la **langue active** (`xml:lang`) et sa description ainsi que le titre de la pièce sont traduits.

### Vérifications

- `node --test` — **52/52 tests** (4 nouveaux : translittération, caractères spéciaux, longueur, suffixes indexés).
- Noms réellement générés par l'application dans les trois langues, vérifiés.
- Version française inchangée (mêmes noms, même rapport).
- `release-check --web --i18n` vert ; `dist/` inchangé en taille.

### Reste à faire pour « 100 % des textes »

Trois familles restent en français et feront l'objet d'une prochaine version : les **textes des modales d'export** (listes de pièces, encarts d'alerte, mémo), l'**historique des versions** (option B validée : deux dernières versions traduites + mention) et le mode de contrôle **`--i18n --strict`** couvrant tous les états.

---

## v2.12.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Deux ajouts : les **unités au choix** (millimètres ou pouces) et une **consigne antidérapante** sur le berceau sous-occipital. Les modèles et les exports ne changent pas.

### Unités : mm ou in

Un sélecteur **`mm / in`** apparaît dans l'en-tête, à côté des langues. Il convertit :

| Converti | Non converti (volontairement) |
| --- | --- |
| Cotes du modèle (L × P × H, badge, cotes 3D) | Buse, hauteur de couche, parois |
| Taille du plateau (saisie, affichage, rapport) | Filetage, goupilles, jeux |
| | **Tous les fichiers exportés** (`.STL`, `.3MF`) |

Les fichiers exportés restent **en millimètres** : c'est le standard de tous les slicers, et une note le rappelle dans la fenêtre du plateau.

- Saisie du plateau en pouces (pas de 0,1), **convertie en millimètres** à la validation — l'état interne ne change pas, donc aucun risque de dérive dans les exports.
- Précision adaptée : millimètres entiers, pouces à 2 décimales.
- Séparateur décimal selon la langue : `1,4 mm` en français, espagnol et allemand ; `1.4 mm` en anglais.

### Consigne antidérapante

La zone **Nuque & Cervicales / Auto-massage** (berceau sous-occipital, le seul modèle qui travaille au sol) indique désormais : « Posez toujours le berceau sur une surface **non glissante** (tapis, serviette). » Traduit dans les quatre langues.

Les logements pour patins adhésifs restent prévus dans un lot ultérieur, après un retour d'impression.

### Vérifications

- `node --test` — **48/48** (5 nouveaux tests : conversions, aller-retour, saisies invalides, précision, système inconnu).
- **Export identique** avant et après bascule : 2 511 684 octets dans les deux unités (fourche occipitale) — preuve que la conversion est purement cosmétique.
- Recette FR/EN : `L 157 mm` / `L 6.18 in`, plateau saisi en pouces, rapport de débordement converti, 0 erreur console.
- Les quatre langues conservent leur typographie (espace avant les deux-points en français uniquement).

---

## v2.11.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

L'application parle désormais **quatre langues** : français, anglais, espagnol et allemand. Aucun modèle, aucun export et aucun réglage ne change.

### Ce qui est nouveau

| Langue | Contenu |
| --- | --- |
| Français | langue source, inchangée |
| Anglais | déjà livré en 2.10.0 |
| **Espagnol** | ~270 clés : navigation, panneaux, curseurs, 4 modales, sécurité, dons, **12 variantes de zones** |
| **Allemand** | idem, avec la contrainte de longueur allemande (~15 % de plus) |

Le sélecteur `FR / EN / ES / DE` de l'en-tête propose les quatre langues ; à la première visite, la langue du navigateur est utilisée si elle est disponible.

### Détails soignés

- **Typographie par langue** : espace avant les deux-points uniquement en français (« Don libre : … ») ; en anglais, espagnol et allemand, pas d'espace (« Free donation: … », « Donación libre: … », « Freie Spende: … »).
- **Nombres** : `Intl` formate selon la langue — `1,4 mm` en FR/ES/DE, `1.4 mm` en EN.
- **Mise en forme conservée** : les libellés en gras et en couleur (par exemple le taraudage femelle) restent stylés dans les quatre langues.
- **Test de longueur** : l'allemand, plus verbeux, n'a provoqué aucun débordement de bouton ni de badge.

### Vérifications

- `node --test` — **43/43 tests**.
- `release-check --i18n` — **802 clés** valides sur 3 dictionnaires ; `--web` vert (CSP stricte, zéro gestionnaire inline, chemins relatifs).
- Comparaison des trois dictionnaires à l'inventaire réel de l'interface : **mêmes 20 chaînes techniques** restantes que l'anglais (unités, matériaux, codes de langue, marque) — aucune phrase oubliée.
- Recette ES/DE : modèle, panneau sécurité, cartes de zones, modales, sous-titres de mode, `<html lang>` et titre d'onglet.
- **Version française identique** (aucune régression).

---

## v2.10.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

L'application parle désormais **anglais**, et la langue se choisit dans l'en-tête. Les modèles, les exports et les réglages sont inchangés.

### Changer de langue

Un sélecteur **`FR / EN / ES / DE`** est apparu dans l'en-tête (les langues dont le dictionnaire n'existe pas encore ne sont pas proposées). Le choix est mémorisé et s'applique au rechargement de la page.

- Libellés en codes, **pas de drapeaux** : l'anglais n'est pas l'anglais du Royaume-Uni, et l'espagnol n'est pas un pays.
- À la première visite, la langue du navigateur est utilisée si elle est disponible.
- `<html lang>` et le titre de l'onglet suivent la langue choisie.

### Ce qui est traduit

| Zone | Contenu |
| --- | --- |
| Navigation et panneaux | zones, modes, curseurs, cotes, affichage 3D, plateau |
| **Les 12 variantes** | titres, sous-titres, **instructions d'usage**, conseils de support |
| Modales | plateau, paramètres STL, slicers, don, confidentialité, historique |
| Messages | notifications, avertissements d'export, sécurité |

**Non traduit, volontairement** : l'historique des versions (journal de publication, reste en français) et les textes légaux qui font foi en français.

### Le point technique : le style est conservé

Une première version traduisait les phrases entières et **perdait la mise en forme** (« Taraudage femelle » cessait d'être en gras rouge). La traduction travaille maintenant **fragment par fragment** : titres en gras, couleurs et `<code>` sont intacts dans toutes les langues, exactement comme en français.

### Corrections au passage

- Cartes de mode : « Utilisé **sur** moi-même » / « Utilisé **sur moi par un proche** ».
- Panneau « Points d'appui » : mention « (PLA+/PETG) » retirée — le matériau est déjà affiché juste au-dessus.

### Vérifications

- **Anglais** : 0 fragment français restant (scan des mots-outils sur tout le DOM), `Female thread` toujours en gras clay, 0 erreur console.
- **Français** : rendu strictement identique (aucune régression visuelle, virgule décimale conservée).
- `node --test` — **43/43 tests** ; `release-check --i18n` et `--web` verts.

---

## v2.9.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Cette version ne change **rien à l'écran en français**. Elle pose le socle qui rendra l'interface disponible en plusieurs langues (lot suivant : l'anglais).

### Le principe : le français reste la source

Chaque texte français sert **de clé de traduction**. Concrètement :

```js
t('Soutenir le projet')                       // → traduction active, ou le français
t('Imprimer en {mat} ?', { mat: 'PETG' })     // → « Imprimer en PETG ? »
```

- aucun identifiant technique à inventer (`zone.neck.self.title`…) ;
- aucune duplication de phrase dans le balisage ;
- **repli évident** : une traduction manquante laisse le français — jamais de trou ni de clé technique affichée.

### Ce que contient le socle

| Élément | Rôle |
|---|---|
| `src/i18n/index.js` | `t`, `setLocale`, `translateTree`, `watchTranslations`, `fmtNum`, `collectTranslatableStrings` |
| `src/i18n/en.js` · `es.js` · `de.js` | dictionnaires `"Texte français": "Traduction"` (vides pour l'instant) |
| `window.__i18nStrings()` | inventaire des chaînes de la page — **530 chaînes** relevées sur l'application réelle |
| `release-check --i18n` | valide les dictionnaires, `<html lang>`, l'absence de locale lue dans l'URL et de séparateur décimal codé en dur |

**Traduction automatique du dynamique** : un observateur DOM traduit chaque sous-arbre ajouté (cartes de zones, grille de slicers, historique, rapport de plateau), et les notifications passent par `showToast`. Aucun site de rendu n'a été modifié un par un.

### Nombres

`fmtNum()` remplace les virgules codées en dur : **1,4 mm** en français, **1.4 mm** en anglais. Les quatre endroits concernés (épaisseur de paroi, jeu de filetage ×3) l'utilisent désormais.

### Vérifications

- `node --test` — **43/43** (6 nouveaux tests sur les clés, les paramètres, les langues et les nombres).
- `release-check --i18n` — vert (les dictionnaires vides sont signalés comme avertissement jusqu'aux lots I2/I3).
- **En français : rendu identique** (capture comparée, virgule décimale conservée, 0 erreur console).
- **En anglais**, avec un dictionnaire de 9 clés de test : panneau « Mentions & Sécurité », libellés du plateau et **cartes de zones re-rendues après changement de zone** correctement traduits ; `<html lang>` passe à `en` ; 0 erreur console.

---

## v2.8.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 + bundle web statique.

Aucun modèle 3D ne change. Cette version ajoute l'interface de **soutien au projet** — prête à l'emploi, mais **volontairement invisible tant qu'aucune adresse de don n'est renseignée** (pas de bouton mort).

### Trois points d'entrée, un seul lien

| Emplacement | Contenu |
| --- | --- |
| En-tête | icône **♥** compacte (34 px), à côté du bouton « Taille du plateau » |
| Onglet *À propos & Sécurité* | carte **« Soutenir le projet »** avec un bouton |
| Modal | explication complète + bouton **« Soutenir via PayPal »** |

Les trois mènent à la même URL, ouverte dans un nouvel onglet avec `rel="noopener noreferrer"`.

### Ce qu'il n'y a **pas** dans cette version

- Pas de SDK PayPal, pas de script tiers, pas de cookie, pas de mesure d'audience.
- Pas de formulaire de paiement : le don se fait **chez PayPal**, en dehors de l'application. Rien n'est collecté ici.
- Pas de contrepartie, pas de reçu fiscal (éditeur particulier) — c'est écrit noir sur blanc dans la modal.

### Activation

L'interface reste masquée tant que l'adresse n'est pas fournie :

```js
// src/app.js
const DONATION_URL = 'https://www.paypal.com/donate/?hosted_button_id=XXXXXXXXXXXX';
```

Seules les URL **`https://`** sont acceptées ; la valeur est compilée dans le bundle et n'est jamais lue depuis l'adresse de la page (aucune injection possible). Une URL invalide est ignorée avec un avertissement en console — l'interface reste cachée.

### En-tête réorganisé

L'arrivée de l'icône ♥ a obligé à resserrer le bandeau : libellé de la pastille « version web » à partir de `xl`, onglets sur une ligne (`whitespace-nowrap`). Vérifié à 1 500 px : **aucun débordement horizontal**, onglets sur une seule ligne (41 px de haut).

### Vérifications

- **Avec** une URL temporaire : bouton, carte et modal fonctionnels ; `href` en `https://` ; `rel="noopener noreferrer"` ; fermeture par `Échap` **et** par clic sur le fond ; **0 violation CSP** ; 0 erreur console.
- **Sans** URL : les trois surfaces sont masquées et `window.openDonateModal()` n'a aucun effet (aucun flash de modal vide).
- `release-check --web` : les liens de don (PayPal, Liberapay, Stripe) sont autorisés explicitement, sans être comptés comme dépendances réseau.
- `node --test` — **37/37**.

---

## v2.7.1 — 27 novembre 2026

**Distribution :** application Windows portable x64 — et bundle web statique.

Version de **performance uniquement** : aucun modèle 3D, aucun réglage, aucune fonctionnalité ne change.

### Le problème

Les polices Inter étaient importées sans filtre de sous-ensemble : le bundle embarquait **cyrillique, grec, vietnamien et latin-ext** pour **5 graisses**, en `woff` **et** `woff2` — soit **68 fichiers et ~1,1 Mo** pour environ **24 Ko réellement utilisés par graisse**.

### La correction

Seul le sous-ensemble **latin** est conservé (400 / 500 / 600 / 700 / 800). Il couvre le français **et** les langues cibles : accents (é, à, ç, œ), umlauts (ä, ö, ü, ß), ñ, ã, et le symbole €.

| Mesure | Avant | Après |
| --- | --- | --- |
| `dist/` complet | 1,95 Mo | **0,98 Mo** (−50 %) |
| Fichiers de police | 68 | **10** (5 `woff2` utiles) |
| Polices téléchargées | ~1,1 Mo | **~118 Ko** |
| Transfert initial du site | ~1,9 Mo | **~855 Ko** (~250 Ko compressé) |

> Si une langue hors Latin-1 est ajoutée un jour (polonais, tchèque…), il suffira d'importer en plus `@fontsource/inter/latin-ext-<graisse>.css` — une ligne par graisse.

### Vérifications

- `node --test` — **37/37 tests passent** ; `release-check --release --web` vert.
- Bundle servi : les 5 graisses se chargent (`document.fonts` : 400 → 800 « loaded »), Inter est bien appliquée, les glyphes accentués sont rendus correctement, **aucune requête en échec**, aucune erreur console.
- Aucun changement de mise en page : la métrique de la police est identique, seule la couverture des caractères est réduite aux langues réellement proposées.

---

## v2.7.0 — 27 novembre 2026

**Distribution :** application Windows portable x64 — et, à partir de cette version, **le même bundle peut être servi en HTTPS**.

Aucun modèle 3D ne change : mêmes zones, mêmes réglages, mêmes fichiers. Cette version rend l'application **hébergeable telle quelle** sur un serveur web.

### 1. Une seule base de code

L'application était déjà 100 % cliente (géométrie et exports calculés dans le navigateur). Ce qui manquait pour le web a été ajouté :

- **chemins relatifs** (`base: ./`) : le bundle fonctionne à la racine d'un domaine **ou dans un sous-dossier** (`/app/`) ;
- **réglages** : `settings/settings.json` en application de bureau, `localStorage` dans un navigateur — sans compte, sans envoi ;
- **détection de cible unique** (`data-runtime="desktop"` / `"web"` sur `<html>`) : le reste du code ne teste jamais la plateforme.

### 2. Interface adaptée

- La ligne de persistance du panneau « Mentions & Sécurité » indique **où sont vos réglages** selon la version (fichier à côté de l'exe, ou stockage local du navigateur).
- Une pastille discrète **« Version web · réglages locaux »** apparaît dans l'en-tête sur le web ; elle se masque d'un clic et ne revient plus.

### 3. Téléchargements plus robustes

Les fichiers générés (`.STL`, `.3MF`, archive `.ZIP`) sont produits en mémoire puis téléchargés via une URL `blob:`. Cette URL est maintenant **libérée après 4 secondes** au lieu de l'être immédiatement : Safari abandonnait les archives volumineuses (plus de 3 Mo) révoquées dans le même tick que le clic.

### Vérifications

- `node --test` — **37/37 tests passent**.
- `node scripts/release-check.cjs --release --web` — **20/20 vérifications** (CSP stricte, zéro gestionnaire inline, chemins relatifs, aucune URL externe).
- Recette réelle **en sous-dossier** (`http://…/app/`) : feuille de style appliquée, modèle 3D affiché, changement de zone, export `.STL` produit (1,2 Mo), **0 violation CSP**, 0 erreur console.
- Pastille : affichée sur le web, masquage conservé après rechargement ; absente en application de bureau.

---

## v2.6.0 — 27 novembre 2026

**Distribution :** application Windows portable x64.

Cette version ne change **aucun modèle 3D** : elle verrouille la sécurité de l'application (et prépare la version web). Aucune géométrie, aucun réglage, aucun export n'est modifié dans son contenu.

### Ce qui change pour toi

Rien dans l'usage quotidien : mêmes zones, mêmes curseurs, mêmes fichiers. Ce qui change est **derrière** l'interface.

### 1. Plus aucun gestionnaire inline

Le HTML contenait **71 attributs** `onclick` / `oninput` / `onchange` / `onkeydown`. Ils sont remplacés par **un seul dispatcher** : chaque contrôle déclare son action (`data-action="setUsageMode" data-value="self"`), l'application l'exécute au même endroit.

Pourquoi c'est indispensable : un attribut `on*=` est du **script inline**. Dès qu'une politique de sécurité stricte est active, il est **bloqué** — et tous les boutons cessent de répondre. Sans cette refonte, pas de sécurité réelle possible.

### 2. Politique de sécurité (CSP) à la compilation

Le build injecte une **Content-Security-Policy** stricte :

```
default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:;
font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'none'; form-action 'none'
```

Conséquences concrètes :
- **aucun script tiers** ne peut s'exécuter, même si un jour un lien ou un contenu malveillant entrait dans la page ;
- **aucune ressource distante** (police, image, style) ne peut être chargée : tout est dans le bundle ;
- la règle s'applique aussi à l'application **Electron**, qui charge un fichier local (aucun en-tête HTTP n'existe dans ce cas) ;
- le serveur de développement garde son rechargement à chaud : la politique n'est appliquée qu'au build.

### 3. Application Electron verrouillée

- **Sandbox globale** pour tous les renderers.
- **Permissions refusées par défaut** : caméra, micro, géolocalisation, notifications.
- `webview` désactivée, contenu mixte interdit.
- Liens sortants **limités à `https:`** (ouverture dans le navigateur système). `http:`, `file:` et `javascript:` sont refusés.
- **Aucune requête réseau** : tout ce qui n'est pas `file:` / `blob:` / `data:` est bloqué au niveau de la session. L'application est réellement hors-ligne, sans dépendre de l'absence de code réseau.

### Vérifications

- `node --test` — **37/37 tests passent**.
- Recette sur le **bundle de production** : 12 variantes, 6 zones, thème, cotes, 4 modals → **0 violation CSP**, **0 erreur console**.
- **Exports sous CSP** : `.STL` pièce unique (1,6 Mo), archive `.ZIP` de `.STL` séparés (3,6 Mo), `.3MF` multi-objets (6,0 Mo).
- Application **Electron** chargée en `file://` : modèle affiché, zones et thème réactifs, 0 violation.
- Nouveau contrôle `node scripts/release-check.cjs --web` : CSP stricte, zéro `on*=`, chemins relatifs (hébergement en sous-dossier), aucun `eval`, aucune URL externe.

---

## v2.5.1 — 27 novembre 2026

**Distribution :** application Windows portable x64.

Version de consolidation : **aucun changement visible** dans l'interface ni dans les pièces générées. Elle rend le moteur géométrique testable et ajoute un contrôle indépendant du maillage.

### 1. Le moteur géométrique sort de `src/app.js`

`src/app.js` passe de **5 860 à 4 337 lignes**. Le moteur est réparti dans `src/geometry/` :

| Module | Contenu |
| --- | --- |
| `mesh-builders.js` | orientation des faces, maillage fermé à partir d'anneaux, tore |
| `threads.js` | profil et enveloppe du filetage, jeu réglable |
| `shells.js` | plaques de base, capuchons vissés, boss mâle, manchons taraudés |
| `tube.js` | tube sculpté (corps principal des outils) |
| `dowels.js` | goupilles Ø 6 mm, logements percés, clé anti-rotation en D |
| `dowel-specs.js` | cotes physiques des goupilles et de la clé (mm réels) |
| `cores.js` | noyaux rigides « peanut » et « foot » |
| `material.js` | matériau des corps rigides, injecté au démarrage |

Ces modules **ne lisent ni l'état de l'interface, ni le DOM**. C'est ce qui permet aux tests Node de construire de vrais maillages. `src/app.js` ré-exporte les générateurs : rien ne change pour le reste du code ni pour les tests existants.

### 2. Un contrôle d'auto-intersection

`validateTriangleMesh()` vérifie qu'un maillage est fermé, orienté et sans triangle dégénéré. Il ne peut pas voir **deux surfaces qui se traversent** ou **deux faces qui se chevauchent**.

Le nouveau module `src/export/self-intersection.js` comble ce trou :

- grille spatiale pour ne comparer que les triangles proches ;
- test triangle-triangle : traversée réelle (une arête traverse le plan et l'intérieur de l'autre triangle) ou recouvrement coplanaire (aire d'intersection non nulle) ;
- les lamelles de tessellation du plan de joint (aire < 0,001 mm²) sont comptées **séparément** comme négligeables : elles existent par construction et ne rendent pas le modèle impraticable.

Il sert de **vérification** (tests et audits), pas de filtre à l'export : le contrôle n'ajoute aucun temps d'attente au téléchargement.

### 3. Vérifications

- `node --test` — **37/37 tests passent** (29 existants + 8 nouveaux).
- Les 8 nouveaux tests couvrent : deux boîtes qui s'interpénètrent, deux triangles coplanaires qui se recouvrent, une lamelle sous le seuil, les deux moitiés du tube vissé, le tube posé à plat, le boss vissé dans ses 3 modes et le logement percé.
- `vite build` OK, `node scripts/release-check.cjs` **11/11** (version en lockstep, `package-lock.json` et dépendance Electron, `codemap.md` régénéré, `dist/` à jour, aucun fichier temporaire).

### 4. Audit de la version

Contrôles menés sur le serveur de développement (Chromium) avant recompilation :

| Contrôle | Résultat |
| --- | --- |
| Reconstruction des 12 variantes (6 zones × 2 modes) | 12 à 51 ms par variante |
| Export `.3MF` des 24 combinaisons (2 assemblages incluses) | 110 à 558 ms, **aucun refus** de validation |
| Erreurs JavaScript en console | aucune |
| Mémoire après 30 reconstructions | tas stable à 2,4 Mo, aucune fuite |

### 5. Corrections et nettoyage

- **Bouton d'en-tête** : « Plateau auto » devient **« Taille du plateau »** tant qu'aucune cote n'est enregistrée.
- **Code mort retiré** : imports inutilisés et anciens contrôles « 1 pièce / 2 moitiés » dont les éléments n'existent plus dans l'interface.
- **Réglages** : `splitMode` est forcé à `split` aussi côté Electron ; `settings.json` ne contient plus la valeur héritée `single`.
- **Dépendances** : la version d'Electron déclarée est alignée sur celle réellement utilisée (45.5.0) et `package-lock.json` est remis à la version du projet. `release-check` échoue désormais si le lock diverge.
- **Contrôle de fraîcheur** : `release-check` surveille toutes les sources de `src/` (et plus seulement `app.js`) avant d'accepter un `dist/`.

### Compatibilité

Aucune migration : les réglages `settings/settings.json` et les fichiers exportés restent identiques.

---

## v2.5.0 — 27 novembre 2026

**Distribution :** application Windows portable x64.

Cette version répond à une question simple : **est-ce que le modèle rentre sur mon plateau ?** Elle évite de générer un export déjà hors volume pour ne le découvrir qu'une fois le fichier ouvert dans le slicer.

### 1. Un bouton « Plateau » dans l'en-tête

Le bandeau (à côté de Mode Jour / Nuit) accueille un nouveau bouton : **largeur × profondeur × hauteur** du plateau, en millimètres, avec un bouton **Automatique** qui rétablit le comportement antérieur (225 mm de large).

Les cotes sont enregistrées avec les autres réglages dans `settings/settings.json` : pas besoin de les ressaisir à chaque session. Sans cotes renseignées, **rien ne change** par rapport à la v2.3.0.

### 2. Deux verdicts, pas un

Un seul chiffre mentirait, parce que les trois exports n'ont pas la même contrainte :

| Export | Contrainte réelle | Verdict affiché |
| --- | --- | --- |
| `.3MF` multi-objets | toutes les pièces posées côte à côte | **ensemble compacté** |
| `.STL` groupé | toutes les pièces posées côte à côte | **ensemble compacté** |
| `.STL` séparés (`.ZIP`) | chaque fichier est imprimé un par un | **la plus grande pièce** (rotation 90° autorisée) |

D'où deux blocs dans le panneau, et trois états dans l'en-tête :

- **vert** : tout rentre ;
- **ambre** : chaque pièce tient seule, mais l'export groupé déborde (il suffit alors d'imprimer les `.STL` séparés) ;
- **rouge** : au moins une pièce dépasse le plateau, même isolée et tournée — il faut réduire l'échelle ou changer de machine.

Le dépassement est toujours **chiffré** (`largeur +16 mm`, `profondeur +169 mm`…), et le même encart apparaît dans les deux modals d'export, avant la génération du fichier.

### 3. L'export suit le plateau déclaré

Jusqu'ici, le placement des pièces dans les fichiers exportés utilisait une largeur **figée à 225 mm**. Sur un plateau de 180 ou 220 mm, le fichier sortait donc déjà hors volume, sans prévenir.

Le placement suit maintenant la **zone utile du plateau** (largeur − 10 mm) : les rangées se replient au lieu de déborder. Le planificateur a été extrait dans **`src/export/plate.js`** (module pur, sans Three.js) pour que l'affichage et les fichiers exportés exécutent **exactement le même code** — le diagnostic ne peut plus contredire l'export.

L'espacement entre pièces de l'export `.3MF` passe de 12 à 10 mm pour partager ce planificateur unique. La géométrie des pièces n'est pas modifiée.

### Pourquoi un contrôle en plus du slicer ?

Le slicer reste l'autorité : il connaît le volume réel, le brim, la ligne de purge, les clips du plateau. Mais il intervient **après** l'export, quand le fichier est déjà généré et téléchargé. L'application, elle, connaît les pièces avant l'export : elle peut donc répondre en une seconde, sans quitter l'atelier.

### Limites assumées

- Contrôle sur l'**enveloppe** des pièces (boîte englobante), pas sur la forme : un objet courbe occupe moins que sa boîte.
- **Marge de 5 mm par bord** ; brim, jupe, ligne de purge et supports ne sont pas comptés.
- Le contrôle vaut pour la **géométrie générée**, pas pour la façon dont le slicer réorganisera les objets (auto-arrangement, supports, orientation).
- Un plateau non renseigné laisse l'export sur l'ancien comportement (225 mm), sans avertissement.

### Vérifications

- `node --test` — **29/29 tests passent**, dont **11 nouveaux** : non-chevauchement et repli des rangées du planificateur, largeur par défaut, marges, débordement en largeur / profondeur / hauteur, rotation 90° d'une pièce, pièce trop grande.
- `node scripts/release-check.cjs` — version en lockstep, notes, liens du README, syntaxe des scripts, `codemap.md`, fichiers temporaires, `dist/`, tests : **tout au vert**.
- Test navigateur (Chromium) : modal et saisie, pastilles verte / ambre / rouge, persistance après rechargement, alertes dans les modals `.STL` et `.3MF`, **aucune erreur console**.
- Export `.3MF` vérifié avec un plateau 220 × 220 × 250 mm : archive ZIP valide de 6,18 Mo, 6 objets nommés, transformations placées dans la zone utile.

---

## v2.3.0 — 27 novembre 2026

**Distribution :** application Windows portable x64.

Trois corrections issues du cycle d'impression et de tes retours : les goupilles ne laissent plus de jour entre les moitiés, le J-Hook gagne une 4ᵉ goupille dans sa base, et l'embout TPU du dôme tri-lobe se détache enfin en vue éclatée.

### 1. Plus de jour entre les 2 moitiés (tous les outils coplanaires)

Les goupilles Ø 6 mm faisaient exactement **2 × la profondeur du logement** (10 mm pour un logement de 5 mm). Elles venaient donc **buter au fond des 2 logements** avant que les faces de collage se touchent — d'où le léger jour constaté sur la fourche occipitale et le J-Hook.

**Corrigé :** les goupilles Ø 6 mm font désormais **2 × profondeur − 1 mm**, soit **9 mm** pour un logement de 5 mm (0,5 mm de jeu à chaque extrémité). Les faces de collage se plaquent, la goupille ne sert plus de cale.

Le jeu axial est une **cote physique** : il reste de 1 mm quel que soit le gabarit choisi (ce n'est pas une valeur mise à l'échelle).

Les **goupilles transversales à clé** (16 / 20 / 22 mm des trois outils coupés en travers) ne changent pas : le boss plat de la clé en D centre déjà l'assemblage et le jeu y est nul — le dôme tri-lobe s'assemble correctement.

### 2. Canne J-Hook : 4ᵉ goupille dans la base

Une goupille supplémentaire est ajoutée dans la **base du manche** (t = 0,10), à l'endroit où le tube est le plus long et le plus libre. Les 4 goupilles sont réparties du talon à la pointe : les 2 moitiés ne peuvent plus glisser ni s'écarter en bout, et l'alignement est parfait sur toute la longueur.

Le panneau « 2 moitiés » indique maintenant le **nombre réel** de goupilles (4 pour le J-Hook, 3 pour les autres outils) au lieu du « 3 » figé.

### 3. Vue éclatée : l'embout TPU du dôme tri-lobe se détache

Sur « Trapèzes & épaules / par un proche » avec embouts vissés TPU, l'embout restait **collé au modèle** en vue éclatée : le décalage d'éclaté suivait l'axe de la coupe, donc l'embout partait avec la moitié B au lieu de s'en écarter (les deux déplacements se compensaient).

**Corrigé :** l'embout est solidaire de la moitié qui porte sa vis, puis écarté d'une distance suffisante pour **sortir complètement de la pièce** (≈ 17 mm de dégagement à l'échelle 100 %).

### Vérifications

- `node --test` — **18/18 tests passent**, dont le test de longueur des goupilles mis à jour (2 × profondeur − 1 mm pour les goupilles Ø 6 mm ; 2 × profondeur pour les transversales à clé).
- **24 configurations** (6 zones × 2 modes × 2 types d'assemblage) exportées : **0 refus** du validateur de maillage, **0 goupille bloquée** (le contrôle automatique de la v2.2.0 inclut la nouvelle goupille du J-Hook).
- Vue éclatée vérifiée sur le dôme tri-lobe : l'embout TPU ne recouvre plus la vis (dégagement mesuré : 0,81 unité, soit ≈ 17 mm à l'échelle 120 %).

---

## v2.2.0 — 26 novembre 2026

**Distribution :** application Windows portable x64.

Une règle simple est désormais appliquée et **vérifiée automatiquement** : *une goupille d'alignement ne doit jamais traverser la matière d'une autre pièce*, sinon elle ne peut pas être mise en place au collage.

### La fourche occipitale : 2 goupilles étaient bloquées

Sur **nuque / par un proche**, la 3ᵉ goupille du manche était plantée **dans la matière des 2 embouts de fourche** (la base de chaque fourche, large de 15,5 mm, démarre à 0,7 mm du plan de joint) et la 1ʳᵉ goupille de fourche **effleurait le capuchon du manche**.

**Corrigé :**
- Les 3 logements du manche sont repositionnés (t = 0,64 au lieu de 0,78) : ils sont désormais à plus de 2 mm de la matière des fourches.
- Le 1ᵉʳ logement de fourche est remonté (t = 0,36 au lieu de 0,26) : il dégage le capuchon du manche.

Les 10 autres variantes (8 outils coupés en longueur + les 3 outils en coupe transversale) ont été auditées de la même façon : **0 conflit**.

### L'export refuse maintenant une goupille bloquée

Pour que la règle ne puisse plus être oubliée à la prochaine modification de la géométrie, l'export la **contrôle** :

- l'axe de chaque goupille est échantillonné en 4 points ;
- pour chaque autre pièce du modèle, on compte les croisements d'un rayon avec sa surface : un nombre **impair** signifie que le point est **dans la matière** de cette pièce → la goupille est bloquée ;
- dans ce cas, l'export s'interrompt : *« Export interrompu — goupille bloquée »*, aucun fichier n'est produit.

Le contrôle s'exécute sur la **pose d'assemblage** (pas sur la vue éclatée) et tient compte des réglages d'intensité, de gabarit et de texture. Vérifié sur **198 combinaisons** (11 variantes × 18 réglages) : **aucun faux positif**.

### Vérifications effectuées

- `node --test` — **18/18 tests passent**, dont un nouveau test de non-régression sur le contrôle « goupille bloquée » (il détecte une goupille qui traverse une autre pièce, et ne déclenche ni sur une pièce creusée ni sur une pièce éloignée).
- Contrôle à blanc sur les 48 configurations (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés) : **0 blocage**.
- Contrôle positif : en remettant une goupille du manche à son ancienne position, le contrôle la détecte bien (6 blocages signalés) et ne signale plus rien une fois la position rétablie.
- Export des **248 objets** : aucun refusé par le validateur de maillage.

---

## v2.1.1 — 26 novembre 2026

**Distribution :** application Windows portable x64.

Corrections issues du premier test d'impression (J-Hook) : la longueur des goupilles d'alignement et la garantie que les 2 moitiés sont bien le miroir l'une de l'autre.

### La goupille fait exactement le double du logement

Les logements percés dans les 2 moitiés font **5 mm** de profondeur (à l'échelle 100 %). La goupille qui les traverse mesurait **11,52 mm** : trop longue de 0,36 mm de chaque côté, elle dépassait donc des logements au lieu d'y rester engagée (un plancher de longueur minimum la rendait plus longue que les 2 trous).

**Maintenant :**
- La goupille fait **EXACTEMENT 2 fois la profondeur du logement** : **10 mm** pour un logement de 5 mm — une **taille paire**, vérifiable à la règle sur la pièce imprimée.
- Les 2 faces planes se plaquent l'une contre l'autre : plus de jour axial entre les moitiés.
- Les 3 goupilles transversales suivent la même règle : logements de **8 / 10 / 11 mm** → goupilles de **16 / 20 / 22 mm**.

Les profondeurs sont désormais exprimées en **millimètres entiers**. Elles suivent le réglage « gabarit » : les valeurs ci-dessus sont celles de l'échelle 100 %.

### Les 2 moitiés sont le miroir exact l'une de l'autre

Les 2 moitiés des **8 outils coupés en longueur** sont produites par un seul algorithme : la seconde est le **miroir analytique** de la première — nervure dorsale, texture et bossages compris. Contrôle sur le modèle réel : **0 sommet non apparié** sur les 8 outils (de 11 494 à 24 808 sommets par moitié).

Cette garantie est désormais **verrouillée par un test de non-régression** : le test reconstruit le J-Hook avec ses options réelles (nervure, collier, texture, 3 logements de goupille) et vérifie que chaque sommet de la moitié haute a son miroir exact dans la moitié basse, et réciproquement.

### Vérifications effectuées

- `node --test` — **17/17 tests passent**, dont 2 nouveaux :
  - la goupille fait exactement 2 fois la profondeur du logement (aux 4 gabarits testés) et la profondeur est un entier de millimètres ;
  - les 2 moitiés d'un outil coupé en longueur sont le miroir exact l'une de l'autre, dans les 2 sens.
- Contrôle sur le modèle réel des 8 outils coplanaires : **0 sommet non apparié**, goupilles de **10 mm** partout.
- Export des **48 configurations** (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), **248 objets** : aucun refusé par le validateur de maillage.

---

## v2.1.0 — 25 novembre 2026

**Distribution :** application Windows portable x64.

Cette version est un correctif d'assemblage : les outils coupés **en travers** s'alignent par une goupille centrale qui, jusqu'ici, ne pouvait pas empêcher les 2 moitiés d'être collées de travers.

### Les goupilles transversales ont une clé anti-rotation

Les 3 outils en coupe transversale — **bas du dos / auto-massage** (rouleau « peanut »), **voûte plantaire / auto-massage** (rouleau concave) et **trapèzes & épaules / par un proche** (dôme « thumb-saver ») — sont assemblés par **1 goupille centrale cylindrique**. Un cylindre n'a aucun sens de montage, mais il n'a pas non plus de **référence angulaire** : les 2 moitiés pouvaient se coller **légèrement de travers**.

C'était invisible sur les 2 rouleaux (ils sont de révolution : une rotation ne change rien), mais net sur le dôme tri-lobe « thumb-saver », dont les 3 empreintes digitales se retrouvaient décalées.

**Maintenant :**
- La goupille porte un **plat** (section en D) et le logement un **boss plat** de même forme : il n'existe plus qu'**une seule position d'assemblage** possible, le vrillage est impossible.
- Le plat est un **plan vertical** : c'est une paroi d'empreinte, donc **0 support**, et la goupille s'imprime toujours **debout** sur son plateau.
- Le plat fait 22 % du rayon du logement (1,4 mm sur le rouleau « peanut », 1,7 mm sur le dôme et le rouleau plantaire) et son plan est à un **jeu radial de 0,22 mm** du boss du logement : la goupille s'emboîte avec exactement le même jeu que sa partie ronde, sans forcer.
- Sur les 2 rouleaux, les moitiés sont pivotées de ∓90° autour de l'axe : le plat est **miroir sur la moitié gauche**, pour que les 2 boss plats restent alignés une fois assemblés (écart mesuré : 0,000°).

**Assemblage :** engager le plat de la goupille dans le boss plat du logement (un seul sens possible), poser la seconde moitié, puis coller (cyanoacrylate gel ou époxy 2K) après un ponçage très léger des faces planes.

### Détail technique — le fond conique raccourci

Le fond du logement est un cône qui se referme sur un apex (auto-supportant, sans support). Avec un boss plat, un cône trop haut aurait fait **descendre le plan du boss à plus de 45°** de l'horizontale : le fond du logement serait alors devenu un porte-à-faux (le logement est percé vers le bas dans la moitié supérieure).

Le cône de fond a donc été **raccourci** (44,5° → 32°) : le plan du boss plat est désormais à **38,7°** de l'horizontale, et le cône circulaire à 32°. Les deux restent auto-supportants, même logement ouvert vers le bas.

### Interface & exports

- Les textes de l'interface, des recommandations d'impression et du fichier `LISEZMOI` exporté parlent désormais de « **goupille centrale à clé anti-rotation** », et précisent que le plat doit être engagé dans le boss plat, dans le bon sens.
- La ligne « Aucun support » des réglages d'impression affiche désormais « 2 moitiés à plat + goupille centrale à clé » (elle indiquait « goupille centrale »), et la recommandation de découpe précise « coupe transversale + goupille à clé anti-rotation ».

### Vérifications effectuées

- `node --test` — **15/15 tests passent**, dont 3 nouveaux tests de non-régression sur la clé anti-rotation :
  - la goupille à clé est étanche, sans triangle dégénéré, son plat est un plan vertical au bon jeu radial (0,22 mm), et la goupille **sans** clé reste parfaitement ronde (les 3 goupilles Ø 6 mm des outils coplanaires ne sont pas modifiées) ;
  - le boss plat du logement est un plan vertical et le fond conique reste auto-supportant (plan du boss à 38,7°, cône à 32°, tous deux sous 45°) ;
  - les 2 moitiés transversales pivotées de ∓90° partagent le même boss plat.
- Export des **48 configurations** (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), **248 objets** : aucun refusé par le validateur de maillage.
- Build Vite réussi sur les sources modifiées.

---

## v2.0.0 — 25 novembre 2026

**Distribution :** application Windows portable x64.

Cette version marque le changement de méthode d'assemblage : les 2 moitiés des outils ne s'alignent plus par une clavette, mais par des **goupilles cylindriques Ø 6 mm**. La clavette (introduite en v1.9.0) disparaît : elle pouvait se loger à l'envers, la goupille ne peut pas.

### Les 2 moitiés s'alignent par 3 goupilles Ø 6 mm

Dans le mode « 2 moitiés à coller » (coupe longitudinale), les 6 outils manuels coplanaires étaient alignés par une **clavette** qui s'emboîtait dans une rainure en V. Une rainure en V étant symétrique, la clavette pouvait aussi se loger à l'envers : le collage se faisait alors sur un montage faux, difficile à repérer.

**Maintenant :**
- Chaque moitié est percée de **3 logements cylindriques Ø 6 mm** (aux 2 extrémités et au milieu) dans son plan de joint.
- **3 goupilles cylindriques Ø 6 mm**, imprimées debout sur le plateau (0 support), traversent les deux moitiés et les verrouillent en position.
- Un cylindre n'a **aucun sens de montage** : l'erreur d'assemblage est impossible, et les trous + goupilles sont bien visibles en vue éclatée.

**Assemblage :** glisser les 3 goupilles dans les logements de la moitié du haut, poser la moitié du bas, puis coller (cyanoacrylate gel ou époxy 2K) après un ponçage très léger des faces planes.

### J-Hook : premier modèle en formes géométriques

La Canne de Levier Scapulaire (J-Hook) est redessinée en primitives : **manche droit Ø 29 mm**, **crochet en demi-tour d'arc**, **pointe conique**, **galet sphérique de préhension** et repose-doigts en barre droite. La section est simplifiée (plus d'empreintes digitales, plus de pommel). La **nervure dorsale de 1,8 mm est conservée** : la coupe longitudinale la duplique par symétrie, donc une nervure sur chaque face.

Conséquences : encombrement ramené à **119 × 36 × 153 mm** (contre 125 × 77 × 158 mm), poids estimé **105 g**, temps d'impression **~195 min** — moins de matière, moins de porte-à-faux, toujours sans support.

C'est un pilote : les 5 autres outils coplanaires gardent leurs formes organiques le temps de valider la ligne.

### Correction — embout TPU « peanut » (bas du dos / auto-massage / embouts vissés)

Le « disque » très fin visible sous le galbe de l'embout TPU est **supprimé**. La bague de base de l'embout reprenait le rayon **maximal** du galbe (33,5 mm) au lieu de son rayon de base (21,6 mm) : elle créait une bride de 1,8 mm d'épaisseur sous l'œuf.

La base du galbe est par ailleurs élargie (rayon de 16,6 à **21,6 mm**, paroi de 4,8 à **9,8 mm**) : l'embout ne fléchit plus sous le poids du rouleau et retrouve le galbe de la version monobloc. La bague de base est désormais calculée depuis le profil réel de l'embout, le défaut ne concernant plus aucun autre embout TPU.

### Correction — pastilles TPU de la « lame bi-manuelle » (bas du dos / par un proche / embouts vissés)

Les 2 pastilles TPU étaient **noyées dans la lame** : leur point d'ancrage était figé à une ordonnée fixe alors que la face inférieure de la lame est courbe. L'ancrage est maintenant calculé sur la surface réelle de la lame — les pastilles reposent dessus et **dépassent franchement** (hauteur de l'outil 83 → 90 mm), pour que la lame ne touche pas le dos de la personne.

### Version monobloc de la « lame bi-manuelle » : les 2 points galbés sont dans la lame (bas du dos / par un proche)

La version monobloc et la version à embouts TPU vissés n'avaient **pas la même forme** : la seconde portait 2 galbes vers le bas, la première une lame lisse.

La version monobloc a désormais **les 2 mêmes points d'appui galbés vers le bas**, directement dans la lame : elle est élargie côté extérieur aux 2 emplacements des pastilles (x = ± 32 mm), sur une longueur calculée avec la formule exacte de hauteur de l'embout TPU. Les deux versions ont ainsi **la même silhouette** (hauteur **90 mm** dans les deux cas).

Les flancs des galbes restent **verticaux** (flancs d'empreinte, aucun porte-à-faux) : la pièce continue de s'imprimer **à plat, sans support**.

### Interface simplifiée

- La rubrique **« Fabrication / Découpe »** disparaît de l'interface : la découpe en 2 moitiés est désormais imposée pour les modèles qui le permettent (les modèles non sécables — berceau sous-occipital et variantes à embouts vissés — restent en 1 pièce, indiqués par le texte « Déjà optimal en 1 pièce »). Seules les **instructions de découpe et de collage** restent affichées, sous le bloc « Points d'appui ».
- Le badge de zone dans l'en-tête « Zone de tension musculaire » est retiré : il faisait doublon avec la grille de sélection juste en dessous.

### Détail technique du perçage

Les logements sont percés dans un tube balayé le long d'une courbe : chaque section d'anneau coupe le cylindre du logement sous forme de bande de demi-largeur √(R² − d²). La morphologie du percement est continue entre « plan de joint plein » et « logement complet », et les anneaux sont **affinés localement** autour de chaque logement pour que le bord du trou reste rond. Le fond du logement est **plat** (avec une amorce conique) : la goupille s'assoit sur une face plane, ce qui auto-centre l'alignement.

Ce perçage a aussi permis de corriger un **bug graphique** sur les courbes fermées (crochet du J-Hook, pince en C, avant-bras) : une section éloignée pouvait avoir sa tangente quasi perpendiculaire à une goupille, ce qui reportait le percement hors du plan de joint et créait des lames dans le modèle.

### Les trous sont maintenant vraiment ronds

Les anneaux qui encadrent chaque logement étaient espacés à pas constant le long de la courbe. Résultat : les points du bord du trou se tassaient aux extrémités du percement et le trou se lisait comme un **polygone à une trentaine de facettes** (pas angulaire de 28°).

Les anneaux sont désormais replacés sur des **angles réguliers du cercle** du percement : le bord compte plus de 100 points et le pas angulaire tombe à **4,7°**. Le trou est percé au bon rayon sur toute sa circonférence, et le maillage reste fermé, sans triangle dégénéré.

### Vérifications effectuées

- `node --test` — 12/12 tests passent, dont le test de non-régression sur le logement percé (maillage fermé, axe creux jusqu'au fond, goupille conforme) et le nouveau test sur la **répartition régulière du bord du trou**.
- Export `.3MF` des 24 configurations (6 zones × 2 modes × 2 types d'assemblage) : aucune refusée par le validateur.
- Build Vite réussi sur les sources modifiées.

---

## v1.9.0 — 25 novembre 2026

**Distribution :** application Windows portable x64.

### Clavettes triangulaires : plus de montage à l'envers

Dans le mode « 2 moitiés à coller » (coupe longitudinale), les 6 outils manuels coplanaires sont assemblés grâce à une **clavette d'alignement** imprimée séparément, qui s'emboîte dans une rainure en V 45° et recentre les deux moitiés lors du collage.

**Avant :** la clavette avait une section « losange tronqué » (crête vers le haut, base plate vers le bas) et la rainure en V existait dans **les deux moitiés**, en miroir. Cette rainure étant symétrique, la clavette pouvait aussi s'y loger **à l'envers** : elle descendait au fond de la rainure en laissant un jeu d'environ 0,6 mm, et le collage se faisait sur un montage faux, difficile à repérer avant de serrer.

**Maintenant :**
- La clavette est une **crête triangulaire 90°** : pointe vers le haut (2,75 mm), base plate de 2,4 mm. Elle s'imprime **pointe en haut**, sur sa base, toujours sans support.
- La **rainure en V 45° est usinée dans la moitié du haut** : elle reçoit la pointe de la crête.
- La **moitié du bas reçoit un logement à fond plat** (parois à 45°, fond de 1,8 mm) qui porte la base plate de la clavette. Les deux moitiés conservent donc un logement, comme dans la version précédente.
- Conséquence : à l'envers, la base plate de la clavette bute sur la gorge de la rainure et ne peut pas descendre dans le logement. **Le montage inversé est physiquement impossible** — vérifié numériquement : aucune position depose valide n'existe pour une clavette inversée.

### Précisions de fabrication

- La clavette est imprimée dans le même sens que son montage (pointe en haut) : elle se pose telle quelle dans la rainure de la moitié du haut, puis la moitié du bas remonte sur sa base plate.
- Jeu conservé : **0,22 mm** perpendiculaire aux parois, comme avant.
- La section est recalée sur la demi-largeur **réelle** de la rainure (limitée par la largeur locale du corps) et son emprise est déduite de la zone à pleine profondeur de la rainure : la clavette ne traverse plus les deux moitiés.
- Les extrémités de la clavette se ferment sur un cône, plus sur une arête vive : pièce plus facile à éjecter du plateau, sans triangle dégénéré dans le maillage.

### Vérifications effectuées

- `node --test` — 11/11 tests passent, dont le nouveau test de non-régression sur la clavette (maillage fermé, crête à cheval sur le plan de joint, montage inversé impossible).
- Contrôle numérique de la géométrie réelle de l'application, sur le J-Hook (Trapèzes / Épaules, auto-massage) et sur la Fourche Occipitale : jeu perpendiculaire minimal mesuré entre la clavette et la matière des deux moitiés = **0,22 mm** ; clavette inversée = **aucune position depose possible**.
- Build Vite réussi sur les sources modifiées.

---

## v1.8.1 — 25 novembre 2026

**Distribution :** application Windows portable x64.

### Correctifs d'export (triangles dégénérés)

Les exports `.STL` et `.3MF` de plusieurs configurations étaient refusés par le validateur topologique, qui signalait des triangles dégénérés.

**Cause :** en mode « 2 moitiés à coller » ou à dos plat, une partie de l'anneau est aplatie sur le plan de découpe. Le sommet du milieu de cette demi-partie se retrouve alors exactement sur le centre de l'anneau. Lorsque deux anneaux consécutifs partagent ce centre (bague d'assise de vis et anneau du corps, ou bague de racine de filetage du boss rigide), ils partageaient un sommet et le triangle entre eux avait une aire nulle.

**Correctif :**
- Bague d'assise de vis décalée de 0,004 unité du plan de découpe (`createSculptedTube`).
- Bague de racine de filetage du boss rigide décalée de 0,006 (`createRigidThreadedBossGeometry`).
- Le validateur ne compte plus deux fois un triangle dont deux sommets sont confondus (`src/export/mesh-validation.js`).

Les mailles restent fermées : aucune arête ouverte, aucune arête non-manifold.

### Vérifications effectuées

- `node --test` — 10/10 tests passent, dont les nouveaux tests de non-régression sur la demi-pièce vissée et le boss rigide.
- 21 configurations de production contrôlées (outils coplanaires en mode « Embouts vissés (TPU) », monobloc et deux moitiés, boss rigide en trois modes) : aucune refusée par le validateur.
