# Plan détaillé — internationalisation (i18n)

> Phase 6. Prérequis recommandés : **B (dons)** et **C.2 (en-têtes, bandeau RGPD, légal)** terminés,
> car ils ajoutent de l'interface — on extrait les chaînes **une seule fois**, après la dernière
> fonctionnalité d'interface. État de référence : **v2.7.0**, 37 tests.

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
- Ordre : `settings.locale` → `navigator.languages` ∩ langues supportées → `fr`.
- `document.documentElement.lang` mis à jour ; `<title>` et meta description par locale.
- Sélecteur discret dans l'en-tête (`data-action="setLocale" data-value="en"`), persistant.
- Aucun paramètre d'URL lu sans liste blanche (garde-fou `release-check --i18n`).

## 3. Lots et versions

| Lot | Version | Contenu | Effort |
| --- | --- | --- | --- |
| I1 — socle | **v2.9.0** ✅ | module `src/i18n/`, traduction automatique du DOM, `fmtNum`, `--i18n` | livré |
| I2 — anglais | **v2.10.0** | `en.js` complet (530 chaînes), sélecteur, persistance, `<html lang>`, recette | 1 j |
| I3 — ES / DE | **v2.11.0** | deux dictionnaires + recette de longueur (DE plus long) | 1,5 j |
| I4 — SEO (option) | — | `/en/`, `/de/` pré-générés, `hreflang`, titres/descriptions | 1 j |
| I5 — IT / PT / NL | — | à la demande, même mécanique | 0,5 j/langue |

## 4. Détail des tâches

### T1. Infrastructure `src/i18n/index.js` — ✅ v2.9.0
- `SUPPORTED_LOCALES = ['fr', 'en', 'es', 'de']`, `LOCALE_META` (libellé, `Intl` locale).
- `t(key, params)`, `hasKey`, `fmtNum`, `setLocale(locale, { persist })`.
- `applyStaticTranslations(root = document)` : parcourt `[data-t]`, remplace texte/attributs.
- **Recette** : `t('inconnu')` renvoie la clé ; `setLocale('fr')` restaure l'identique ; aucune exception si `localStorage` refuse.

### T2. Extraction du HTML (168 textes + 36 attributs) — ✅ v2.9.0, automatique
- Ajout de `data-t` (+ `data-t="title"` etc.) sur les nœuds concernés, **sans toucher au texte FR**.
- Fichiers : `index.html`.
- **Recette** : en FR, comparaison du DOM rendu avant/après (aucun écart) ; `--i18n` liste les clés.

### T3. Extraction de `src/app.js` — ✅ v2.9.0 (observateur DOM + `showToast`)
- Envelopper chaque libellé dans `t(...)` ; convertir les `innerHTML` en interpolations `t()`.
- Zones : `tZone` + `src/data/zones.i18n.js`.
- **Recette** : en FR, 0 changement visuel ; les 14 toasts, 6 cartes de zones, 6 cartes de slicers, rapports plateau et modals vérifiés.

### T4. Nombres et unités — ✅ v2.9.0
- `fmtNum` sur dimensions, poids, durées, jeu de filetage, rapports de plateau.
- **Recette** : FR → `1,4 mm` ; EN → `1.4 mm` ; aucune régression sur les valeurs entières.

### T5. Sélecteur de langue + persistance
- `data-action="setLocale" data-value="xx"` ; `settings.locale` ajouté au schéma existant (settings.json **et** localStorage) ; rechargement à chaud sans `reload()` (le modèle 3D n'est pas reconstruit pour un simple changement de texte).
- **Recette** : choix conservé après rechargement ; `navigator.language` respecté à la première visite ; `document.documentElement.lang` correct.

### T6. `release-check --i18n` — ✅ v2.9.0
- **Couverture** : toute clé utilisée (`t('...')`, `data-t`, `tZone`) existe dans chaque langue (hors FR) ;
  signale les clés **orphelines** (présentes mais plus utilisées).
- **Garde-fous** : aucune chaîne FR accentuée hors `src/i18n/fr.js` et `src/changelog.js` ; `<html lang>` cohérent ; pas de lecture de `location.search` pour la locale sans liste blanche.
- **Recette** : retirer une clé de `en.js` → échec explicite avec la clé ; la remettre → vert.

### T7. Recette par langue
- 12 variantes, 4 modals, 3 exports, 2 thèmes, en FR/EN/ES/DE.
- **Contrôle de longueur** : boutons et badges ne débordent pas (DE ~+15 %, FR ~+20 % par rapport à EN) ; `title`/`aria-label` traduits.
- **Recette** : capture d'écran par langue + 0 violation CSP + 0 erreur console.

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
