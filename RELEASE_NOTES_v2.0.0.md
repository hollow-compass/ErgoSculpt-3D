# Notes de version — ErgoSculpt 3D v2.0.0

**Date :** 25 novembre 2026  
**Distribution :** application Windows portable x64.

Cette version marque le changement de méthode d'assemblage : les 2 moitiés des outils ne s'alignent plus par une clavette, mais par des **goupilles cylindriques Ø 6 mm**. La clavette (introduite en v1.9.0) disparaît : elle pouvait se loger à l'envers, la goupille ne peut pas.

## Les 2 moitiés s'alignent par 3 goupilles Ø 6 mm

Dans le mode « 2 moitiés à coller » (coupe longitudinale), les 6 outils manuels coplanaires étaient alignés par une **clavette** qui s'emboîtait dans une rainure en V. Une rainure en V étant symétrique, la clavette pouvait aussi se loger à l'envers : le collage se faisait alors sur un montage faux, difficile à repérer.

**Maintenant :**
- Chaque moitié est percée de **3 logements cylindriques Ø 6 mm** (aux 2 extrémités et au milieu) dans son plan de joint.
- **3 goupilles cylindriques Ø 6 mm**, imprimées debout sur le plateau (0 support), traversent les deux moitiés et les verrouillent en position.
- Un cylindre n'a **aucun sens de montage** : l'erreur d'assemblage est impossible, et les trous + goupilles sont bien visibles en vue éclatée.

**Assemblage :** glisser les 3 goupilles dans les logements de la moitié du haut, poser la moitié du bas, puis coller (cyanoacrylate gel ou époxy 2K) après un ponçage très léger des faces planes.

## J-Hook : premier modèle en formes géométriques

La Canne de Levier Scapulaire (J-Hook) est redessinée en primitives : **manche droit Ø 29 mm**, **crochet en demi-tour d'arc**, **pointe conique**, **galet sphérique de préhension** et repose-doigts en barre droite. La section est simplifiée (plus d'empreintes digitales, plus de pommel). La **nervure dorsale de 1,8 mm est conservée** : la coupe longitudinale la duplique par symétrie, donc une nervure sur chaque face.

Conséquences : encombrement ramené à **119 × 36 × 153 mm** (contre 125 × 77 × 158 mm), poids estimé **105 g**, temps d'impression **~195 min** — moins de matière, moins de porte-à-faux, toujours sans support.

C'est un pilote : les 5 autres outils coplanaires gardent leurs formes organiques le temps de valider la ligne.

## Correction — embout TPU « peanut » (bas du dos / auto-massage / embouts vissés)

Le « disque » très fin visible sous le galbe de l'embout TPU est **supprimé**. La bague de base de l'embout reprenait le rayon **maximal** du galbe (33,5 mm) au lieu de son rayon de base (21,6 mm) : elle créait une bride de 1,8 mm d'épaisseur sous l'œuf.

La base du galbe est par ailleurs élargie (rayon de 16,6 à **21,6 mm**, paroi de 4,8 à **9,8 mm**) : l'embout ne fléchit plus sous le poids du rouleau et retrouve le galbe de la version monobloc. La bague de base est désormais calculée depuis le profil réel de l'embout, le défaut ne concernant plus aucun autre embout TPU.

## Correction — pastilles TPU de la « lame bi-manuelle » (bas du dos / par un proche / embouts vissés)

Les 2 pastilles TPU étaient **noyées dans la lame** : leur point d'ancrage était figé à une ordonnée fixe alors que la face inférieure de la lame est courbe. L'ancrage est maintenant calculé sur la surface réelle de la lame — les pastilles reposent dessus et **dépassent franchement** (hauteur de l'outil 83 → 90 mm), pour que la lame ne touche pas le dos de la personne.

## Version monobloc de la « lame bi-manuelle » : les 2 points galbés sont dans la lame (bas du dos / par un proche)

La version monobloc et la version à embouts TPU vissés n'avaient **pas la même forme** : la seconde portait 2 galbes vers le bas, la première une lame lisse.

La version monobloc a désormais **les 2 mêmes points d'appui galbés vers le bas**, directement dans la lame : elle est élargie côté extérieur aux 2 emplacements des pastilles (x = ± 32 mm), sur une longueur calculée avec la formule exacte de hauteur de l'embout TPU. Les deux versions ont ainsi **la même silhouette** (hauteur **90 mm** dans les deux cas).

Les flancs des galbes restent **verticaux** (flancs d'empreinte, aucun porte-à-faux) : la pièce continue de s'imprimer **à plat, sans support**.

## Interface simplifiée

- La rubrique **« Fabrication / Découpe »** disparaît de l'interface : la découpe en 2 moitiés est désormais imposée pour les modèles qui le permettent (les modèles non sécables — berceau sous-occipital et variantes à embouts vissés — restent en 1 pièce, indiqués par le texte « Déjà optimal en 1 pièce »). Seules les **instructions de découpe et de collage** restent affichées, sous le bloc « Points d'appui ».
- Le badge de zone dans l'en-tête « Zone de tension musculaire » est retiré : il faisait doublon avec la grille de sélection juste en dessous.

## Détail technique du perçage

Les logements sont percés dans un tube balayé le long d'une courbe : chaque section d'anneau coupe le cylindre du logement sous forme de bande de demi-largeur √(R² − d²). La morphologie du percement est continue entre « plan de joint plein » et « logement complet », et les anneaux sont **affinés localement** autour de chaque logement pour que le bord du trou reste rond. Le fond du logement est **plat** (avec une amorce conique) : la goupille s'assoit sur une face plane, ce qui auto-centre l'alignement.

Ce perçage a aussi permis de corriger un **bug graphique** sur les courbes fermées (crochet du J-Hook, pince en C, avant-bras) : une section éloignée pouvait avoir sa tangente quasi perpendiculaire à une goupille, ce qui reportait le percement hors du plan de joint et créait des lames dans le modèle.

## Les trous sont maintenant vraiment ronds

Les anneaux qui encadrent chaque logement étaient espacés à pas constant le long de la courbe. Résultat : les points du bord du trou se tassaient aux extrémités du percement et le trou se lisait comme un **polygone à une trentaine de facettes** (pas angulaire de 28°).

Les anneaux sont désormais replacés sur des **angles réguliers du cercle** du percement : le bord compte plus de 100 points et le pas angulaire tombe à **4,7°**. Le trou est percé au bon rayon sur toute sa circonférence, et le maillage reste fermé, sans triangle dégénéré.

## Vérifications effectuées

- `node --test` — 12/12 tests passent, dont le test de non-régression sur le logement percé (maillage fermé, axe creux jusqu'au fond, goupille conforme) et le nouveau test sur la **répartition régulière du bord du trou**.
- Export `.3MF` des 24 configurations (6 zones × 2 modes × 2 types d'assemblage) : aucune refusée par le validateur.
- Build Vite réussi sur les sources modifiées.
