# Notes de version — ErgoSculpt 3D v2.14.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Le berceau sous-occipital peut recevoir quatre patins adhésifs : une option, désactivée par défaut, ajoute des logements sous la semelle. Les onze autres modèles et tous les exports existants sont inchangés.

## Une option, un seul modèle

Le berceau sous-occipital est le seul accessoire qui travaille au sol, avec le poids du corps. Un interrupteur **« Empreintes pour patins antidérapants »** apparaît donc uniquement sur *Nuque & Cervicales / Auto-massage*, dans les réglages de morphologie.

- **Désactivé par défaut** : la semelle reste pleine, strictement identique à la version précédente.
- **Activé** : quatre logements **Ø 12,6 mm × 1,8 mm** sont creusés sous la semelle pour des patins silicone adhésifs Ø 12 mm.
- Le choix est mémorisé dans les réglages, comme les autres options.

## Géométrie

Le fond de la semelle est désormais triangulé lorsqu'un logement est demandé : les quatre cavités ont une **entrée chanfreinée à 0,4 mm**, une **paroi verticale** et un **fond plat**. Le bord extérieur réutilise les sommets de l'anneau de chanfrein, ce qui garantit un maillage fermé.

- Diamètre réel **12,6 mm** (patin Ø 12 + jeu 0,3 mm) quel que soit le gabarit choisi.
- Logements à au moins **4 mm du bord**, hors du chanfrein d'impression.
- La semelle reste **100 % plane au contact** : seules les quatre cavités sont en retrait.

| Option | Triangles de la semelle | Maillage |
| --- | --- | --- |
| Désactivée | 4 032 | identique à la v2.13.2 |
| Activée | 4 566 | fermé, 0 non-manifold, 0 dégénéré |

## Vérifications

- `node --test` — **56/56**, dont 4 nouveaux tests : fermeture du maillage, volume retiré conforme à 4 × π r² h, fonds à 1,8 mm aux positions attendues, normales tournées vers l'extérieur du solide.
- Export `.STL` généré avec l'option active : validation topologique au vert.
- Libellés et aide traduits en anglais, espagnol et allemand.
- Aucune autre variante touchée : la branche géométrique est propre au berceau.

## Impression

Les logements s'ouvrent vers le bas : leur plafond forme un **pont de 12,6 mm** au-dessus du plateau. Vérifiez ce pont sur votre machine ; à défaut, la semelle pleine (option désactivée) reste disponible, et la consigne « surface non glissante » s'applique toujours.
