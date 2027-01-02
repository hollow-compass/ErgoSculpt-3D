# Changelog — ErgoSculpt 3D

Toutes les évolutions notables d'**ErgoSculpt 3D** sont documentées dans ce fichier.

---

## [3.20.1] — 2027-01-02 — Finitions i18n et documentation

### Corrigé
- **Derniers libellés restés en français en anglais, espagnol et allemand** : bouton de vue (`Réduire`), badge de sécurité (`1 / 3 validés`, `2 / 3 validés`, `3 / 3 validés ✓`), note des roulements (`+ 2 roulements 6901 (non imprimés)`) et noms de cadre (`Cadre`, `Cadre pistolet`, `Cadre bi-poignée`). `safety.js`, `viewport.js` et `sync.js` passent par `t()`.
- **Valeurs par défaut de `app/index.html`** : titre, sous-titre et instructions d'usage réalignés sur `src/data/zones.js` (plus de français périmé avant hydratation).

### Documentation
- `docs/architecture.md` ne présente plus l'historique des versions comme traduit (il reste en français, hors dictionnaires) ; commentaire de `src/i18n/en.js` corrigé ; compteurs de tests portés à 184.

### Vérifications
- **184 tests** (nouvelle garde : libellés dynamiques et alignement de `index.html` sur `zones.js`), `eslint .`, `vite build`, `release-check --i18n --strict`, `build:exe`, `release-check --release --i18n --no-tests`.

## [3.20.0] — 2026-12-12 — Retrait définitif du bundle web

### Retiré
- **Le bundle web disparaît** : page de présentation (`index.html`, `src/landing/main.js`, `src/landing.css`) et seconde entrée du build Vite. Le dépôt ne produit plus que l'application Electron, chargée depuis `dist/app/index.html`.
- **Outillage web** : `scripts/check-lan.cjs` (recette HTTP du site), mode `--web` de `release-check` et `public/robots.txt`. Les gardes utiles passent dans le contrôle par défaut **« Bundle application »** : CSP présente dans le HTML livré, aucun attribut `on*=`, aucun `eval` / `new Function`, aucune URL externe hors liens de don, de release et de licence.
- **Interface** : pastille « Version web · réglages locaux », son bouton de masquage, la détection `data-runtime` et les quatre clés i18n associées. La consigne de stockage devient une clé traduite (`settings/settings.json`, à côté de l'exécutable).

### Décidé
- **Un seul canal de distribution** : l'exécutable portable. Le site `hollowcompass.dev` n'est plus produit ni alimenté par ce dépôt ; son bundle existant reste en ligne jusqu'à sa mise à jour, hors dépôt.
- Le build Vite a une entrée unique et `dist/` ne contient plus que l'application. Le mode `--web` n'est pas remplacé : un seul HTML est livré, les invariants de sécurité sont vérifiés par défaut.

### Vérifications
- **136 tests** (dont le test de partage de clé de langue de la présentation, remplacé par la stabilité de `ergosculpt.locale`), `eslint .`, `release-check --i18n --strict` avec le nouveau contrôle « Bundle application », build Vite, fumée Electron avec aperçu rendu, puis `--release` après packaging.

## [3.19.2] — 2026-12-12 — Traductions : couverture complète de l'interface

### Corrigé
- **Vingt libellés restaient en français** en anglais, espagnol et allemand. Les chaînes composées par interpolation n'étaient jamais traduites : `5 parois min.`, `4 périmètres et 35% Gyroïde`, `Jeu 0,25 mm`, `PETG • 4 parois • 0,16–0,20 mm`, `Kit multi-pièces`, `Kit multi-pièces imprimé à plat :`, `Coupe longitudinale 360° + N goupilles…` et les deux paragraphes « Les 2 moitiés reposent à plat… ». Elles passent désormais par `t()` avec les paramètres `{n}`, `{infill}`, `{clear}`, `{mat}`.
- **Modèles « kit » sans traduction** : titre, sous-titre, consigne d'usage, `kitSplitDesc` et `supports` de *Jambes / auto-massage* et *Bas du dos / par un proche* n'avaient jamais été ajoutés aux dictionnaires — le `supports` fuyait jusque dans les métadonnées `.3MF` et la fiche d'usage. Les 19 clés manquantes sont ajoutées en EN, ES et DE.
- **Badge de cotes** : `L × P × H : …` était codé en dur ; il est traduit (EN `W × D × H`, ES `An × F × Al`, DE `B × T × H`) et perd l'espace française avant le deux-points.
- **Libellé de version** : `Current version :`, `Versión actual :` et `Aktuelle Version :` conservaient l'espace française avant le deux-points (`Version actuelle : {version}`).
- **Conseil slicer** : l'apostrophe droite de `app/index.html` ne correspondait pas à l'apostrophe typographique des dictionnaires ; le paragraphe « Le fichier transporte… » n'était donc jamais traduit.
- **Espagnol** : deux guillemets espacés à la française (`« por otra persona »`, `« Amplio y suave »`) remis à la typographie espagnole.
- **Dictionnaires** : `0,20 mm (buse 0,4 mm)` était déclarée deux fois dans les trois fichiers ; la seconde ligne écrasait la première et, en espagnol, la variante « boquilla de 0,4 mm » était perdue.

### Vérifications
- Sonde Electron sur `dist/app/index.html` : cinq zones × deux modes, deux matières de tambour, unités, `<details>` et modales parcourus, langue forcée en EN/ES/DE — **aucune chaîne française restante** hors historique des versions (laissé en français par décision).
- **136 tests** (deux nouveaux : détection d'une clé déclarée deux fois, couverture de chaque libellé de `src/data/zones.js`), `eslint .`, `release-check --web --i18n --strict`, build Vite reconstruit.

## [3.19.1] — 2026-12-11 — Bouton de don activé (Ko-fi)

### Nouveau
- **Soutenir le projet** : le bouton d'en-tête, la carte « Soutenir le projet » et la modal sont désormais visibles, reliés à **https://ko-fi.com/hollowcompassdev**. Le paiement se fait chez Ko-fi, hors application : aucun SDK, aucun cookie, aucune donnée collectée ici.
- Le libellé de la modal passe à « Soutenir via Ko-fi » et le texte à « Le paiement se fait sur Ko-fi » ; `release-check --web` autorise explicitement les liens `ko-fi.com` (comme PayPal, Liberapay et Stripe) sans les compter comme dépendances réseau.

### Décidé
- Backlog : **B5 clos** (URL de don fournie) ; **B6** (HSTS), **B9** (`security.txt`) et **B10** (recette Firefox/Safari) **retirés** du suivi.

### Vérifications
- **134 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## [3.19.0] — 2026-12-11 — Rouleau lombaire partenaire : contact TPU ou rigide

### Nouveau
- **Bas du dos / par un proche** : les points d'appui se choisissent dans « Options de fabrication », comme pour *Jambes / auto-massage*. **Monobloc** garde le tambour PETG (alésage 0,35 mm de jeu) ; **TPU** imprime le même tambour en 95A (jeu 0,25 mm). Même forme, même axe, même nombre de pièces : seule la matière du tambour change.
- Le choix est persisté dans `settings/settings.json` et suit l'export : **4 unités dans les deux cas**, tambour étiqueté « Tambour rigide » ou « Tambour TPU », fiche d'usage listant PETG seul ou PETG + TPU 95A.

### Décidé
- La décision de la 3.18.0 (« tambour rigide seulement ») est révisée pour le contact : le tambour TPU est utile sur un dos sensible et il ne change ni la forme ni le nombre de pièces. Les **roulements 6901 restent hors périmètre** : la bague métal ne suit pas le gabarit anatomique.
- La validation d'impression reste **partielle** : seul le kit rigide a été imprimé, l'option TPU n'a pas été essayée.

### Vérifications
- **134 tests** : deux empreintes (`lumbar/partner/rigid`, `lumbar/partner/tpu`) et un nouveau `tests/lumbar-kit.test.js` qui vérifie l'axe du tambour, sa place entre les paliers et le jeu avec les bras — c'est la régression trouvée à l'écran en 3.18.0 (tambour monté debout). Réglages persistés couverts par `settings.test.js`.

## [3.18.0] — 2026-12-11 — Bas du dos / par un proche : le rouleau Peanut à cadre bi-poignée

### Nouveau
- **Bas du dos / par un proche** : la lame ailée bi-manuelle cède la place à un **rouleau Peanut à cadre bi-poignée**. Même empreinte de contact que la version autonome — gorge rachidienne Ø 28,1 mm, lobes Ø 72,7 mm, cannelures et facettes — mais roulante et tenue à deux mains : le tambour tourne libre sur un axe traversant, entre deux paliers.
- **Kit 4 pièces, 100 % PETG, 0 support** : cadre (132 × 199 × 108 mm), tambour (Ø 73,6 × 140,4 mm, alésage Ø 12,7 mm), axe (Ø 12 mm × 197 mm, tête Ø 16 mm) et capuchon moleté. L'assemblage ne demande ni colle ni outil : l'axe traverse les deux paliers, le capuchon se visse à la main.
- **Statut d'impression** : le kit a été **imprimé en matériau rigide à l'échelle 100 %**. Le confort en binôme et les jeux sur la durée restent à valider — la pastille du modèle passe à « partiel », avec la note correspondante dans la fiche d'usage et les métadonnées `.3MF`.

### Décidé
- Un kit n'est plus une pièce coupée en deux : `getEffectiveSplitKind()` renvoie `none` pour les kits, et **`isKitModel()`** (`src/data/zones.js`) remplace les huit tests `legs && self` dispersés dans `src/app.js`. La mention de découpe du kit est portée par les données (`kitSplitDesc`), plus par une chaîne en dur.
- La fiche d'usage, le `.ZIP` et le `.3MF` ne peuvent plus annoncer « corps dur + TPU vissé » sur un kit : `isScrewed` est neutralisé pour les kits dans les trois chemins d'export.
- Le tambour reste **rigide** : pas d'option TPU ni de roulements 6901 sur ce modèle, comme validé à l'impression.

### Vérifications
- **131 tests** : empreinte `lumbar/partner` recalculée, maillages fermés (0 arête ouverte, 0 non-manifold, 0 dégénéré) et assemblage vissé rejoué sur la variante. `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu.

## [3.17.2] — 2026-12-03 — Vue éclatée des jambes : le capuchon d'axe se détache

### Corrigé
- **Vue éclatée, Jambes / auto-massage** : l'axe glissait de 81 mm vers +Z et son capuchon de 86,4 mm dans le même sens. Le capuchon restait posé sur le filetage : les deux pièces paraissaient n'en faire qu'une. Le capuchon s'écarte maintenant de 103,5 mm, soit **14,6 mm au-delà** du bout de l'axe.
- **Recette** : `tests/legs-exploded.test.js` vérifie, dans les trois combinaisons (TPU, rigide, roulements), que le capuchon se trouve au moins 9 mm après l'extrémité de l'axe une fois la vue éclatée active.

### Vérifications
- **131 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## [3.17.1] — 2026-12-03 — Poignée fixe et verticale : B34 écartée

### Décidé
- **Poignée articulée à trois positions (B34) écartée.** Les maquettes 3D comparées montrent qu'une articulation ajoute des zones de rupture au raccord le plus sollicité de la pièce : joues de 6 mm chargées en travers des couches, alésage de pivot qui s'ovalise, denture de 0,9 mm qui fluage sous le couple, et 30 mm de bras de levier en plus.
- Le cintre monobloc (0/15/30° comme paramètre d'impression) supprimait ces risques, mais imposait de réimprimer le cadre pour changer d'angle.
- **La poignée reste fixe et verticale**, telle que livrée : aucun modèle, réglage ni pièce ne change.

### Vérifications
- **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## [3.17.0] — 2026-12-03 — Dix variantes retravaillées : appuis, prises et cotes

### Modifié
- **Nuque / auto-massage** : cuvette occipitale portée de 4 à 10 mm de creux, piliers rehaussés de 12 mm avec anneau de rehausse sous l'embout TPU. Le monobloc reste interdit.
- **Nuque / par un proche** : manche allongé de 27 mm, embouts agrandis d'environ 9 %, butée de profondeur à 25 mm de la pointe.
- **Épaules / auto-massage** : crochet allongé, ouverture interne de 58 à 79 mm.
- **Épaules / par un proche** : dôme palmaire agrandi (sommet +7 mm), collerette élargie et bord de calotte relevé.
- **Lombaires / auto-massage** : lobes élargis (rayon +8 %), collerettes à six méplats.
- **Lombaires / par un proche** : lame allongée de 16 mm, bord droit épaissi de 3 mm.
- **Plante / auto-massage** : collerettes portées de Ø 71 à Ø 84 mm, secteur à picots de 1 mm sur l'arche.
- **Plante / par un proche** : talon agrandi (Ø 35 → 40 mm), manche allongé de 12 mm, collerette de garde.
- **Jambes / auto-massage** : tambour barillet de Ø 44 à 70 mm selon l'intensité, 12 cannelures ; sous-titres corrigés.
- **Jambes / par un proche** : têtes différenciées, une large et une étroite.
- **Recette** : les 12 empreintes de `tests/variant-smoke.test.js` sont recalées sur la nouvelle géométrie.
- Aucun changement d'interface, d'export ni de licence.

### Vérifications
- **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## [3.16.3] — 2026-12-03 — Filet de tests : pipelines, dispatch et parité

### Ajouté
- **17 tests** couvrent désormais les assembleurs `.3MF` / `.ZIP` (nom, découpe, licence, refus d’un maillage ouvert, propagation des erreurs), le dispatcher `data-action` (résolution, typage des arguments, blocage des exports sans les trois engagements), la **parité exacte** des dictionnaires EN/ES/DE (mêmes clés, valeurs non vides, mêmes jetons de substitution) et l’alignement `CHANGELOG.md` ↔ `src/changelog.js` (versions, ordre, dates).
- `UI_ACTIONS`, `runUiAction`, `coerceUiArg` et `isSafetyValid` sont exportés **pour les tests** : aucun comportement de l’application ne change.

### Vérifications
- **128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.

## [3.16.2] — 2026-12-03 — Contraste des textes en mode jour et nuit

### Corrigé
- **Thème jour, fiche `.STL` séparée** : la carte `#bimaterial-specs-box` reste sombre dans les deux thèmes, mais le remap global des classes `text-brand-*` repeignait son libellé en graphite sur fond graphite (**1,49:1**). Une exception limitée aux surfaces volontairement sombres (`#bimaterial-specs-box`, `.export-action-dock`) restaure **8,15:1**.
- **Thème nuit, jeu de filetage** : `#val-clearance` et « Taraudage femelle » en `clay-400` sur la carte sombre tombaient à **4,03:1**. Un pas `--color-clay-300` (#f0a189) est ajouté et utilisé en `dark:` ; les deux textes passent à **5,75:1**, et le libellé d'étape « Standard (0,25) » suit (9,64:1).

## [3.16.1] — 2026-12-03 — Coches arrondies et libellés traduits

### Modifié
- **Coches des engagements** : les trois cases de Mentions & Sécurité sont dessinées par l'application (un `input` natif ignore `border-radius`) — boîte de 18 px à coins arrondis, coche blanche sur fond brand, transition de 140 ms, contrastes clair/sombre et anneau `:focus-visible` conservés.

### Corrigé
- **Traductions complétées** : 21 libellés statiques manquaient dans EN/ES/DE (« Options de fabrication », « Roulements à billes », « Info .STL : », « Notes de version », les aria-labels « Configuration du modèle », « Sécurité et export », « Graphite »…). Le badge « Tambour monobloc » / « Tambour TPU » ne passait pas par `t()` ; il est désormais traduit. Les trois dictionnaires restent alignés à 449 clés.
- **Encodage** : un libellé de `app/index.html` (« Objets séparés — à organiser dans le slicer ») et un commentaire de `app.js` avaient perdu leurs accents au profit de `?`.

## [3.16.0] — 2026-12-03 — Interface : sélection annoncée, focus et préférences retrouvées

### Ajouté
- **Retour d'export** : un bandeau `#activity-status` (région live) s'affiche pendant la génération d'un `.STL`, `.ZIP` ou `.3MF`, et le viewport porte `aria-busy` pendant une reconstruction. Un second clic pendant un export ne lance pas un téléchargement en double.
- **Préférences retrouvées** : langue, unités, affichage des cotes et vue éclatée sont écrits dans `settings/settings.json` et restaurés au lancement ; la vue éclatée est recalée quand la variante ne la permet pas.

### Modifié
- **Focus clavier** : anneau `:focus-visible` cohérent en clair et en sombre, rentré dans les panneaux défilants pour ne pas être coupé.
- **Sélections annoncées** : `aria-pressed` sur les zones et les modes ; onglets Studio / À propos en `tablist` / `tab` / `tabpanel` avec `aria-selected` et un `tabindex` mobile.
- **Cibles tactiles** : zones et pastilles de filament portent une cible de 40 px de haut (30 px de large pour les pastilles, sinon elles se recouvrent).
- **Fenêtre basse** : sous 820 px de haut, la page reprend le défilement au lieu d'empiler deux zones défilantes ; la cinquième zone est centrée.

### Corrigé
- **Langue** : plus de retour silencieux à la langue du navigateur quand `localStorage` refuse l'écriture ; le choix s'applique dans la session et le rechargement n'a lieu que si la préférence est relue. La page de présentation applique la langue malgré un stockage indisponible.
- **Aperçu WebGL refusé** : rotation auto, recentrage, cotes, agrandissement et vue éclatée sont désactivés avec un titre explicite au lieu de rester actifs sans effet.
- **Contrats DOM** : `val-intensity` / `val-scale`, jamais présents dans le HTML, sont retirés de `STEP_CONFIG`.
- **Présentation** : la promesse « sans support sur la plupart des variantes » est nuancée ; les réglages de tranchage sont rappelés, pas appliqués automatiquement.

## [3.15.0] — 2026-12-03 — Statut de validation et fiche d’usage

### Ajouté
- **Statut d’impression par variante** : une pastille dans la barre du viewport et une métadonnée `PrintValidation` dans le `.3MF` indiquent ce qui a réellement été imprimé et essayé. Jambes / auto-massage : testé en monobloc rigide ; TPU, roulements 6901 et mode « par un proche » restent à valider. Les autres variantes sont annoncées « non testées ».
- **Fiche d’usage dans les exports** : le `LISEZMOI` du `.ZIP` porte désormais le statut d’impression, les achats externes (roulements 6901 si l’option est active), le mode d’emploi de la variante et le rappel d’écoute du corps.

### Corrigé
- **Réglages desktop perdus** : `legsContact`, `legsBearings` et `padPockets` sont maintenant écrits dans `settings/settings.json` ; ils étaient oubliés par `sanitizeSettings` et revenaient aux défauts à chaque lancement.
- **Présentation** : la statistique annonçait « 6 zones » alors que le catalogue en compte 5 (et « Six areas » en anglais).
- **Jambes / auto-massage** : libellés, mode d’emploi et estimation (205 g / 310 min) étaient recopiés dans `app.js` en plus de `zones.js` ; ils n’ont plus qu’une source.
- Clés persistées mortes retirées (`texture`, `splitMode`) ; branche de densité `ABS` inatteignable supprimée et exposant d’estimation documenté.

### Vérifications
- **110 tests** (dont l’archive 3MF/ZIP réelle, le câblage des actions UI et le verrou des trois engagements), `release-check --web --i18n --strict` **26/26**, fumée du bundle avec aperçu rendu.

## [3.14.0] — 2026-12-01 — Moules et transport retirés

### Retiré
- **Moules de rangement retirés** : le module de calcul des deux moitiés, la clé de liaison, l’archive ZIP dédiée et le bouton d’export disparaissent. Le moule ne pouvait être ni refermé ni porté — la rainure de liaison, parallèle au plan de joint, n’empêchait que le glissement latéral.
- **Aperçu du moule retiré** : le bouton *Moule* de la barre d’affichage, son groupe séparé et sa mise en cache par variante sont supprimés. Le viewport et le cadrage reviennent au seul groupe d’outils.
- Entrées de traduction du moule retirées des trois dictionnaires.

### Vérifications
- **97 tests**, `release-check` vert, exports d’outils inchangés.

## [3.13.0] — 2026-12-01 — Aperçu du moule dans la vue 3D

### Ajouté
- **Bouton Moule** dans la barre d’affichage : pose la moitié basse du moule **à côté** de la pièce, même plan de pose, et recadre la caméra sur l’ensemble.
- Le moule est rendu dans un **groupe séparé** : les exports d’outils (`.STL`, `.ZIP`, `.3MF`) sont inchangés. Géométrie mise en cache par variante, invalidée dès qu’un réglage change.

### Corrigé
- L’aperçu arrivait **18 fois trop grand** — le moule est calculé en millimètres, la scène travaille en unités de 18 mm au gabarit 100 % — et la caméra se retrouvait dans sa cavité. Les positions sont désormais remises à l’échelle de la scène.

### Vérifications
- **106 tests**, `release-check` **15/15**, fumée du bundle avec aperçu rendu.

## [3.12.0] — 2026-12-01 — Liaison entre moules : rainure et clé séparée

### Ajouté
- **Rainure en queue d’aronde** sur les deux joues longues des deux moitiés — 2,4 mm de profondeur, 4 mm de haut, 0,6 mm de rentrée, à 3 mm du dos plat, ouverte aux deux bouts. Les moules de bord gardent leurs joues nues.
- **Clé de liaison séparée** (60 mm, 1,1 g, section en os de chien) : une par jonction, glissée dans les rainures de deux moules voisins. Elle est livrée dans l’archive du moule, qui contient désormais trois `.STL`.
- Masse totale des vingt moitiés : **1 973 g**, de 48 à 349 g par moitié.

### Corrigé
- Le maillage des joues rainurées laissait 48 arêtes ouvertes : la rive de la rainure est maintenant subdivisée aux mêmes stations sur la joue longue et sur la joue d’extrémité, et les sommets confondus sont soudés **avant** le calcul d’orientation — `fixWinding` traitait sinon la joue d’extrémité comme un composant séparé. **20 moitiés fermées et manifold, 0 arête ouverte.**

### Vérifications
- **106 tests**, dont 9 sur le moule : archive relue et revalidée, cotes de la clé contrôlées contre celles de la rainure.

## [3.11.0] — 2026-12-01 — Moule de rangement : deux moitiés calculées, archive séparée

### Ajouté
- **Moule de rangement** : un bouton dédié dans le dock d’export produit une archive de deux `.STL` — la moitié basse (cavité du dessous de l’outil), la moitié haute (cavité du dessus). Bloc plein, forme soustraite, coupe à mi-hauteur, marge 4 mm, jeu 0,3 mm, paroi 0,8 mm, maillage 0,8 mm, champ de hauteur lissé.
- Les deux moitiés sont **différentes**, et c’est mesuré : imprimer deux fois la même ne referme pas le moule — le dessus de l’outil traverse la copie retournée sur 8 variantes sur 10, jusqu’à 124 mm. La cavité ne mord jamais sur l’outil : `intrusion = 0` sur les dix variantes.
- Chaque moitié sort **fermée et manifold** du validateur du projet (1e-5 mm) ; masse indicative dans le LISEZMOI de l’archive, de 46 g à 347 g par moitié.

### Licence
- **Les modèles générés passent de CC BY-NC-SA 4.0 à CC BY 4.0** : attribution seule, usage commercial désormais autorisé, partage sans obligation de même licence. Le module de licence, la modale, l’en-tête `.STL`, l’archive `.ZIP`, le `.3MF`, la landing et la documentation lisent tous la même source.
- La licence reste **non exclusive** : l’auteur conserve le droit de commercialiser les modèles et les impressions, comme n’importe quel utilisateur de la licence. Le code de l’application reste sous MIT, hors du périmètre de cette licence.

### Vérifications
- **104 tests** (7 nouveaux sur le module de moule et l’archive `.STL`).

## [3.10.1] — 2026-12-01 — Mode jour : boutons STL et badges d’étape lisibles

### Corrigé
- Le bouton **Télécharger le fichier .STL** (modale des paramètres d’impression) redevenait blanc sur blanc en mode jour : la règle de recolor des fonds de marque attrapait les variantes `dark:bg-brand-*`, pourtant inactives de jour, et repeignait le bouton en clair sous un texte blanc. Il garde son fond graphite — **1,2:1 → 17,8:1**.
- Les **badges d’étape** (1, 2, 3, 5) passent de `#a94f3b` à `#a34a36` sur leur pastille `#f2e3dd` : **4,34:1 → 4,68:1**, au-dessus du seuil AA de 4,5:1 pour 12 px gras.

### Documentation
- **Licence du code consignée** : MIT (`LICENSE`), en remplacement du freeware explicite de la v3.5.2.

### Vérifications
- **97 tests** ; `release-check --release --web --i18n --strict` **29/29**.
- Audit de contraste Electron sur le bundle réel — **14 états × 2 thèmes** (5 zones, self/proche, monobloc/vissé, vue Concept, 5 modales) : **0 échec**, minimum 4,68:1 de jour et 4,73:1 de nuit.
- Fumée du bundle : aperçu rendu (157 × 58 × 93 mm).

## [3.10.0] — 2026-12-01 — Récapitulatif de sortie dans le dock d’export

### Changé
- Le bloc d’export affiche en permanence ce que le fichier va contenir : **nombre de pièces**, assemblage (« 2 moitiés à coller »), matières et estimation, sur deux lignes sous les boutons.
- Le nombre vient des **unités réellement exportées** : un modèle coupé annonce ses deux moitiés **et** les goupilles qui les alignent, jamais un total incomplet.
- La ligne est annoncée aux lecteurs d’écran (`aria-live`) et **différée de 120 ms** après chaque reconstruction, pour ne pas doubler le coût du rendu.

### Ajouté
- **Trois traductions** (EN/ES/DE) : « 1 pièce », « {n} pièces », « 2 moitiés à coller ».

### Vérifications
- **97 tests** ; `release-check --release --web --i18n --strict` **29/29**.
- Les **10 variantes** zone × mode ont été balayées dans le bundle : de 3 à 8 pièces, « 2 moitiés à coller » présent sur les 8 modèles coupés, absent du berceau autonome et du kit jambes.

## [3.9.4] — 2026-12-01 — Mentions lisibles et colonnes rééquilibrées

### Changé
- Les **mentions & sécurité** passent de 10,5 px à **15 px** avec un interligne de 1,5 : les trois engagements se lisent d'un trait avant l'export.
- Nouvelle **échelle de lecture** : marque 24 px, titres de section 18 px, libellés 15 px, texte secondaire 14 px, légendes 12 px. **Plus aucun texte sous 12 px**, modales comprises.
- **Colonnes rééquilibrées** dès 1600 px : 360 px pour la configuration, l'aperçu au centre, 480 px pour la sécurité et les exports, gouttière de 16 px.
- Les valeurs d'impression (matériau, remplissage, parois, estimation) passent en **13 px monospace** pour se distinguer des libellés.

### Corrigé
- Les modales — choix du slicer, paramètres .STL, notes de version, licence, soutien — n'ont plus de textes à 10 ou 11 px.
- Le sous-titre du modèle et les libellés de curseurs suivent la même échelle que le reste de l'interface.

### Vérifications
- **97 tests** ; `release-check --release --web --i18n --strict` **29/29**.
- Mesures à **1920×1080** : colonnes 360 / 981 / 480, aucun défilement de page, exports entièrement visibles, aperçu 3D de 714 px, aucun texte sous 12 px. Contrôlé aussi à 1440, 1366, 1024 et 768 px.

## [3.9.3] — 2026-12-01 — Échelle d’interface et précautions en flux

### Changé
- Une **échelle unique** agrandit texte, espacements, icônes et contrôles avec la fenêtre : 1× jusqu’à 1440 px, 1,5× dès 2040 px. En **1920×1080**, le plus petit texte passe à **14 px**, les boutons de zone à **50 px** et les exports à **69 px**.
- La coque occupe la hauteur de la fenêtre en **trois rangées** au-delà de 1120 px : en-tête, espace de travail, précautions. Ouvrir le panneau **réduit la rangée de travail** d’environ 150 px au lieu de la recouvrir ; sous 1120 px, le panneau reste dans le flux de la page.

### Corrigé
- Plus de superposition du panneau de précautions avec l’aperçu ou les rails.
- Les barres de défilement latérales n’apparaissent que si l’ouverture du panneau réduit la hauteur disponible.

### Vérifications
- **97 tests** ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : aucun débordement horizontal, aucun texte coupé ; à 1280 et 1440, ajustement inchangé sans défilement.

## [3.9.2] — 2026-12-01 — Texte fluide et précautions toujours visibles

### Changé
- L’**échelle typographique suit la largeur** : nulle jusqu’à 1440 px, +6 px à 1920 px, plafonnée ensuite. À 1920×1080 le plus petit texte passe de 10 à 16 px, les titres restent à 24 px. L’échelle porte sur le texte seul — l’espacement Tailwind reste en `rem` et n’enfle pas.
- « Précautions importantes & Limites d’usage » devient une **barre fixée en bas** de la fenêtre, repliée par défaut ; ouverte, elle s’étend vers le haut et défile dans son panneau (48 % de la hauteur au plus).

### Corrigé
- Le pied de page ne déborde plus sous la fenêtre quand il est ouvert.
- Réserve de 60 px sous 1120 px pour que la barre ne masque pas les derniers contrôles.

### Vérifications
- **97 tests** ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : aucun débordement horizontal ; aucun texte coupé à 1440×900 et 1280×800 ; barre repliée à 8 px du bord, sans recouvrement avec les exports même page défilée au bas.

## [3.9.1] — 2026-12-01 — Mise en page adaptative : plus de texte coupé

### Changé
- À partir de **1120 px**, la hauteur de l’écran est respectée : plus de défilement interne dans le rail de configuration ni dans la colonne de confirmation, et **plus aucun texte coupé** à 1440×900 comme à 1280×800. Les engagements et les exports restent visibles.
- En dessous de 1120 px, la page devient le **seul défilement** ; sous 900 px les colonnes s’empilent et l’en-tête se replie sans débordement horizontal.
- Guide d’usage, options de fabrication, détails d’impression et précautions passent en **sections repliables** ; la barre « Précautions importantes & Limites d’usage » reste accessible en bas de page.

### Corrigé
- Contraste des libellés `Info .STL` et « Réglages enregistrés » dans la carte d’export, en thème clair.
- Le panneau « Impression séparée » reste déplié par défaut quand les embouts vissés sont actifs.

### Vérifications
- **97 tests** ; `release-check --web --i18n --strict` **26/26**.
- Mesures à 1440×900, 1280×800, 1100×800, 1024×700, 900×800, 760×900 et 390×844 : aucun débordement horizontal, aucun défilement interne au-dessus de 1120 px.
- Contraste : **99 nœuds** par thème avec les sections ouvertes, aucune paire sous 4,5:1.

## [3.9.0] — 2026-12-01 — Interface atelier : trois colonnes, graphite et terre cuite

### Changé
- Studio réorganisé en **trois colonnes** : définir (zones, mode, forme), inspecter (aperçu 3D), confirmer (mentions & sécurité, export). Les trois engagements et les boutons d’export restent visibles sans défiler.
- Palette : le vert sauge laisse place à des **neutres graphite** et à un accent **terre cuite** réservé aux appuis TPU. L’ambre reste seul sur la sécurité, les limites d’usage et le verrou d’export ; les thèmes clair et sombre suivent.
- Couleur de filament par défaut passée au **graphite** ; l’ancienne valeur sauge est migrée à la lecture des réglages enregistrés.

### Corrigé
- **Contraste** : valeurs de la carte d’export, étiquette de format `.STL / .3MF`, titres du changelog, pastille « Kit multi-pièces », cercle d’étape, sous-titre du modèle et carte « Comment utiliser l’objet » ramenés au-dessus de **4,5:1** dans les deux thèmes.
- **Aperçu 3D** : la pastille de mode ne recouvre plus le bouton « Cotes » ; la légende TPU masque l’aide au geste au lieu d’être tronquée.
- Les boutons d’export **verrouillés** retrouvent un état visuellement distinct des boutons actifs.

### Vérifications
- **97 tests** ; `release-check --web --i18n --strict` **26/26**, dont la fumée du bundle Electron.
- Audit de contraste WCAG 2.1 : **877 nœuds de texte par thème**, aucune paire sous 4,5:1 (3:1 pour le grand texte).
- Contrat DOM préservé : **126 IDs** et attributs `data-action` inchangés.

## [3.8.3] — 2026-11-30 — Licences tierces : police Inter et composants documentés

### Ajouté
- Fichier **`THIRD_PARTY.md`** : bibliothèques embarquées (three.js, Electron, Vite, Tailwind CSS) et police **Inter**, avec licence, titulaire et source.
- Texte **OFL 1.1** de la police Inter (`public/fonts/OFL.txt`), livré dans `resources/` de l’application, à la racine de `release/` et dans le bundle web (`dist/fonts/OFL.txt`).

### Vérifications
- `release-check` exige désormais `THIRD_PARTY.md` et `OFL.txt` à la racine de `release/`.
- **97 tests** ; `release-check --release --web --i18n --strict` et fumée Electron.

## [3.8.2] — 2026-11-30 — Axe des jambes : tête à fond plat

### Corrigé
- Axe : la tête démarrait par un **amorçage en entonnoir** (r 0,1 → 0,444 sur 0,5 mm). Toute la collerette se retrouvait en surplomb au-dessus du plateau alors que la pièce ne reposait que sur un plot de Ø3,6 mm. La tête est maintenant **plate dès la première couche** (Ø16).

### Vérifications
- **97 tests** ; surplomb mesuré sur l’axe exporté : **0 mm²** au-delà de 45° hors plan de pose.

## [3.8.1] — 2026-11-30 — Cadre jambes : posé sur le plateau, alésages débouchants

### Corrigé
- Cadre jambes : les calottes d’extrémité n’étaient pas rabattues sur le plan de pose ; le point le plus bas descendait **1,8 mm sous le fond plat**, qui flottait donc au-dessus du plateau. Tout le dessous devenait un surplomb continu (zone bleue du slicer).
- Traverse et bras passent en **section à parois verticales** (`flatBedY`) : fond plat, flancs droits, chanfrein 3 mm, sommet arrondi — plus de cercle rogné dont les flancs s’évasent. Bras ramenés à hauteur constante.
- Paliers : le bras finissait sur l’axe du tambour et sa matière remplissait l’alésage. Un **tourillon foré** prend le relais : contour identique à la section du bras (même fond, même sommet, même largeur), alésage **Ø12,4 débouchant** sur toute l’épaisseur.

### Vérifications
- **97 tests** ; nouveau contrôle « aucune matière dans le volume libre de l’alésage ».
- Surplomb mesuré sur le STL exporté : **75 mm²** au-delà de 45° sur 132 × 152 × 108 mm.

## [3.8.0] — 2026-11-30 — Cinq zones : avant-bras retiré, cadre à fond plat

### Retiré
- Zone **Avant-bras & Poignets** retirée (auto-massage peu utile, option 3) : **5 zones × 2 modes, 10 variantes**. La présentation, le catalogue et les tests suivent.

### Changé
- Jambes : libellés **« Monobloc »** et **« TPU »** (sans « rigide » ni « souple »).
- Cadre à **fond plat** (D-section) : bras, traverse et paliers posés à plat ; le remplissage de surplomb du slicer disparaît. Le pied de poignée reste un cône à 42°.

### Vérifications
- **96 tests** ; `release-check --web --i18n --strict` ; fumée Electron.

## [3.7.1] — 2026-11-30 — Jambes : Monobloc en premier, poignée auto-portante

### Changé
- Points d'appui du modèle jambes : **« Monobloc (rigide) » en premier et par défaut**, **« TPU souple » en second**, comme les autres zones.

### Corrigé
- Pied de poignée : le disque en surplomb au-dessus de la traverse (r 0,55 → 0,98) est remplacé par un **cône à 42°**. Le cadre s'imprime sans support ; les zones bleues du slicer sur les bras sont du **remplissage de surplomb interne**, pas du support.

### Vérifications
- **100 tests** ; `release-check --web --i18n --strict` ; fumée Electron.

## [3.7.0] — 2026-11-30 — Modèles et options : retrait du pré-slicer

### Retiré
- Taille du plateau, contrôle de débordement, rapport et badge d'alerte, modal « Taille du plateau » : l'application ne range plus les pièces et ne vérifie plus « ça rentre ».
- Placement des pièces dans l'aperçu et le `.3MF` : les objets sont à l'origine, le slicer les arrange. Le STL simple n'est proposé que pour une seule pièce (plusieurs pièces → ZIP/3MF).
- Module `src/export/plate.js` et tests `plate.test.js` / `plate-preview.test.js`.

### Corrigé
- Jambes / poignée pistolet : les bras du cadre traversaient les extrémités du tambour (rayon 0,55 vs demi-longueur 3,055). Bras et paliers écartés à ±3,78, axe allongé ; le tambour tourne sans traverser le cadre.

### Vérifications
- **100 tests** ; `release-check --web --i18n --strict` ; fumée Electron ; audit final.

## [3.6.2] — 2026-11-30 — Points d'appui : vocabulaire aligné

### Changé
- Jambes / auto-massage : section « Points d'appui », boutons « TPU souple » / « Monobloc (rigide) », badge « Tambour TPU » / « Tambour rigide ». Le kit reste imprimé en 4 pièces ; aucune géométrie, cote ou export ne change.

### Vérifications
- **115 tests** ; `release-check --web --i18n --strict` ; fumée Electron.

## [3.6.1] — 2026-11-30 — Vue éclatée : tambour à côté du cadre

### Corrigé
- En vue éclatée, le tambour se translate **devant le cadre** (axe X) au lieu de monter au-dessus ; l'axe et le capuchon restent sur leur sortie axiale (Z). Le montage se lit de côté, sans superposition. Aucun maillage, aucune cote d'impression ni export ne change.

### Vérifications
- **115 tests** ; `release-check --web --i18n --strict` ; fumée Electron.

## [3.6.0] — 2026-11-30 — Jambes : poignée pistolet, contact TPU ou rigide, roulements 6901

### Ajouté
- **Jambes / auto-massage** : le prototype **B (poignée pistolet)** est retenu ; le bâton A est retiré. Le tambour libre tourne sur un axe Ø 12.
- **Contact TPU ou rigide** (0,25 / 0,35 mm de jeu radial), mémorisé.
- **Roulements 6901** (12 × 24 × 6 mm) en option sur le tambour rigide : deux chambrages Ø 23,9 × 6,2 mm. Roulements non imprimés, aucune pièce en plus.
- **Vue éclatée** par pièce (cadre, tambour, axe, capuchon) ; l'export reste assemblé.

### Changé
- Sélecteur A/B supprimé ; export « Cadre pistolet » / « Tambour rigide (roulements) ».

### Vérifications
- **115 tests** ; `release-check --web --i18n --strict` ; fumée Electron ; `legs/partner` inchangée.

## [3.5.9] — 2026-11-30 — Repli d'aperçu honnête et contrôle de fumée du bundle

### Corrigé
- Le repli de l'aperçu **ne présente plus toute exception comme un refus WebGL** : `initThree()` est classé (`isWebGLContextError`), et une erreur applicative affiche « L'aperçu n'a pas pu démarrer ; les détails sont dans la console » au lieu du message WebGL, qui était faux. C'est ce message trompeur qui a masqué la régression 3.5.7.
- Le panneau `#viewport-fallback` porte un **texte neutre** (l'aperçu n'a pas pu démarrer sur cet appareil) ; la cause précise reste dans le toast. Traductions FR/EN/ES/DE complétées.
- L'échec applicatif est exposé dans `window.__ergosculptPreviewError` pour le contrôle de fumée.

### Outillage
- Nouveau `scripts/smoke-bundle.cjs` : charge `dist/app/index.html` dans Electron (fenêtre invisible) et échoue sur toute `ReferenceError`/`TypeError`, sur un repli affiché alors que WebGL est disponible, ou sur un échec applicatif signalé. Sans WebGL sur la machine, il sort en SKIP (pas en échec).
- `release-check` exécute ce contrôle (section « Fumée du bundle ») après les tests ; `--no-smoke` le saute, et l'absence du binaire Electron donne un avertissement. `node --test` ne couvrait pas le démarrage de l'interface : la 3.5.7 passait 104/104 en cassant l'aperçu.

### Vérifications
- Contrôle négatif : un `ReferenceError` injecté dans `rebuild3DModel()` fait sortir le fumeur en **FAIL (code 1)** avec le message ; code retiré, le même build ressort **OK**.
- `node --test` **104/104** ; `release-check --release --web --i18n` (15 contrôles hors release) ; `audit-final`.

## [3.5.8] — 2026-11-30 — Aperçu 3D réparé (régression de la 3.5.7)

### Corrigé
- **Aperçu 3D absent depuis la 3.5.7** : `plateFitTimer` (anti-rebond du contrôle « le modèle rentre-t-il sur le plateau ? ») était déclaré dans `src/export/units.js` et lu dans `src/app.js`. En module ES (strict), la lecture d'un identifiant non déclaré lève `ReferenceError: plateFitTimer is not defined` dans `rebuild3DModel()`, exception rattrapée par le `catch` réservé à WebGL : la fenêtre affichait « Aperçu 3D indisponible » sur **toutes** les machines, WebGL disponible ou non. Déclaration remise dans `src/app.js` (avec l'état de scène) ; doublon mort retiré de `src/export/units.js`. Aucun maillage, aucune cote, aucun export ne change.
- **Ombres de l'aperçu** : `renderer.shadowMap.type` demande `PCFShadowMap` au lieu de `PCFSoftShadowMap`, retiré de three r187 (avertissement console à chaque démarrage). Rendu d'ombre très légèrement moins doux ; géométrie et exports inchangés.

### Vérifications
- Build de production lancé dans Electron : `#viewport-fallback` masqué, canvas présent, aucune erreur console ; contexte ANGLE/D3D11 obtenu sur la machine de test.
- Tests : **104/104** ; `release-check --release --web --i18n` puis `audit-final`.

## [3.5.7] — 2026-11-29 — Entretien : code mort retiré, outillage Node 26 (aucun changement visible)

### Interne
- **14 imports jamais utilisés** retirés (`src/app.js` 9, `src/geometry/variants.js` 4, `src/export/zip-pipeline.js` 1). Aucun changement de comportement.
- Accumulation des bornes de triangles portée par une **seule fonction** (`src/export/units.js` : `makeBounds`, `addTriTo`) ; `collectRoleTriangles` l'utilise au lieu de recopier la boucle min/max.
- Slug de zone des archives `.3MF` / `.ZIP` extrait en `zoneNameSlug()` : nom **français** conservé, distinct de `fileSlug()` qui traduit via `t()` — les fusionner renommerait les fichiers exportés.
- Jeu de plateau 10 mm pris dans `DEFAULT_UNIT_GAP_MM` (`src/export/plate.js`) au lieu d'être recopié aux deux appels.

### Outillage
- `release-check` lit aussi le résumé de tests du lanceur `spec` (`ℹ pass N`, Node 26) en plus du TAP (`# pass N`) : la suite n'est plus comptée en échec sur Node récent.
- `engines.node` = `>=26 <27` ; `@fontsource/inter` déclaré `^5.3.0` (déjà installé, `package-lock.json` réaligné).
- Empreintes de `tests/variant-smoke.test.js` recalées sous **Node 26.13.1** (3 sur 12 : `neck/self`, `shoulders/self`, `lumbar/partner`) — V8 recalcule `Math.sin`/`Math.cos` et le hachage porte sur les tampons float32 bruts. L'écart se reproduit à l'identique sur un dépôt propre au commit `6171ac1` : **pas une régression géométrique**.

### Vérifications
- Tests : **104/104** (Node 26.13.1).
- Équivalence de la déduplication : **24 combinaisons zone × mode × assemblage**, **1 512 640 triangles** comparés sommet par sommet (`Object.is`) et bornes identiques.
- `release-check --release --web --i18n --strict` : **28/28** ; `audit-final` : 0 erreur / 0 avertissement.
- **Aucun changement** de géométrie, d'export, de licence ni d'interface.

---

## [3.5.6] — 2026-11-29 — Intérieur : export sorti d'app.js (aucun changement visible)

### Interne
- `collectExportUnits` → **`src/export/units.js`** ; contrôle de maillage → **`src/export/validation.js`** ; assembleurs **`src/export/pipeline.js`** (3MF) et **`src/export/zip-pipeline.js`** (STL séparés). `app.js` : 3 535 → **3 232 lignes** (4 920 au début du chantier).
- Seul le **téléchargement** reste dans `app.js` : aucune donnée n'y est plus construite.
- Les modules reçoivent zone, profil, unités validées, libellés et licence par contexte : aucune lecture de `state`, `document` ou `window`.

### Vérifications
- Tests : **104/104**.
- Comparaisons avant/après : **24 digestes d'unités**, **6 archives 3MF**, **4 archives ZIP** — identiques.
- `release-check --release --web --i18n --strict` et `audit-final` verts.
- **Aucun changement** de géométrie, d'export, de licence ni d'interface.

---

## [3.5.5] — 2026-11-29 — Intérieur : `app.js` dégraissé (aucun changement visible)

### Interne
- Les **12 variantes** (6 zones × 2 modes) sortent de `app.js` dans **`src/geometry/variants.js`**, indexées par `VARIANTS['zone/mode']` ; `rebuild3DModel()` ne garde que l'aiguillage et l'épilogue commun. `app.js` : 4 920 → **3 535 lignes** depuis le début du chantier.
- Les builders sont **purs** : ils ne lisent ni `state`, ni `document`, ni `window` ; matériaux, outils d'ajout et cotes calculées arrivent par un contexte explicite.
- Aucun calcul de profil, aucune géométrie de pièce ne reste dans `app.js`.

### Vérifications
- Tests : **101/101**.
- **127 empreintes** relevées avant et après le déplacement (12 combinaisons × 2 assemblages × 3 intensités × 3 échelles, plus empreintes antidérapantes et vue éclatée) : **0 différence**.
- Navigateur : 12 états rendus, **0 erreur console**.
- `release-check --release --web --i18n --strict` et `audit-final` verts.
- **Aucun changement** de géométrie, d'export, de licence ni d'interface.

---

## [3.5.4] — 2026-11-29 — Pose plateau fidèle et `app.js` dégraissé

### Correctif
- **Pose « plateau » de l'aperçu** : elle rangeait les pièces avec ses propres constantes (12,96 mm d'écartement, rangées de 243 mm) au lieu du planificateur d'export. Sur un plateau de 220 mm, l'aperçu montrait des pièces hors plateau alors que le `.3MF` les répartissait correctement (237,5 mm de large pour 225 mm utiles, mesuré par le nouveau test).
- L'aperçu appelle désormais `packUnitsOnPlate()` avec les options de l'export (écartement 10 mm, largeur utile du plateau saisi) : **une seule règle de rangement** pour l'image et pour le fichier.

### Interne — aucun changement de géométrie
- Helper `addPart()` : les 16 blocs identiques de pose d'une pièce (ombres, rôle, groupe d'assemblage) sont remplacés par un appel.
- Profils de pièces sortis dans **`src/geometry/profiles.js`** : demi-peanut, demi-rouleau plantaire, dôme thumb-saver (moitié A, sortie de logement, couronne, cône, collerette, extrémité vissée ou pointue).
- Filetage : `appendThreadedStudRings()` remplace deux boucles dupliquées (`src/geometry/threads.js`).
- Les 12 empreintes de variantes sont **identiques au bit près** : aucune surface, aucun maillage et aucun fichier exporté ne change.

### Tests
- 98 → **101** : `tests/plate-preview.test.js` vérifie qu'aucune pièce ne se chevauche et que la pose tient dans la largeur utile.

### Vérifications
- Tests : **101/101**. `release-check --release --web --i18n --strict` et `audit-final` verts.

---

## [3.5.3] — 2026-11-29 — Export vissé réparé et modèle sans WebGL

### Correctif
- **Export en mode vissé** : trois combinaisons (*Épaules / Auto-massage*, *Nuque / Par un proche*, *Avant-bras / Par un proche*) portaient 2 à 6 triangles d'aire nulle sur la face de joint des parties taraudées, ce qui **bloquait le téléchargement** `.STL` / `.3MF`. Les sommets confondus sont écartés de 0,002 mm **dans le plan de la face** (`separateJointFacePoints`, `src/geometry/tube.js`) : le plan de collage reste exact et le maillage reste fermé.
- Aucun autre changement de géométrie : les 12 variantes en monobloc gardent la même empreinte.

### Robustesse
- **Sans WebGL, le modèle reste utilisable** : scène logique, matériaux et groupe d'outils sont créés par `ensureModelGraph()` **avant** le renderer. Si le contexte graphique est refusé, l'aperçu est remplacé par un message tandis que le réglage et l'export continuent.
- Message d'erreur corrigé : il invoquait une « connexion Internet » alors que `three` est embarqué ; il décrit désormais le contexte WebGL refusé, dans les quatre langues.

### Tests
- **Recette des 12 variantes** (`tests/variant-smoke.test.js`) : `buildVariantScene()` rejoue le vrai `rebuild3DModel()` sans navigateur — maillages fermés en monobloc et en vissé, empreintes figées. 74 → **98 tests**.
- C'est cette recette qui a mis au jour le défaut d'export.

### Vérifications
- Tests : **98/98**. `release-check --release --web --i18n --strict` et `audit-final` verts.

---

## [3.5.2] — 2026-11-29 — Licence freeware explicite

### Licence
- Le code de l'application passe sous **licence freeware explicite** : usage gratuit (personnel et professionnel), exécutable officiel **redistribuable à l'identique** avec son fichier de licence, **code source non licencié** (ni réutilisation, ni version modifiée, ni revente).
- Les **modèles générés** restent sous **CC BY-NC-SA 4.0** : clause de non-commercialisation inchangée.
- Texte complet dans `LICENSE`, à la racine du livrable.

### Documentation
- README, `docs/architecture.md`, `docs/etat-session.md` et le portfolio alignés sur le nouveau modèle.
- Aucun changement de géométrie, d'export ni d'interface.

### Vérifications
- Tests : **74/74**. `release-check` et `audit-final` verts.

---

## [3.5.1] — 2026-11-28 — Langue du navigateur et deux versions en vitrine

### Application
- Au **premier lancement**, la langue suit le navigateur (`navigator.languages`) : FR/EN/ES/DE, repli français ; un choix enregistré reste prioritaire.
- La **présentation et l'application partagent la clé de langue** : choisir l'anglais sur le site ouvre l'application en anglais.
- Test dédié : `tests/locale.test.js` (6 cas) — ordre de priorité, repli, clé partagée.

### Présentation
- Section **« Deux façons de l'utiliser »** : version navigateur (aucune installation) et application Windows portable (hors-ligne, Linux annoncé). Le téléchargement affiche « bientôt disponible » jusqu'à l'hébergement de l'exe.

### Vérifications
- Tests **74/74** ; CSP et absence d'`on*=` toujours contrôlées sur les deux pages.

---

## [3.5.0] — 2026-11-28 — Page de présentation, application sous `/app/`

### Site
- **Présentation à la racine** : promesse, trois étapes, six zones, réglages d'impression, sécurité et licence — en **FR / EN / ES / DE**, choix mémorisé localement.
- Bouton principal « Ouvrir la version web » vers **`/app/`** ; téléchargement Windows masqué tant que l'exe n'est pas hébergé.
- **Application déplacée sous `/app/`** : l'exécutable Windows l'ouvre directement (liens d'entrée mis à jour), le site public garde une URL de présentation.

### Build et recette
- Vite construit **deux entrées** ; le CSS applicatif reste un chunk dédié, la présentation a le sien (19 Ko).
- `scripts/check-lan.cjs` passe à **19 contrôles** (présentation + application) ; `release-check --web` vérifie CSP et absence d'`on*=` sur les deux pages.
- `deploy/truenas/nginx.conf` : `no-cache` sur les deux entrées HTML.
- Tests : **68/68**, dont un test qui verrouille l'entrée Electron sous `dist/app/`.

---

## [3.4.0] — 2026-11-28 — Three.js 0.187 et runbook d'exploitation

### Moteur 3D
- `three` **0.128 → 0.187** : gestion des couleurs sRGB et éclairage physique (les réglages hérités de 2021 disparaissent).
- Exposition de la scène recalibrée (**1,08 → 4**) pour retrouver la luminosité précédente ; captures avant/après en thème clair et sombre, luminance de l'objet à +2 % de la référence, aucun pixel saturé.
- **Imports nommés** dans `src/app.js`, `src/geometry/*` et les tests : le namespace empêchait le tree-shaking (gain mesuré modeste, le renderer tire l'essentiel de la bibliothèque).
- Garde `typeof THREE` remplacée par un `try/catch` autour de `initThree()` : le message « Moteur 3D indisponible » ne s'affiche plus que sur un échec réel d'initialisation WebGL.

### Bundle
- **Polices** : seuls les 5 woff2 latin sont livrés (270 → **118 Ko**) ; les `.woff` de secours n'étaient téléchargés par aucun navigateur ciblé (Chromium/Electron, Firefox, Safari ≥ 10).
- Bundle web : **1,26 → 1,12 Mo** brut (≈ 277 Ko compressés), dont 118 Ko de polices.

### Chaîne de build
- **Vite 6 → 8** (Rolldown) : `manualChunks` réécrit en prédicat pour garder le chunk `three` isolé ; build complet en ~1 s.
- **Tailwind CSS 3 → 4** : thème déclaré en `@theme` (couleurs `brand`/`clay`, police Inter), variante `dark` explicite, détection limitée aux sources (`@source`). `autoprefixer` retiré : le plugin Tailwind 4 préfixe lui-même.
- CSS : 48 → **72 Ko bruts** (+3 Ko gzip) du fait des variables de thème et des `color-mix` de Tailwind 4 ; rendu vérifié en thème clair et sombre.

### Documentation
- **`docs/runbook.md`** : publication dans l'ordre imposé, vérification d'une livraison (`SHA256SUMS.txt`), rollback exe/site, incidents typiques → diagnostic → action.
- Backlog : dette technique soldée, budget bundle réévalué (les polices sont le prochain levier).

### Vérifications
- Tests : **67/67** à chaque étape de la migration.
- `release-check --web` vert ; build de production contrôlé (CSP stricte, aucune erreur console).

---

## [3.3.0] — 2026-11-28 — Texture de surface retirée : lisse uniquement

### Réglages
- Curseur **Texture de surface** et choix `Lisse | Texturée` **supprimés** (texture imprimée non viable : rugosité, temps, rendu irrégulier).
- Géométrie **toujours lisse** : ondulations retirées du tube, des embouts TPU et des manchons ; cannelures et nervure dorsale conservées.
- Ancien réglage `texture` ignoré ; exports inchangés par ailleurs.

### Nettoyage
- Clés de traduction mortes supprimées (EN/ES/DE).
- Test `tests/texture-removed.test.js`. Tests : **67/67**.

---

## [3.2.0] — 2026-11-28 — Nuque : embouts TPU obligatoires et mode d'emploi adapté

### Berceau sous-occipital
- Option **Monobloc supprimée** sur `neck` / `self` : uniquement **embouts TPU vissés** (appui rigide mal toléré : vertiges, nausées).
- Note « Contact souple obligatoire » à la place du sélecteur ; monobloc ignoré, y compris depuis un réglage persisté ; choix précédent restauré en quittant le modèle.
- Test d'impression : logements de patins et pont de 12,6 mm **conformes** ; repli en pattes rapportées inutile.

### Mode d'emploi
- Deux variantes pour la nuque auto-massage : **avec patins** (sol dur et lisse) et **sans** (tapis/serviette non glissante).
- Arrêt immédiat en cas de vertige, nausée ou douleur dans les deux textes ; nouvelle précaution « Écoutez votre corps ».

### Sans changement
- Géométrie des 11 autres variantes, licence et exports inchangés. Tests : **64/64**.

---

## [3.1.1] — 2026-11-28 — Licence rendue visible dans l'interface

### Interface
- Pastille **CC BY-NC-SA** dans l'en-tête (à côté de la version) ouvrant la licence.
- Ligne de licence + lien « Licence des modèles » dans les modales `.STL` et `.3MF`.
- Encadré lisible sous les boutons d'export : mention, lien et rappel sécurité.

### Sans changement
- Licence, géométrie et formats d'export inchangés.

---

## [3.1.0] — 2026-11-28 — Licence des modèles générés (CC BY-NC-SA 4.0)

### Licence
- Les modèles exportés (`.STL`, `.3MF`, objets imprimés) passent sous **CC BY-NC-SA 4.0** : partage et modification autorisés à des fins non commerciales, attribution obligatoire, partage à l'identique pour les versions modifiées.
- La **vente** des fichiers et des impressions reste réservée à l'auteur, qui peut accorder des autorisations commerciales séparées.
- Source unique `src/license/models.js` en quatre langues ; le code de l'application reste propriétaire (`LICENSE`).

### Exports
- `.ZIP` : `LICENCE.txt` localisé + attribution dans le LISEZMOI.
- `.3MF` : métadonnées `Designer`, `Copyright`, `License Terms` + `Metadata/LICENSE.txt`.
- `.STL` : en-tête 80 octets avec attribution (informatif).

### Interface et contrôles
- Modale « Licence des modèles » accessible au clavier ; mention sous les boutons d'export.
- Textes traduits (EN/ES/DE) ; nouvelle vérification `release-check` sur la licence.
- Tests : **61/61**.

---

## [3.0.0] — 2026-11-27 — Consolidation : accessibilité, SEO et recette finale

### Accessibilité
- Modales en vrais dialogues (`role="dialog"`, `aria-modal`) : focus à l'ouverture, piège de tabulation, retour au déclencheur (`Échap` compris).
- Contrastes corrigés (sous-titres de mode, libellés inactifs, aide de persistance), cibles portées à 24 px, `aria-pressed` retiré de l'interrupteur `role="switch"`.
- Lighthouse accessibilité **1,00** en clair et en sombre.

### SEO et qualité
- `meta description` et `robots.txt` ; SEO **1,00**, bonnes pratiques **1,00**.
- Audit final outillé (`scripts/audit-final.cjs`), architecture en une page, 12 tags annotés, `SHA256SUMS.txt`, `.gitattributes`.
- Dictionnaires nettoyés : 1 185 clés identiques.

### Vérifications
- 56/56 tests ; 25/25 contrôles ; 48 états Chromium sans erreur console ; Edge et Firefox documentés avec leurs limites ; rapport `docs/recette-finale-v3.0.0.md`.

---

## [2.14.1] — 2026-11-27 — Empreintes : pieds de piliers dégagés

### Correctif
- Le **pied des deux piliers** (rayon ≈ 23 mm) descendait jusqu'au fond de la semelle et traversait les quatre logements.
- Option active : ce pied est remonté de **4,5 mm à l'intérieur de la semelle**, soit 4,5 mm au-dessus du plafond des logements. Silhouette extérieure inchangée.
- Option désactivée : géométrie identique à la v2.14.0.

### Vérifications
- `node --test` 56/56 ; contrôle du dessous dans l'application ; export `.STL` avec l'option active.

---

## [2.14.0] — 2026-11-27 — Empreintes antidérapantes pour le berceau sous-occipital

### Option d'impression
- Interrupteur **« Empreintes pour patins antidérapants »**, visible uniquement sur *Nuque & Cervicales / Auto-massage* (seul modèle posé au sol).
- **Désactivé par défaut** ; une fois activé : **4 logements Ø 12,6 × 1,8 mm** sous la semelle pour patins adhésifs Ø 12 mm. Choix mémorisé.

### Géométrie
- Fond de semelle triangulé avec quatre logements borgnes : entrée chanfreinée 0,4 mm, paroi verticale, fond plat, sommets partagés avec l'anneau de chanfrein (aucune arête ouverte).
- Ø 12,6 mm réels quel que soit le gabarit ; au moins 4 mm du bord.
- Option désactivée : 4 032 triangles, identique à la v2.13.2. Activée : +534 triangles, maillage validé.

### Vérifications
- `node --test` 56/56 (4 nouveaux tests : fermeture, volume, positions, normales) ; export `.STL` contrôlé avec l'option active ; traductions EN/ES/DE.

---

## [2.13.2] — 2026-11-27 — Modales d'export traduites et réglages simplifiés

### Derniers textes traduits (FR / EN / ES / DE)
- **Modales d'export** intégralement localisées : listes de pièces, nombre d'objets, bouton `.ZIP`, alertes de plateau, mémo de réglages, confirmations.
- **Mémo texte des archives** (`.3MF`, `.ZIP`) traduit, nom de fichier compris : `LISEZMOI_Reglages_impression.txt`, `README_Print_Settings.txt`, `LEEME_Ajustes_de_impresion.txt`, `LIESMICH_Druckeinstellungen.txt`.
- Descriptions et badges des **slicers**, dépassements (« largeur +21 mm »), erreurs d'export et toasts composés localisés.

### Correctif du sélecteur d'unités
- Le sélecteur affichait **« in » deux fois** : la mise à jour réécrivait la valeur des options, donc `mm` et `in` partageaient le même libellé. Les options du DOM sont conservées.

### Réglages d'interface
- **Texture de surface** : deux choix (`Lisse`, `Texturée`) ; `Ondulée` est retiré, une valeur à mi-course revient à `Lisse`.
- Valeur dupliquée **à droite** des curseurs d'arrondi, de gabarit et de texture supprimée (le libellé sous la piste suffit) ; le jeu de filetage garde son relevé chiffré.

### Vérifications
- `node --test` 52/52 ; `--i18n --strict` : 125 textes vérifiés sur 3 dictionnaires ; recette réelle des modales et des archives en DE, ES, EN.

---

## [2.13.1] — 2026-11-27 — Contrôle de couverture des traductions

### Garde-fou `--i18n --strict`
- Chaque texte passé par `t(...)` est **vérifié contre les trois dictionnaires** : une clé manquante fait échouer `release-check` au lieu de retomber sur le français.
- Deux oublis réels trouvés et corrigés : description `.3MF`, mention de l'historique.

### Historique
- **Titres des deux dernières versions** traduits + mention « notes antérieures en français ».

### Vérifications
- `node --test` 52/52 ; `release-check --i18n --strict` vert ; 892 clés.

---

## [2.13.0] — 2026-11-27 — Noms de fichiers traduits et rapport de plateau localisé

### Noms de fichiers dans la langue active
- Les fichiers exportés portent le nom de la **langue choisie** : `ErgoSculpt_3D_Neck_Cervical_2_halves_Separate_STL.zip` (EN), `…_Nacken_Halswirbel_2_Hälften_Einzelne_STL.zip` (DE), `…_Nuque_Cervicales_2_moities_STL_separes.zip` (FR).
- Translittération **ASCII** (accents, `ß`, `Ø`, `œ`), séparateurs propres, longueur bornée — noms sûrs sur tous les systèmes et dans les archives.
- Couvre **toutes les pièces** : complète, moitiés A/B, goupilles, écrous, appuis TPU, corps rigide, archives `.STL` séparés et `.3MF`.

### Rapport de plateau traduit
- Verdicts (« Tient » / « Dépasse »), dépassement chiffré, pièces trop grandes, zone utile, marge et mention du contrôle indicatif : dans la langue active, nombres et unités formatés par `Intl`/`fmtLength`.
- « Calcul du modèle en cours… » traduit.

### Métadonnées d'export
- Le `.3MF` déclare la **langue active** (`xml:lang`) ; description et titre de pièce traduits.

### Vérifications
- `node --test` — **52/52** (4 tests de translittération).
- Noms vérifiés en conditions réelles dans les trois langues.
- Français inchangé.

---

## [2.12.0] — 2026-11-27 — Unités mm / in et consigne antidérapante

### Unités d'affichage
- Sélecteur **`mm / in`** à côté des langues : il convertit **les cotes du modèle** (L × P × H, badge, cotes 3D) et **la taille du plateau** (saisie, affichage, rapport de débordement).
- Le choix est **mémorisé** et ne touche **jamais** la géométrie : buse, couche, parois, filetage, goupilles et **fichiers exportés restent en millimètres** — une note le rappelle dans la fenêtre du plateau.
- Saisie du plateau dans l'unité affichée (pouces à 0,1) **convertie en mm** à la validation : l'état interne reste en millimètres.
- Séparateur décimal selon la langue (`1,4 mm` FR/ES/DE, `1.4 mm` EN), précision selon l'unité (mm entier, pouces à 2 décimales).

### Berceau sous-occipital : consigne antidérapante
- Zone *Nuque & Cervicales / Auto-massage* : « Posez toujours le berceau sur une surface **non glissante** (tapis, serviette) » — texte dans les quatre langues.

### Vérifications
- `node --test` — **48/48** (5 nouveaux tests unités).
- **Export identique** en mm et en pouces : même `.STL` (2 511 684 octets) pour la fourche occipitale.
- Recette FR/EN : cotes `L 157 mm` / `L 6.18 in`, plateau saisi en pouces, rapport converti, 0 erreur console.

---

## [2.11.0] — 2026-11-27 — Espagnol et allemand : l'application parle quatre langues

### Deux nouveaux dictionnaires
- **Espagnol** et **allemand** rejoignent le français et l'anglais : ~**270 clés** chacun — navigation, panneaux, curseurs, quatre modales, messages de sécurité, interface de don et **les 12 variantes de zones**.
- Le sélecteur `FR / EN / ES / DE` propose les quatre langues ; la langue du navigateur est utilisée à la première visite si elle est disponible.
- Typographie respectée par langue : espace avant les deux-points uniquement en français ; nombres formatés par `Intl` (virgule en FR/ES/DE, point en EN).

### Contrôles de couverture
- Les trois dictionnaires ont été comparés à l'inventaire réel : **mêmes 20 chaînes techniques restantes** que l'anglais (unités, matériaux, codes de langue, marque) — aucun oubli de phrase.
- L'allemand, ~15 % plus long, a servi de test de longueur : aucun débordement.

### Vérifications
- `node --test` — **43/43** ; `release-check --i18n` — **802 clés** valides sur 3 dictionnaires.
- Recette ES et DE : modèle, panneau sécurité, cartes de zones, modales, sous-titres de mode ; `<html lang>` et titre d'onglet corrects.
- Version française inchangée.

---

## [2.10.0] — 2026-11-27 — Version anglaise complète et sélecteur de langue

### Sélecteur de langue
- Un **sélecteur `FR / EN / ES / DE`** apparaît dans l'en-tête dès que plusieurs langues sont disponibles (ES et DE suivront avec leurs dictionnaires). Codes, pas de drapeaux : une langue n'est pas un pays.
- Choix **mémorisé** (`localStorage` + réglages) et appliqué par un rechargement : le texte français sert de clé, recharger garantit une page propre sans mélange.
- `<html lang>` et **titre d'onglet** suivent la langue ; à la première visite, la langue du navigateur est utilisée si elle est disponible.

### Anglais complet
- Environ **230 clés** : navigation, panneaux, curseurs, modales (plateau, changelog, paramètres STL, slicers, don, confidentialité), messages, et **les 12 variantes de zones** (titres, sous-titres, instructions, conseils de support).
- La traduction respecte **le balisage** : fragments traduits séparément, donc les libellés en gras et en couleur (« Taraudage femelle », titres des 3 engagements) **restent stylés**.
- L'**historique des versions** reste en français (décision documentée).

### Corrections au passage
- Cartes de mode : « Utilisé **sur** moi-même » / « Utilisé **sur moi par un proche** ».
- Panneau « Points d'appui » : mention « (PLA+/PETG) » retirée (matériau déjà affiché au-dessus).

### Vérifications
- Anglais : **0 fragment français restant** (scan des mots-outils sur tout le DOM), `<strong>` et couleurs conservés, 0 erreur console.
- Français : rendu **strictement identique**.
- `node --test` **43/43** ; `release-check --i18n` vert.

---

## [2.9.0] — 2026-11-27 — Socle d'internationalisation : interface traduisible sans toucher au français

### Le français reste la source
- L'interface est désormais **traduisible sans aucune modification du balisage** : le texte français sert de clé (`t('Soutenir le projet')` renvoie la traduction active, ou le français si elle manque). Aucun identifiant à inventer, aucun trou possible.
- Nouveau module `src/i18n/` (sans dépendance) : `t()`, `setLocale()`, `translateTree()`, `fmtNum()`, `watchTranslations()`. Langues déclarées : **fr / en / es / de** (dictionnaires en/es/de vides, lots suivants).
- Les rendus dynamiques (cartes de zones, grille de slicers, historique, rapport de plateau, toasts) sont traduits **automatiquement** : un observateur DOM traduit tout sous-arbre ajouté, et les toasts passent par le dictionnaire dans `showToast`.

### Nombres et langue du document
- `fmtNum()` remplace les séparateurs décimaux codés en dur : **« 1,4 mm » en français**, « 1.4 mm » en anglais. Les quatre endroits qui forçaient la virgule utilisent ce formateur.
- `<html lang>` suit la langue active ; le choix est mémorisé dans `localStorage` (jamais lu depuis l'URL de la page).

### Contrôles
- Nouveau mode `node scripts/release-check.cjs --i18n` : dictionnaires valides (clés normalisées, valeurs non vides), `<html lang>` supporté, aucune locale lue depuis `location.search`, **aucun séparateur décimal codé en dur** dans le code.
- `window.__i18nStrings()` inventorie les chaînes traduisibles (outil de génération des dictionnaires) : **530 chaînes** relevées sur l'application réelle.
- `node --test` — **43/43** (6 nouveaux tests : normalisation des clés, substitution de paramètres, langues, formatage des nombres).
- Recette : en français, rendu **strictement identique** (aucune régression visuelle, virgule conservée) ; en anglais (dictionnaire de 9 clés de test), panneau sécurité, libellés du plateau et **cartes de zones re-rendues** correctement traduits, 0 erreur console.

---

## [2.8.0] — 2026-11-27 — Soutenir le projet : interface de don prête, sans SDK

### Trois points d'entrée, un seul lien
- Une carte **« Soutenir le projet »** dans l'onglet *À propos & Sécurité*, une **modal** détaillée et une **icône ♥** dans l'en-tête : toutes pointent vers la même URL, ouverte dans un nouvel onglet avec `rel="noopener noreferrer"`.
- Aucun SDK, aucun script tiers, aucun cookie, aucune mesure : simple lien `https://`. Le paiement se fait chez PayPal, **hors de l'application** — aucune donnée personnelle n'est collectée ici.
- La modal précise le cadre : **don libre, sans contrepartie**, aucun reçu fiscal (éditeur particulier), projet non médical.

### Dormant par défaut, activable en une ligne
- Tant que `DONATION_URL` est vide, **les trois surfaces restent masquées** (aucun bouton mort) et l'ouverture programmatique de la modal est ignorée.
- Seules les URL **`https://`** sont acceptées : la valeur est une constante du bundle, jamais lue depuis l'URL de la page. Une valeur invalide est refusée avec un avertissement en console.

### En-tête réorganisé
- Le bouton de don est une **icône compacte** (34 px) : les onglets *Studio 3D* / *À propos & Sécurité* tiennent sur une ligne (`whitespace-nowrap`) et le texte de la pastille « version web » n'apparaît qu'à partir de `xl`.
- Aucun débordement horizontal à 1 500 px ; en dessous, les libellés se replient comme avant.

### Vérifications
- Avec une URL temporaire : bouton visible, carte visible, modal ouverte, `href` en `https://`, `rel="noopener noreferrer"`, fermeture par `Échap` **et** par clic sur le fond, **0 violation CSP**, 0 erreur console.
- URL vidée : les trois surfaces sont masquées, `window.openDonateModal()` n'a aucun effet, aucun avertissement.
- `release-check --web` : les liens de don (PayPal, Liberapay, Stripe) ne sont plus comptés comme dépendances externes ; `node --test` 37/37.

---

## [2.7.1] — 2026-11-27 — Bundle allégé de moitié : polices latines uniquement

### Polices
- Les polices Inter étaient livrées avec **tous leurs sous-ensembles** (cyrillique, grec, vietnamien, latin-ext) pour 5 graisses, en `woff` **et** `woff2` : environ **1,1 Mo** de fichiers pour ~24 Ko réellement utiles par graisse.
- Seul le sous-ensemble **latin** est désormais embarqué (400 / 500 / 600 / 700 / 800) : il couvre le français et les langues cibles (accents, umlauts, ñ, ç, ã, €). **5 fichiers, ~118 Ko téléchargés** au lieu de 68.
- Résultat mesuré : `dist/` passe de **1,95 Mo à 0,98 Mo** (−50 %) ; le transfert initial tombe à **≈ 855 Ko** (≈ 250 Ko compressé).

### Vérifications
- `node --test` — 37/37 ; `release-check --release --web` — vert.
- Bundle servi : les 5 graisses se chargent (`document.fonts` : 400 → 800 « loaded »), Inter est appliquée, les glyphes accentués (É à ç œ ü ß ñ €) sont rendus, 0 requête en échec, 0 erreur console.
- Aucun changement de géométrie, de mise en page ni de comportement.

---

## [2.7.0] — 2026-11-27 — Version web : la même application, servie en HTTPS

### Une seule base de code, deux cibles
- Le bundle est désormais **directement hébergeable** : `base: ./` (racine ou sous-dossier), exports `.STL` / `.3MF` / `.ZIP` calculés dans le navigateur, réglages conservés en `localStorage` — aucun serveur, aucun compte, aucun upload.
- Une **détection de cible unique** (`data-runtime` sur `<html>`) distingue l'application Electron du navigateur ; le reste du code ne teste jamais la plateforme.

### Interface adaptée au navigateur
- Panneau « Mentions & Sécurité » : la ligne de persistance annonce le fichier `settings/settings.json` en application de bureau, et « vos réglages sont conservés dans ce navigateur » sur le web.
- Pastille discrète **« Version web · réglages locaux »** dans l'en-tête, masquable ; le choix est mémorisé et n'est pas redemandé.

### Téléchargements plus robustes
- Les URL `blob:` des fichiers générés sont **libérées après 4 secondes** au lieu de l'être dans la même action que le clic : Safari abandonnait les archives `.3MF` / `.ZIP` volumineuses.

### Vérifications
- `node --test` — **37/37** ; `node scripts/release-check.cjs --release --web` — **20/20**.
- Recette **en sous-dossier** (`/app/`) : style appliqué, modèle affiché, changement de zone, export `.STL` produit, **0 violation CSP**, 0 erreur console.
- Pastille visible sur le web, masquage mémorisé après rechargement ; en Electron, aucune pastille.
- `release-check --web` confirme les chemins relatifs du bundle, condition d'un hébergement en sous-dossier.

---

## [2.6.0] — 2026-11-27 — Sécurité : CSP stricte, contrôles délégués et application verrouillée

### Plus aucun gestionnaire inline
- Les **71 attributs `onclick` / `oninput` / `onchange` / `onkeydown`** du HTML ont été remplacés par un **dispatcher unique** (`data-action`, `data-value`, `data-event`) : **32 actions** déclaratives, aucun script inline.
- C'est la condition technique d'une politique de sécurité **sans `'unsafe-inline'`** : un attribut `on*=` est du script inline, donc bloqué — et donc silencieusement inopérant — dès qu'une CSP stricte est active.

### Politique de sécurité (CSP) à la compilation
- Le build injecte une balise `Content-Security-Policy` stricte : `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `connect-src 'self'`, `object-src 'none'`, `base-uri 'none'`, `form-action 'none'` (seuls `img-src` et les téléchargements autorisent `blob:` / `data:`).
- **Aucun script, style, police ou requête d'origine externe** ne peut plus être chargé — le bundle reste 100 % local, y compris dans l'application Electron où aucun en-tête HTTP n'existe.
- Le serveur de développement conserve son HMR : la politique n'est appliquée qu'au build.

### Application Electron verrouillée
- **Sandbox globale** (`app.enableSandbox()`), **permissions navigateur refusées par défaut** (caméra, micro, géolocalisation, notifications), `webview` désactivée, contenu mixte interdit.
- Les liens sortants sont **limités à `https:`** (ouverture dans le navigateur système) ; `http:`, `file:` et `javascript:` sont refusés.
- **Aucune requête réseau possible** : tout ce qui n'est pas `file:` / `blob:` / `data:` est bloqué au niveau de la session — l'application est réellement hors-ligne, sans dépendre de l'absence de code réseau.

### Vérifications
- `node --test` — **37/37 tests passent**.
- Recette navigateur sur le **bundle de production** : 12 variantes, 6 zones, thème, cote, 4 modals, **0 violation CSP** et **0 erreur console**.
- **Exports sous CSP** : `.STL` pièce unique (1,6 Mo), archive `.ZIP` de `.STL` séparés (3,6 Mo) et `.3MF` multi-objets (6,0 Mo) — les téléchargements `blob:` restent autorisés.
- Application **Electron chargée en `file://`** : modèle affiché, zones et thème réactifs, 0 violation CSP.
- Nouveau mode `node scripts/release-check.cjs --web` : CSP stricte, zéro `on*=`, chemins relatifs (sous-dossier), aucun `eval` / `new Function`, aucune URL externe.

---

## [2.5.1] — 2026-11-27 — Moteur géométrique modulaire et contrôle d'auto-intersection

### Moteur — `src/app.js` découpé
- Le moteur géométrique quitte `src/app.js` (**5 860 → 4 337 lignes**) pour **`src/geometry/`** : briques de maillage fermé (`mesh-builders.js`), filetage (`threads.js`), enveloppes de révolution (`shells.js`), tube sculpté (`tube.js`), goupilles et clé anti-rotation (`dowels.js`, `dowel-specs.js`), noyaux rigides (`cores.js`).
- Chaque module est **pur** (aucun état, aucun accès au DOM) et `src/app.js` **ré-exporte les générateurs** : les tests de régression et les appels internes sont inchangés.
- Le matériau des corps rigides est injecté par `setGeometryMaterial()` (`src/geometry/material.js`) : les générateurs restent importables hors navigateur.
- **Aucun changement visible** dans l'interface ni dans la géométrie produite.

### Vérification — analyseur d'auto-intersection
- Nouveau module **`src/export/self-intersection.js`** : grille spatiale hachée + test triangle-triangle, qui détecte les **traversées réelles** et les **recouvrements coplanaires**. Il complète `validateTriangleMesh()`, qui ne voit ni auto-intersection ni faces qui se chevauchent.
- Les lamelles de tessellation du plan de joint (aire < **0,001 mm²**) sont comptées séparément comme négligeables, pour ne pas signaler un défaut là où il n'y en a pas.
- 8 tests dédiés : boîtes qui s'interpénètrent, recouvrement coplanaire, lamelle sous le seuil, tube coupé haut / bas, tube à plat, boss vissé dans les 3 modes, logement percé.

### Interface — libellé du bouton plateau
- Le bouton d'en-tête affiche « Taille du plateau » au lieu de « Plateau auto » tant qu'aucune cote n'est enregistrée. Une fois les cotes saisies, il continue d'afficher « Plateau 220 × 220 × 250 mm ».

### Nettoyage
- Imports inutilisés retirés et code mort des anciens contrôles « 1 pièce / 2 moitiés » supprimé (les éléments DOM n'existaient plus).
- `splitMode` forcé à « split » aussi côté Electron (`electron/main.cjs`) : plus de valeur « single » écrite dans `settings.json`.
- Dépendance Electron alignée sur la version réellement utilisée (45.5.0) et `package-lock.json` remis à la version du projet (il annonçait encore 1.8.1).

### Vérifications
- `node --test` — **37/37 tests passent** (29 existants + 8 nouveaux).
- Audit navigateur (Chromium sur le serveur de dev) : les 12 variantes se reconstruisent en 12 à 51 ms, les 24 exports .3MF (6 zones × 2 modes × 2 assemblages) sont valides en 110 à 558 ms, aucune erreur console, tas stable à 2,4 Mo après 30 reconstructions.
- `release-check` : **11/11** ; il vérifie désormais le lock et la dépendance Electron ainsi que la fraîcheur de `dist/` sur toutes les sources de `src/`.

---

## [2.5.0] — 2026-11-27 — Taille de plateau : vérifier que le modèle rentre avant d'exporter

### En-tête — bouton « Plateau »
- Nouveau bouton dans le bandeau, à côté de Mode Jour / Nuit : **largeur × profondeur × hauteur du plateau** en millimètres, avec retour au mode **Automatique** (comportement antérieur, 225 mm de large).
- Le choix est **persisté** dans `settings/settings.json` avec les autres réglages et restauré au démarrage.

### Diagnostic avant export
- Le panneau donne **deux verdicts distincts**, mis à jour à la saisie : **export groupé (.3MF / .STL)** = encombrement de toutes les pièces compactées ; **export .STL séparés (.ZIP)** = la plus grande pièce seule, rotation 90° autorisée.
- Pastille d'état dans l'en-tête : **verte** (tout rentre), **ambre** (chaque pièce tient seule mais l'export groupé déborde), **rouge** (une pièce dépasse le plateau).
- Encart d'alerte dans les deux modals d'export (.STL et .3MF) quand le modèle ne rentre pas, avec le **dépassement chiffré** en largeur, profondeur ou hauteur.
- Contrôle sur l'**enveloppe** des pièces avec une **marge de sécurité de 5 mm par bord** : brim, jupe, ligne de purge et supports ne sont pas comptés ; le slicer reste l'autorité finale.

### Export — placement aligné sur le plateau
- Le placement des pièces à l'export n'utilise plus une largeur figée à **225 mm** : il suit la **zone utile du plateau** (largeur − 10 mm). Un plateau plus petit **replie les rangées** au lieu de produire un fichier hors volume.
- Le planificateur de placement est extrait dans **`src/export/plate.js`** (module pur, sans Three.js) : l'affichage et les fichiers exportés utilisent **le même code** et ne peuvent plus se contredire.
- L'espacement entre pièces de l'export .3MF passe de 12 à 10 mm pour partager ce planificateur unique (aucun impact sur la géométrie des pièces).

### Vérifications
- `node --test` — **29/29 tests passent**, dont **11 nouveaux** sur le placement (non-chevauchement, repli des rangées, largeur par défaut) et le diagnostic (marges, débordement en largeur / profondeur / hauteur, rotation 90°, pièce trop grande).
- Test navigateur : pastilles verte / ambre / rouge, persistance après rechargement, alertes dans les modals .STL et .3MF, **aucune erreur console**, export .3MF valide avec un plateau 220 × 220 × 250 mm.

---

## [2.3.0] — 2026-11-27 — Goupilles sans jour, 4ᵉ goupille du J-Hook et éclaté de l'embout TPU

### Moteur 3D — plus de jour entre les 2 moitiés
- **Les goupilles Ø 6 mm des outils coupés en longueur sont raccourcies de 1 mm** : elles font 2 × la profondeur du logement **moins 1 mm** (9 mm pour un logement de 5 mm). Elles ne butent plus au fond des 2 logements avant que les faces de collage se touchent, ce qui laissait un **léger jour visible** entre les moitiés (constaté à l'impression sur la fourche occipitale et le J-Hook).
- Le jeu axial est une **cote physique** : il ne suit pas le réglage « gabarit » (toujours 1 mm, quel que soit le gabarit choisi).
- Les **goupilles transversales à clé anti-rotation ne changent pas** (16 / 20 / 22 mm) : leur boss plat centre déjà l'assemblage et le jeu y est nul.

### Canne J-Hook — une 4ᵉ goupille dans la base
- Une **4ᵉ goupille Ø 6 mm** est ajoutée dans la **base du manche** (t = 0,10), là où le tube est le plus long et le plus libre : les 2 moitiés ne peuvent plus glisser ni s'ouvrir en bout, l'alignement est parfait sur toute la longueur.
- Le panneau « 2 moitiés » affiche désormais le **nombre réel de goupilles du modèle** (4 pour le J-Hook, 3 pour les autres outils coplanaires) au lieu d'un « 3 » figé.

### Vue éclatée — l'embout TPU du dôme tri-lobe se détache
- Sur « Trapèzes & épaules / par un proche » avec embouts vissés TPU, l'embout **restait collé au modèle** en vue éclatée : le décalage d'éclaté suivait l'axe de la coupe, donc l'embout bougeait avec la moitié B au lieu de s'en écarter.
- L'embout est maintenant **solidaire de la moitié qui porte sa vis** dans l'éclaté, puis écarté d'une distance suffisante pour **sortir complètement de la pièce** (≈ 17 mm de dégagement à l'échelle 100 %).

### Vérifications
- `node --test` — **18/18 tests passent**, dont le test de longueur des goupilles mis à jour (2 × profondeur − 1 mm, transversales à 2 × profondeur).
- **24 configurations** (6 zones × 2 modes × 2 types d'assemblage) exportées : **0 refus** du validateur de maillage et **0 goupille bloquée**, J-Hook à 4 goupilles inclus.
- Vue éclatée vérifiée sur le dôme tri-lobe : l'embout TPU est séparé de la moitié (plus aucun recouvrement avec la vis).

---

## [2.2.0] — 2026-11-26 — Goupilles dégagées et contrôle automatique des alignements

### Moteur 3D — aucune goupille ne peut être bloquée par une autre pièce
- **Nuque / par un proche (fourche occipitale)** : la 3ᵉ goupille du manche était plantée **DANS la matière des 2 embouts de fourche** (dont la base, large de 15,5 mm, démarre à y = −0,04) et la 1ʳᵉ goupille de fourche **effleurait le capuchon du manche**. Ces goupilles étaient impraticables à mettre en place au collage.
- Les 3 logements du manche sont repositionnés (**t = 0,64** au lieu de 0,78) et le 1ᵉʳ logement de fourche est remonté (**t = 0,36** au lieu de 0,26) : plus aucune goupille n'est dans la matière d'une autre pièce, avec 2 mm de dégagement.
- Les 10 autres variantes (8 outils coplanaires + les 3 outils transversaux) ont été auditées de la même façon : **0 conflit**.

### Contrôle automatique à l'export
- L'export **refuse désormais un modèle dont une goupille d'alignement traverse la matière d'une autre pièce**. L'axe de chaque goupille est échantillonné et, pour chaque autre pièce, le nombre de croisements d'un rayon avec sa surface est compté : un nombre impair signifie que le point est dans la matière, donc que la goupille est bloquée.
- Le contrôle travaille sur la **pose d'assemblage** (pas sur la vue éclatée) et tient compte des réglages d'intensité, de gabarit et de texture : **198 combinaisons vérifiées, aucun faux positif**. En cas de blocage, l'export s'interrompt avec le message « Export interrompu — goupille bloquée ».

### Vérifications
- Nouveau test de non-régression : le contrôle « goupille bloquée » détecte une goupille qui traverse une autre pièce, et ne déclenche ni sur une pièce creusée (logement) ni sur une pièce éloignée.
- `node --test` — 18/18 tests passent.
- Export des 48 configurations (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.

---

## [2.1.1] — 2026-11-26 — Goupilles à longueur exacte et moitiés miroir garanties

### Moteur 3D — la goupille fait exactement le double du logement
- Les logements percés dans les 2 moitiés font 5 mm de profondeur (à l'échelle 100 %) et la goupille qui les traverse faisait 11,52 mm : un plancher de longueur minimum la rendait plus longue que les 2 trous, si bien qu'elle **dépassait de 0,36 mm de chaque côté** au lieu d'y rester engagée.
- La goupille fait maintenant **EXACTEMENT le double de la profondeur du logement** : **10 mm** pour un logement de 5 mm — une taille paire, vérifiable à la règle sur la pièce imprimée. Les 2 faces planes se plaquent l'une contre l'autre : plus de jour axial entre les moitiés.
- Même règle pour les 3 goupilles transversales : logements de **8, 10 et 11 mm** → goupilles de **16, 20 et 22 mm**.
- La profondeur des logements est désormais exprimée en **millimètres entiers** (5 mm pour les goupilles Ø 6 mm, 8 / 10 / 11 mm pour les goupilles transversales). Tout suit le réglage « gabarit » : ces valeurs sont celles de l'échelle 100 %.

### Les 2 moitiés sont le miroir exact l'une de l'autre
- Les 2 moitiés des **8 outils coupés en longueur** sont produites par un seul algorithme : la seconde est le **miroir analytique** de la première, nervure dorsale, texture et bossages compris. Contrôle sur le modèle réel : **0 sommet non apparié** sur les 8 outils (de 11 494 à 24 808 sommets par moitié).
- Cette garantie est désormais **verrouillée par un test de non-régression** (J-Hook, options réelles : nervure, collier, texture et 3 logements de goupille).

### Vérifications
- Nouveau test de non-régression : la goupille fait exactement 2 fois la profondeur du logement (aux 4 gabarits testés) et la profondeur est un nombre entier de millimètres.
- Nouveau test de non-régression : les 2 moitiés d'un outil coupé en longueur sont le miroir exact l'une de l'autre, dans les 2 sens.
- `node --test` — 17/17 tests passent.
- Export des 48 configurations (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.

---

## [2.1.0] — 2026-11-25 — Clé anti-rotation sur les goupilles des coupes transversales

### Moteur 3D — clé anti-rotation en D
- Les 3 outils coupés en travers (bas du dos / auto-massage, voûte plantaire / auto-massage, trapèzes & épaules / par un proche) sont assemblés par 1 goupille centrale parfaitement ronde : les 2 moitiés pouvaient donc être collées **légèrement de travers**. Invisible sur les 2 rouleaux (de révolution), le vrillage se voyait sur le dôme tri-lobe « thumb-saver ».
- La goupille porte maintenant un **plat (section en D)** et le logement un **boss plat** de même forme : les 2 moitiés n'ont plus qu'une seule position d'assemblage possible, le vrillage est impossible. Le plat est un plan vertical (paroi verticale = 0 support) et la goupille s'imprime toujours debout sur son plateau.
- Le plat fait **22 % du rayon du logement** (1,4 mm sur le rouleau « peanut », 1,7 mm sur le dôme tri-lobe et le rouleau plantaire) et son plan est à un **jeu radial de 0,22 mm** du boss du logement : la goupille s'emboîte avec exactement le même jeu que sa partie ronde.
- Le **fond conique du logement est raccourci** (44,5° → 32°) pour que le plan du boss plat reste à moins de 45° de l'horizontale (38,7°) : le logement reste imprimable sans support, même ouvert vers le bas.
- Sur les 2 rouleaux, les moitiés sont pivotées de ∓90° autour de l'axe : le plat est donc **miroir sur la moitié gauche**, pour que les 2 boss plats restent alignés une fois les moitiés assemblées (écart mesuré : 0,000°).

### Interface & exports
- Textes de l'interface, des recommandations d'impression et des fichiers exportés mis à jour : « **goupille centrale à clé anti-rotation** », avec la consigne d'engager le plat de la goupille dans le boss plat du logement, dans le bon sens.
- La ligne « Aucun support » des réglages d'impression affiche désormais « 2 moitiés à plat + goupille centrale à clé » (elle indiquait « goupille centrale »), et la recommandation de découpe précise « coupe transversale + goupille à clé anti-rotation ».

### Vérifications
- Nouveau test de non-régression : la goupille à clé est étanche, sans triangle dégénéré, son plat est un plan vertical au bon jeu radial (0,22 mm) et la goupille sans clé reste parfaitement ronde (les 3 goupilles Ø 6 mm des outils coplanaires ne sont pas modifiées).
- Nouveau test de non-régression : le boss plat du logement est un plan vertical et le fond conique reste auto-supportant (plan du boss à 38,7°, cône à 32°, tous deux sous 45°).
- Nouveau test de non-régression : les 2 moitiés transversales pivotées de ∓90° partagent le même boss plat.
- `node --test` — 15/15 tests passent.
- Export des 48 configurations (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.

---

## [2.0.0] — 2026-11-25 — Goupilles d’alignement Ø 6 mm, formes géométriques et perçages ronds

### Moteur 3D — alignement des 2 moitiés
- Les 6 outils coplanaires en coupe longitudinale s’alignent désormais par **3 goupilles cylindriques Ø 6 mm** (2 aux extrémités + 1 au milieu) au lieu de la clavette. Les deux moitiés sont percées de **3 logements cylindriques coaxiaux** dans leur plan de joint.
- Un cylindre n’a **aucun sens de montage** : les deux moitiés ne peuvent plus être assemblées à l’envers. Les goupilles sont des pièces séparées, imprimées debout sur leur plateau (0 support).
- Perçage des logements dans le tube balayé : la section de chaque anneau rencontre le cylindre du logement sous forme de bande de demi-largeur √(R² − d²), et la morphologie du percement est continue entre « plan plein » et « logement complet ». Les anneaux sont **affinés localement autour de chaque logement** pour que le bord du trou reste rond.
- **Fond de logement plat** avec amorce conique : la goupille s’assoie sur une face plane (auto-centrage) et l’impression reste sans support.
- Correction du **bug graphique sur les courbes fermées** (crochet du J-Hook, pince en C, avant-bras) : une section éloignée pouvait avoir sa tangente quasi perpendiculaire à une goupille et reporter le percement hors du plan de joint, ce qui créait des lames dans le modèle.
- **Bord des logements visuellement rond** : les anneaux de la section sont replacés sur des **angles réguliers** du cercle du percement, au lieu d’un pas constant le long de la courbe (qui tassait les points aux extrémités du trou et le faisait lire comme un polygone à une trentaine de facettes). Le pas angulaire du bord passe de **28° à 4,7°** : le percement est au bon rayon sur toute sa circonférence. Le maillage reste étanche, sans triangle dégénéré.

### J-Hook — pilote « formes géométriques »
- La **Canne de Levier Scapulaire (J-Hook)** est redessinée en primitives : **manche droit Ø 29 mm**, **crochet en demi-tour d’arc** de rayon 29 mm, **pointe conique**, **galet sphérique de préhension**, repose-doigts en barre droite. Section simplifiée ; empreintes digitales et pommel supprimés. La **nervure dorsale de 1,8 mm est conservée** : la coupe longitudinale la duplique par symétrie (une nervure sur chaque face).
- Encombrement ramené à **119 × 36 × 153 mm** (contre 125 × 77 × 158 mm pour la version organique), poids estimé **105 g**, temps d’impression **~195 min** : moins de matière, moins de porte-à-faux, impression plus rapide, toujours sans support.
- C’est le premier modèle de la série à adopter la ligne géométrique ; les 5 autres outils coplanaires restent inchangés (validation en cours sur ce pilote).

### Correction — embouts TPU « peanut » et « lame bi-manuelle »
- Bas du dos / auto-massage / embouts vissés : le **« disque » très fin sous le galbe est supprimé**. La bague de base de l’embout reprenait le rayon **maximal** du galbe (33,5 mm) au lieu de son rayon de base (21,6 mm), ce qui créait une bride de 1,8 mm d’épaisseur sous l’œuf.
- Base du galbe élargie (rayon **21,6 mm** au lieu de 16,6 mm) et paroi portée de **4,8 à 9,8 mm** : l’embout ne fléchit plus sous le poids du rouleau et retrouve le galbe de la version monobloc.
- La bague de base est désormais calculée depuis le **profil réel** de l’embout (`createThreadedCapGeometry`) : le défaut ne concerne plus aucun autre embout TPU.
- Bas du dos / par un proche / embouts vissés : les **2 pastilles TPU n’étaient plus noyées dans la lame**. Leur ancrage était figé à une ordonnée fixe alors que la face inférieure de la lame est courbe : l’ancrage est maintenant calculé sur la surface réelle, les pastilles **reposent sur la lame et dépassent franchement** (hauteur 83 → 90 mm), pour que la lame ne touche pas le dos de la personne.
- Bas du dos / par un proche / **version monobloc** : les **2 points d’appui galbés vers le bas sont ajoutés dans la lame elle-même**. La version monobloc et la version à embouts vissés ont désormais la **même silhouette** (hauteur **90 mm** dans les deux cas) : la lame est élargie côté extérieur aux 2 emplacements des pastilles (x = ± 32 mm), sur une longueur calculée avec la formule exacte de hauteur de l’embout TPU. Les flancs restent verticaux (flancs d’empreinte, aucun porte-à-faux) : la pièce s’imprime toujours **à plat, sans support**.

### Interface & exports
- Textes de l’interface, des recommandations d’impression et des fichiers exportés mis à jour : « 3 goupilles d’alignement Ø 6 mm », avec la consigne « glisser les 3 goupilles dans les logements avant de coller ».
- Objets `.3MF` renommés `Goupille_Alignement_1/2/3` ; suffixe de fichier `2_Moities_Longitudinal_Goupilles_Alignement`.
- Rubrique **« Fabrication / Découpe » retirée** de l’interface : la découpe en 2 moitiés est désormais imposée pour les modèles qui le permettent (les modèles non sécables — berceau sous-occipital et variantes à embouts vissés — restent en 1 pièce). Seules les **instructions de découpe et de collage** sont conservées, sous le bloc « Points d’appui ».
- Badge de zone redondant retiré de l’en-tête *Zone de tension musculaire* (il faisait doublon avec la grille de sélection juste en dessous).

### Vérifications
- Nouveau test de non-régression (`node --test`) : demi-pièce percée validée sans triangle dégénéré ni arête ouverte, axe du logement creux jusqu’au fond, goupille plus fine que le logement et assez longue pour traverser les deux moitiés.
- Nouveau test de non-régression (`node --test`) : bord du logement de goupille réparti régulièrement (plus de 60 points de bord, pas angulaire inférieur à 8°).
- `node --test` — 12/12 tests passent.
- Export `.3MF` des 24 configurations (6 zones × 2 modes × 2 types d’assemblage) : aucune refusée par le validateur.

---

## [1.9.0] — 2026-11-25 — Clavettes triangulaires : montage à l’envers impossible

### Moteur 3D — clavettes
- La clavette d’alignement des 6 outils coplanaires passe d’une section « losange tronqué » à une **crête triangulaire 90°** : pointe vers le haut (2,75 mm), base plate de 2,4 mm. Elle s’imprime pointe en haut sur son plateau, sans support (parois à 45° exactes).
- La **rainure en V 45° est usinée dans la moitié du haut** (elle reçoit la pointe de la crête) et la **moitié du bas reçoit un logement à fond plat** (parois 45°, fond de 1,8 mm) qui porte la base plate de la clavette : les deux moitiés gardent un logement, comme avant.
- Le fond plat est ce qui bloque l’inversion : à l’envers, la base plate de la clavette ne peut plus passer la gorge de la rainure. Vérifié numériquement : aucune position depose valide n’existe pour une clavette inversée.
- La section de la clavette est recalée sur la demi-largeur réelle de la rainure (limitée par la largeur locale du corps) et son emprise est déduite de la **zone à pleine profondeur** de la rainure : plus aucune interpenétration entre la clavette et les deux moitiés.
- Les extrémités de la clavette se ferment sur un cône (au lieu d’une arête vive) : aucun triangle dégénéré, maille fermée et orientée.

### Interface & exports
- Textes de l’interface, des recommandations d’impression et des fichiers exportés mis à jour : « clavette triangulaire 45° », avec la consigne de montage « pointe en haut, base plate dans le logement du bas ».
- Le suffixe de nom des exports `.3MF` devient `2_Moities_Longitudinal_Clavette_Triangulaire`.

### Vérifications
- Nouveau test de non-régression (`node --test`) : maillage de la clavette sans triangle dégénéré ni arête ouverte, crête à cheval sur le plan de joint (base plate en dessous, pointe au-dessus), et absence de toute position depose valide pour une clavette inversée.
- `node --test` — 11/11 tests passent.

---

## [1.8.1] — 2026-11-25 — Correctifs d'export : triangles dégénérés aux jonctions de vis mâles

### Moteur 3D & Exports
- Suppression des triangles d’aire nulle aux jonctions de vis mâles : en mode « 2 moitiés à coller » ou à dos plat, le sommet du milieu de la demi-partie aplatie s'effondrait exactement sur le centre de l'anneau, et deux anneaux consécutifs de même centre partageaient ce sommet.
- La bague d'assise de vis est désormais décalée de 0,004 unité du plan de découpe et la bague de racine de filetage du boss rigide de 0,006 : les mailles restent fermées, sans arête ouverte ni arête non-manifold.
- Les exports `.STL` et `.3MF` des outils coplanaires en mode « Embouts vissés (TPU) » ne sont plus refusés par le validateur topologique.
- Le validateur ne compte plus deux fois un triangle dont deux sommets sont confondus.

### Vérifications
- Nouveau test de non-régression (`node --test`) : demi-pièce vissée et boss rigide validés sans triangle dégénéré, sans arête ouverte et sans arête non-manifold.
- `node --test` — 10/10 tests passent.

---

## [1.8.0] — 2026-11-24 — Maintenance moteur & pipeline de build portable

### Moteur 3D
- Suppression du code mort non référencé dans `src/app.js` : `createClosedLatheGeometry`, `createErgonomicTube`, `updateParam`, `updateClearance`, `toggleWireframe`, `forEachExportTriangle`.
- Renommage de `buildStlAscii` en `buildStlExport` (le nom reflait bien le fait que l’export produit un STL binaire).

### Pipeline de build
- Correction du script `scripts/clean-release.cjs` : `fs.statSync(fs.readdirSync(...))` → `fs.statSync(src).isFile()` (le précédent lançait `ERR_INVALID_ARG_TYPE` dès que `docs/` existe).
- Version passée à **1.8.0** dans `package.json` et `src/changelog.js`.

### Vérifications
- `node --check` sur `src/app.js` et `scripts/clean-release.cjs` — OK.
- `node --test` — 7/7 passent.
- Build Vite réussi sur les sources modifiées.

---

## [1.7.0] — 2026-11-24 — Zone Jambes (cuisses & mollets)

### Nouvelle zone paramétrique
- Ajout de la zone **Jambes (cuisses & mollets)** avec deux variantes : bâton manuel à deux poignées avec surface centrale fixe arrondie, et outil à manche avec tête double arrondie.
- Les deux formes adaptent le gabarit, l’arrondi et la texture, et prennent en charge les embouts TPU vissés et la découpe longitudinale avec clavette.
- La sélection de zone est conservée dans les préférences Electron; les anciens identifiants et préférences restent valides.

### Modèles et fabrication
- Ajout des recommandations de matériaux, paramètres indicatifs et noms de pièces propres à la zone jambes dans les aperçus et exports.
- Les instructions ciblent les muscles des cuisses et mollets et excluent les genoux; elles ne constituent pas un conseil médical.

## [1.6.0] — 2026-11-24 — Cotes 3D, contrôles d’export et documentation clarifiée

### Cotes du modèle
- Affichage des dimensions hors tout **L × P × H** autour de l’aperçu 3D, calculées en millimètres depuis les géométries paramétriques.
- Bouton pour masquer les annotations; elles se cachent en vue éclatée et lorsque le viewport est trop petit.

### Fiabilité et formats d’export
- Contrôle des coordonnées, triangles dégénérés, arêtes ouvertes/non-manifold et orientation des arêtes avant génération; un maillage signalé invalide bloque le téléchargement.
- STL binaire, sommets 3MF dédupliqués et génération ZIP dans un buffer contigu pour réduire les allocations mémoire.
- Le `.3MF` contient le modèle et un mémo de recommandations. Les réglages sont à saisir manuellement dans le slicer; leur import automatique n’est pas revendiqué.
- Les recommandations mécaniques restent indicatives; les contrôles ne certifient ni l’absence d’auto-intersections ni la résistance/imprimabilité de la pièce.

### Maintenance
- Extraction du moteur applicatif vers `src/app.js` et séparation des modules d’export dans `src/export/`.
- Ajout de tests Node.js pour le validateur de maillage et les encodeurs STL, 3MF et ZIP (`npm test`).

## [1.5.1] — 2026-11-24 — Vue 3D plein cadre adaptative & objets 100 % séparés à l'export

### Fenêtre de visualisation 3D agrandie & adaptative
- **Layout fluide pleine largeur & pleine hauteur** : suppression du plafond `max-w-7xl` et de la hauteur fixe `430 px` ; sur bureau, le panneau de réglages conserve une largeur ergonomique constante (`390–450 px`) tandis que le viewport 3D occupe **100 % de la largeur restante et s'adapte dynamiquement à la hauteur de la fenêtre** (`> 3×` plus grand en 1080p).
- **Bouton « Agrandir / Réduire » (`Échap`)** dans la barre d'outils 3D pour passer la scène 3D en plein cadre sur toute la fenêtre.
- **Redimensionnement temps réel (`ResizeObserver`) & cadrage adaptatif** : mise à jour immédiate de `camera.aspect` et du canvas WebGL sans déformation, grille plateau agrandie (`36 × 36`), zoom étendu (`9` → `64`) et `resetCamera()` calculant automatiquement la distance optimale selon la boîte englobante et le ratio de l'écran.

### Objets 100 % séparés à l'export (`.3MF` & `.STL`)
- **`.3MF` multi-objets indépendants avec `transform`** : chaque pièce physique (*Moitié A*, *Moitié B*, chaque *Clavette* / *Goupille*, *Écrou rigide*, chaque *Appui TPU*) est désormais exportée comme un `<object>` séparé centré sur son propre axe `(0, 0, Z = 0 mm)` et placé en grille 2D compacte via `<item transform="...">` — chaque pièce est directement déplaçable, pivotable et réorganisable dans tous les slicers.
- **`.STL` séparés (archive `.ZIP` 1-clic + boutons à l'unité)** : pour tout modèle multi-pièces, la modale `.STL` propose une archive `.ZIP` contenant **1 fichier `.STL` individuel par pièce** (plus la liste cliquable des pièces individuelles avec pastille de matériau *Rigide* / *TPU*).

---

## [1.5.0] — 2026-11-24 — Mode « 2 moitiés à coller » (arrondi 360° à plat) & clavettes/goupilles 45°

### Découpe Analytique 2 Moitiés & Pièces d'Alignement Imprimables
- **Nouveau sélecteur `1 pièce (direct) | 2 moitiés à coller`** dans l'étape 3 (*Morphologie & Intensité*), sauvegardé automatiquement dans `settings/settings.json`.
- **Coupe longitudinale 360° + clavette courbe 45°** sur les 6 outils manuels coplanaires (*Fourche Occipitale*, *Canne J-Hook*, *Lame Bi-Manuelle*, *Stylet Plantaire*, *Pince en C*, *Selle Avant-Bras*) :
  - Chaque moitié est générée analytiquement comme un maillage fermé (*manifold*, 0 arête ouverte) avec plan de coupe plat posé sur `Z = 0 mm`, profil arrondi sur les deux faces après collage, et rainure interne en V à 45° (0 support).
  - Une **clavette courbe d'alignement** à section losange tronqué 45° (jeu `0,22 mm`, imprimée à plat) assure un centrage précis au collage (cyanoacrylate gel ou époxy 2K).
  - En mode **Embouts vissés (TPU)**, les deux demi-vis mâles conservent leur hélice droite exacte et reforment un filetage 360° complet une fois collées (vis mâle toujours dans le plastique dur).
- **Coupe transversale + goupille cannelée 45°** sur les 3 modèles de révolution (*Dôme Thumb-Saver*, *Double Rouleau Peanut Monobloc*, *Rouleau Plantaire Monobloc*) :
  - Coupe au plan médian (ou à l'équateur du dôme) offrant des extrémités 100 % sphériques sans aucun porte-à-faux, avec cavités borgnes à plafond conique 45° auto-portant et **goupille de centrage cannelée** (4 rainures d'évacuation d'excès de colle).
- **Détection intelligente « Déjà optimal en 1 pièce »** sur les modèles déjà optimaux sans collage (*Berceau Sous-Occipital* à semelle plate au sol, *Peanut* et *Rouleau Plantaire* en mode TPU déjà modulaires en 3 pièces vissées).

### Visualisation 3D & Exports Multi-Objets
- **Vue `Assemblé | Éclaté`** disponible dès que le mode *2 moitiés à coller* est actif : écarte *Moitié A* et *Moitié B* pour révéler la clavette ou la goupille de centrage.
- **Vue `Plateau` & exports `.STL` / `.3MF` multi-objets** : disposition automatique à plat sur `Z = 0 mm` sans chevauchement ; les fichiers `.3MF` contiennent 3 objets nommés en Monobloc (`Moitie_A`, `Moitie_B`, `Clavette_Alignement` ou `Goupille_Centrage`) et 4 objets en bi-matière (`+ Appuis_TPU`).

---

## [1.4.0] — 2026-11-24 — Modèles 3D sculptés haute définition, bases plates & 10/10 sans support

### Moteur 3D Haute Définition & Détails Ergonomiques
- **Refonte géométrique complète des 10 modèles** (`createSculptedBasePlate`, `createSculptedTube`, `createSculptedRevolutionGeometry`) avec finesse de maillage doublée (`48–72` segments radiaux, `68–112` segments longitudinaux) :
  - **Berceau Sous-Occipital (*posé au sol*)** : véritable **semelle anatomique 100 % plate** avec chanfrein inférieur à 45°, rainure latérale sculptée, dégagement vertébral central et piliers à collerettes reliés par un pont de renfort.
  - **Canne J-Hook** : suppression de la barre transversale en Z au profit d'une **poignée coplanaire ergonomique** à 4 empreintes digitales, ergot d'appui-pouce dans le plan et nervure dorsale de rigidité.
  - **Dôme « Thumb-Saver »** : solide unifié haute définition à **calotte palmaire tri-lobe** (3 empreintes digitales), sommet aplani d'assise et cône de transition ≤ 40° sans support.
  - **Fourche Occipitale, Lame Bi-Manuelle, Stylet Plantaire, Pince en C & Selle Avant-Bras** : profils coplanaires sculptés à empreintes de doigts, nervures dorsales, collerettes et **méplat plateau chanfreiné à 45°** (y compris méplat discret sur le dessous des vis mâles horizontales en mode TPU).
  - **Double Rouleau « Peanut » & Rouleau Plantaire** : profils **cylindriques roulants** à cannelures de traction, collerettes striées et **faces d'extrémité plates chanfreinées à 45°** (pentes ≤ 43° partout, y compris l'axe rigide double-fileté du Peanut).
  - **Embouts TPU** : couronne de prise moletée pour faciliter le vissage à la main et plafond interne conique à 45° auto-portant.

### Imprimabilité 10/10 Sans Support & Vue « Usage | Plateau »
- **Orientation automatique plateau à l'export `.STL` et `.3MF`** : chaque modèle applique sa rotation optimale (`printQuaternion`, `det = +1`) afin de reposer directement à plat sur `Z = 0 mm` dans tous les slicers, **sans aucun support sur les 10 modèles** (en mode Monobloc comme en mode Embouts vissés TPU).
- **Bascule 3D `Usage | Plateau`** dans la barre d'outils du viewport pour inspecter en direct la pose d'impression réelle (corps rigide + embouts TPU disposés à plat) avant export.

---

## [1.3.1] — 2026-11-24 — Curseurs à 3 crans centrés, interface épurée & dossier portable complet

### Interface & Ergonomie
- **4 curseurs strictement à 3 crans** dans l'étape 3 (*Morphologie & Intensité*) : *Arrondi des points de contact* (`Large & Doux` · `Équilibré` · `Ciblé & Ferme`), *Gabarit anatomique* (`Compact (S)` · `Standard (M)` · `Large (L)`), *Texture de surface* (`Lisse` · `Ondulée` · `Texturée`) et *Jeu de filetage* (`Serré (0,15)` · `Standard (0,25)` · `Large (0,40)`).
- **Centrage exact du choix central (`50,0 %`)** : la bille ne peut se placer qu'aux 3 crans repérés sur la piste, le cran central et son libellé (`grid-cols-3`) sont alignés exactement au milieu, et chaque libellé est cliquable.
- **Cadre « Prêt pour l'impression 3D » épuré** : suppression du menu déroulant *Votre filament* ; la carte *Matériau(x) recommandé(s)* et l'encart bi-matière affichent directement les recommandations adaptées.

### Distribution Portable & Réglages
- **Arborescence `release/` complète** : exécutable portable, icône `ErgoSculpt-3D.ico`, `README.md`, `CHANGELOG.md`, `documentation/` (notes de version + feuille de route) et `settings/settings.json`.
- **Persistance portable réelle** : les préférences utilisateur (thème, zone, mode, crans, assemblage, couleur, vue, slicer) sont sauvegardées automatiquement dans `settings/settings.json` à côté de l'`.exe`, tandis que les 3 cases *Mentions & Sécurité* restent obligatoirement à valider à chaque session.

---

## [1.3.0] — 2026-11-24 — Embouts & Manchons Souples TPU à Visser (Bi-Matière)

### Bi-Matière & Géométrie de Vissage
- **Points d'appui souples TPU à visser sur les 10 modèles** : sélecteur `Monobloc | Embouts vissés (TPU)` dans l'étape 3 (*Morphologie & Intensité*).
- **Règle mécanique stricte** : le filetage mâle hélicoïdal (profil 45° auto-portant sans supports, pas `2,4 mm`) est **toujours porté par le corps rigide (PLA+ / PETG)**, et le taraudage femelle est intégré dans les embouts / manchons souples TPU (jamais de vis mâle en TPU).
  - *8 modèles à embouts / patins* : vis mâles intégrées en bout de piliers, branches, crochet, sonde, stylet, pince, selle ou sous la lame lombaire + capuchons TPU creux fermés (genre 0).
  - *Double Rouleau Peanut & Rouleau Plantaire* : axe central rigide à filetage mâle + lobes / manchon concave TPU taraudés (fermés genre 0 / genre 1, 0 arête ouverte).
- **Jeu de filetage réglable** (`0,15 mm` à `0,40 mm`, défaut `0,25 mm`) compensé dynamiquement selon le gabarit `S / M / L`.
- **Vue éclatée 3D & légende bi-matière** : sélecteur `Assemblé | Éclaté` dans la barre d'outils 3D et matériau TPU mat contrasté pour visualiser les filetages avant l'impression.

### Exports Bi-Matière (`.STL` & `.3MF`)
- **`.STL` séparés** : modale `.STL` dotée de deux boutons distincts (`Corps rigide` → `..._Corps_Rigide.stl` et `Appuis TPU` → `..._Appuis_TPU.stl` posés à plat sur `Z = 0 mm` côte à côte).
- **`.3MF` multi-objets** : 2 objets nommés distincts (`Corps_Rigide` et `Appuis_TPU`) disposés côte à côte sur le plateau à `Z = 0 mm` sans chevauchement.

---

## [1.2.0] — 2026-11-24 — Maillages 3D 100 % fermés, Mode Jour/Nuit & Sécurité intégrée

### Moteur 3D & Topologie
- **Zéro arête ouverte sur les 10 modèles** : réécriture complète de `createErgonomicTube()` (maillage unique fermé avec calottes hémisphériques intégrées, couture soudée par modulo et normales sortantes vérifiées) et remplacement de `THREE.LatheGeometry` par `createClosedLatheGeometry()` sur le *Dôme Thumb-Saver*, le *Double Rouleau Peanut* et le *Rouleau Plantaire*.
- **Correction des normales inversées** : contrôle automatique du volume signé positif (`signedVolume > 0`) sur chaque maillage généré pour un rendu solide propre et une découpe sans avertissement dans les slicers.

### Interface & Ergonomie
- **Mode Jour / Mode Nuit** : ajout d'un bouton dédié dans l'en-tête basculant toute l'interface, les modales et la scène 3D (dégradé du viewport, grille plateau, lumières et ombres), avec sauvegarde automatique dans `localStorage`.
- **Sélecteur explicite `Plein | Filaire`** : remplace l'ancien bouton icône seule dans la barre d'outils 3D.
- **« Mentions & Sécurité » intégrée directement au-dessus de « Prêt pour l'impression 3D »** : suppression de la modale séparée et du bouton dédié dans l'en-tête ; les 3 engagements apparaissent à l'étape 4 avec compteur en direct (`0/3` → `3/3`) et **désactivation instantanée des boutons `.STL` et `.3MF`** dès qu'une case est décochée.
- **En-tête allégé** : suppression de la pastille « Bien-être » à côté du numéro de version.

---

## [1.1.0] — 2026-11-24 — Interface simplifiée, Changelog intégré & Fenêtre maximisée

### Nouveautés & Application Bureau
- **Démarrage en fenêtre maximisée** : la fenêtre Electron s'ouvre directement en plein écran maximisé dès le lancement, sans barre de menu système.
- **Exécutable portable versionné** : `ErgoSculpt-3D-v1.1.0-Portable.exe` (numéro de version synchronisé dans le nom du binaire, les métadonnées Windows et le titre de fenêtre).
- **Notes de version intégrées** : badge cliquable **`v1.1.0`** dans l'en-tête ouvrant la fenêtre Changelog (fermable par `×`, clic extérieur ou `Échap`).
- **Notes de version** : toutes les releases sont documentées dans [CHANGELOG.md](./CHANGELOG.md).

### Simplifications & Ergonomie
- **Onglet « À propos & Sécurité »** (anciennement *« Vision & Cadre Légal »*) : suppression du bloc *« Pistes d'évolution »* et réécriture complète des textes en langage simple et direct, tout en préservant les mentions bien-être obligatoires.
- **Mode d'emploi direct dans « 2. Qui va manipuler l'objet ? »** : remplacement de la fiche biomécanique par les consignes pratiques d'utilisation (*« Comment utiliser l'objet »*) et suppression du bloc redondant sous le viewport 3D.
- **Libellés plus naturels** : suppression de *« Détente à deux »*, remplacé par *« Utilisé par une autre personne »* sur le bouton et *« Mode Par un proche »* sur la vue 3D.

---

## [1.0.0] — 2026-11-24 — Première édition Windows portable 100 % hors-ligne

### Fonctionnalités principales
- **Moteur 3D paramétrique temps réel** : 10 géométries dédiées (5 zones musculaires × 2 modes : *Auto-massage* et *Par un proche*).
- **Personnalisation morphologique en direct** : arrondi des points de contact (`15 %` à `95 %`), gabarit (`S / M / L`), texture de surface (*lisse*, *ondulée*, *texturée*) et aperçu couleur du filament avec pastilles actives.
- **Recommandation dynamique de matériau(x)** : bascule automatique *« Matériau recommandé »* / *« Matériaux recommandés »* et libre choix du filament.
- **Double export 3D calibré en millimètres (`Z-up`, base à `Z = 0 mm`)** :
  - **`.STL`** avec modale récapitulative des paramètres slicer et copie en 1 clic.
  - **`.3MF`** multi-slicers (*Bambu Studio*, *OrcaSlicer*, *PrusaSlicer*, *UltiMaker Cura*, *Creality Print*, *3MF Universel*) incluant périmètres, taux et motif de remplissage dynamique (`gyroid` / `cubic`).
- **Packaging portable Windows autonome** : Three.js r128, Tailwind CSS et police Inter embarqués localement (0 dépendance CDN), icône multi-résolutions (`16–256 px`) et dialogue natif Windows *Enregistrer sous…* filtré `.stl` / `.3mf`.
- **Cadre bien-être & sécurité** : bandeau permanent non médical et validation explicite obligatoire des 3 engagements avant tout téléchargement.
