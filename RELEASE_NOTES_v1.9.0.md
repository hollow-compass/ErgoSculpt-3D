# Notes de version — ErgoSculpt 3D v1.9.0

**Date :** 25 novembre 2026  
**Distribution :** application Windows portable x64.

## Clavettes triangulaires : plus de montage à l'envers

Dans le mode « 2 moitiés à coller » (coupe longitudinale), les 6 outils manuels coplanaires sont assemblés grâce à une **clavette d'alignement** imprimée séparément, qui s'emboîte dans une rainure en V 45° et recentre les deux moitiés lors du collage.

**Avant :** la clavette avait une section « losange tronqué » (crête vers le haut, base plate vers le bas) et la rainure en V existait dans **les deux moitiés**, en miroir. Cette rainure étant symétrique, la clavette pouvait aussi s'y loger **à l'envers** : elle descendait au fond de la rainure en laissant un jeu d'environ 0,6 mm, et le collage se faisait sur un montage faux, difficile à repérer avant de serrer.

**Maintenant :**
- La clavette est une **crête triangulaire 90°** : pointe vers le haut (2,75 mm), base plate de 2,4 mm. Elle s'imprime **pointe en haut**, sur sa base, toujours sans support.
- La **rainure en V 45° est usinée dans la moitié du haut** : elle reçoit la pointe de la crête.
- La **moitié du bas reçoit un logement à fond plat** (parois à 45°, fond de 1,8 mm) qui porte la base plate de la clavette. Les deux moitiés conservent donc un logement, comme dans la version précédente.
- Conséquence : à l'envers, la base plate de la clavette bute sur la gorge de la rainure et ne peut pas descendre dans le logement. **Le montage inversé est physiquement impossible** — vérifié numériquement : aucune position depose valide n'existe pour une clavette inversée.

## Précisions de fabrication

- La clavette est imprimée dans le même sens que son montage (pointe en haut) : elle se pose telle quelle dans la rainure de la moitié du haut, puis la moitié du bas remonte sur sa base plate.
- Jeu conservé : **0,22 mm** perpendiculaire aux parois, comme avant.
- La section est recalée sur la demi-largeur **réelle** de la rainure (limitée par la largeur locale du corps) et son emprise est déduite de la zone à pleine profondeur de la rainure : la clavette ne traverse plus les deux moitiés.
- Les extrémités de la clavette se ferment sur un cône, plus sur une arête vive : pièce plus facile à éjecter du plateau, sans triangle dégénéré dans le maillage.

## Vérifications effectuées

- `node --test` — 11/11 tests passent, dont le nouveau test de non-régression sur la clavette (maillage fermé, crête à cheval sur le plan de joint, montage inversé impossible).
- Contrôle numérique de la géométrie réelle de l'application, sur le J-Hook (Trapèzes / Épaules, auto-massage) et sur la Fourche Occipitale : jeu perpendiculaire minimal mesuré entre la clavette et la matière des deux moitiés = **0,22 mm** ; clavette inversée = **aucune position depose possible**.
- Build Vite réussi sur les sources modifiées.
