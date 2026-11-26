# Notes de version — ErgoSculpt 3D v2.1.1

**Date :** 26 novembre 2026  
**Distribution :** application Windows portable x64.

Corrections issues du premier test d'impression (J-Hook) : la longueur des goupilles d'alignement et la garantie que les 2 moitiés sont bien le miroir l'une de l'autre.

## La goupille fait exactement le double du logement

Les logements percés dans les 2 moitiés font **5 mm** de profondeur (à l'échelle 100 %). La goupille qui les traverse mesurait **11,52 mm** : trop longue de 0,36 mm de chaque côté, elle dépassait donc des logements au lieu d'y rester engagée (un plancher de longueur minimum la rendait plus longue que les 2 trous).

**Maintenant :**
- La goupille fait **EXACTEMENT 2 fois la profondeur du logement** : **10 mm** pour un logement de 5 mm — une **taille paire**, vérifiable à la règle sur la pièce imprimée.
- Les 2 faces planes se plaquent l'une contre l'autre : plus de jour axial entre les moitiés.
- Les 3 goupilles transversales suivent la même règle : logements de **8 / 10 / 11 mm** → goupilles de **16 / 20 / 22 mm**.

Les profondeurs sont désormais exprimées en **millimètres entiers**. Elles suivent le réglage « gabarit » : les valeurs ci-dessus sont celles de l'échelle 100 %.

## Les 2 moitiés sont le miroir exact l'une de l'autre

Les 2 moitiés des **8 outils coupés en longueur** sont produites par un seul algorithme : la seconde est le **miroir analytique** de la première — nervure dorsale, texture et bossages compris. Contrôle sur le modèle réel : **0 sommet non apparié** sur les 8 outils (de 11 494 à 24 808 sommets par moitié).

Cette garantie est désormais **verrouillée par un test de non-régression** : le test reconstruit le J-Hook avec ses options réelles (nervure, collier, texture, 3 logements de goupille) et vérifie que chaque sommet de la moitié haute a son miroir exact dans la moitié basse, et réciproquement.

## Vérifications effectuées

- `node --test` — **17/17 tests passent**, dont 2 nouveaux :
  - la goupille fait exactement 2 fois la profondeur du logement (aux 4 gabarits testés) et la profondeur est un entier de millimètres ;
  - les 2 moitiés d'un outil coupé en longueur sont le miroir exact l'une de l'autre, dans les 2 sens.
- Contrôle sur le modèle réel des 8 outils coplanaires : **0 sommet non apparié**, goupilles de **10 mm** partout.
- Export des **48 configurations** (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), **248 objets** : aucun refusé par le validateur de maillage.
