# Notes de version — ErgoSculpt 3D v2.2.0

**Date :** 26 novembre 2026  
**Distribution :** application Windows portable x64.

Une règle simple est désormais appliquée et **vérifiée automatiquement** : *une goupille d'alignement ne doit jamais traverser la matière d'une autre pièce*, sinon elle ne peut pas être mise en place au collage.

## La fourche occipitale : 2 goupilles étaient bloquées

Sur **nuque / par un proche**, la 3ᵉ goupille du manche était plantée **dans la matière des 2 embouts de fourche** (la base de chaque fourche, large de 15,5 mm, démarre à 0,7 mm du plan de joint) et la 1ʳᵉ goupille de fourche **effleurait le capuchon du manche**.

**Corrigé :**
- Les 3 logements du manche sont repositionnés (t = 0,64 au lieu de 0,78) : ils sont désormais à plus de 2 mm de la matière des fourches.
- Le 1ᵉʳ logement de fourche est remonté (t = 0,36 au lieu de 0,26) : il dégage le capuchon du manche.

Les 10 autres variantes (8 outils coupés en longueur + les 3 outils en coupe transversale) ont été auditées de la même façon : **0 conflit**.

## L'export refuse maintenant une goupille bloquée

Pour que la règle ne puisse plus être oubliée à la prochaine modification de la géométrie, l'export la **contrôle** :

- l'axe de chaque goupille est échantillonné en 4 points ;
- pour chaque autre pièce du modèle, on compte les croisements d'un rayon avec sa surface : un nombre **impair** signifie que le point est **dans la matière** de cette pièce → la goupille est bloquée ;
- dans ce cas, l'export s'interrompt : *« Export interrompu — goupille bloquée »*, aucun fichier n'est produit.

Le contrôle s'exécute sur la **pose d'assemblage** (pas sur la vue éclatée) et tient compte des réglages d'intensité, de gabarit et de texture. Vérifié sur **198 combinaisons** (11 variantes × 18 réglages) : **aucun faux positif**.

## Vérifications effectuées

- `node --test` — **18/18 tests passent**, dont un nouveau test de non-régression sur le contrôle « goupille bloquée » (il détecte une goupille qui traverse une autre pièce, et ne déclenche ni sur une pièce creusée ni sur une pièce éloignée).
- Contrôle à blanc sur les 48 configurations (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés) : **0 blocage**.
- Contrôle positif : en remettant une goupille du manche à son ancienne position, le contrôle la détecte bien (6 blocages signalés) et ne signale plus rien une fois la position rétablie.
- Export des **248 objets** : aucun refusé par le validateur de maillage.
