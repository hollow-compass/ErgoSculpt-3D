# Notes de version — ErgoSculpt 3D v2.12.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Deux ajouts : les **unités au choix** (millimètres ou pouces) et une **consigne antidérapante** sur le berceau sous-occipital. Les modèles et les exports ne changent pas.

## Unités : mm ou in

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

## Consigne antidérapante

La zone **Nuque & Cervicales / Auto-massage** (berceau sous-occipital, le seul modèle qui travaille au sol) indique désormais : « Posez toujours le berceau sur une surface **non glissante** (tapis, serviette). » Traduit dans les quatre langues.

Les logements pour patins adhésifs restent prévus dans un lot ultérieur, après un retour d'impression.

## Vérifications

- `node --test` — **48/48** (5 nouveaux tests : conversions, aller-retour, saisies invalides, précision, système inconnu).
- **Export identique** avant et après bascule : 2 511 684 octets dans les deux unités (fourche occipitale) — preuve que la conversion est purement cosmétique.
- Recette FR/EN : `L 157 mm` / `L 6.18 in`, plateau saisi en pouces, rapport de débordement converti, 0 erreur console.
- Les quatre langues conservent leur typographie (espace avant les deux-points en français uniquement).
