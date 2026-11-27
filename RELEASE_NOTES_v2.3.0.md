# Notes de version — ErgoSculpt 3D v2.3.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64.

Trois corrections issues du cycle d'impression et de tes retours : les goupilles ne laissent plus de jour entre les moitiés, le J-Hook gagne une 4ᵉ goupille dans sa base, et l'embout TPU du dôme tri-lobe se détache enfin en vue éclatée.

## 1. Plus de jour entre les 2 moitiés (tous les outils coplanaires)

Les goupilles Ø 6 mm faisaient exactement **2 × la profondeur du logement** (10 mm pour un logement de 5 mm). Elles venaient donc **buter au fond des 2 logements** avant que les faces de collage se touchent — d'où le léger jour constaté sur la fourche occipitale et le J-Hook.

**Corrigé :** les goupilles Ø 6 mm font désormais **2 × profondeur − 1 mm**, soit **9 mm** pour un logement de 5 mm (0,5 mm de jeu à chaque extrémité). Les faces de collage se plaquent, la goupille ne sert plus de cale.

Le jeu axial est une **cote physique** : il reste de 1 mm quel que soit le gabarit choisi (ce n'est pas une valeur mise à l'échelle).

Les **goupilles transversales à clé** (16 / 20 / 22 mm des trois outils coupés en travers) ne changent pas : le boss plat de la clé en D centre déjà l'assemblage et le jeu y est nul — le dôme tri-lobe s'assemble correctement.

## 2. Canne J-Hook : 4ᵉ goupille dans la base

Une goupille supplémentaire est ajoutée dans la **base du manche** (t = 0,10), à l'endroit où le tube est le plus long et le plus libre. Les 4 goupilles sont réparties du talon à la pointe : les 2 moitiés ne peuvent plus glisser ni s'écarter en bout, et l'alignement est parfait sur toute la longueur.

Le panneau « 2 moitiés » indique maintenant le **nombre réel** de goupilles (4 pour le J-Hook, 3 pour les autres outils) au lieu du « 3 » figé.

## 3. Vue éclatée : l'embout TPU du dôme tri-lobe se détache

Sur « Trapèzes & épaules / par un proche » avec embouts vissés TPU, l'embout restait **collé au modèle** en vue éclatée : le décalage d'éclaté suivait l'axe de la coupe, donc l'embout partait avec la moitié B au lieu de s'en écarter (les deux déplacements se compensaient).

**Corrigé :** l'embout est solidaire de la moitié qui porte sa vis, puis écarté d'une distance suffisante pour **sortir complètement de la pièce** (≈ 17 mm de dégagement à l'échelle 100 %).

## Vérifications

- `node --test` — **18/18 tests passent**, dont le test de longueur des goupilles mis à jour (2 × profondeur − 1 mm pour les goupilles Ø 6 mm ; 2 × profondeur pour les transversales à clé).
- **24 configurations** (6 zones × 2 modes × 2 types d'assemblage) exportées : **0 refus** du validateur de maillage, **0 goupille bloquée** (le contrôle automatique de la v2.2.0 inclut la nouvelle goupille du J-Hook).
- Vue éclatée vérifiée sur le dôme tri-lobe : l'embout TPU ne recouvre plus la vis (dégagement mesuré : 0,81 unité, soit ≈ 17 mm à l'échelle 120 %).
