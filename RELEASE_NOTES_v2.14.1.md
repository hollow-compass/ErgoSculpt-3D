# Notes de version — ErgoSculpt 3D v2.14.1

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Correctif ciblé des empreintes antidérapantes livrées en v2.14.0.

## Ce qui n'allait pas

Le pied des deux piliers du berceau descend jusqu'au fond de la semelle et son rayon atteint environ 23 mm. Les quatre logements de patins tombaient dans cette zone : une paroi de pilier traversait chaque cavité, rendant les patins inutilisables.

## Correctif

Quand l'option **« Empreintes pour patins antidérapants »** est active, le pied des piliers est remonté de **4,5 mm** dans la semelle (il reste entièrement noyé dans la matière). Le plafond des logements se trouve ainsi **4,5 mm sous le pied des piliers** : les quatre cavités sont dégagées.

- Silhouette extérieure, dessus et encombrement du berceau inchangés.
- **Option désactivée** : géométrie strictement identique à la v2.14.0.
- Positions, diamètre (Ø 12,6 mm), profondeur (1,8 mm) et marge au bord inchangés.

## Vérifications

- `node --test` — **56/56**.
- Contrôle du dessous dans l'application, option active : les quatre logements sont dégagés.
- Export `.STL` généré avec l'option active : validation topologique au vert.
