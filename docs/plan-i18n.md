> **État : terminé — livré jusqu'en v2.13.2.** Socle v2.9.0, anglais v2.10.0, espagnol et
> allemand v2.11.0, unités v2.12.0, noms de fichiers v2.13.0, `--i18n --strict` et historique
> v2.13.1, modales d'export et archives v2.13.2. Restent en français, par décision : les notes
> de version antérieures à la 2.13.1 (mention affichée dans l'application).

# Plan détaillé — internationalisation (i18n)

> Phase 6. Prérequis recommandés : **B (dons)** et **C.2 (en-têtes, bandeau RGPD, légal)** terminés,
> car ils ajoutent de l'interface — on extrait les chaînes **une seule fois**, après la dernière
> fonctionnalité d'interface. État de référence initial : **v2.7.0**, 37 tests.

## 0. Constat chiffré : où est le texte

| Fichier | Volume | Détail mesuré |
| --- | --- | --- |
| `index.html` | **168 textes visibles uniques** + **36 attributs** | 16 `title`, 17 `aria-label`, 3 `placeholder`, 117 `id`, 69 contrôles |
| `src/app.js` | **~200 chaînes** | 14 `showToast(...)`, libellés de cartes générées (`innerHTML`), rapports plateau, modals |
| `src/data/zones.js` | **~55 chaînes** | 6 zones × 2 modes : titre, description, instructions, matériaux |
| `src/changelog.js` | **191 entrées** | historique des 11 versions |
| `public/` + docs | — | README, notes, roadmap, mentions |

**Total à traduire : ~450–500 chaînes** pour l'interface (hors historique et documentation).

Contraintes déjà en place, qui simplifient le travail :
- **aucun `innerHTML` avec donnée externe** : tout le texte est statique et embarqué → CSP inchangée ;
- **aucun `toLocaleString`** aujourd'hui : les nombres sont affichés avec un point décimal partout ;
- polices **auto-hébergées** (donc remplaçables, cf. §5) ;
- l'interface est déjà pilotée par attributs (`data-action`), donc un balisage `data-t` s'y insère sans heurter la CSP.

## 1. Décisions à prendre

| Sujet | Options | Recommandation |
| --- | --- | --- |
| Langues | EN seule · EN + ES + DE · vague complète | **EN d'abord**, puis ES et DE ; IT/PT/NL à la demande |
| Périmètre | interface · interface + notes de version · tout | **interface seulement** ; historique et README restent FR |
| Clés de traduction | clés sémantiques (`zone.neck.title`) · **texte FR comme clé** | **texte FR comme clé** : aucun identifiant à inventer, repli évident, diff lisible |
| URLs | une seule URL, choix client · `/en/`, `/de/` pré-générés | **client d'abord** (outil, SEO secondaire) ; I4 si besoin de référencement |
| Sens d'écriture | LTR seulement · RTL | **LTR** (FR/EN/ES/DE/IT/PT/NL) ; aucune langue RTL au périmètre |
| Unités | mm seulement · mm + pouces | **mm** ; les pouces seraient un lot séparé |
| Historique | FR · EN de la version courante · traduction complète | **FR conservé** avec mention « historique en français » |
| Textes légaux | traduits · FR fait foi | **FR fait foi**, traductions informatives avec clause de primauté |

## 2. Architecture (sans dépendance)

> **Écart assumé à l'implémentation** : l'esquisse ci-dessous est l'intention initiale ; le code
> livré n'a ni `src/i18n/fr.js` ni `src/data/zones.i18n.js`. Le français est la clé elle-même
> (repli intégré), les zones restent dans `src/data/zones.js`, et les fonctions s'appellent
> `fmtNum()` / `translateTree()` / `setLocale()`. Voir `docs/architecture.md`.

```
src/i18n/
├── index.js      # locale active, t(), tzNum(), applyStaticTranslations(), setLocale()
├── fr.js         # locale source : identité (repli) + libellés de langues
├── en.js         # { "Texte FR": "English text", ... }
├── es.js         # idem (vague 2)
└── de.js
src/data/zones.i18n.js   # traductions structurées du catalogue
```

### 2.1 Texte statique du HTML — sans marquer le balisage
- **Aucun attribut à ajouter sur les 168 textes** : `translateTree(document.body)` parcourt les
  nœuds texte (hors `script`/`style`/`code`/`textarea`/`pre`) et les attributs `title`, `aria-label`,
  `placeholder`, `alt`, puis remplace **uniquement** les chaînes présentes dans le dictionnaire.
- Repli naturel : une chaîne inconnue reste en français.
- **Exception ciblée** : une phrase contenant du balisage (`<strong>`, `<code>`) est découpée en
  fragments dans le DOM ; on pose alors `data-t` sur son conteneur pour que le texte complet serve
  de clé (traduction d'un bloc).

### 2.1bis Texte dynamique — un seul observateur
- `watchTranslations()` observe le DOM et traduit **tout sous-arbre ajouté** (cartes de zones, grille
  de slicers, historique, rapport de plateau, toasts) : aucun site de rendu modifié un par un.
- `showToast()` traduit titre et message : les 14 notifications sont couvertes sans être réécrites.

### 2.3 Locale et persistance
- Ordre : choix explicite (`localStorage` / réglages) → `navigator.languages` ∩ langues supportées → `fr`.
- `document.documentElement.lang` mis à jour ; `<title>` traduit par locale.
- Aucun paramètre d'URL lu sans liste blanche (garde-fou `release-check --i18n`).

### 2.4 Sélecteur de langue manuel (exigence)

**Contrôle retenu : `<select>` natif compact dans l'en-tête**, pas un menu maison.

```html
<label for="locale-select" class="sr-only">Langue</label>
<select id="locale-select" data-action="setLocale" data-event="change" data-with-value
        class="…" aria-label="Langue de l'interface">
  <option value="fr">FR</option>
  <option value="en">EN</option>
  <option value="es">ES</option>
  <option value="de">DE</option>
</select>
```

| Point | Décision | Raison |
| --- | --- | --- |
| Contrôle | `<select>` natif, libellés `FR / EN / ES / DE` | accessible au clavier, sélecteur système sur mobile (iOS/Android), zéro JS de popup, zéro piège de focus |
| Drapeaux | **non** | une langue n'est pas un pays (EN ≠ UK/US, ES ≠ ES-only) |
| Comportement | `setLocale(valeur)` puis **rechargement** (`location.reload()`) | le DOM courant est déjà dans la langue précédente ; recharger garantit une traduction propre (le texte FR est la clé) plutôt qu'un mélange |
| Persistance | `localStorage` (`ergosculpt.locale`) **et** `settings.locale` | survit au redémarrage de l'application de bureau, et le réglage est exportable |
| Première visite | `navigator.languages`, repli `fr` | un anglophone arrive directement en anglais |
| Place | en-tête, à gauche du thème | visible sur les deux onglets, ne dépend pas du panneau sécurité |
| Visibilité | masqué tant qu'**une seule** langue est disponible | pas de sélecteur à une entrée pendant les lots intermédiaires |
| Titre du document | `document.title = t(base)` après changement | sinon l'onglet reste en français |
| A11y | `<label class="sr-only">`, `aria-label`, focus visible | conforme AA |

**Recette du sélecteur** : présent/absent selon les dictionnaires disponibles ; changement FR→EN→DE→ES→FR ; après rechargement, langue conservée et `<html lang>` correct ; titre d'onglet traduit ; aucun débordement d'en-tête (vérifié à 1 500 px et 1 024 px) ; clavier (Tab + flèches + Entrée).

### 2.5 Le cas des phrases découpées par le balisage
31 fragments dans l'inventaire (phrases contenant `<strong>`/`<code>`), par exemple les 3 cases de sécurité,
la bannière « Usage bien-être », la carte de don, les avertissements d'export.
→ Poser `data-t` sur le conteneur (≈ 12 éléments) : le texte complet devient **une** clé.
→ Effet assumé : en langue traduite, la phrase est remplacée d'un bloc (la mise en gras interne est perdue) ;
en français, le balisage d'origine est conservé puisque rien n'est remplacé.

### 2.6 Unités de mesure (pays sans système métrique)

**Règle fondatrice : les unités d'affichage ne touchent JAMAIS la géométrie ni les exports.**
Les fichiers `.STL` / `.3MF` restent en millimètres — c'est le standard de tous les slicers, y compris
américains, et une conversion dans le maillage casserait l'échelle.

| Élément | Décision | Raison |
| --- | --- | --- |
| Cotes du modèle (L × P × H) | **converties** (mm → in) | c'est la seule mesure que l'utilisateur compare à un objet réel |
| Taille du plateau (saisie, affichage, alertes) | **converties**, saisie en pouces | les plateaux US sont annoncés en pouces (220 mm ≈ 8,66 in) |
| Rapport « ça rentre / ça déborde » | converti | cohérent avec la saisie |
| Géométrie exportée (`.STL`, `.3MF`, ZIP) | **toujours en mm** | standard slicer, aucune conversion |
| Buse, couche, parois, remplissage | **mm** | réglages machines normalisés partout |
| Filetage, goupilles (Ø 6 mm), jeux (0,25 mm) | **mm** | spécifications de fabrication, jamais converties |
| Poids (g) et durée | inchangés | universels |

**Deux systèmes, choisis explicitement** : `metric` (mm) par défaut, `imperial` (pouces décimaux).
Pas de fraction `1/16"` : l'impression 3D utilise le pouce décimal ; les fractions relèvent de la menuiserie.
Pas de bascule automatique d'après `navigator.language` : même un utilisateur américain imprime des
modèles en millimètres — le choix reste **opt-in**.

| Élément d'interface | Comportement |
| --- | --- |
| Sélecteur | `mm` / `in`, à côté du sélecteur de langue, persistant (`settings.unitSystem`) |
| Bandeau d'information | en impérial, une ligne discrète : « les fichiers exportés restent en millimètres » |
| Saisie du plateau | champ en pouces (`step 0.1`), **conversion en mm à la validation** (état interne toujours en mm) |
| Précision | pouces à 2 décimales (0,01 in ≈ 0,25 mm) ; millimètres à 1 décimale comme aujourd'hui |

**Module dédié** : `src/i18n/units.js` — `fmtLength(mm)`, `parseLengthToMm(texte)`, `fmtPlate(mm)`,
`UNIT_SYSTEMS`. Aucun `mm` codé en dur dans le code d'affichage (garde-fou de recette, comme `fmtNum`).



## 3. Lots et versions

| Lot | Version | Contenu | Effort |
| --- | --- | --- | --- |
| I1 — socle | **v2.9.0** ✅ | module `src/i18n/`, traduction automatique du DOM, `fmtNum`, `--i18n` | livré |
| I2 — anglais | **v2.10.0** | `en.js` (~190 clés), **sélecteur manuel**, `data-t` des 12 conteneurs, persistance, recette | 1–1,5 j |
| I3 — ES / DE | **v2.11.0** | deux dictionnaires + recette de longueur (l'allemand est ~15 % plus long) | 1,5 j |
| I4 — unités | **v2.12.0** | `src/i18n/units.js`, sélecteur mm/in, cotes et plateau convertis, exports inchangés (mm) | 0,5–1 j |
| I5 — SEO (option) | — | `/en/`, `/de/` pré-générés, `hreflang`, titres/descriptions | 1 j |
| I6 — IT / PT / NL | — | à la demande, même mécanique | 0,5 j/langue |

## 4. Détail des tâches

### T1. Infrastructure `src/i18n/index.js` — ✅ v2.9.0
- `LOCALES` (libellé, locale `Intl`, dictionnaire), `DEFAULT_LOCALE`, `LOCALE_STORAGE_KEY`.
- `t(texte, params)`, `normalizeKey`, `setLocale`, `initLocale`, `translateTree`, `watchTranslations`, `fmtNum`, `collectTranslatableStrings`.
- **Recette** : `t('inconnu')` renvoie la clé ; `setLocale('fr')` restaure l'identique ; aucune exception si `localStorage` refuse. ✅ (6 tests dédiés)

### T2. Extraction du HTML — ✅ v2.9.0, automatique
- Aucun marquage : parcours des nœuds texte et des attributs `title` / `aria-label` / `placeholder` / `alt`.
- **Exception** : 31 fragments issus du balisage → `data-t` sur ≈ 12 conteneurs (§2.5), **à faire en I2**.
- **Recette** : en FR, DOM rendu identique ; en EN, aucune phrase restée en français dans les panneaux.

### T3. Extraction de `src/app.js` — ✅ v2.9.0 (observateur DOM + `showToast`)
- Rendu dynamique couvert par `watchTranslations` ; toasts par `showToast`.
- Restent à traiter en I2 : les libellés **composés** (nombres + unités dans une phrase) — repli FR assumé tant qu'ils ne sont pas passés par `t(..., {params})`.

### T4. Nombres et unités — ✅ v2.9.0
- `fmtNum` sur épaisseur de paroi et jeu de filetage (4 sites) ; garde-fou `--i18n` contre tout `replace('.', ',')`.

### T5. Sélecteur de langue manuel + persistance — **I2**
- **Contrôle** : `<select id="locale-select">` natif, options `FR / EN / ES / DE`, `data-action="setLocale" data-event="change" data-with-value` (§2.4).
- **Comportement** : `setLocale(valeur)` → `localStorage` + réglages → `location.reload()` (le DOM courant est dans une autre langue, le texte FR est la clé) → `document.title = t(base)` au boot.
- **Visibilité** : masqué tant qu'une seule langue a un dictionnaire non vide.
- **Persistance** : `settings.locale` ajouté au schéma (`settings.json` **et** `localStorage`), restauré par `initLocale()`.
- **Recette** : changement FR→EN→DE→ES→FR, langue conservée après redémarrage, `<html lang>` et titre d'onglet corrects, **aucun débordement d'en-tête** à 1 500 px et 1 024 px, navigation clavier complète.

### T5bis. Inventaires et couverture — **I2**
- `window.__i18nMissing()` : liste les textes FR encore affichés qui ne sont pas dans le dictionnaire actif (boucle de traduction).
- Cible : **0 fragment FR** dans les panneaux et modals en EN/ES/DE ; l'historique (`#changelog-content`) reste hors périmètre et affiche une mention.

### T5ter. Contenu des dictionnaires — **I2 / I3**
- **157 textes complets + 34 attributs** (hors historique) + **31 phrases à conteneur `data-t`** ≈ **190 clés**.
- EN (I2) puis ES + DE (I3) ; l'allemand sert de test de longueur (±15 %).
- Méthode : dictionnaire de départ → build → `__i18nMissing()` → compléter → revalider, jusqu'à 0 manquant.

### T6. `release-check --i18n` — ✅ v2.9.0
- **Couverture** : toute clé utilisée (`t('...')`, `data-t`, `tZone`) existe dans chaque langue (hors FR) ;
  signale les clés **orphelines** (présentes mais plus utilisées).
- **Garde-fous** : aucune chaîne FR accentuée hors des dictionnaires (`src/i18n/{en,es,de}.js`) et de `src/changelog.js` ; `<html lang>` cohérent ; pas de lecture de `location.search` pour la locale sans liste blanche.
- **Recette** : retirer une clé de `en.js` → échec explicite avec la clé ; la remettre → vert.

### T7. Recette par langue
- 12 variantes, 4 modals, 3 exports, 2 thèmes, en FR/EN/ES/DE.
- **Contrôle de longueur** : boutons et badges ne débordent pas (DE ~+15 %, FR ~+20 % par rapport à EN) ; `title`/`aria-label` traduits.
- **Recette** : capture d'écran par langue + 0 violation CSP + 0 erreur console.

### T8. Unités de mesure — **I4**
- **Fichiers** : `src/i18n/units.js` (nouveau), `src/app.js` (`updateDimensionsOverlay`, modal plateau, rapport), `index.html` (sélecteur `mm`/`in`, champs avec `step` dynamique), réglages (`unitSystem`).
- **Périmètre de conversion** : cotes L×P×H, taille de plateau (saisie + affichage + alerte), rapport de fit.
- **Hors conversion** : exports, buse/couche/parois, filetage, goupilles, jeux, poids.
- **Recette** :
  - `fmtLength(166)` → `166 mm` / `6.54 in` ; `parseLengthToMm('8.66')` → `220` ;
  - aller-retour mm → in → mm : écart ≤ 1 mm sur la taille de plateau ;
  - **export identique** (même taille de fichier `.STL`) avant et après bascule d'unité ;
  - saisie invalide (`abc`, vide, négatif) → message, aucune modification d'état ;
  - bascule persistée après redémarrage ; bandeau « exports en mm » visible en impérial.

## 5. Pièges identifiés

| Piège | Parade |
| --- | --- |
| **420+ chaînes à extraire** = risque de régression visuelle | extraction sans toucher au FR, comparaison DOM avant/après en FR |
| Longueur des textes (DE) qui casse les boutons | recette par langue, `flex-wrap` sur les badges, libellés courts privilégiés |
| Clés = texte FR : modifier une phrase FR « perd » ses traductions | le contrôle `--i18n` signale les clés absentes ; une phrase FR n'est modifiée qu'avec sa traduction |
| Nombres à virgule (FR) vs point | `fmtNum` unique, aucun `toFixed` affiché directement |
| Textes légaux | FR fait foi, mention explicite dans les traductions |
| Invariant `AGENTS.md` « UI text must stay in French » | à remplacer, dans le même commit que I1, par « FR = locale source ; toute chaîne visible passe par `t()` / `data-t` » |
| `src/changelog.js` (191 entrées) | historique non traduit, mention dans le modal |
| Polices | sous-ensemble **latin** seulement (v2.7.1 : ~118 Ko téléchargés, `dist/` 0,98 Mo) ; toute langue hors Latin-1 exigera `latin-ext` en plus |
| SEO | une seule URL = pas de référencement multilingue ; I4 si nécessaire |
| CSP | dictionnaires embarqués (modules), aucun `eval`, aucun script tiers → politique inchangée |

## 6. Portes de sortie (par lot)

```powershell
node --test
node scripts/release-check.cjs
node scripts/release-check.cjs --web          # CSP + zéro inline
node scripts/release-check.cjs --i18n         # couverture des clés (nouveau)
node scripts/release-check.cjs --release
```

Recette navigateur : 12 variantes + 4 modals + 3 exports **par langue**, 0 violation CSP, 0 erreur console.
Recette de longueur : captures FR/EN/DE côte à côte (aucun débordement).

## 7. Effort et séquence

| Étape | Contenu | Effort |
| --- | --- | --- |
| 1 | B (dons) puis C.2 (bandeau, légal) — dernières chaînes d'interface | (plan phase 5) |
| 2 | I1 socle + extraction FR, aucune traduction | 2–3 j |
| 3 | I2 anglais, recette complète | 1 j |
| 4 | I3 ES + DE | 1,5 j |
| 5 | I4 SEO (si besoin) | 1 j |

## 8. Hors périmètre

Langues RTL, unités impériales, traduction de l'historique (`changelog.js`), traduction de la documentation
produit (README, notes de version, roadmap), messages d'erreur Electron, contenus marketing.
