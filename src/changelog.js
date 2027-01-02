import pkg from '../package.json';

export const APP_VERSION = pkg.version;

export const CHANGELOG = [
  {
    version: '3.20.1',
    date: '2 janvier 2027',
    title: 'Finitions i18n et documentation',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          '**Derniers libellés restés en français en anglais, espagnol et allemand** : bouton de vue (`Réduire`), badge de sécurité (`1 / 3 validés`, `2 / 3 validés`, `3 / 3 validés ✓`), note des roulements (`+ 2 roulements 6901 (non imprimés)`) et noms de cadre (`Cadre`, `Cadre pistolet`, `Cadre bi-poignée`). `safety.js`, `viewport.js` et `sync.js` passent par `t()`.',
          '**Valeurs par défaut de `app/index.html`** : titre, sous-titre et instructions d’usage réalignés sur `src/data/zones.js` (plus de français périmé avant hydratation).',
        ],
      },
      {
        heading: 'Documentation',
        items: [
          '`docs/architecture.md` ne présente plus l’historique des versions comme traduit (il reste en français, hors dictionnaires) ; commentaire de `src/i18n/en.js` corrigé ; compteurs de tests portés à 184.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**184 tests** (nouvelle garde : libellés dynamiques et alignement de `index.html` sur `zones.js`), `eslint .`, `vite build`, `release-check --i18n --strict`, `build:exe`, `release-check --release --i18n --no-tests`.',
        ],
      },
    ],
  },
  {
    version: '3.20.0',
    date: '12 décembre 2026',
    title: 'Retrait définitif du bundle web',
    sections: [
      {
        heading: 'Retiré',
        items: [
          '**Le bundle web disparaît** : page de présentation (`index.html`, `src/landing/main.js`, `src/landing.css`) et seconde entrée du build Vite. Le dépôt ne produit plus que l’application Electron, chargée depuis `dist/app/index.html`.',
          '**Outillage web** : `scripts/check-lan.cjs`, mode `--web` de `release-check` et `public/robots.txt`. Les gardes utiles passent dans le contrôle par défaut « Bundle application » : CSP du HTML livré, aucun `on*=`, aucun `eval` / `new Function`, aucune URL externe hors don, release et licence.',
          '**Interface** : pastille « Version web · réglages locaux », son bouton de masquage, la détection `data-runtime` et quatre clés i18n. La consigne de stockage devient une clé traduite.',
        ],
      },
      {
        heading: 'Décidé',
        items: [
          '**Un seul canal** : l’exécutable portable. Le site `hollowcompass.dev` n’est plus produit ni alimenté par ce dépôt ; son bundle existant reste en ligne jusqu’à sa mise à jour, hors dépôt.',
          'Build Vite à entrée unique, `dist/` réduit à l’application, mode `--web` non remplacé : les invariants de sécurité sont vérifiés par défaut.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**136 tests**, `eslint .`, `release-check --i18n --strict` (contrôle « Bundle application »), build Vite, fumée Electron avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.19.2',
    date: '12 décembre 2026',
    title: 'Traductions : couverture complète de l’interface',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          '**Vingt libellés restaient en français** en anglais, espagnol et allemand : les chaînes composées par interpolation (`5 parois min.`, `4 périmètres et 35% Gyroïde`, `Jeu 0,25 mm`, `PETG • 4 parois • 0,16–0,20 mm`, `Kit multi-pièces`, `Coupe longitudinale 360° + N goupilles…`, « Les 2 moitiés reposent à plat… ») passent désormais par `t()` avec des paramètres `{n}`, `{infill}`, `{clear}` et `{mat}`.',
          '**Modèles « kit » sans traduction** : titre, sous-titre, consigne, description de découpe et `supports` de *Jambes / auto-massage* et *Bas du dos / par un proche* rejoignent les dictionnaires ; le texte des supports fuyait jusque dans les métadonnées `.3MF`.',
          '**Typographie** : badge de cotes traduit (`W × D × H`, `An × F × Al`, `B × T × H`), deux-points sans espace française dans `Current version:`, `Versión actual:` et `Aktuelle Version:`, guillemets espagnols resserrés, apostrophe typographique du conseil slicer alignée sur les dictionnaires.',
          '**Dictionnaires** : clé `0,20 mm (buse 0,4 mm)` déclarée deux fois dans les trois fichiers — la seconde écrasait la première, et la variante espagnole « boquilla de 0,4 mm » était perdue.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Sonde Electron sur `dist/app/index.html` : cinq zones × deux modes, matières de tambour, unités, `<details>` et modales, langue forcée en EN/ES/DE — aucune chaîne française restante hors historique (laissé en français par décision).',
          '**136 tests** dont deux nouveaux (clé déclarée deux fois, couverture des libellés de `src/data/zones.js`), `eslint .`, `release-check --web --i18n --strict`, build Vite rejoué.',
        ],
      },
    ],
  },
  {
    version: '3.19.1',
    date: '11 décembre 2026',
    title: 'Bouton de don activé (Ko-fi)',
    sections: [
      {
        heading: 'Nouveau',
        items: [
          '**Soutenir le projet** : le bouton d’en-tête, la carte « Soutenir le projet » et la modal sont désormais visibles, reliés à **https://ko-fi.com/hollowcompassdev**. Le paiement se fait chez Ko-fi, hors application : aucun SDK, aucun cookie, aucune donnée collectée ici.',
          'Le libellé de la modal passe à « Soutenir via Ko-fi » et le texte à « Le paiement se fait sur Ko-fi » ; `release-check --web` autorise explicitement les liens `ko-fi.com` (comme PayPal, Liberapay et Stripe) sans les compter comme dépendances réseau.',
        ],
      },
      {
        heading: 'Décidé',
        items: [
          'Backlog : **B5 clos** (URL de don fournie) ; **B6** (HSTS), **B9** (`security.txt`) et **B10** (recette Firefox/Safari) **retirés** du suivi.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**134 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.19.0',
    date: '11 décembre 2026',
    title: 'Rouleau lombaire partenaire : contact TPU ou rigide',
    sections: [
      {
        heading: 'Nouveau',
        items: [
          '**Bas du dos / par un proche** : les points d’appui se choisissent dans « Options de fabrication », comme pour *Jambes / auto-massage*. **Monobloc** garde le tambour PETG (alésage 0,35 mm de jeu) ; **TPU** imprime le même tambour en 95A (jeu 0,25 mm). Même forme, même axe, même nombre de pièces : seule la matière du tambour change.',
          'Le choix est persisté dans `settings/settings.json` et suit l’export : **4 unités dans les deux cas**, tambour étiqueté « Tambour rigide » ou « Tambour TPU », fiche d’usage listant PETG seul ou PETG + TPU 95A.',
        ],
      },
      {
        heading: 'Décidé',
        items: [
          'La décision de la 3.18.0 (« tambour rigide seulement ») est révisée pour le contact : le tambour TPU est utile sur un dos sensible et il ne change ni la forme ni le nombre de pièces. Les **roulements 6901 restent hors périmètre** : la bague métal ne suit pas le gabarit anatomique.',
          'La validation d’impression reste **partielle** : seul le kit rigide a été imprimé, l’option TPU n’a pas été essayée.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**134 tests** : deux empreintes (`lumbar/partner/rigid`, `lumbar/partner/tpu`) et un nouveau `tests/lumbar-kit.test.js` qui vérifie l’axe du tambour, sa place entre les paliers et le jeu avec les bras — c’est la régression trouvée à l’écran en 3.18.0 (tambour monté debout). Réglages persistés couverts par `settings.test.js`.',
        ],
      },
    ],
  },
  {
    version: '3.18.0',
    date: '11 décembre 2026',
    title: 'Bas du dos / par un proche : le rouleau Peanut à cadre bi-poignée',
    sections: [
      {
        heading: 'Nouveau',
        items: [
          '**Bas du dos / par un proche** : la lame ailée bi-manuelle cède la place à un **rouleau Peanut à cadre bi-poignée**. Même empreinte de contact que la version autonome — gorge rachidienne Ø 28,1 mm, lobes Ø 72,7 mm, cannelures et facettes — mais roulante et tenue à deux mains : le tambour tourne libre sur un axe traversant, entre deux paliers.',
          '**Kit 4 pièces, 100 % PETG, 0 support** : cadre (132 × 199 × 108 mm), tambour (Ø 73,6 × 140,4 mm, alésage Ø 12,7 mm), axe (Ø 12 mm × 197 mm, tête Ø 16 mm) et capuchon moleté. L’assemblage ne demande ni colle ni outil : l’axe traverse les deux paliers, le capuchon se visse à la main.',
          '**Statut d’impression** : le kit a été **imprimé en matériau rigide à l’échelle 100 %**. Le confort en binôme et les jeux sur la durée restent à valider — la pastille du modèle passe à « partiel », avec la note correspondante dans la fiche d’usage et les métadonnées `.3MF`.',
        ],
      },
      {
        heading: 'Décidé',
        items: [
          'Un kit n’est plus une pièce coupée en deux : `getEffectiveSplitKind()` renvoie `none` pour les kits, et **`isKitModel()`** (`src/data/zones.js`) remplace les huit tests `legs && self` dispersés dans `src/app.js`. La mention de découpe du kit est portée par les données (`kitSplitDesc`), plus par une chaîne en dur.',
          'La fiche d’usage, le `.ZIP` et le `.3MF` ne peuvent plus annoncer « corps dur + TPU vissé » sur un kit : `isScrewed` est neutralisé pour les kits dans les trois chemins d’export.',
          'Le tambour reste **rigide** : pas d’option TPU ni de roulements 6901 sur ce modèle, comme validé à l’impression.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**131 tests** : empreinte `lumbar/partner` recalculée, maillages fermés (0 arête ouverte, 0 non-manifold, 0 dégénéré) et assemblage vissé rejoué sur la variante. `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu.',
        ],
      },
    ],
  },
  {
    version: '3.17.2',
    date: '3 décembre 2026',
    title: 'Vue éclatée des jambes : le capuchon d’axe se détache',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          '**Vue éclatée, Jambes / auto-massage** : l’axe glissait de 81 mm vers +Z et son capuchon de 86,4 mm dans le même sens. Le capuchon restait posé sur le filetage : les deux pièces paraissaient n’en faire qu’une. Le capuchon s’écarte maintenant de 103,5 mm, soit **14,6 mm au-delà** du bout de l’axe.',
          '**Recette** : `tests/legs-exploded.test.js` vérifie, dans les trois combinaisons (TPU, rigide, roulements), que le capuchon se trouve au moins 9 mm après l’extrémité de l’axe une fois la vue éclatée active.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**131 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.17.1',
    date: '3 décembre 2026',
    title: 'Poignée fixe et verticale : B34 écartée',
    sections: [
      {
        heading: 'Décidé',
        items: [
          '**Poignée articulée à trois positions (B34) écartée.** Les maquettes 3D comparées montrent qu’une articulation ajoute des zones de rupture au raccord le plus sollicité de la pièce : joues de 6 mm chargées en travers des couches, alésage de pivot qui s’ovalise, denture de 0,9 mm qui fluage sous le couple, et 30 mm de bras de levier en plus.',
          'Le cintre monobloc (0/15/30° comme paramètre d’impression) supprimait ces risques, mais imposait de réimprimer le cadre pour changer d’angle.',
          '**La poignée reste fixe et verticale**, telle que livrée : aucun modèle, réglage ni pièce ne change.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.17.0',
    date: '3 décembre 2026',
    title: 'Dix variantes retravaillées : appuis, prises et cotes',
    sections: [
      {
        heading: 'Modifié',
        items: [
          '**Nuque / auto-massage** : cuvette occipitale portée de 4 à 10 mm de creux, piliers rehaussés de 12 mm avec anneau de rehausse sous l’embout TPU. Le monobloc reste interdit.',
          '**Nuque / par un proche** : manche allongé de 27 mm, embouts agrandis d’environ 9 %, butée de profondeur à 25 mm de la pointe.',
          '**Épaules / auto-massage** : crochet allongé, ouverture interne de 58 à 79 mm.',
          '**Épaules / par un proche** : dôme palmaire agrandi (sommet +7 mm), collerette élargie et bord de calotte relevé.',
          '**Lombaires / auto-massage** : lobes élargis (rayon +8 %), collerettes à six méplats.',
          '**Lombaires / par un proche** : lame allongée de 16 mm, bord droit épaissi de 3 mm.',
          '**Plante / auto-massage** : collerettes portées de Ø 71 à Ø 84 mm, secteur à picots de 1 mm sur l’arche.',
          '**Plante / par un proche** : talon agrandi (Ø 35 → 40 mm), manche allongé de 12 mm, collerette de garde.',
          '**Jambes / auto-massage** : tambour barillet de Ø 44 à 70 mm selon l’intensité, 12 cannelures ; sous-titres corrigés.',
          '**Jambes / par un proche** : têtes différenciées, une large et une étroite.',
          '**Recette** : les 12 empreintes de `tests/variant-smoke.test.js` sont recalées sur la nouvelle géométrie.',
          'Aucun changement d’interface, d’export ni de licence.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.16.3',
    date: '3 décembre 2026',
    title: 'Filet de tests : pipelines, dispatch et parité',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**17 tests** couvrent désormais les assembleurs `.3MF` / `.ZIP` (nom, découpe, licence, refus d’un maillage ouvert, propagation des erreurs), le dispatcher `data-action` (résolution, typage des arguments, blocage des exports sans les trois engagements), la **parité exacte** des dictionnaires EN/ES/DE (mêmes clés, valeurs non vides, mêmes jetons de substitution) et l’alignement `CHANGELOG.md` ↔ `src/changelog.js` (versions, ordre, dates).',
          '`UI_ACTIONS`, `runUiAction`, `coerceUiArg` et `isSafetyValid` sont exportés **pour les tests** : aucun comportement de l’application ne change.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**128 tests**, `release-check --web --i18n --strict`, fumée du bundle avec aperçu rendu, puis `--release` après packaging.',
        ],
      },
    ],
  },
  {
    version: '3.16.2',
    date: '3 décembre 2026',
    title: 'Contraste des textes en mode jour et nuit',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          '**Thème jour, fiche `.STL` séparée** : la carte `#bimaterial-specs-box` reste sombre dans les deux thèmes, mais le remap global des classes `text-brand-*` repeignait son libellé en graphite sur fond graphite (**1,49:1**). Une exception limitée aux surfaces volontairement sombres (`#bimaterial-specs-box`, `.export-action-dock`) restaure **8,15:1**.',
          '**Thème nuit, jeu de filetage** : `#val-clearance` et « Taraudage femelle » en `clay-400` sur la carte sombre tombaient à **4,03:1**. Un pas `--color-clay-300` (#f0a189) est ajouté et utilisé en `dark:` ; les deux textes passent à **5,75:1**, et le libellé d\'étape « Standard (0,25) » suit (9,64:1).',
        ],
      },
    ],
  },
  {
    version: '3.16.1',
    date: '3 décembre 2026',
    title: 'Coches arrondies et libellés traduits',
    sections: [
      {
        heading: 'Modifié',
        items: [
          '**Coches des engagements** : les trois cases de Mentions & Sécurité sont dessinées par l\'application (un `input` natif ignore `border-radius`) — boîte de 18 px à coins arrondis, coche blanche sur fond brand, transition de 140 ms, contrastes clair/sombre et anneau `:focus-visible` conservés.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          '**Traductions complétées** : 21 libellés statiques manquaient dans EN/ES/DE (« Options de fabrication », « Roulements à billes », « Info .STL : », « Notes de version », les aria-labels « Configuration du modèle », « Sécurité et export », « Graphite »…). Le badge « Tambour monobloc » / « Tambour TPU » ne passait pas par `t()` ; il est désormais traduit. Les trois dictionnaires restent alignés à 449 clés.',
          '**Encodage** : un libellé de `app/index.html` (« Objets séparés — à organiser dans le slicer ») et un commentaire de `app.js` avaient perdu leurs accents au profit de `?`.',
        ],
      },
    ],
  },
  {
    version: '3.16.0',
    date: '3 décembre 2026',
    title: 'Interface : sélection annoncée, focus et préférences retrouvées',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**Retour d\'export** : un bandeau `#activity-status` (région live) s\'affiche pendant la génération d\'un `.STL`, `.ZIP` ou `.3MF`, et le viewport porte `aria-busy` pendant une reconstruction. Un second clic pendant un export ne lance pas un téléchargement en double.',
          '**Préférences retrouvées** : langue, unités, affichage des cotes et vue éclatée sont écrits dans `settings/settings.json` et restaurés au lancement ; la vue éclatée est recalée quand la variante ne la permet pas.',
        ],
      },
      {
        heading: 'Modifié',
        items: [
          '**Focus clavier** : anneau `:focus-visible` cohérent en clair et en sombre, rentré dans les panneaux défilants pour ne pas être coupé.',
          '**Sélections annoncées** : `aria-pressed` sur les zones et les modes ; onglets Studio / À propos en `tablist` / `tab` / `tabpanel` avec `aria-selected` et un `tabindex` mobile.',
          '**Cibles tactiles** : zones et pastilles de filament portent une cible de 40 px de haut (30 px de large pour les pastilles, sinon elles se recouvrent).',
          '**Fenêtre basse** : sous 820 px de haut, la page reprend le défilement au lieu d\'empiler deux zones défilantes ; la cinquième zone est centrée.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          '**Langue** : plus de retour silencieux à la langue du navigateur quand `localStorage` refuse l\'écriture ; le choix s\'applique dans la session et le rechargement n\'a lieu que si la préférence est relue. La page de présentation applique la langue malgré un stockage indisponible.',
          '**Aperçu WebGL refusé** : rotation auto, recentrage, cotes, agrandissement et vue éclatée sont désactivés avec un titre explicite au lieu de rester actifs sans effet.',
          '**Contrats DOM** : `val-intensity` / `val-scale`, jamais présents dans le HTML, sont retirés de `STEP_CONFIG`.',
          '**Présentation** : la promesse « sans support sur la plupart des variantes » est nuancée ; les réglages de tranchage sont rappelés, pas appliqués automatiquement.',
        ],
      },
    ],
  },
  {
    version: '3.15.0',
    date: '3 décembre 2026',
    title: 'Statut de validation et fiche d’usage',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**Statut d’impression par variante** : une pastille dans la barre du viewport et une métadonnée `PrintValidation` dans le `.3MF` indiquent ce qui a réellement été imprimé et essayé. Jambes / auto-massage : testé en monobloc rigide ; TPU, roulements 6901 et mode « par un proche » restent à valider. Les autres variantes sont annoncées « non testées ».',
          '**Fiche d’usage dans les exports** : le `LISEZMOI` du `.ZIP` porte désormais le statut d’impression, les achats externes (roulements 6901 si l’option est active), le mode d’emploi de la variante et le rappel d’écoute du corps.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          '**Réglages desktop perdus** : `legsContact`, `legsBearings` et `padPockets` sont maintenant écrits dans `settings/settings.json` ; ils étaient oubliés par `sanitizeSettings` et revenaient aux défauts à chaque lancement.',
          '**Présentation** : la statistique annonçait « 6 zones » alors que le catalogue en compte 5 (et « Six areas » en anglais).',
          '**Jambes / auto-massage** : libellés, mode d’emploi et estimation (205 g / 310 min) étaient recopiés dans `app.js` en plus de `zones.js` ; ils n’ont plus qu’une source.',
          'Clés persistées mortes retirées (`texture`, `splitMode`) ; branche de densité `ABS` inatteignable supprimée et exposant d’estimation documenté.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**110 tests** (dont l’archive 3MF/ZIP réelle, le câblage des actions UI et le verrou des trois engagements), `release-check --web --i18n --strict` **26/26**, fumée du bundle avec aperçu rendu.',
        ],
      },
    ],
  },
  {
    version: '3.14.0',
    date: '1er décembre 2026',
    title: 'Moules et transport retirés',
    sections: [
      {
        heading: 'Retiré',
        items: [
          '**Moules de rangement retirés** : le module de calcul des deux moitiés, la clé de liaison, l’archive ZIP dédiée et le bouton d’export disparaissent. Le moule ne pouvait être ni refermé ni porté — la rainure de liaison, parallèle au plan de joint, n’empêchait que le glissement latéral.',
          '**Aperçu du moule retiré** : le bouton *Moule* de la barre d’affichage, son groupe séparé et sa mise en cache par variante sont supprimés. Le viewport et le cadrage reviennent au seul groupe d’outils.',
          'Entrées de traduction du moule retirées des trois dictionnaires.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests**, `release-check` vert, exports d’outils inchangés.',
        ],
      },
    ],
  },
  {
    version: '3.13.0',
    date: '1er décembre 2026',
    title: 'Aperçu du moule dans la vue 3D',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**Bouton Moule** dans la barre d’affichage : pose la moitié basse du moule **à côté** de la pièce, même plan de pose, et recadre la caméra sur l’ensemble.',
          'Le moule est rendu dans un **groupe séparé** : les exports d’outils (`.STL`, `.ZIP`, `.3MF`) sont inchangés. Géométrie mise en cache par variante, invalidée dès qu’un réglage change.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'L’aperçu arrivait **18 fois trop grand** — le moule est calculé en millimètres, la scène travaille en unités de 18 mm au gabarit 100 % — et la caméra se retrouvait dans sa cavité. Les positions sont désormais remises à l’échelle de la scène.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**106 tests**, `release-check` **15/15**, fumée du bundle avec aperçu rendu.',
        ],
      },
    ],
  },
  {
    version: '3.12.0',
    date: '1er décembre 2026',
    title: 'Liaison entre moules : rainure et clé séparée',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**Rainure en queue d’aronde** sur les deux joues longues des deux moitiés — 2,4 mm de profondeur, 4 mm de haut, 0,6 mm de rentrée, à 3 mm du dos plat, ouverte aux deux bouts. Les moules de bord gardent leurs joues nues.',
          '**Clé de liaison séparée** (60 mm, 1,1 g, section en os de chien) : une par jonction, glissée dans les rainures de deux moules voisins. Elle est livrée dans l’archive du moule, qui contient désormais trois `.STL`.',
          'Masse totale des vingt moitiés : **1 973 g**, de 48 à 349 g par moitié.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Le maillage des joues rainurées laissait 48 arêtes ouvertes : la rive de la rainure est maintenant subdivisée aux mêmes stations sur la joue longue et sur la joue d’extrémité, et les sommets confondus sont soudés **avant** le calcul d’orientation — `fixWinding` traitait sinon la joue d’extrémité comme un composant séparé. **20 moitiés fermées et manifold, 0 arête ouverte.**',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**106 tests**, dont 9 sur le moule : archive relue et revalidée, cotes de la clé contrôlées contre celles de la rainure.',
        ],
      },
    ],
  },
  {
    version: '3.11.0',
    date: '1er décembre 2026',
    title: 'Moule de rangement : deux moitiés calculées, archive séparée',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          '**Moule de rangement** : un bouton dédié dans le dock d’export produit une archive de deux `.STL` — la moitié basse (cavité du dessous de l’outil), la moitié haute (cavité du dessus). Bloc plein, forme soustraite, coupe à mi-hauteur, marge 4 mm, jeu 0,3 mm, paroi 0,8 mm, maillage 0,8 mm, champ de hauteur lissé.',
          'Les deux moitiés sont **différentes**, et c’est mesuré : imprimer deux fois la même ne referme pas le moule — le dessus de l’outil traverse la copie retournée sur 8 variantes sur 10, jusqu’à 124 mm. La cavité ne mord jamais sur l’outil : `intrusion = 0` sur les dix variantes.',
          'Chaque moitié sort **fermée et manifold** du validateur du projet (1e-5 mm) ; masse indicative dans le LISEZMOI de l’archive, de 46 g à 347 g par moitié.',
        ],
      },
      {
        heading: 'Licence',
        items: [
          '**Les modèles générés passent de CC BY-NC-SA 4.0 à CC BY 4.0** : attribution seule, usage commercial désormais autorisé, partage sans obligation de même licence. Le module de licence, la modale, l’en-tête `.STL`, l’archive `.ZIP`, le `.3MF`, la landing et la documentation lisent tous la même source.',
          'La licence reste **non exclusive** : l’auteur conserve le droit de commercialiser les modèles et les impressions, comme n’importe quel utilisateur de la licence. Le code de l’application reste sous MIT, hors du périmètre de cette licence.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**104 tests** (7 nouveaux sur le module de moule et l’archive `.STL`).',
        ],
      },
    ],
  },
  {
    version: '3.10.1',
    date: '1er décembre 2026',
    title: 'Mode jour : boutons STL et badges d’étape lisibles',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          'Le bouton **Télécharger le fichier .STL** (modale des paramètres d’impression) redevenait blanc sur blanc en mode jour : la règle de recolor des fonds de marque attrapait les variantes `dark:bg-brand-*`, pourtant inactives de jour, et repeignait le bouton en clair sous un texte blanc. Il garde son fond graphite — **1,2:1 → 17,8:1**.',
          'Les **badges d’étape** (1, 2, 3, 5) passent de `#a94f3b` à `#a34a36` sur leur pastille `#f2e3dd` : **4,34:1 → 4,68:1**, au-dessus du seuil AA de 4,5:1 pour 12 px gras.',
        ],
      },
      {
        heading: 'Documentation',
        items: [
          '**Licence du code consignée** : MIT (`LICENSE`), en remplacement du freeware explicite de la v3.5.2.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --release --web --i18n --strict` **29/29**.',
          'Audit de contraste Electron sur le bundle réel — **14 états × 2 thèmes** (5 zones, self/proche, monobloc/vissé, vue Concept, 5 modales) : **0 échec**, minimum 4,68:1 de jour et 4,73:1 de nuit.',
          'Fumée du bundle : aperçu rendu (157 × 58 × 93 mm).',
        ],
      },
    ],
  },
  {
    version: '3.10.0',
    date: '1er décembre 2026',
    title: 'Récapitulatif de sortie dans le dock d’export',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Le bloc d’export affiche en permanence ce que le fichier va contenir : **nombre de pièces**, assemblage (« 2 moitiés à coller »), matières et estimation, sur deux lignes sous les boutons.',
          'Le nombre vient des **unités réellement exportées** : un modèle coupé annonce ses deux moitiés **et** les goupilles qui les alignent, jamais un total incomplet.',
          'La ligne est annoncée aux lecteurs d’écran (`aria-live`) et **différée de 120 ms** après chaque reconstruction, pour ne pas doubler le coût du rendu.',
        ],
      },
      {
        heading: 'Ajouté',
        items: [
          '**Trois traductions** (EN/ES/DE) : « 1 pièce », « {n} pièces », « 2 moitiés à coller ».',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --release --web --i18n --strict` **29/29**.',
          'Les **10 variantes** zone × mode ont été balayées dans le bundle : de 3 à 8 pièces, « 2 moitiés à coller » présent sur les 8 modèles coupés, absent du berceau autonome et du kit jambes.',
        ],
      },
    ],
  },
  {
    version: '3.9.4',
    date: '1er décembre 2026',
    title: 'Mentions lisibles et colonnes rééquilibrées',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Les **mentions & sécurité** passent de 10,5 px à **15 px** avec un interligne de 1,5 : les trois engagements se lisent d’un trait avant l’export.',
          'Nouvelle **échelle de lecture** : marque 24 px, titres de section 18 px, libellés 15 px, texte secondaire 14 px, légendes 12 px. **Plus aucun texte sous 12 px**, modales comprises.',
          '**Colonnes rééquilibrées** dès 1600 px : 360 px pour la configuration, l’aperçu au centre, 480 px pour la sécurité et les exports, gouttière de 16 px.',
          'Les valeurs d’impression (matériau, remplissage, parois, estimation) passent en **13 px monospace** pour se distinguer des libellés.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Les modales — choix du slicer, paramètres .STL, notes de version, licence, soutien — n’ont plus de textes à 10 ou 11 px.',
          'Le sous-titre du modèle et les libellés de curseurs suivent la même échelle que le reste de l’interface.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --release --web --i18n --strict` **29/29**.',
          'Mesures à **1920×1080** : colonnes 360 / 981 / 480, aucun défilement de page, exports entièrement visibles, aperçu 3D de 714 px, aucun texte sous 12 px. Contrôlé aussi à 1440, 1366, 1024 et 768 px.',
        ],
      },
    ],
  },
  {
    version: '3.9.3',
    date: '1er décembre 2026',
    title: 'Échelle d’interface et précautions en flux',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Une **échelle unique** agrandit texte, espacements, icônes et contrôles avec la fenêtre : 1× jusqu’à 1440 px, 1,5× dès 2040 px. En **1920×1080**, le plus petit texte passe à **14 px**, les boutons de zone à **50 px** et les exports à **69 px**.',
          'La coque occupe la hauteur de la fenêtre en **trois rangées** au-delà de 1120 px : en-tête, espace de travail, précautions. Ouvrir le panneau **réduit la rangée de travail** d’environ 150 px au lieu de la recouvrir ; sous 1120 px, le panneau reste dans le flux de la page.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Plus de superposition du panneau de précautions avec l’aperçu ou les rails.',
          'Les barres de défilement latérales n’apparaissent que si l’ouverture du panneau réduit la hauteur disponible.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --web --i18n --strict` **26/26**.',
          'Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : aucun débordement horizontal, aucun texte coupé ; à 1280 et 1440, ajustement inchangé sans défilement.',
        ],
      },
    ],
  },
  {
    version: '3.9.2',
    date: '1er décembre 2026',
    title: 'Texte fluide et précautions toujours visibles',
    sections: [
      {
        heading: 'Changé',
        items: [
          'L’**échelle typographique suit la largeur** : nulle jusqu’à 1440 px, +6 px à 1920 px, plafonnée ensuite. À 1920×1080 le plus petit texte passe de 10 à 16 px, les titres restent à 24 px. L’échelle porte sur le texte seul — l’espacement Tailwind reste en `rem` et n’enfle pas.',
          '« Précautions importantes & Limites d’usage » devient une **barre fixée en bas** de la fenêtre, repliée par défaut ; ouverte, elle s’étend vers le haut et défile dans son panneau (48 % de la hauteur au plus).',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Le pied de page ne déborde plus sous la fenêtre quand il est ouvert.',
          'Réserve de 60 px sous 1120 px pour que la barre ne masque pas les derniers contrôles.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --web --i18n --strict` **26/26**.',
          'Mesures à 1024×700, 1280×800, 1440×900, 1920×1080 et 2560×1440 : aucun débordement horizontal ; aucun texte coupé à 1440×900 et 1280×800 ; barre repliée à 8 px du bord, sans recouvrement avec les exports même page défilée au bas.',
        ],
      },
    ],
  },
  {
    version: '3.9.1',
    date: '1er décembre 2026',
    title: 'Mise en page adaptative : plus de texte coupé',
    sections: [
      {
        heading: 'Changé',
        items: [
          'À partir de **1120 px**, la hauteur de l’écran est respectée : plus de défilement interne dans le rail de configuration ni dans la colonne de confirmation, et **plus aucun texte coupé** à 1440×900 comme à 1280×800. Les engagements et les exports restent visibles.',
          'En dessous de 1120 px, la page devient le **seul défilement** ; sous 900 px les colonnes s’empilent et l’en-tête se replie sans débordement horizontal.',
          'Guide d’usage, options de fabrication, détails d’impression et précautions passent en **sections repliables** ; la barre « Précautions importantes & Limites d’usage » reste accessible en bas de page.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Contraste des libellés `Info .STL` et « Réglages enregistrés » dans la carte d’export, en thème clair.',
          'Le panneau « Impression séparée » reste déplié par défaut quand les embouts vissés sont actifs.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --web --i18n --strict` **26/26**.',
          'Mesures à 1440×900, 1280×800, 1100×800, 1024×700, 900×800, 760×900 et 390×844 : aucun débordement horizontal, aucun défilement interne au-dessus de 1120 px.',
          'Contraste : **99 nœuds** par thème avec les sections ouvertes, aucune paire sous 4,5:1.',
        ],
      },
    ],
  },
  {
    version: '3.9.0',
    date: '1er décembre 2026',
    title: 'Interface atelier : trois colonnes, graphite et terre cuite',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Studio réorganisé en **trois colonnes** : définir (zones, mode, forme), inspecter (aperçu 3D), confirmer (mentions & sécurité, export). Les trois engagements et les boutons d’export restent visibles sans défiler.',
          'Palette : le vert sauge laisse place à des **neutres graphite** et à un accent **terre cuite** réservé aux appuis TPU. L’ambre reste seul sur la sécurité, les limites d’usage et le verrou d’export ; les thèmes clair et sombre suivent.',
          'Couleur de filament par défaut passée au **graphite** ; l’ancienne valeur sauge est migrée à la lecture des réglages enregistrés.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          '**Contraste** : valeurs de la carte d’export, étiquette de format `.STL / .3MF`, titres du changelog, pastille « Kit multi-pièces », cercle d’étape, sous-titre du modèle et carte « Comment utiliser l’objet » ramenés au-dessus de **4,5:1** dans les deux thèmes.',
          '**Aperçu 3D** : la pastille de mode ne recouvre plus le bouton « Cotes » ; la légende TPU masque l’aide au geste au lieu d’être tronquée.',
          'Les boutons d’export **verrouillés** retrouvent un état visuellement distinct des boutons actifs.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; `release-check --web --i18n --strict` **26/26**, dont la fumée du bundle Electron.',
          'Audit de contraste WCAG 2.1 : **877 nœuds de texte par thème**, aucune paire sous 4,5:1 (3:1 pour le grand texte).',
          'Contrat DOM préservé : **126 IDs** et attributs `data-action` inchangés.',
        ],
      },
    ],
  },
  {
    version: '3.8.3',
    date: '30 novembre 2026',
    title: 'Licences tierces : police Inter et composants documentés',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          'Fichier **`THIRD_PARTY.md`** : bibliothèques embarquées (three.js, Electron, Vite, Tailwind CSS) et police **Inter**, avec licence, titulaire et source.',
          'Texte **OFL 1.1** de la police Inter (`public/fonts/OFL.txt`), livré dans `resources/` de l’application, à la racine de `release/` et dans le bundle web (`dist/fonts/OFL.txt`).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`release-check` exige désormais `THIRD_PARTY.md` et `OFL.txt` à la racine de `release/`.',
          '**97 tests** ; `release-check --release --web --i18n --strict` et fumée Electron.',
        ],
      },
    ],
  },
  {
    version: '3.8.2',
    date: '30 novembre 2026',
    title: 'Axe des jambes : tête à fond plat',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          'Axe : la tête démarrait par un **amorçage en entonnoir** (r 0,1 → 0,444 sur 0,5 mm). Toute la collerette se retrouvait en surplomb au-dessus du plateau alors que la pièce ne reposait que sur un plot de Ø3,6 mm. La tête est maintenant **plate dès la première couche** (Ø16).',
        ],
      },
      {
        heading: 'Vérifications',
        items: ['**97 tests** ; surplomb mesuré sur l’axe exporté : **0 mm²** au-delà de 45° hors plan de pose.'],
      },
    ],
  },
  {
    version: '3.8.1',
    date: '30 novembre 2026',
    title: 'Cadre jambes : posé sur le plateau, alésages débouchants',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          'Cadre jambes : les calottes d’extrémité n’étaient pas rabattues sur le plan de pose ; le point le plus bas descendait **1,8 mm sous le fond plat**, qui flottait donc au-dessus du plateau. Tout le dessous devenait un surplomb continu (zone bleue du slicer).',
          'Traverse et bras passent en **section à parois verticales** (`flatBedY`) : fond plat, flancs droits, chanfrein 3 mm, sommet arrondi — plus de cercle rogné dont les flancs s’évasent. Bras ramenés à hauteur constante.',
          'Paliers : le bras finissait sur l’axe du tambour et sa matière remplissait l’alésage. Un **tourillon foré** prend le relais : contour identique à la section du bras (même fond, même sommet, même largeur), alésage **Ø12,4 débouchant** sur toute l’épaisseur.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**97 tests** ; nouveau contrôle « aucune matière dans le volume libre de l’alésage ».',
          'Surplomb mesuré sur le STL exporté : **75 mm²** au-delà de 45° sur 132 × 152 × 108 mm.',
        ],
      },
    ],
  },
  {
    version: '3.8.0',
    date: '30 novembre 2026',
    title: 'Cinq zones : avant-bras retiré, cadre à fond plat',
    sections: [
      {
        heading: 'Retiré',
        items: [
          'Zone **Avant-bras & Poignets** retirée (auto-massage peu utile, option 3) : **5 zones × 2 modes, 10 variantes**. La présentation, le catalogue et les tests suivent.',
        ],
      },
      {
        heading: 'Changé',
        items: [
          'Jambes : libellés **« Monobloc »** et **« TPU »** (sans « rigide » ni « souple »).',
          'Cadre à **fond plat** (D-section) : bras, traverse et paliers posés à plat ; le remplissage de surplomb du slicer disparaît. Le pied de poignée reste un cône à 42°.',
        ],
      },
      {
        heading: 'Vérifications',
        items: ['**96 tests** ; `release-check --web --i18n --strict` et fumée Electron.'],
      },
    ],
  },
  {
    version: '3.7.1',
    date: '30 novembre 2026',
    title: 'Jambes : Monobloc en premier, poignée auto-portante',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Points d\'appui du modèle jambes : **« Monobloc (rigide) » en premier et par défaut**, **« TPU souple » en second**, comme les autres zones.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Pied de poignée : le disque en surplomb au-dessus de la traverse (r 0,55 → 0,98) est remplacé par un **cône à 42°**. Le cadre s\'imprime sans support ; les zones bleues du slicer sur les bras sont du **remplissage de surplomb interne**, pas du support.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**100 tests** ; `release-check --web --i18n --strict` et fumée Electron.',
        ],
      },
    ],
  },
  {
    version: '3.7.0',
    date: '30 novembre 2026',
    title: 'Modèles et options : retrait du pré-slicer',
    sections: [
      {
        heading: 'Retiré',
        items: [
          'Taille du plateau, contrôle de débordement, rapport et badge d\'alerte, modal « Taille du plateau » : l\'application ne range plus les pièces et ne vérifie plus « ça rentre ».',
          'Placement des pièces dans l\'aperçu et le .3MF : les objets sont à l\'origine, le slicer les arrange. Le STL simple n\'est proposé que pour une seule pièce (plusieurs pièces → ZIP/3MF).',
          'Module `src/export/plate.js` et tests `plate.test.js` / `plate-preview.test.js`.',
        ],
      },
      {
        heading: 'Corrigé',
        items: [
          'Jambes / poignée pistolet : les bras du cadre traversaient les extrémités du tambour (rayon 0,55 vs demi-longueur 3,055). Bras et paliers écartés à ±3,78, axe allongé ; le tambour tourne sans traverser le cadre.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**100 tests** ; `release-check --web --i18n --strict` et fumée Electron ; audit final.',
        ],
      },
    ],
  },
  {
    version: '3.6.2',
    date: '30 novembre 2026',
    title: 'Points d\'appui : vocabulaire aligné sur les autres modèles',
    sections: [
      {
        heading: 'Changé',
        items: [
          'Jambes / auto-massage : le sélecteur reprend le vocabulaire des autres zones — section « Points d\'appui », boutons « TPU souple » / « Monobloc (rigide) », badge « Tambour TPU » / « Tambour rigide ». Le kit reste imprimé en 4 pièces ; aucune géométrie, cote ou export ne change.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**115 tests** ; `release-check --web --i18n --strict` et fumée Electron.',
        ],
      },
    ],
  },
  {
    version: '3.6.1',
    date: '30 novembre 2026',
    title: 'Vue éclatée : tambour à côté du cadre',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          'Vue éclatée du kit jambes : le tambour se translate **devant le cadre** (axe X) au lieu de monter au-dessus ; l\'axe et le capuchon restent sur leur sortie axiale (Z). Le montage se lit de côté, sans superposition.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**115 tests** au vert ; l\'export reste assemblé ; `release-check --web --i18n --strict` et fumée Electron.',
        ],
      },
    ],
  },
  {
    version: '3.6.0',
    date: '30 novembre 2026',
    title: 'Jambes : poignée pistolet, contact TPU ou rigide, roulements 6901',
    sections: [
      {
        heading: 'Ajouté',
        items: [
          'Jambes / auto-massage : le prototype **B (poignée pistolet)** est retenu ; le bâton A est retiré. Le tambour libre tourne sur un axe Ø 12, l\'autre main stabilise la jambe.',
          'Contact du tambour : **TPU souple** (jeu 0,25 mm) ou **rigide PETG/PLA** (jeu 0,35 mm), au choix et mémorisé.',
          '**Roulements à billes 6901** (12 × 24 × 6 mm) en option sur le tambour rigide : deux chambrages Ø 23,9 × 6,2 mm, sans pièce imprimée supplémentaire (roulements non imprimés).',
          'Vue **éclatée** par pièce pour le kit (cadre, tambour, axe, capuchon) ; l\'export reste assemblé.',
        ],
      },
      {
        heading: 'Changé',
        items: [
          'Le sélecteur A/B est supprimé : il ne reste que la poignée pistolet. L\'export nomme le cadre « Cadre pistolet » et le tambour « Tambour rigide (roulements) » le cas échéant.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '**115 tests** au vert : trois combinaisons jambes (TPU, rigide, rigide + roulements), chambrage mesuré, vue éclatée et export invariants.',
          '`release-check --web --i18n --strict` et fumée Electron ; `legs/partner` inchangée.',
        ],
      },
    ],
  },
  {
    version: '3.5.9',
    date: '30 novembre 2026',
    title: 'Repli d\'aperçu honnête et contrôle de fumée du bundle',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          'Le repli de l\'aperçu ne présente plus toute erreur comme un refus WebGL : une erreur de l\'application affiche « L\'aperçu n\'a pas pu démarrer ; les détails sont dans la console » au lieu d\'un message WebGL faux. C\'est ce message qui avait rendu la régression de la 3.5.7 difficile à identifier.',
          'Le panneau « Aperçu 3D indisponible » emploie un texte neutre ; la cause précise reste dans le message affiché. Traductions FR/EN/ES/DE à jour.',
        ],
      },
      {
        heading: 'Outillage',
        items: [
          'Nouveau contrôle de fumée (`scripts/smoke-bundle.cjs`) : le bundle est chargé dans Electron et échoue si l\'aperçu ne s\'affiche pas alors que WebGL est disponible, ou si une exception JavaScript survient. Intégré à `release-check`.',
        ],
      },
      {
        heading: 'Tests',
        items: ['**104** tests au vert ; contrôle de fumée validé par un échec provoqué.'],
      },
    ],
  },
  {
    version: '3.5.8',
    date: '30 novembre 2026',
    title: 'Aperçu 3D réparé (régression de la 3.5.7)',
    sections: [
      {
        heading: 'Corrigé',
        items: [
          '**L\'aperçu 3D est de nouveau affiché.** La 3.5.7 avait déplacé la déclaration du minuteur qui diffère le contrôle « le modèle rentre-t-il sur le plateau ? » dans un autre module que celui qui l\'utilise : au démarrage, cette référence non déclarée interrompait la construction de l\'aperçu, et le message « Aperçu 3D indisponible » s\'affichait même sur une machine où WebGL fonctionne. La déclaration est revenue à sa place ; **aucune cote, aucun maillage, aucun fichier exporté ne change**.',
          'Ombres de l\'aperçu alignées sur three r187 : le type d\'ombre demandé est `PCFShadowMap` (`PCFSoftShadowMap` n\'existe plus et déclenchait un avertissement à chaque démarrage). Le rendu des ombres est très légèrement moins doux, la géométrie et les exports sont identiques.',
        ],
      },
      {
        heading: 'Tests',
        items: ['**104** tests au vert.'],
      },
    ],
  },
  {
    version: '3.5.7',
    date: '29 novembre 2026',
    title: 'Entretien : code mort retiré, outillage Node 26',
    sections: [
      {
        heading: 'Rien ne change pour vous',
        items: [
          'Version d\'entretien : **aucune cote, aucun maillage, aucun fichier exporté ni libellé** ne change — la déduplication des bornes de triangles est vérifiée sur **24 combinaisons zone × mode × assemblage, 1 512 640 triangles** identiques sommet par sommet.',
        ],
      },
      {
        heading: 'Interne',
        items: [
          '14 imports jamais utilisés retirés (`app.js`, `geometry/variants.js`, `export/zip-pipeline.js`).',
          'Les bornes de triangles sont accumulées par une seule fonction (`export/units.js`) ; le slug de zone des archives est nommé (`zoneNameSlug`), distinct de `fileSlug()` qui traduit.',
          'Jeu de plateau 10 mm pris dans `DEFAULT_UNIT_GAP_MM` au lieu d\'être recopié.',
        ],
      },
      {
        heading: 'Outillage',
        items: [
          '`release-check` lit aussi le résumé de tests du lanceur `spec` (Node 26) ; `engines.node` = `>=26 <27`.',
          'Empreintes des 12 variantes recalées sous **Node 26.13.1** (3 sur 12) : V8 recalcule `Math.sin`/`Math.cos`, et l\'écart se reproduit sur un dépôt propre au commit précédent — ce n\'est pas une régression géométrique.',
        ],
      },
      {
        heading: 'Tests',
        items: ['**104** tests au vert.'],
      },
    ],
  },
  {
    version: '3.5.6',
    date: '29 novembre 2026',
    title: 'Intérieur : export sorti d\'app.js',
    sections: [
      {
        heading: 'Rien ne change pour vous',
        items: [
          'Version d\'entretien : **aucune cote, aucun maillage, aucun fichier exporté** ne change — 24 digestes d\'unités, 6 archives 3MF et 4 archives ZIP comparés avant/après.',
        ],
      },
      {
        heading: 'Interne',
        items: [
          'Collecte des pièces, contrôle de maillage et assemblage 3MF/ZIP sortis dans `src/export/` ; `app.js` : 3 535 → **3 232 lignes**.',
          'Seul le téléchargement reste dans l\'application.',
        ],
      },
      {
        heading: 'Tests',
        items: ['**104** tests au vert.'],
      },
    ],
  },
  {
    version: '3.5.5',
    date: '29 novembre 2026',
    title: 'Intérieur : app.js dégraissé',
    sections: [
      {
        heading: 'Rien ne change pour vous',
        items: [
          'Version d\'entretien : **aucune cote, aucun maillage, aucun fichier exporté ni libellé** ne change — c\'est vérifié par 127 empreintes avant/après.',
        ],
      },
      {
        heading: 'Interne',
        items: [
          'Les **12 variantes** sortent dans `src/geometry/variants.js`, indexées par `VARIANTS[\'zone/mode\']` ; `app.js` passe de 4 920 à **3 535 lignes**.',
          'Les builders sont purs : ni `state`, ni `document`, ni `window` — matériaux et outils arrivent par contexte.',
        ],
      },
      {
        heading: 'Tests',
        items: [
          '**101** tests au vert ; 12 états rendus en navigateur sans erreur console.',
        ],
      },
    ],
  },
  {
    version: '3.5.4',
    date: '29 novembre 2026',
    title: 'Pose plateau fidèle et app.js dégraissé',
    sections: [
      {
        heading: 'Correctif',
        items: [
          '**Pose « plateau » de l\'aperçu** : elle rangeait les pièces avec ses propres constantes (12,96 mm d\'écartement, rangées de 243 mm) au lieu du planificateur d\'export — jusqu\'à 237,5 mm de large pour 225 mm utiles. Elle appelle désormais `packUnitsOnPlate()` avec les options de l\'export : une seule règle pour l\'image et le fichier.',
        ],
      },
      {
        heading: 'Interne',
        items: [
          'Helper `addPart()` pour les 16 poses de pièce ; profils de pièces sortis dans `src/geometry/profiles.js` ; filetage mâle réuni dans `appendThreadedStudRings()`.',
          'Les 12 empreintes de variantes sont **identiques au bit près** : aucune géométrie, aucun export ne change.',
        ],
      },
      {
        heading: 'Tests',
        items: [
          '98 → **101** : contrôle de la pose plateau (aucun chevauchement, largeur utile respectée).',
        ],
      },
    ],
  },
  {
    version: '3.5.3',
    date: '29 novembre 2026',
    title: 'Export vissé réparé et modèle sans WebGL',
    sections: [
      {
        heading: 'Correctif',
        items: [
          '**Export en mode vissé** : trois combinaisons (Épaules / Auto-massage, Nuque / Par un proche, Avant-bras / Par un proche) portaient des triangles d\'aire nulle sur la face de joint des parties taraudées, ce qui **bloquait le téléchargement** `.STL` / `.3MF`. Les sommets confondus sont écartés de 0,002 mm dans le plan de la face : le plan de collage reste exact.',
          'Aucun autre changement de géométrie : les 12 variantes en monobloc gardent la même empreinte.',
        ],
      },
      {
        heading: 'Robustesse',
        items: [
          '**Sans WebGL, le modèle reste utilisable** : la scène logique, les matériaux et le groupe d\'outils sont créés avant le renderer. Si le contexte graphique est refusé, l\'aperçu est remplacé par un message et l\'export continue de fonctionner.',
          'Message d\'erreur corrigé : il invoquait une « connexion Internet » alors que three est embarqué ; il décrit désormais le contexte WebGL refusé.',
        ],
      },
      {
        heading: 'Tests',
        items: [
          'Nouvelle **recette des 12 variantes** (zone × mode) rejouant le vrai moteur sans navigateur, maillages fermés en monobloc comme en vissé, empreintes figées.',
          '74 → **98 tests**.',
        ],
      },
    ],
  },
  {
    version: '3.5.2',
    date: '29 novembre 2026',
    title: 'Licence freeware explicite',
    sections: [
      {
        heading: 'Licence',
        items: [
          'Le code de l\'application passe sous **licence freeware explicite** : usage gratuit (personnel et professionnel), exécutable officiel **redistribuable à l\'identique** avec son fichier de licence, **code source non licencié** (ni réutilisation, ni version modifiée, ni revente).',
          'Les **modèles générés** restent sous **CC BY-NC-SA 4.0** : la clause de non-commercialisation est inchangée.',
        ],
      },
      {
        heading: 'Documentation',
        items: [
          'README, architecture et état de session alignés sur le nouveau modèle ; le portfolio présente la même licence.',
          'Aucun changement de géométrie, d\'export ni d\'interface.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Tests : **74/74**. Contrôles `release-check` et `audit-final` verts.',
        ],
      },
    ],
  },
  {
    version: '3.5.1',
    date: '28 novembre 2026',
    title: 'Langue du navigateur et deux versions sur la présentation',
    sections: [
      {
        heading: 'Application',
        items: [
          'Au **premier lancement**, la langue suit celle du navigateur (`navigator.languages`) : français, anglais, espagnol ou allemand, avec repli français.',
          'Le choix de langue est désormais **partagé avec la présentation** (même clé de stockage) : choisir l\'anglais sur le site ouvre l\'application en anglais.',
        ],
      },
      {
        heading: 'Présentation',
        items: [
          'Nouvelle section **« Deux façons de l\'utiliser »** : dans le navigateur (rien à installer) ou application Windows portable (hors-ligne, Linux annoncé).',
          'Le téléchargement reste affiché « bientôt disponible » tant que l\'exécutable n\'est pas hébergé.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Tests : **74/74**, dont 6 tests sur la sélection de langue (navigateur, choix enregistré, repli).',
        ],
      },
    ],
  },
  {
    version: '3.5.0',
    date: '28 novembre 2026',
    title: 'Page de présentation et application déplacée sous /app/',
    sections: [
      {
        heading: 'Présentation',
        items: [
          'Nouvelle page d\'accueil à la racine du site : promesse, trois étapes, six zones, réglages d\'impression et rappels de sécurité — en **français, anglais, espagnol et allemand**.',
          'Le bouton principal ouvre l\'application ; le téléchargement Windows reste masqué tant que l\'exécutable n\'est pas hébergé.',
          'L\'application est désormais servie sous **`/app/`** (l\'exécutable Windows l\'ouvre directement, sans passer par la présentation).',
        ],
      },
      {
        heading: 'Recette',
        items: [
          'La recette LAN contrôle les deux pages ; `release-check --web` vérifie la CSP et l\'absence de gestionnaires inline sur chacune.',
          'Tests : **68/68** (dont l\'entrée Electron sous `dist/app/`).',
        ],
      },
    ],
  },
  {
    version: '3.4.0',
    date: '28 novembre 2026',
    title: 'Three.js 0.187 : rendu remis à niveau',
    sections: [
      {
        heading: 'Moteur 3D',
        items: [
          'La bibliothèque de rendu passe de **0.128 (2021) à 0.187** : gestion des couleurs sRGB et éclairage physique, au lieu des réglages historiques.',
          'Exposition de la scène recalibrée (1,08 → 4) pour conserver la luminosité des modèles ; thèmes clair et sombre vérifiés par captures avant/après.',
          'Les imports sont désormais nommés : le bundle ne conserve que les classes réellement utilisées.',
        ],
      },
      {
        heading: 'Bundle',
        items: [
          'Polices : seuls les **5 fichiers woff2 latin** sont livrés (270 → 118 Ko) ; les `.woff` de secours n\'étaient téléchargés par aucun navigateur ciblé.',
          'Bundle web : **1,26 → 1,12 Mo** brut (≈ 277 Ko compressés).',
        ],
      },
      {
        heading: 'Chaîne de build',
        items: [
          '**Vite 8** (Rolldown) et **Tailwind CSS 4** : build complet en ~1 s, thème déclaré dans `@theme`, variante sombre explicite, `autoprefixer` retiré.',
          'Rendu vérifié en thème clair et sombre après migration ; CSS 72 Ko bruts (11 Ko compressés).',
        ],
      },
      {
        heading: 'Documentation',
        items: [
          'Nouveau **runbook** (`docs/runbook.md`) : publication, vérification d\'une livraison, retour arrière, incidents typiques.',
          'Backlog mis à jour (dette technique soldée, budget bundle réévalué).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Tests : **67/67**. Build web et application portable contrôlés (CSP stricte, aucune erreur console).',
        ],
      },
    ],
  },
  {
    version: '3.3.0',
    date: '28 novembre 2026',
    title: 'Texture de surface retirée : lisse uniquement',
    sections: [
      {
        heading: 'Réglages',
        items: [
          'Le curseur **Texture de surface** et ses deux crans `Lisse` · `Texturée` sont **supprimés** : la texture imprimée n’était pas viable (rugosité au contact, temps d’impression, rendu irrégulier selon la buse).',
          'La géométrie est désormais **toujours lisse** : les ondulations de contact sont retirées du tube, des embouts TPU et des manchons. Les cannelures de préhension et la nervure dorsale sont conservées.',
          'Un ancien réglage `texture` enregistré est ignoré ; aucune autre modification des exports.',
        ],
      },
      {
        heading: 'Nettoyage',
        items: [
          'Clés de traduction mortes supprimées en anglais, espagnol et allemand.',
          'Test de non-régression `tests/texture-removed.test.js` : l’interface, l’état et la géométrie ne doivent plus exposer de texture.',
        ],
      },
    ],
  },
  {
    version: '3.2.0',
    date: '28 novembre 2026',
    title: 'Nuque : embouts TPU obligatoires et mode d’emploi adapté',
    sections: [
      {
        heading: 'Berceau sous-occipital',
        items: [
          'L’option **Monobloc est supprimée** pour `Nuque & Cervicales` / `Auto-massage` : ce modèle n’est généré qu’avec des **embouts TPU vissés**. Un appui rigide direct sur la nuque est mal toléré (vertiges, nausées) après le test d’impression.',
          'Le sélecteur est remplacé par une note **« Contact souple obligatoire »** ; toute tentative de monobloc est ignorée, y compris depuis un réglage persisté. Le choix précédent est restauré en quittant le modèle.',
          'Test d’impression du 28/11 : les **quatre logements** de patins et le pont de 12,6 mm sont conformes — le repli en pattes rapportées n’est pas nécessaire.',
        ],
      },
      {
        heading: 'Mode d’emploi',
        items: [
          'Deux explications pour la nuque en auto-massage : **avec** empreintes (sol dur et lisse, patins adhésifs, sans tapis) et **sans** (tapis ou serviette non glissante).',
          'Les deux textes rappellent la position (sous la base du crâne, jamais sur les vertèbres), la durée (1 à 2 minutes) et l’arrêt immédiat en cas de **vertige, nausée ou douleur**.',
          'Nouvelle précaution générale : **« Écoutez votre corps »** dans le panneau des avertissements.',
        ],
      },
      {
        heading: 'Sans changement',
        items: [
          'Géométrie du berceau et des 11 autres variantes inchangée ; licence et exports inchangés.',
        ],
      },
    ],
  },
  {
    version: '3.1.1',
    date: '28 novembre 2026',
    title: 'Licence rendue visible dans l’interface',
    sections: [
      {
        heading: 'Interface',
        items: [
          'Pastille **CC BY-NC-SA** dans l’en-tête, à côté du numéro de version, pour ouvrir la licence en un clic.',
          'Ligne de licence et lien **« Licence des modèles »** dans les modales `.STL` et `.3MF`, à l’endroit où l’export se décide.',
          'Encadré lisible sous les boutons d’export : mention CC BY-NC-SA 4.0, lien vers la licence et rappel des conditions de sécurité.',
        ],
      },
      {
        heading: 'Sans changement',
        items: [
          'Aucune modification de la licence elle‑même, de la géométrie ni des formats d’export.',
        ],
      },
    ],
  },
  {
    version: '3.1.0',
    date: '28 novembre 2026',
    title: 'Licence des modèles générés (CC BY-NC-SA 4.0)',
    sections: [
      {
        heading: 'Licence',
        items: [
          'Les **modèles exportés** (`.STL`, `.3MF` et objets imprimés) sont désormais distribués sous **CC BY-NC-SA 4.0** : partage et modification autorisés à des fins non commerciales, attribution obligatoire, partage à l’identique pour les versions modifiées.',
          '**La vente des fichiers et des impressions reste réservée à l’auteur**, qui peut accorder des autorisations commerciales séparées.',
          'Source unique dans `src/license/models.js`, en **quatre langues** : interface, archive `.ZIP`, `.3MF` et en-tête `.STL` lisent le même texte. Le code de l’application reste propriétaire (`LICENSE`).',
        ],
      },
      {
        heading: 'Fichiers exportés',
        items: [
          'Archive `.ZIP` : fichier `LICENCE.txt` (nom localisé) et ligne d’attribution dans le LISEZMOI.',
          '`.3MF` : métadonnées `Designer`, `Copyright` et `License Terms`, plus `Metadata/LICENSE.txt` dans l’archive.',
          '`.STL` binaire : en-tête de 80 octets avec l’attribution (informatif, selon le logiciel).',
        ],
      },
      {
        heading: 'Interface',
        items: [
          'Nouvelle modale **« Licence des modèles »** (clavier, piège de focus, `Échap`) et mention sous les boutons d’export.',
          'Nouveaux textes traduits en anglais, espagnol et allemand ; `release-check` vérifie la présence de la licence dans le module, la documentation, les exports et l’interface.',
        ],
      },
    ],
  },
  {
    version: '3.0.0',
    date: '27 novembre 2026',
    title: 'Consolidation : accessibilité, SEO et recette finale',
    sections: [
      {
        heading: 'Accessibilité',
        items: [
          'Les cinq **modales** sont de vrais dialogues (`role="dialog"`, `aria-modal`) : le focus entre dans la fenêtre à l’ouverture, **reste piégé** pendant la tabulation, et revient au bouton déclencheur à la fermeture (`Échap` compris).',
          '**Contrastes** corrigés (sous-titres de mode, libellés inactifs des curseurs, aide de persistance) et **cibles tactiles portées à 24 px** (curseurs, libellés, pastilles de filament). L’interrupteur d’empreintes n’expose plus qu’`aria-checked`.',
          'Lighthouse : **accessibilité 1,00** en thème clair et en thème sombre.',
        ],
      },
      {
        heading: 'SEO',
        items: [
          '`<meta name="description">` et `robots.txt` ajoutés ; navigation d’onglets sans rôle ARIA incohérent. Lighthouse : **SEO 1,00**, bonnes pratiques **1,00**.',
        ],
      },
      {
        heading: 'Qualité du dépôt',
        items: [
          '`scripts/audit-final.cjs` produit un rapport daté (versions, liens, encodage, bundle, tags, livrable) ; `docs/architecture.md` décrit le flux d’export en une page.',
          '**12 tags annotés** posés (v2.6.0 → v2.14.1, puis v3.0.0), `SHA256SUMS.txt` livré avec l’exe, `.gitattributes` (LF, binaires).',
          'Dictionnaires nettoyés : **1 185 clés** identiques en EN/ES/DE, aucune clé morte.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — **56/56** ; `release-check --release --web --i18n --strict` — 25/25 ; audit — 0 erreur, 0 avertissement.',
          'Recette navigateurs : **48 états** Chromium (4 langues × 12 variantes) sans erreur console ; Edge rend l’interface et le modèle 3D ; Firefox headless rend l’interface (WebGL indisponible sans GPU dans ce mode).',
          'Rapport complet : `docs/recette-finale-v3.0.0.md`.',
        ],
      },
    ],
  },
  {
    version: '2.14.1',
    date: '27 novembre 2026',
    title: 'Empreintes : pieds de piliers dégagés',
    sections: [
      {
        heading: 'Correctif',
        items: [
          'Le **pied des deux piliers** (rayon ≈ 23 mm) descendait jusqu’au fond de la semelle et traversait les quatre logements : les patins n’auraient pas pu être posés. Quand l’option est active, ce pied est remonté de **4,5 mm à l’intérieur de la semelle** — il reste donc **4,5 mm au-dessus du plafond** de chaque logement.',
          'Silhouette extérieure et dessus du berceau inchangés : la partie remontée était entièrement noyée dans la semelle. Option désactivée : géométrie strictement identique à la v2.14.0.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 56/56 ; contrôle du dessous dans l’application : les quatre logements sont dégagés, sans paroi qui les traverse.',
          'Export `.STL` contrôlé avec l’option active ; réglages et traductions inchangés.',
        ],
      },
    ],
  },
  {
    version: '2.14.0',
    date: '27 novembre 2026',
    title: 'Empreintes antidérapantes pour le berceau sous-occipital',
    sections: [
      {
        heading: 'Option d’impression',
        items: [
          'Nouvel interrupteur **« Empreintes pour patins antidérapants »**, affiché uniquement sur *Nuque & Cervicales / Auto-massage* : le berceau est le seul modèle posé au sol, les onze autres variantes sont tenues en main.',
          '**Désactivé par défaut** : la semelle reste pleine comme avant. Une fois activé, il ajoute **4 logements Ø 12,6 mm × 1,8 mm** sous la semelle pour des patins adhésifs Ø 12 mm, et le choix est mémorisé avec les autres réglages.',
        ],
      },
      {
        heading: 'Géométrie',
        items: [
          'Le fond de semelle est triangulé avec ses quatre logements borgnes : entrée chanfreinée à 0,4 mm, paroi verticale, fond plat. La face extérieure réutilise les sommets de l’anneau de chanfrein, donc **aucune arête ouverte**.',
          'Les logements restent à **Ø 12,6 mm réels** quel que soit le gabarit (conversion mm → unités au moment de la construction), et restent à au moins 4 mm du bord de la semelle.',
          'Option désactivée : géométrie **strictement identique** (4 032 triangles). Activée : +534 triangles, maillage validé (fermé, 0 non-manifold, 0 dégénéré).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — **56/56**, dont 4 nouveaux tests : maillage fermé, volume retiré conforme (≈ 4 × π r² h), fonds à 1,8 mm aux positions attendues, normales tournées vers l’extérieur du solide.',
          'Export `.STL` contrôlé avec l’option active ; libellé, aide et attributs traduits en EN / ES / DE.',
        ],
      },
    ],
  },
  {
    version: '2.13.2',
    date: '27 novembre 2026',
    title: 'Modales d’export traduites et réglages simplifiés',
    sections: [
      {
        heading: 'Derniers textes traduits (FR / EN / ES / DE)',
        items: [
          'Les **modales d’export** sont désormais entièrement dans la langue active : listes de pièces, nombre d’objets, bouton d’archive `.ZIP`, encarts d’alerte de plateau, mémo de réglages et messages de confirmation.',
          'Le **mémo texte des archives** (`.3MF` et `.ZIP`) est traduit, y compris son nom de fichier : `LISEZMOI_Reglages_impression.txt`, `README_Print_Settings.txt`, `LEEME_Ajustes_de_impresion.txt`, `LIESMICH_Druckeinstellungen.txt`.',
          'Descriptions et badges des **slicers**, dépassements de plateau (« largeur +21 mm »…), erreurs d’export (maillage, goupille bloquée) et toasts composés suivent aussi la langue.',
        ],
      },
      {
        heading: 'Correctif du sélecteur d’unités',
        items: [
          'Le sélecteur affichait **« in » deux fois** : la mise à jour réécrivait la valeur de chaque option, si bien que `mm` et `in` partageaient le même libellé. Les options du DOM sont maintenant conservées telles quelles.',
        ],
      },
      {
        heading: 'Réglages d’interface',
        items: [
          '**Texture de surface** : deux choix seulement — `Lisse` et `Texturée`. Le cran intermédiaire `Ondulée` est retiré ; une valeur enregistrée à mi-course est ramenée à `Lisse`.',
          'La valeur affichée **à droite** des curseurs d’arrondi, de gabarit et de texture est supprimée : le libellé actif sous la piste suffit. Le jeu de filetage conserve son relevé chiffré (`0,25 mm`).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 52/52 ; `release-check --i18n --strict` : **125 textes** vérifiés contre les trois dictionnaires.',
          'Recette réelle des modales `.STL`, `.3MF`, du rapport de plateau et du contenu des archives en allemand, espagnol et anglais.',
        ],
      },
    ],
  },
  {
    version: '2.13.1',
    date: '27 novembre 2026',
    title: 'Contrôle de couverture des traductions',
    sections: [
      {
        heading: 'Garde-fou `--i18n --strict`',
        items: [
          'Chaque texte passé par `t(...)` dans le code est désormais **vérifié contre les trois dictionnaires** : une clé manquante fait échouer `release-check`, au lieu de retomber silencieusement sur le français.',
          'Le contrôle a immédiatement trouvé deux oublis réels (description `.3MF`, mention de l’historique) — corrigés dans cette version.',
        ],
      },
      {
        heading: 'Historique des versions',
        items: [
          'Les **titres des deux dernières versions** sont traduits et une mention indique que les notes antérieures restent en français (option retenue : journal de publication).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 52/52 ; `release-check --i18n --strict` vert ; 892 clés sur 3 dictionnaires.',
        ],
      },
    ],
  },
  {
    version: '2.13.0',
    date: '27 novembre 2026',
    title: 'Noms de fichiers traduits et rapport de plateau localisé',
    sections: [
      {
        heading: 'Noms de fichiers dans la langue active',
        items: [
          'Les fichiers exportés portent désormais le nom de la **langue choisie** : `ErgoSculpt_3D_Neck_Cervical_2_halves_Separate_STL.zip` en anglais, `…_Nacken_Halswirbel_2_Hälften_Einzelne_STL.zip` en allemand, `…_Nuque_Cervicales_2_moities_STL_separes.zip` en français.',
          'Translittération **ASCII** (accents, `ß`, `Ø`, `œ`), séparateurs propres, longueur bornée : les noms restent sûrs sur tous les systèmes et dans les archives `.ZIP`.',
          'Couvre **toutes les pièces** : pièce complète, moitiés A/B, goupilles d’alignement et de centrage, écrous rigides, appuis TPU, corps rigide, archives `.STL` séparés et `.3MF`.',
        ],
      },
      {
        heading: 'Rapport de plateau traduit',
        items: [
          'Verdicts (« Tient » / « Dépasse »), dépassement chiffré, pièces trop grandes, zone utile, marge de sécurité et mention du contrôle indicatif s’affichent dans la langue active, **avec les nombres et unités formatés** par `Intl` et `fmtLength`.',
          'Le message « Calcul du modèle en cours… » est également traduit.',
        ],
      },
      {
        heading: 'Métadonnées d’export',
        items: [
          'Le fichier `.3MF` déclare la **langue active** (`xml:lang`) et sa description est traduite, tout comme le titre de la pièce.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — **52/52** (4 nouveaux tests de translittération : accents, caractères spéciaux, longueur, suffixes indexés).',
          'Noms vérifiés en conditions réelles dans les trois langues (archives générées par l’application).',
          'Français inchangé : mêmes noms, même rapport.',
        ],
      },
    ],
  },
  {
    version: '2.12.0',
    date: '27 novembre 2026',
    title: 'Unités mm / in et consigne antidérapante',
    sections: [
      {
        heading: 'Unités d’affichage',
        items: [
          'Un sélecteur **`mm / in`** rejoint celui des langues. Il convertit **les cotes du modèle** (L × P × H, badge et cotes 3D) et **la taille du plateau** (saisie, affichage, rapport de débordement).',
          'Le choix est **mémorisé** et ne touche **jamais** la géométrie : buse, hauteur de couche, parois, filetage, goupilles et **fichiers exportés restent en millimètres** (standard des slicers) — une note le rappelle dans la fenêtre du plateau.',
          'La saisie du plateau se fait dans l’unité affichée (pouces à 0,1) et **convertit en millimètres** à la validation : l’état interne reste en mm, donc aucun risque de dérive dans les exports.',
          'Le séparateur décimal suit la langue (`1,4 mm` en FR/ES/DE, `1.4 mm` en EN) et la précision suit l’unité (mm entier, pouces à 2 décimales).',
        ],
      },
      {
        heading: 'Berceau sous-occipital : consigne antidérapante',
        items: [
          'La zone *Nuque & Cervicales / Auto-massage* indique désormais : « Posez toujours le berceau sur une surface **non glissante** (tapis, serviette) » — texte présent dans les quatre langues.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — **48/48** (5 nouveaux tests : conversions, aller-retour, saisies invalides, précision, système inconnu).',
          '**Export identique** en mm et en pouces : même fichier `.STL` (2 511 684 octets) pour la fourche occipitale, avant et après bascule d’unité.',
          'Recette FR/EN : cotes `L 157 mm` / `L 6.18 in`, plateau saisi en pouces converti puis affiché correctement, rapport de débordement converti, 0 erreur console.',
        ],
      },
    ],
  },
  {
    version: '2.11.0',
    date: '27 novembre 2026',
    title: 'Espagnol et allemand : l’application parle quatre langues',
    sections: [
      {
        heading: 'Deux nouveaux dictionnaires',
        items: [
          '**Espagnol** et **allemand** rejoignent le français et l’anglais : environ **270 clés** chacun, couvrant la navigation, les panneaux, les curseurs, les quatre modales, les messages de sécurité, l’interface de don et **les 12 variantes de zones** (titres, sous-titres, instructions, conseils de support).',
          'Le sélecteur `FR / EN / ES / DE` propose désormais les quatre langues ; la langue du navigateur est utilisée à la première visite si elle est disponible.',
          'Les traductions respectent la **typographie de chaque langue** : espace avant les deux-points uniquement en français, nombres formatés par `Intl` (virgule décimale en FR/ES/DE, point en EN).',
        ],
      },
      {
        heading: 'Contrôles de couverture',
        items: [
          'Les trois dictionnaires ont été comparés à l’inventaire réel de l’interface : **mêmes 20 chaînes techniques restantes** que l’anglais (unités, noms de matériaux, codes de langue, marque) — aucun oubli de phrase.',
          'L’allemand, plus long d’environ 15 %, a servi de test de longueur : aucun débordement de bouton ou de badge.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 43/43 ; `release-check --i18n` — 802 clés valides sur 3 dictionnaires.',
          'Recette ES et DE : modèle, panneau sécurité, cartes de zones, modales et sous-titres de mode vérifiés ; `<html lang>` et titre d’onglet corrects.',
          'Version française inchangée.',
        ],
      },
    ],
  },
  {
    version: '2.10.0',
    date: '27 novembre 2026',
    title: 'Version anglaise complète et sélecteur de langue',
    sections: [
      {
        heading: 'Sélecteur de langue',
        items: [
          'Un **sélecteur `FR / EN / ES / DE`** apparaît dans l’en-tête dès que plusieurs langues sont disponibles (ES et DE apparaîtront avec leurs dictionnaires). Libellés en codes, pas de drapeaux : une langue n’est pas un pays.',
          'Le choix est **mémorisé** (`localStorage` et réglages) et appliqué par un rechargement : le texte français sert de clé de traduction, recharger garantit une page propre, sans mélange.',
          '`<html lang>` et le **titre d’onglet** suivent la langue ; à la première visite, la langue du navigateur est utilisée si elle est disponible.',
        ],
      },
      {
        heading: 'Anglais complet',
        items: [
          'Environ **230 clés** : navigation, panneaux, curseurs, modales (plateau, changelog, paramètres STL, slicers, don, confidentialité), messages, et **les 12 variantes de zones** (titres, sous-titres, instructions, conseils de support).',
          'La traduction respecte **le balisage** : les fragments sont traduits séparément, donc les libellés en gras et en couleur (« Taraudage femelle », titres des 3 engagements) **restent stylés** comme en français.',
          'L’**historique des versions** reste en français (décision documentée) : c’est un journal de publication, pas de l’interface.',
        ],
      },
      {
        heading: 'Corrections au passage',
        items: [
          'Cartes de mode : « Utilisé **sur** moi-même » / « Utilisé **sur moi par un proche** » (l’ancien libellé laissait croire que le proche utilisait l’objet sur lui).',
          'Panneau « Points d’appui » : mention « (PLA+/PETG) » retirée du texte (le matériau est déjà affiché juste au-dessus).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Version anglaise : **0 fragment français restant** (scan des mots-outils sur tout le DOM), `<strong>` et couleurs conservés (`Female thread` en gras clay), 0 erreur console.',
          'Version française : rendu **strictement identique** (aucune régression visuelle, virgule décimale conservée).',
          '`node --test` 43/43 ; `release-check --i18n` vert (clés normalisées, `<html lang>`, aucun séparateur décimal codé en dur).',
        ],
      },
    ],
  },
  {
    version: '2.9.0',
    date: '27 novembre 2026',
    title: 'Socle d’internationalisation : interface traduisible sans toucher au français',
    sections: [
      {
        heading: 'Le français reste la source',
        items: [
          'L’interface est désormais **traduisible sans aucune modification du balisage** : le texte français sert de clé (`t("Soutenir le projet")` renvoie la traduction active, ou le français si elle manque). Aucun identifiant technique à inventer, aucun trou possible.',
          'Nouveau module `src/i18n/` (sans dépendance) : `t()`, `setLocale()`, `translateTree()`, `fmtNum()`, `watchTranslations()`. Langues déclarées : **fr / en / es / de** (dictionnaires en/es/de encore vides, lots suivants).',
          'Les rendus dynamiques (cartes de zones, grille de slicers, historique, rapport de plateau, toasts) sont traduits **automatiquement** : un observateur DOM traduit tout sous-arbre ajouté, et les toasts passent par le dictionnaire dans `showToast`.',
        ],
      },
      {
        heading: 'Nombres et langue du document',
        items: [
          '`fmtNum()` remplace les séparateurs décimaux codés en dur : **« 1,4 mm » en français**, « 1.4 mm » en anglais. Les quatre endroits qui forçaient la virgule française utilisent désormais ce formateur.',
          '`<html lang>` suit la langue active ; le choix est mémorisé dans `localStorage` (jamais lu depuis l’URL de la page).',
        ],
      },
      {
        heading: 'Contrôles',
        items: [
          'Nouveau mode `node scripts/release-check.cjs --i18n` : dictionnaires valides (clés normalisées, valeurs non vides), `<html lang>` supporté, aucune locale lue depuis `location.search`, **aucun séparateur décimal codé en dur** dans le code.',
          '`window.__i18nStrings()` inventorie les chaînes traduisibles de la page (outil de génération des dictionnaires) : **530 chaînes** relevées sur l’application réelle.',
          '`node --test` — **43/43** (6 nouveaux tests sur la normalisation des clés, la substitution de paramètres, les langues et le formatage des nombres).',
          'Recette : en français, rendu **strictement identique** (aucune régression visuelle, virgule décimale conservée) ; en anglais (dictionnaire de 9 clés de test), barre d’onglets, panneau sécurité, libellés du plateau et **cartes de zones re-rendues** correctement traduits, 0 erreur console.',
        ],
      },
    ],
  },
  {
    version: '2.8.0',
    date: '27 novembre 2026',
    title: 'Soutenir le projet : interface de don prête, sans SDK',
    sections: [
      {
        heading: 'Trois points d’entrée, un seul lien',
        items: [
          'Une carte **« Soutenir le projet »** dans l’onglet *À propos & Sécurité*, une **modal** détaillée et une **icône ♥** dans l’en-tête : toutes pointent vers la même URL, ouverte dans un nouvel onglet avec `rel="noopener noreferrer"`.',
          'Aucun SDK, aucun script tiers, aucun cookie, aucune mesure : c’est un simple lien `https://`. Le paiement se fait chez PayPal, **hors de l’application** — aucune donnée personnelle n’est collectée ici.',
          'La modal précise le cadre : **don libre, sans contrepartie**, aucun reçu fiscal (éditeur particulier), et rappelle que le projet est non médical.',
        ],
      },
      {
        heading: 'Dormant par défaut, activable en une ligne',
        items: [
          'Tant que `DONATION_URL` est vide, **les trois surfaces restent masquées** (aucun bouton mort) et une ouverture programmatique de la modal est ignorée.',
          'Seules les URL **`https://`** sont acceptées : la valeur est une constante du bundle, jamais lue depuis l’URL de la page. Une valeur invalide est refusée avec un avertissement en console.',
        ],
      },
      {
        heading: 'En-tête réorganisé',
        items: [
          'Le bouton de don est une **icône compacte** (34 px) : les onglets *Studio 3D* / *À propos & Sécurité* tiennent sur une ligne (`whitespace-nowrap`) et le texte de la pastille « version web » n’apparaît qu’à partir de `xl`.',
          'Aucun débordement horizontal à 1 500 px ; en dessous, les libellés se replient comme avant.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Avec une URL temporaire : bouton visible, carte visible, modal ouverte, `href` en `https://`, `rel="noopener noreferrer"`, fermeture par `Échap` **et** par clic sur le fond, **0 violation CSP**, 0 erreur console.',
          'URL vidée : les trois surfaces sont masquées, `window.openDonateModal()` n’a aucun effet, aucun avertissement.',
          '`release-check --web` : les liens de don (PayPal, Liberapay, Stripe) ne sont plus comptés comme dépendances externes ; `node --test` 37/37.',
        ],
      },
    ],
  },
  {
    version: '2.7.1',
    date: '27 novembre 2026',
    title: 'Bundle allégé de moitié : polices latines uniquement',
    sections: [
      {
        heading: 'Polices',
        items: [
          'Les polices Inter étaient livrées avec **tous leurs sous-ensembles** (cyrillique, grec, vietnamien, latin-ext) pour 5 graisses, en `woff` **et** `woff2` : environ **1,1 Mo** de fichiers pour ~24 Ko réellement utiles par graisse.',
          'Seul le sous-ensemble **latin** est désormais embarqué (400 / 500 / 600 / 700 / 800) : il couvre le français et les langues cibles (accents, umlauts, ñ, ç, ã, €). **5 fichiers, ~118 Ko téléchargés** au lieu de 68 fichiers.',
          'Résultat mesuré : `dist/` passe de **1,95 Mo à 0,98 Mo** (−50 %) ; le transfert initial tombe à **≈ 855 Ko** (≈ 250 Ko compressé).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 37/37 ; `release-check --release --web` — vert.',
          'Bundle servi : les 5 graisses se chargent (`document.fonts` : 400 → 800 « loaded »), la police Inter est bien appliquée, les glyphes accentués (É à ç œ ü ß ñ €) sont rendus, **0 requête en échec**, 0 erreur console.',
          'Aucun changement de géométrie, de mise en page ni de comportement.',
        ],
      },
    ],
  },
  {
    version: '2.7.0',
    date: '27 novembre 2026',
    title: 'Version web : la même application, servie en HTTPS',
    sections: [
      {
        heading: 'Une seule base de code, deux cibles',
        items: [
          'Le bundle est désormais **directement hébergeable** : `base: ./` (racine ou sous-dossier), exports `.STL` / `.3MF` / `.ZIP` calculés dans le navigateur, réglages conservés en `localStorage` — aucun serveur, aucun compte, aucun upload.',
          'Une **détection de cible unique** (`data-runtime` sur `<html>`) distingue l’application Electron du navigateur ; le reste du code ne teste jamais la plateforme.',
        ],
      },
      {
        heading: 'Interface adaptée au navigateur',
        items: [
          'Panneau « Mentions & Sécurité » : la ligne de persistance annonce le fichier `settings/settings.json` en application de bureau, et « vos réglages sont conservés dans ce navigateur » sur le web.',
          'Pastille discrète **« Version web · réglages locaux »** dans l’en-tête, masquable ; le choix est mémorisé (et n’est pas redemandé).',
        ],
      },
      {
        heading: 'Téléchargements plus robustes',
        items: [
          'Les URL `blob:` des fichiers générés sont **libérées après 4 secondes** au lieu de l’être dans la même action que le clic : Safari abandonnait les archives `.3MF` / `.ZIP` volumineuses (plus de 3 Mo).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 37/37 tests passent ; `node scripts/release-check.cjs --release --web` — 20/20.',
          'Recette **en sous-dossier** (`/app/`) : style appliqué, modèle affiché, changement de zone, export `.STL` produit, **0 violation CSP**, 0 erreur console.',
          'Pastille : visible sur le web, masquage mémorisé après rechargement ; en Electron (`settings.json`), aucune pastille.',
          '`node scripts/release-check.cjs --web` confirme les chemins relatifs du bundle, condition d’un hébergement en sous-dossier.',
        ],
      },
    ],
  },
  {
    version: '2.6.0',
    date: '27 novembre 2026',
    title: 'Sécurité : CSP stricte, contrôles délégués et application verrouillée',
    sections: [
      {
        heading: 'Plus aucun gestionnaire inline',
        items: [
          'Les 71 attributs `onclick` / `oninput` / `onchange` / `onkeydown` du HTML ont été remplacés par un **dispatcher unique** (`data-action`, `data-value`, `data-event`) : 32 actions déclaratives, aucun script inline.',
          'C’est la condition technique d’une politique de sécurité sans `\'unsafe-inline\'` : un attribut `on*=` est du script inline, donc bloqué (et donc silencieusement inopérant) dès qu’une CSP stricte est active.',
        ],
      },
      {
        heading: 'Politique de sécurité (CSP) à la compilation',
        items: [
          'Le build injecte une balise `Content-Security-Policy` stricte : `default-src \'self\'`, `script-src \'self\'`, `style-src \'self\'`, `connect-src \'self\'`, `object-src \'none\'`, `base-uri \'none\'`, `form-action \'none\'` (seuls `img-src` et les téléchargements autorisent `blob:` / `data:`).',
          'Aucun script, style, police ou requête d’origine externe ne peut plus être chargé — le bundle reste 100 % local, y compris dans l’application Electron où aucun en-tête HTTP n’existe.',
          'Le serveur de développement conserve son HMR : la politique n’est appliquée qu’au build.',
        ],
      },
      {
        heading: 'Application Electron verrouillée',
        items: [
          'Sandbox globale (`app.enableSandbox()`), permissions navigateur refusées par défaut (caméra, micro, géolocalisation, notifications), `webview` désactivée, contenu mixte interdit.',
          'Les liens sortants sont limités à `https:` (ouverture dans le navigateur système) ; `http:`, `file:` et `javascript:` sont refusés.',
          'Aucune requête réseau possible : tout ce qui n’est pas `file:` / `blob:` / `data:` est bloqué au niveau de la session — l’application est réellement hors-ligne, sans dépendre de l’absence de code réseau.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          '`node --test` — 37/37 tests passent.',
          'Recette navigateur sur le bundle de production : 12 variantes, 6 zones, thème, molette, cotes, 4 modals, **0 violation CSP** et **0 erreur console**.',
          'Exports sous CSP vérifiés : `.STL` pièce unique (1,6 Mo), archive `.ZIP` de `.STL` séparés (3,6 Mo) et `.3MF` multi-objets (6,0 Mo) — les téléchargements `blob:` restent autorisés.',
          'Application Electron chargée en `file://` : modèle affiché, zones et thème réactifs, 0 violation CSP.',
          'Nouveau mode `node scripts/release-check.cjs --web` : CSP stricte, zéro `on*=`, chemins relatifs (sous-dossier), aucun `eval` / `new Function`, aucune URL externe.',
        ],
      },
    ],
  },
  {
    version: '2.5.1',
    date: '27 novembre 2026',
    title: 'Moteur géométrique modulaire et contrôle d’auto-intersection',
    sections: [
      {
        heading: 'Moteur — src/app.js découpé',
        items: [
          'Le moteur géométrique quitte src/app.js (5 860 → 4 337 lignes) pour src/geometry/ : briques de maillage fermé, filetage, enveloppes de révolution, tube sculpté, goupilles et noyaux rigides.',
          'Chaque module est pur (aucun état, aucun accès au DOM) et src/app.js ré-exporte les générateurs : les tests de régression et les appels internes sont inchangés.',
          'Le matériau des corps rigides est injecté par setGeometryMaterial() (src/geometry/material.js) : les générateurs restent importables hors navigateur.',
          'Aucun changement visible dans l’interface ni dans la géométrie produite.',
        ],
      },
      {
        heading: 'Vérification — analyseur d’auto-intersection',
        items: [
          'Nouveau module src/export/self-intersection.js : grille spatiale + test triangle-triangle, qui détecte les traversées réelles et les recouvrements coplanaires. Il complète validateTriangleMesh(), qui ne voit ni auto-intersection ni faces qui se chevauchent.',
          'Les lamelles de tessellation du plan de joint (aire inférieure à 0,001 mm²) sont comptées séparément comme négligeables, pour ne pas signaler un défaut là où il n’y en a pas.',
          '8 tests dédiés : boîtes qui s’interpénètrent, recouvrement coplanaire, lamelle sous le seuil, tube coupé haut / bas, tube à plat, boss vissé dans les 3 modes, logement percé.',
        ],
      },
      {
        heading: 'Interface — libellé du bouton plateau',
        items: [
          'Le bouton d’en-tête affiche « Taille du plateau » au lieu de « Plateau auto » tant qu’aucune cote n’est enregistrée. Une fois les cotes saisies, il continue d’afficher « Plateau 220 × 220 × 250 mm ».',
        ],
      },
      {
        heading: 'Nettoyage',
        items: [
          'Imports inutilisés retirés et code mort des anciens contrôles « 1 pièce / 2 moitiés » supprimé (les éléments DOM n’existaient plus).',
          'splitMode forcé à « split » aussi côté Electron (electron/main.cjs) : plus de valeur « single » écrite dans settings.json.',
          'Dépendance Electron alignée sur la version réellement utilisée (45.5.0) et package-lock.json remis à la version du projet (il annonçait encore 1.8.1).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'node --test : 37/37 tests passent (29 existants + 8 nouveaux).',
          'Audit navigateur (Chromium sur le serveur de dev) : les 12 variantes se reconstruisent en 12 à 51 ms, les 24 exports .3MF (6 zones × 2 modes × 2 assemblages) sont valides en 110 à 558 ms, aucune erreur console, tas stable à 2,4 Mo après 30 reconstructions.',
          'release-check : 11/11, et il vérifie désormais le lock et la dépendance Electron ainsi que la fraîcheur de dist/ sur toutes les sources de src/.',
        ],
      },
    ],
  },
  {
    version: '2.5.0',
    date: '27 novembre 2026',
    title: 'Taille de plateau : vérifier que le modèle rentre avant d’exporter',
    sections: [
      {
        heading: 'En-tête — bouton « Plateau »',
        items: [
          'Nouveau bouton dans le bandeau, à côté de Mode Jour / Nuit : largeur × profondeur × hauteur du plateau en millimètres, avec retour au mode « Automatique » (comportement antérieur, 225 mm de large).',
          'Le choix est persisté dans settings/settings.json avec les autres réglages et restauré au démarrage.',
        ],
      },
      {
        heading: 'Diagnostic avant export',
        items: [
          'Le panneau donne deux verdicts distincts, mis à jour à la saisie : export groupé (.3MF / .STL) = encombrement de toutes les pièces compactées ; export .STL séparés (.ZIP) = la plus grande pièce seule, rotation 90° autorisée.',
          'Pastille d’état dans l’en-tête : verte (tout rentre), ambre (chaque pièce tient seule mais l’export groupé déborde), rouge (une pièce dépasse le plateau).',
          'Encart d’alerte dans les deux modals d’export (.STL et .3MF) quand le modèle ne rentre pas, avec le dépassement chiffré en largeur, profondeur ou hauteur.',
          'Contrôle sur l’enveloppe des pièces avec une marge de sécurité de 5 mm par bord : brim, jupe, ligne de purge et supports ne sont pas comptés, le slicer reste l’autorité finale.',
        ],
      },
      {
        heading: 'Export — placement aligné sur le plateau',
        items: [
          'Le placement des pièces à l’export n’utilise plus une largeur figée à 225 mm : il suit la zone utile du plateau (largeur − 10 mm), donc un plateau plus petit replie les rangées au lieu de produire un fichier hors volume.',
          'Le planificateur de placement est extrait dans src/export/plate.js (module pur, sans Three.js) : l’affichage et les fichiers exportés utilisent le même code et ne peuvent plus se contredire.',
          'L’espacement entre pièces de l’export .3MF passe de 12 à 10 mm pour partager ce planificateur unique (aucun impact sur la géométrie des pièces).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'node --test : 29/29 tests passent, dont 11 nouveaux sur le placement (non-chevauchement, repli des rangées, largeur par défaut) et le diagnostic (marges, débordement en largeur / profondeur / hauteur, rotation 90°, pièce trop grande).',
          'Test navigateur : pastilles verte / ambre / rouge, persistance après rechargement, alertes dans les modals .STL et .3MF, aucune erreur console, export .3MF valide avec un plateau 220 × 220 × 250 mm.',
        ],
      },
    ],
  },
  {
    version: '2.3.0',
    date: '27 novembre 2026',
    title: 'Goupilles sans jour, 4ᵉ goupille du J-Hook et éclaté de l’embout TPU',
    sections: [
      {
        heading: 'Moteur 3D — plus de jour entre les 2 moitiés',
        items: [
          'Les goupilles Ø 6 mm des outils coupés en longueur sont raccourcies de 1 mm : elles font 2 × la profondeur du logement MOINS 1 mm (9 mm pour un logement de 5 mm). Elles ne butent plus au fond des 2 logements avant que les faces de collage se touchent, ce qui laissait un léger jour visible entre les moitiés (constaté à l’impression sur la fourche occipitale et le J-Hook).',
          'Le jeu axial est une cote physique : il ne suit pas le réglage « gabarit » (toujours 1 mm, quel que soit le gabarit choisi).',
          'Les goupilles transversales à clé anti-rotation ne changent pas (16 / 20 / 22 mm) : leur boss plat centre déjà l’assemblage et le jeu y est nul.',
        ],
      },
      {
        heading: 'Canne J-Hook — une 4ᵉ goupille dans la base',
        items: [
          'Une 4ᵉ goupille Ø 6 mm est ajoutée dans la base du manche (t = 0,10), là où le tube est le plus long et le plus libre : les 2 moitiés ne peuvent plus glisser ni s’ouvrir en bout, l’alignement est parfait sur toute la longueur.',
          'Le panneau « 2 moitiés » affiche désormais le nombre réel de goupilles du modèle (4 pour le J-Hook, 3 pour les autres outils coplanaires) au lieu d’un « 3 » figé.',
        ],
      },
      {
        heading: 'Vue éclatée — l’embout TPU du dôme tri-lobe se détache',
        items: [
          'Sur « Trapèzes & épaules / par un proche » avec embouts vissés TPU, l’embout restait collé au modèle en vue éclatée : le décalage d’éclaté suivait l’axe de la coupe, donc l’embout bougeait avec la moitié B au lieu de s’en écarter.',
          'L’embout est maintenant solidaire de la moitié qui porte sa vis dans l’éclaté, puis écarté d’une distance suffisante pour sortir complètement de la pièce (environ 17 mm de dégagement à l’échelle 100 %).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'node --test — 18/18 tests passent, dont le test de longueur des goupilles mis à jour (2 × profondeur − 1 mm, transversales à 2 × profondeur).',
          '24 configurations (6 zones × 2 modes × 2 types d’assemblage) exportées : 0 refus du validateur de maillage et 0 goupille bloquée, J-Hook à 4 goupilles inclus.',
          'Vue éclatée vérifiée sur le dôme tri-lobe : l’embout TPU est séparé de la moitié (plus aucun recouvrement avec la vis).',
        ],
      },
    ],
  },
  {
    version: '2.2.0',
    date: '26 novembre 2026',
    title: 'Goupilles dégagées et contrôle automatique des alignements',
    sections: [
      {
        heading: 'Moteur 3D — aucune goupille ne peut être bloquée par une autre pièce',
        items: [
          'Nuque / par un proche (fourche occipitale) : la 3ᵉ goupille du manche était plantée DANS la matière des 2 embouts de fourche (dont la base, large de 15,5 mm, démarre à y = −0,04) et la 1ʳᵉ goupille de fourche effleurait le capuchon du manche. Ces goupilles étaient impraticables à mettre en place au collage.',
          'Les 3 logements du manche sont repositionnés (t = 0,64 au lieu de 0,78) et le 1ᵉʳ logement de fourche est remonté (t = 0,36 au lieu de 0,26) : plus aucune goupille n’est dans la matière d’une autre pièce, avec 2 mm de dégagement.',
          'Les 10 autres variantes (8 outils coplanaires + les 3 outils transversaux) ont été auditées de la même façon : 0 conflit.',
        ],
      },
      {
        heading: 'Contrôle automatique à l’export',
        items: [
          'L’export refuse désormais un modèle dont une goupille d’alignement traverse la matière d’une autre pièce. L’axe de chaque goupille est échantillonné et, pour chaque autre pièce, le nombre de croisements d’un rayon avec sa surface est compté : un nombre impair signifie que le point est dans la matière, donc que la goupille est bloquée.',
          'Le contrôle travaille sur la pose d’assemblage (pas sur la vue éclatée) et tient compte des réglages d’intensité, de gabarit et de texture : 198 combinaisons vérifiées, aucun faux positif. En cas de blocage, l’export s’interrompt avec le message « Export interrompu — goupille bloquée ».',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : le contrôle « goupille bloquée » détecte une goupille qui traverse une autre pièce, et ne déclenche ni sur une pièce creusée (logement) ni sur une pièce éloignée.',
          'node --test — 18/18 tests passent.',
          'Export des 48 configurations (6 zones × 2 modes × 2 types d’assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.',
        ],
      },
    ],
  },
  {
    version: '2.1.1',
    date: '26 novembre 2026',
    title: 'Goupilles à longueur exacte et moitiés miroir garanties',
    sections: [
      {
        heading: 'Moteur 3D — la goupille fait exactement le double du logement',
        items: [
          'Les logements percés dans les 2 moitiés font 5 mm de profondeur (à l’échelle 100 %) et la goupille qui les traverse faisait 11,52 mm : un plancher de longueur minimum la rendait plus longue que les 2 trous, si bien qu’elle dépassait de 0,36 mm de chaque côté au lieu d’y rester engagée.',
          'La goupille fait maintenant EXACTEMENT le double de la profondeur du logement : 10 mm pour un logement de 5 mm — une taille paire, vérifiable à la règle sur la pièce imprimée. Les 2 faces planes se plaquent l’une contre l’autre : plus de jour axial entre les moitiés.',
          'Même règle pour les 3 goupilles transversales : logements de 8, 10 et 11 mm → goupilles de 16, 20 et 22 mm.',
          'La profondeur des logements est désormais exprimée en millimètres entiers (5 mm pour les goupilles Ø 6 mm, 8 / 10 / 11 mm pour les goupilles transversales). Tout suit le réglage « gabarit » : ces valeurs sont celles de l’échelle 100 %.',
        ],
      },
      {
        heading: 'Les 2 moitiés sont le miroir exact l’une de l’autre',
        items: [
          'Les 2 moitiés des 8 outils coupés en longueur sont produites par un seul algorithme : la seconde est le miroir analytique de la première, nervure dorsale, texture et bossages compris. Contrôle sur le modèle réel : 0 sommet non apparié sur les 8 outils (de 11 494 à 24 808 sommets par moitié).',
          'Cette garantie est désormais verrouillée par un test de non-régression (J-Hook, options réelles : nervure, collier, texture et 3 logements de goupille).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : la goupille fait exactement 2 fois la profondeur du logement (aux 4 gabarits testés) et la profondeur est un nombre entier de millimètres.',
          'Nouveau test de non-régression : les 2 moitiés d’un outil coupé en longueur sont le miroir exact l’une de l’autre, dans les 2 sens.',
          'node --test — 17/17 tests passent.',
          'Export des 48 configurations (6 zones × 2 modes × 2 types d’assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.',
        ],
      },
    ],
  },
  {
    version: '2.1.0',
    date: '25 novembre 2026',
    title: 'Clé anti-rotation sur les goupilles des coupes transversales',
    sections: [
      {
        heading: 'Moteur 3D — clé anti-rotation en D',
        items: [
          'Les 3 outils coupés en travers (bas du dos / auto-massage, voûte plantaire / auto-massage, trapèzes & épaules / par un proche) sont assemblés par 1 goupille centrale parfaitement ronde : les 2 moitiés pouvaient donc être collées légèrement de travers. Invisible sur les 2 rouleaux (de révolution), le vrillage se voyait sur le dôme tri-lobe « thumb-saver ».',
          'La goupille porte maintenant un PLAT (section en D) et le logement un boss plat de même forme : les 2 moitiés n’ont plus qu’une seule position d’assemblage possible, le vrillage est impossible. Le plat est un plan vertical (paroi verticale = 0 support) et la goupille s’imprime toujours debout sur son plateau.',
          'Le plat fait 22 % du rayon du logement (1,4 mm sur le rouleau « peanut », 1,7 mm sur le dôme tri-lobe et le rouleau plantaire) et son plan est à un jeu radial de 0,22 mm du boss du logement : la goupille s’emboîte avec exactement le même jeu que sa partie ronde.',
          'Le fond conique du logement est raccourci (44,5° → 32°) pour que le plan du boss plat reste à moins de 45° de l’horizontale (38,7°) : le logement reste imprimable sans support, même ouvert vers le bas.',
          'Sur les 2 rouleaux, les moitiés sont pivotées de ∓90° autour de l’axe : le plat est donc miroir sur la moitié gauche, pour que les 2 boss plats restent alignés une fois les moitiés assemblées (écart mesuré : 0,000°).',
        ],
      },
      {
        heading: 'Interface & exports',
        items: [
          'Textes de l’interface, des recommandations d’impression et des fichiers exportés mis à jour : « goupille centrale à clé anti-rotation », avec la consigne d’engager le plat de la goupille dans le boss plat du logement, dans le bon sens.',
          'La ligne « Aucun support » des réglages d’impression affiche désormais « 2 moitiés à plat + goupille centrale à clé » (elle indiquait « goupille centrale »), et la recommandation de découpe précise « coupe transversale + goupille à clé anti-rotation ».',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : la goupille à clé est étanche, sans triangle dégénéré, son plat est un plan vertical au bon jeu radial (0,22 mm) et la goupille sans clé reste parfaitement ronde (les 3 goupilles Ø 6 mm des outils coplanaires ne sont pas modifiées).',
          'Nouveau test de non-régression : le boss plat du logement est un plan vertical et le fond conique reste auto-supportant (plan du boss à 38,7°, cône à 32°, tous deux sous 45°).',
          'Nouveau test de non-régression : les 2 moitiés transversales pivotées de ∓90° partagent le même boss plat.',
          'node --test — 15/15 tests passent.',
          'Export des 48 configurations (6 zones × 2 modes × 2 types d’assemblage × 1 ou 2 moitiés), 248 objets : aucun refusé par le validateur de maillage.',
        ],
      },
    ],
  },
  {
    version: '2.0.0',
    date: '25 novembre 2026',
    title: 'Goupilles d’alignement Ø 6 mm, formes géométriques et perçages ronds',
    sections: [
      {
        heading: 'Moteur 3D — alignement des 2 moitiés',
        items: [
          'Les 6 outils coplanaires en coupe longitudinale s’alignent désormais par 3 goupilles cylindriques Ø 6 mm (2 aux extrémités + 1 au milieu) au lieu de la clavette. Les deux moitiés sont percées de 3 logements cylindriques coaxiaux dans leur plan de joint.',
          'Un cylindre n’a aucun sens de montage : les deux moitiés ne peuvent plus être assemblées à l’envers. Les goupilles sont des pièces séparées, imprimées debout sur leur plateau (0 support).',
          'Perçage des logements dans le tube balayé : la section de chaque anneau rencontre le cylindre du logement sous forme de bande de demi-largeur racine(R² − d²), et la morphologie du percement est continue entre « plan plein » et « logement complet ». Les anneaux sont affinés localement autour de chaque logement pour que le bord du trou reste rond.',
          'Fond de logement plat avec amorce conique : la goupille s’assoie sur une face plane (auto-centrage) et l’impression reste sans support.',
          'Correction du bug graphique sur les courbes fermées (crochet du J-Hook, pince en C, avant-bras) : une section éloignée pouvait avoir sa tangente quasi perpendiculaire à une goupille et reporter le percement hors du plan de joint, ce qui créait des lames dans le modèle.',
          'Bord des logements visuellement rond : les anneaux de la section sont replacés sur des angles réguliers du cercle du percement, au lieu d’un pas constant le long de la courbe (qui tassait les points aux extrémités du trou et le faisait lire comme un polygone à une trentaine de facettes). Le pas angulaire du bord passe de 28° à 4,7° : le percement est au bon rayon sur toute sa circonférence. Le maillage reste étanche, sans triangle dégénéré.',
        ],
      },
      {
        heading: 'J-Hook — pilote « formes géométriques »',
        items: [
          'La Canne de Levier Scapulaire (J-Hook) est redessinée en primitives : manche droit Ø 29 mm, crochet en demi-tour d’arc de rayon 29 mm, pointe conique, galet sphérique de préhension, repose-doigts en barre droite. Section simplifiée (plus d’empreintes digitales, plus de pommel). La nervure dorsale de 1,8 mm est conservée : la coupe longitudinale la duplique par symétrie (une nervure sur chaque face).',
          'Encombrement ramené à 119 × 36 × 153 mm (contre 125 × 77 × 158 mm pour la version organique), poids estimé 105 g, temps d’impression ~195 min : moins de matière, moins de porte-à-faux, impression plus rapide, toujours sans support.',
          'C’est le premier modèle de la série à adopter la ligne géométrique ; les 5 autres outils coplanaires restent inchangés (validation en cours sur ce pilote).',
        ],
      },
      {
        heading: 'Correction — embouts TPU « peanut » et « lame bi-manuelle »',
        items: [
          'Bas du dos / auto-massage / embouts vissés : le « disque » très fin sous le galbe de l’embout TPU est supprimé. La bague de base de l’embout reprenait le rayon MAXIMAL du galbe (33,5 mm) au lieu de son rayon de base (21,6 mm), ce qui créait une bride de 1,8 mm d’épaisseur sous l’œuf.',
          'Base du galbe élargie (rayon 21,6 mm au lieu de 16,6 mm) et paroi portée de 4,8 à 9,8 mm : l’embout ne fléchit plus sous le poids du rouleau et retrouve le galbe de la version monobloc.',
          'La bague de base est désormais calculée depuis le profil réel de l’embout (createThreadedCapGeometry) : le défaut ne concerne plus aucun autre embout TPU.',
          'Bas du dos / par un proche / embouts vissés : les 2 pastilles TPU n’étaient plus noyées dans la lame. Leur ancrage était figé à une ordonnée fixe alors que la face inférieure de la lame est courbe : l’ancrage est maintenant calculé sur la surface réelle, les pastilles reposent sur la lame et dépassent franchement (hauteur 83 → 90 mm), pour que la lame ne touche pas le dos de la personne.',
          'Bas du dos / par un proche / version monobloc : les 2 points d’appui galbés vers le bas sont ajoutés dans la lame elle-même. La version monobloc et la version à embouts vissés ont désormais la même silhouette (hauteur 90 mm dans les deux cas) : la lame est élargie côté extérieur aux 2 emplacements des pastilles (x = ± 32 mm), sur une longueur calculée avec la formule exacte de hauteur de l’embout TPU. Les flancs restent verticaux (flancs d’empreinte, aucun porte-à-faux) : la pièce s’imprime toujours à plat, sans support.',
        ],
      },
      {
        heading: 'Interface & exports',
        items: [
          'Textes de l’interface, des recommandations d’impression et des fichiers exportés mis à jour : « 3 goupilles d’alignement Ø 6 mm », avec la consigne « glisser les 3 goupilles dans les logements avant de coller ».',
          'Objets .3MF renommés Goupille_Alignement_1/2/3 ; suffixe de fichier 2_Moities_Longitudinal_Goupilles_Alignement.',
          'Rubrique « Fabrication / Découpe » retirée de l’interface : la découpe en 2 moitiés est désormais imposée pour les modèles qui le permettent (les modèles non sécables — berceau sous-occipital et variantes à embouts vissés — restent en 1 pièce). Seules les instructions de découpe et de collage sont conservées, sous le bloc « Points d’appui ».',
          'Badge de zone redondant retiré de l’en-tête « Zone de tension musculaire » (il faisait doublon avec la grille de sélection juste en dessous).',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : demi-pièce percée validée sans triangle dégénéré ni arête ouverte, axe du logement creux jusqu’au fond, goupille plus fine que le logement et assez longue pour traverser les deux moitiés.',
          'Nouveau test de non-régression : bord du logement de goupille réparti régulièrement (plus de 60 points de bord, pas angulaire inférieur à 8°).',
          'node --test — 12/12 tests passent.',
          'Export .3MF des 24 configurations (6 zones × 2 modes × 2 types d’assemblage) : aucune refusée par le validateur.',
        ],
      },
    ],
  },
  {
    version: '1.9.0',
    date: '25 novembre 2026',
    title: 'Clavettes triangulaires : montage à l’envers impossible',
    sections: [
      {
        heading: 'Moteur 3D — clavettes',
        items: [
          'La clavette d’alignement des 6 outils coplanaires passe d’une section « losange tronqué » à une crête triangulaire 90° : pointe vers le haut (2,75 mm), base plate de 2,4 mm. Imprimée pointe en haut sur son plateau, sans support (parois à 45° exactes).',
          'La rainure en V 45° est usinée dans la moitié du haut (elle reçoit la pointe de la crête) et la moitié du bas reçoit un logement à fond plat (parois 45°, fond de 1,8 mm) qui porte la base plate de la clavette : les deux moitiés gardent un logement, comme avant.',
          'Le fond plat est ce qui bloque l’inversion : à l’envers, la base plate de la clavette ne peut plus passer la gorge de la rainure. Vérifié numériquement : aucune position depose valide n’existe pour une clavette inversée.',
          'La section de la clavette est recalée sur la demi-largeur réelle de la rainure (limitée par la largeur locale du corps) et son emprise est déduite de la zone à pleine profondeur de la rainure : plus aucune interpenétration entre la clavette et les deux moitiés.',
          'Les extrémités de la clavette se ferment sur un cône (au lieu d’une arête vive) : aucun triangle dégénéré, maille fermée et orientée.',
        ],
      },
      {
        heading: 'Interface & exports',
        items: [
          'Textes de l’interface, des recommandations d’impression et des fichiers exportés mis à jour : « clavette triangulaire 45° », avec la consigne de montage « pointe vers le haut ».',
          'Le suffixe de nom des exports 3MF devient 2_Moities_Longitudinal_Clavette_Triangulaire.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : maillage de la clavette sans triangle dégénéré ni arête ouverte, base de la clavette dans le plan de joint et pointe vers le haut, moitié du bas strictement plane sous le plan de joint.',
          'node --test — 11/11 tests passent.',
        ],
      },
    ],
  },
  {
    version: '1.8.1',
    date: '25 novembre 2026',
    title: 'Correctifs d’export : triangles dégénérés aux jonctions de vis mâles',
    sections: [
      {
        heading: 'Moteur 3D & Exports',
        items: [
          'Les demi-pièces et les boss rigides vissés ne produisent plus de triangles d’aire nulle : la bague d’assise de vis est décalée de 0,004 unité du plan de découpe et la bague de racine de filetage du boss rigide de 0,006.',
          'Les exports .STL et .3MF des outils coplanaires en mode « Embouts vissés (TPU) » ne sont plus refusés par le validateur topologique.',
          'Le validateur ne compte plus deux fois un triangle à sommets confondus.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'Nouveau test de non-régression : demi-pièce vissée et boss rigide validés sans triangle dégénéré, sans arête ouverte et sans arête non-manifold.',
          'node --test — 10/10 tests passent.',
        ],
      },
    ],
  },
  {
    version: '1.8.0',
    date: '24 novembre 2026',
    title: 'Maintenance moteur & pipeline de build portable',
    sections: [
      {
        heading: 'Moteur 3D',
        items: [
          'Suppression du code mort non référencé dans src/app.js : createClosedLatheGeometry, createErgonomicTube, updateParam, updateClearance, toggleWireframe, forEachExportTriangle.',
          'Renommage de buildStlAscii en buildStlExport (le nom reflait le fait que l’export produit un STL binaire).',
        ],
      },
      {
        heading: 'Pipeline de build',
        items: [
          'Correction du script scripts/clean-release.cjs : fs.statSync(fs.readdirSync(...)) -> fs.statSync(src).isFile() (ERR_INVALID_ARG_TYPE dès que docs/ existe).',
          'Version passée à 1.8.0 dans package.json et src/changelog.js.',
        ],
      },
      {
        heading: 'Vérifications',
        items: [
          'node --check sur src/app.js et scripts/clean-release.cjs — OK.',
          'node --test — 7/7 tests passent.',
          'vite build réussi sur les sources modifiées.',
        ],
      },
    ],
  },
  {
    version: '1.7.0',
    date: '24 novembre 2026',
    title: 'Nouvelle zone Jambes — cuisses et mollets',
    sections: [
      {
        heading: 'Deux formes paramétriques dédiées',
        items: [
          'Auto-usage : bâton manuel à deux poignées, avec surface centrale fixe et arrondie.',
          'Par un proche : outil à manche avec deux têtes arrondies reliées par un contour unique coplanaire.',
          'Les deux formes suivent les réglages de taille, d’arrondi, de texture, les embouts TPU vissés et la coupe longitudinale à clavette.',
        ],
      },
      {
        heading: 'Préférences et exports',
        items: [
          'La zone jambes est enregistrée avec les préférences de l’application et prise en charge dans les exports STL/3MF multi-pièces.',
          'Les consignes ciblent les muscles des cuisses et des mollets, excluent les genoux et restent des indications de bien-être non médicales.',
        ],
      },
    ],
  },
  {
    version: '1.6.0',
    date: '24 novembre 2026',
    title: 'Cotes 3D, contrôles d’export et recommandations clarifiées',
    sections: [
      {
        heading: 'Cotes autour du modèle',
        items: [
          'Affichage des dimensions hors tout largeur × profondeur × hauteur en millimètres, mis à jour selon la géométrie paramétrique.',
          'Les cotes sont masquables et se cachent en vue éclatée ou quand le viewport est trop petit.',
        ],
      },
      {
        heading: 'Exports plus contrôlés et plus légers',
        items: [
          'Les exports contrôlent les coordonnées, triangles dégénérés, arêtes ouvertes/non-manifold et l’orientation des arêtes; les maillages signalés sont bloqués.',
          'Le STL binaire, la déduplication des sommets 3MF et l’écriture ZIP dans un buffer contigu réduisent les allocations mémoire.',
          'Le 3MF transporte la géométrie et un mémo indicatif. Il ne configure pas automatiquement le slicer; les réglages doivent être contrôlés et saisis par l’utilisateur.',
          'Les contrôles topologiques ne certifient pas l’absence d’auto-intersections, la résistance mécanique ou l’imprimabilité sans support.',
        ],
      },
      {
        heading: 'Maintenance',
        items: [
          'Le moteur applicatif et les modules d’export sont séparés; cinq tests Node couvrent la topologie de base et les encodeurs.',
        ],
      },
    ],
  },
  {
    version: '1.5.1',
    date: '24 novembre 2026',
    title: 'Vue 3D plein cadre adaptative & objets 100 % séparés à l’export (.3MF / .STL)',
    sections: [
      {
        heading: 'Visualisation 3D Agrandie & Adaptative',
        items: [
          'Suppression du plafond de largeur (max-w-7xl) et de la hauteur figée (430 px) : la zone 3D exploite désormais toute la largeur et la hauteur disponibles de la fenêtre et de l’écran (1366×768, 1080p, 1440p, 4K).',
          'Nouveau bouton « Agrandir / Réduire » dans la barre 3D (raccourci Échap) pour afficher le viewport 3D sur la quasi-totalité de la fenêtre.',
          'Redimensionnement WebGL instantané via ResizeObserver, grille plateau élargie, disposition 2D compacte et cadrage caméra adaptatif au ratio de la fenêtre.',
        ],
      },
      {
        heading: 'Exports en Objets 100 % Séparés (Réorganisation Libre sur le Plateau)',
        items: [
          'Export .3MF : chaque pièce physique (Moitié A, Moitié B, chaque Clavette/Goupille, Écrou rigide, chaque Appui TPU) est désormais un objet indépendant centré en (0, 0, Z = 0 mm) positionné par matrice 3MF transform en grille 2D compacte, directement déplaçable et réorganisable dans Bambu Studio, OrcaSlicer, PrusaSlicer et Cura.',
          'Export .STL : lorsqu’un modèle comporte plusieurs pièces, la modale propose le téléchargement en 1 clic d’une archive .ZIP contenant 1 fichier .STL indépendant par pièce (+ téléchargement direct à l’unité pièce par pièce).',
        ],
      },
      {
        heading: 'Contrôles et limites des exports',
        items: [
          'Les exports vérifient maintenant les coordonnées, triangles dégénérés, arêtes ouvertes/non-manifold et l’orientation des arêtes avant création du fichier.',
          'Les réglages du mémo 3MF sont indicatifs et ne sont pas appliqués automatiquement dans le slicer. La validation du maillage ne détecte pas toutes les auto-intersections et ne certifie pas la résistance ni l’imprimabilité.',
        ],
      },
    ],
  },
  {
    version: '1.5.0',
    date: '24 novembre 2026',
    title: 'Mode « 2 moitiés à coller » (impression 100 % à plat & arrondi 360°) + clavettes et goupilles 45°',
    sections: [
      {
        heading: 'Découpe 2 Moitiés à Coller & Alignement 45°',
        items: [
          'Nouveau sélecteur « 1 pièce (direct) | 2 moitiés à coller » dans l’étape 3 : permet d’imprimer chaque moitié 100 % à plat sur son plan de coupe (Z = 0 mm, 0 support) tout en obtenant un objet parfaitement arrondi sur les deux faces après collage.',
          '6 outils coplanaires (Fourche Occipitale, Canne J-Hook, Lame Bi-Manuelle, Stylet Plantaire, Pince en C, Selle Avant-Bras) : coupe longitudinale symétrique avec rainure en V à 45° intégrée + clavette courbe d’alignement imprimée à plat (et demi-vis mâles droites compatibles avec les embouts vissés TPU).',
          '3 modèles de révolution (Dôme Thumb-Saver, Double Rouleau Peanut Monobloc, Rouleau Plantaire Monobloc) : coupe transversale centrale avec cavités coniques 45° auto-portantes + goupille cylindrique cannelée (évacuation de colle) imprimée debout.',
          'Détection automatique « Déjà optimal en 1 pièce » sur les modèles qui n’ont pas besoin de collage (Berceau Sous-Occipital à semelle plate et rouleaux déjà modulaires en 3 pièces vissées TPU).',
        ],
      },
      {
        heading: 'Visualisation 3D & Exports Multi-Objets (.STL / .3MF)',
        items: [
          'Vue « Assemblé | Éclaté » désormais active en mode 2 moitiés pour écarter Moitié A et Moitié B et inspecter la clavette ou la goupille interne.',
          'Vue « Plateau » et exports .STL / .3MF mis à jour : disposition côte à côte sur Z = 0 mm sans chevauchement avec objets nommés distincts dans le .3MF (Moitie_A, Moitie_B, Clavette_Alignement / Goupille_Centrage, et Appuis_TPU en bi-matière).',
        ],
      },
    ],
  },
  {
    version: '1.4.0',
    date: '24 novembre 2026',
    title: 'Modèles 3D sculptés haute définition & bases de pose',
    sections: [
      {
        heading: 'Modèles Sculptés Haute Définition',
        items: [
          'Refonte complète des 10 géométries 3D avec résolution doublée (48–72 segments radiaux) et détails ergonomiques fonctionnels : empreintes digitales sur les manches, nervures dorsales de rigidité, collerettes d’épaulement, calotte tri-lobe, cannelures plantaires et collerettes striées anti-glisse.',
          'Berceau Sous-Occipital (posé au sol) équipé d’une véritable semelle anatomique 100 % plate à chanfrein 45°, gorge vertébrale sculptée et pont de renfort intégré.',
          'Embouts souples TPU enrichis d’une bague moletée de vissage à la main et d’un plafond interne conique à 45° auto-portant.',
        ],
      },
      {
        heading: 'Géométries conçues pour la pose sur plateau',
        items: [
          'Élimination des porte-à-faux critiques sur l’ensemble des 10 modèles (Canne J-Hook 100 % coplanaire, Dôme Thumb-Saver à cône ≤ 40°, Fourche et Lame à dos plat chanfreiné 45°, Peanut et Rouleau Plantaire cylindriques roulants à embouts plats 45°).',
          'Orientation plateau automatique à l’export .STL et .3MF : chaque pièce arrive déjà posée sur sa large face plate à Z = 0 mm dans votre slicer.',
          'Nouveau sélecteur 3D « Usage | Plateau » dans la barre d’outils pour inspecter la pose réelle sur le plateau d’impression avant export.',
        ],
      },
    ],
  },
  {
    version: '1.3.1',
    date: '24 novembre 2026',
    title: 'Curseurs à 3 crans centrés, interface épurée & dossier portable complet',
    sections: [
      {
        heading: 'Ergonomie & Interface',
        items: [
          'Les 4 curseurs de « Morphologie & Intensité » (Arrondi des points de contact, Gabarit anatomique, Texture de surface et Jeu de filetage) sont désormais verrouillés sur 3 crans stricts avec repères visuels sur la piste.',
          'Centrage mathématique exact à 50 % sur le choix du milieu (bille, cran central et libellé alignés au pixel), avec clic direct sur chaque libellé.',
          'Suppression du menu déroulant de choix du filament dans « Prêt pour l’impression 3D » pour une fiche plus claire centrée sur les recommandations dynamiques.',
        ],
      },
      {
        heading: 'Dossier Portable & Persistance',
        items: [
          'Le dossier release/ regroupe désormais l’exécutable portable, son icône dédiée (ErgoSculpt-3D.ico), README.md, CHANGELOG.md, le dossier documentation/ et settings/settings.json.',
          'Sauvegarde automatique des préférences (thème, zone, mode, réglages 3 crans, couleur, vue, slicer) dans settings/settings.json à côté de l’exécutable (les 3 cases de sécurité restent volontairement décochées au démarrage).',
        ],
      },
    ],
  },
  {
    version: '1.3.0',
    date: '24 novembre 2026',
    title: 'Embouts & Manchons Souples TPU à Visser (Bi-Matière)',
    sections: [
      {
        heading: 'Bi-Matière & Vissage 3D Imprimable',
        items: [
          'Nouveau mode « Embouts vissés (TPU) » disponible sur les 10 modèles : remplace les zones d’appui en plastique dur par des embouts ou manchons souples en TPU (95A / 85A) vissés sur le corps rigide.',
          'Règle mécanique respectée sur 100 % des modèles : la vis mâle hélicoïdale (gros pas 2,4 mm à 45°, sans supports) est toujours imprimée dans le corps rigide (PLA+ / PETG), jamais dans l’embout souple TPU (qui porte le taraudage femelle).',
          'Jeu de filetage réglable en direct (0,15 mm à 0,40 mm, défaut 0,25 mm) pour s’adapter à la tolérance de chaque imprimante 3D.',
          'Mode d’aperçu « Assemblé | Éclaté » dans la barre 3D + contraste visuel Corps rigide / Appuis TPU pour inspecter les filetages avant l’impression.',
        ],
      },
      {
        heading: 'Exports Bi-Matière Prêts à Imprimer',
        items: [
          'Export .STL séparé en 2 fichiers dédiés : Corps rigide (avec vis mâles) et Appuis TPU (posés à plat côte à côte sur Z = 0 mm, sans supports).',
          'Export .3MF multi-objets générant deux objets nommés distincts (Corps_Rigide et Appuis_TPU) côte à côte sur le plateau sans chevauchement.',
        ],
      },
    ],
  },
  {
    version: '1.2.0',
    date: '24 novembre 2026',
    title: 'Génération des maillages, Mode Jour/Nuit & Sécurité intégrée',
    sections: [
      {
        heading: 'Moteur 3D & Qualité d’impression',
        items: [
          'Le contrôle de fermeture et d’orientation des maillages est maintenant exécuté avant chaque export; il ne certifie ni l’absence d’auto-intersection ni la fabricabilité mécanique.',
          'Réécriture de createErgonomicTube() avec calottes hémisphériques soudées et couture radiale continue, et ajout d’un générateur de révolution fermé pour les rouleaux et dômes.',
        ],
      },
      {
        heading: 'Interface & Ergonomie',
        items: [
          'Nouveau bouton Mode Jour / Mode Nuit dans l’en-tête (thème complet de l’interface, éclairage et grille 3D adaptés, mémorisé automatiquement).',
          'Sélecteur explicite Plein | Filaire dans la barre du viewport 3D.',
          'Intégration directe de « 4. Mentions & Sécurité » juste au-dessus de « 5. Prêt pour l’impression 3D » (suppression du bouton/menu séparé), avec blocage immédiat des téléchargements .STL et .3MF dès qu’une case est décochée.',
          'Suppression du badge « Bien-être » à côté du numéro de version dans l’en-tête.',
        ],
      },
    ],
  },
  {
    version: '1.1.0',
    date: '24 novembre 2026',
    title: 'Interface simplifiée, Changelog intégré & Fenêtre maximisée',
    sections: [
      {
        heading: 'Nouveautés & Application Bureau',
        items: [
          'Ouverture automatique de la fenêtre en mode maximisé dès le démarrage.',
          'Exécutable portable versionné : ErgoSculpt-3D-v1.1.0-Portable.exe (numéro de version dans le nom du fichier et la barre de titre).',
          'Fenêtre Notes de version intégrée, accessible d’un clic sur le badge de version dans l’en-tête.',
          'Ajout du fichier CHANGELOG.md (historique des notes de version) à la racine du projet.',
        ],
      },
      {
        heading: 'Simplifications & Ergonomie',
        items: [
          'Onglet « À propos & Sécurité » (anciennement « Vision & Cadre Légal ») réécrit en langage clair pour le grand public, avec suppression du bloc « Pistes d’évolution ».',
          'Mode d’emploi pratique intégré directement dans « 2. Qui va manipuler l’objet ? » (suppression de l’encart redondant sous la vue 3D).',
          'Remplacement de « Détente à deux » par « Utilisé par une autre personne » et « Mode Par un proche ».',
        ],
      },
    ],
  },
  {
    version: '1.0.0',
    date: '24 novembre 2026',
    title: 'Première édition Windows portable 100 % hors-ligne',
    sections: [
      {
        heading: 'Fonctionnalités principales',
        items: [
          'Moteur 3D paramétrique temps réel : 5 zones musculaires × 2 modes (Auto-massage et Par un proche), soit 10 géométries distinctes.',
          'Réglages morphologiques en direct : arrondi des points de contact (15–95 %), gabarit anatomique (S / M / L), texture de surface et aperçu couleur du filament.',
          'Recommandation dynamique de matériau(x) (singulier/pluriel automatique) avec libre choix du filament.',
          'Exports .STL (réglages manuels + copie en 1 clic) et .3MF multi-slicers (Bambu Studio, OrcaSlicer, PrusaSlicer, Cura, Creality Print, 3MF Universel) orientés Z-up et posés à Z = 0 mm.',
          'Packaging Windows portable autonome 100 % hors-ligne (Three.js r128, Tailwind CSS et police Inter embarqués, icône multi-résolutions et dialogue natif Enregistrer sous).',
          'Cadre bien-être non médical et validation obligatoire des 3 engagements de sécurité avant téléchargement.',
        ],
      },
    ],
  },
];
