# Notes de version — ErgoSculpt 3D v1.8.1

**Date :** 25 novembre 2026  
**Distribution :** application Windows portable x64.

## Correctifs d'export (triangles dégénérés)

Les exports `.STL` et `.3MF` de plusieurs configurations étaient refusés par le validateur topologique, qui signalait des triangles dégénérés.

**Cause :** en mode « 2 moitiés à coller » ou à dos plat, une partie de l'anneau est aplatie sur le plan de découpe. Le sommet du milieu de cette demi-partie se retrouve alors exactement sur le centre de l'anneau. Lorsque deux anneaux consécutifs partagent ce centre (bague d'assise de vis et anneau du corps, ou bague de racine de filetage du boss rigide), ils partageaient un sommet et le triangle entre eux avait une aire nulle.

**Correctif :**
- Bague d'assise de vis décalée de 0,004 unité du plan de découpe (`createSculptedTube`).
- Bague de racine de filetage du boss rigide décalée de 0,006 (`createRigidThreadedBossGeometry`).
- Le validateur ne compte plus deux fois un triangle dont deux sommets sont confondus (`src/export/mesh-validation.js`).

Les mailles restent fermées : aucune arête ouverte, aucune arête non-manifold.

## Vérifications effectuées

- `node --test` — 10/10 tests passent, dont les nouveaux tests de non-régression sur la demi-pièce vissée et le boss rigide.
- 21 configurations de production contrôlées (outils coplanaires en mode « Embouts vissés (TPU) », monobloc et deux moitiés, boss rigide en trois modes) : aucune refusée par le validateur.
