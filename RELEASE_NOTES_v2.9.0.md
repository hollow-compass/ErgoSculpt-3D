# Notes de version — ErgoSculpt 3D v2.9.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Cette version ne change **rien à l'écran en français**. Elle pose le socle qui rendra l'interface disponible en plusieurs langues (lot suivant : l'anglais).

## Le principe : le français reste la source

Chaque texte français sert **de clé de traduction**. Concrètement :

```js
t('Soutenir le projet')                       // → traduction active, ou le français
t('Imprimer en {mat} ?', { mat: 'PETG' })     // → « Imprimer en PETG ? »
```

- aucun identifiant technique à inventer (`zone.neck.self.title`…) ;
- aucune duplication de phrase dans le balisage ;
- **repli évident** : une traduction manquante laisse le français — jamais de trou ni de clé technique affichée.

## Ce que contient le socle

| Élément | Rôle |
|---|---|
| `src/i18n/index.js` | `t`, `setLocale`, `translateTree`, `watchTranslations`, `fmtNum`, `collectTranslatableStrings` |
| `src/i18n/en.js` · `es.js` · `de.js` | dictionnaires `"Texte français": "Traduction"` (vides pour l'instant) |
| `window.__i18nStrings()` | inventaire des chaînes de la page — **530 chaînes** relevées sur l'application réelle |
| `release-check --i18n` | valide les dictionnaires, `<html lang>`, l'absence de locale lue dans l'URL et de séparateur décimal codé en dur |

**Traduction automatique du dynamique** : un observateur DOM traduit chaque sous-arbre ajouté (cartes de zones, grille de slicers, historique, rapport de plateau), et les notifications passent par `showToast`. Aucun site de rendu n'a été modifié un par un.

## Nombres

`fmtNum()` remplace les virgules codées en dur : **1,4 mm** en français, **1.4 mm** en anglais. Les quatre endroits concernés (épaisseur de paroi, jeu de filetage ×3) l'utilisent désormais.

## Vérifications

- `node --test` — **43/43** (6 nouveaux tests sur les clés, les paramètres, les langues et les nombres).
- `release-check --i18n` — vert (les dictionnaires vides sont signalés comme avertissement jusqu'aux lots I2/I3).
- **En français : rendu identique** (capture comparée, virgule décimale conservée, 0 erreur console).
- **En anglais**, avec un dictionnaire de 9 clés de test : panneau « Mentions & Sécurité », libellés du plateau et **cartes de zones re-rendues après changement de zone** correctement traduits ; `<html lang>` passe à `en` ; 0 erreur console.
