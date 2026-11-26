# Notes de version — ErgoSculpt 3D v2.1.0

**Date :** 25 novembre 2026  
**Distribution :** application Windows portable x64.

Cette version est un correctif d'assemblage : les outils coupés **en travers** s'alignent par une goupille centrale qui, jusqu'ici, ne pouvait pas empêcher les 2 moitiés d'être collées de travers.

## Les goupilles transversales ont une clé anti-rotation

Les 3 outils en coupe transversale — **bas du dos / auto-massage** (rouleau « peanut »), **voûte plantaire / auto-massage** (rouleau concave) et **trapèzes & épaules / par un proche** (dôme « thumb-saver ») — sont assemblés par **1 goupille centrale cylindrique**. Un cylindre n'a aucun sens de montage, mais il n'a pas non plus de **référence angulaire** : les 2 moitiés pouvaient se coller **légèrement de travers**.

C'était invisible sur les 2 rouleaux (ils sont de révolution : une rotation ne change rien), mais net sur le dôme tri-lobe « thumb-saver », dont les 3 empreintes digitales se retrouvaient décalées.

**Maintenant :**
- La goupille porte un **plat** (section en D) et le logement un **boss plat** de même forme : il n'existe plus qu'**une seule position d'assemblage** possible, le vrillage est impossible.
- Le plat est un **plan vertical** : c'est une paroi d'empreinte, donc **0 support**, et la goupille s'imprime toujours **debout** sur son plateau.
- Le plat fait 22 % du rayon du logement (1,4 mm sur le rouleau « peanut », 1,7 mm sur le dôme et le rouleau plantaire) et son plan est à un **jeu radial de 0,22 mm** du boss du logement : la goupille s'emboîte avec exactement le même jeu que sa partie ronde, sans forcer.
- Sur les 2 rouleaux, les moitiés sont pivotées de ∓90° autour de l'axe : le plat est **miroir sur la moitié gauche**, pour que les 2 boss plats restent alignés une fois assemblés (écart mesuré : 0,000°).

**Assemblage :** engager le plat de la goupille dans le boss plat du logement (un seul sens possible), poser la seconde moitié, puis coller (cyanoacrylate gel ou époxy 2K) après un ponçage très léger des faces planes.

## Détail technique — le fond conique raccourci

Le fond du logement est un cône qui se referme sur un apex (auto-supportant, sans support). Avec un boss plat, un cône trop haut aurait fait **descendre le plan du boss à plus de 45°** de l'horizontale : le fond du logement serait alors devenu un porte-à-faux (le logement est percé vers le bas dans la moitié supérieure).

Le cône de fond a donc été **raccourci** (44,5° → 32°) : le plan du boss plat est désormais à **38,7°** de l'horizontale, et le cône circulaire à 32°. Les deux restent auto-supportants, même logement ouvert vers le bas.

## Interface & exports

- Les textes de l'interface, des recommandations d'impression et du fichier `LISEZMOI` exporté parlent désormais de « **goupille centrale à clé anti-rotation** », et précisent que le plat doit être engagé dans le boss plat, dans le bon sens.
- La ligne « Aucun support » des réglages d'impression affiche désormais « 2 moitiés à plat + goupille centrale à clé » (elle indiquait « goupille centrale »), et la recommandation de découpe précise « coupe transversale + goupille à clé anti-rotation ».

## Vérifications effectuées

- `node --test` — **15/15 tests passent**, dont 3 nouveaux tests de non-régression sur la clé anti-rotation :
  - la goupille à clé est étanche, sans triangle dégénéré, son plat est un plan vertical au bon jeu radial (0,22 mm), et la goupille **sans** clé reste parfaitement ronde (les 3 goupilles Ø 6 mm des outils coplanaires ne sont pas modifiées) ;
  - le boss plat du logement est un plan vertical et le fond conique reste auto-supportant (plan du boss à 38,7°, cône à 32°, tous deux sous 45°) ;
  - les 2 moitiés transversales pivotées de ∓90° partagent le même boss plat.
- Export des **48 configurations** (6 zones × 2 modes × 2 types d'assemblage × 1 ou 2 moitiés), **248 objets** : aucun refusé par le validateur de maillage.
- Build Vite réussi sur les sources modifiées.
