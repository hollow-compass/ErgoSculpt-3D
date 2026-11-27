# Notes de version — ErgoSculpt 3D v2.13.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Les **noms de fichiers exportés** et le **rapport de plateau** suivent désormais la langue choisie. Modèles, géométrie et exports sont inchangés.

## Noms de fichiers dans la langue active

| Langue | Archive `.ZIP` de `.STL` séparés |
| --- | --- |
| FR | `ErgoSculpt_3D_Nuque_Cervicales_2_moities_STL_separes.zip` |
| EN | `ErgoSculpt_3D_Neck_Cervical_2_halves_Separate_STL.zip` |
| DE | `ErgoSculpt_3D_Nacken_Halswirbel_2_Halften_Einzelne_STL.zip` |

Le nom de chaque pièce suit la même règle : moitiés, goupilles d'alignement et de centrage, écrous rigides, appuis TPU, corps rigide. La translittération est **ASCII** (accents, `ß`, `Ø`, `œ`), les séparateurs sont propres et la longueur bornée : les noms restent lisibles et sûrs sur tous les systèmes, y compris dans les archives.

## Rapport de plateau

« Tient » / « Dépasse », dépassement chiffré, pièces trop grandes, zone utile, marge de sécurité et mention du contrôle indicatif s'affichent dans la langue active, avec les nombres et unités au format local. « Calcul du modèle en cours… » est traduit aussi.

## Métadonnées d'export

Le `.3MF` déclare la **langue active** (`xml:lang`) et sa description ainsi que le titre de la pièce sont traduits.

## Vérifications

- `node --test` — **52/52 tests** (4 nouveaux : translittération, caractères spéciaux, longueur, suffixes indexés).
- Noms réellement générés par l'application dans les trois langues, vérifiés.
- Version française inchangée (mêmes noms, même rapport).
- `release-check --web --i18n` vert ; `dist/` inchangé en taille.

## Reste à faire pour « 100 % des textes »

Trois familles restent en français et feront l'objet d'une prochaine version : les **textes des modales d'export** (listes de pièces, encarts d'alerte, mémo), l'**historique des versions** (option B validée : deux dernières versions traduites + mention) et le mode de contrôle **`--i18n --strict`** couvrant tous les états.
