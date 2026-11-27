# Notes de version — ErgoSculpt 3D v2.13.2

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Dernier bloc de traduction livré, deux corrections d'interface, et la texture de surface ramenée à l'essentiel. Géométrie, cotes et formats d'export inchangés.

## Modales d'export et archives dans la langue active

Tout ce qui était encore généré en français à la volée suit désormais la langue choisie :

- **liste des pièces** : noms, dimensions, matériau, nombre d'objets, bouton « Télécharger les N .STL séparés (.ZIP) » ;
- **alertes de plateau** : « Ce modèle ne rentre pas sur le plateau déclaré », dépassement chiffré (« largeur +21 mm »), pièces trop grandes, marges ;
- **mémo texte des archives** `.3MF` et `.ZIP` — et son nom de fichier : `LISEZMOI_Reglages_impression.txt` (FR), `README_Print_Settings.txt` (EN), `LEEME_Ajustes_de_impresion.txt` (ES), `LIESMICH_Druckeinstellungen.txt` (DE) ;
- **descriptions et badges des slicers**, toasts de confirmation, erreurs d'export (maillage invalide, goupille bloquée).

## Correctif : sélecteur d'unités

Le sélecteur affichait **« in » deux fois**. La mise à jour réécrivait la valeur de chaque `<option>`, si bien que `mm` et `in` finissaient avec le même libellé et la même valeur. Les options du DOM sont maintenant conservées telles quelles ; `mm` et `in` restent distincts après rechargement.

## Interface

- **Texture de surface** : deux crans seulement, `Lisse` et `Texturée`. Le choix intermédiaire `Ondulée` est supprimé pour rester lisible ; une valeur enregistrée à mi-course revient sur `Lisse`.
- La valeur **affichée à droite** des curseurs d'arrondi, de gabarit et de texture est retirée : le libellé actif sous la piste la remplace. Le jeu de filetage garde son relevé chiffré.

## Vérifications

- `node --test` — **52/52**.
- `release-check --web --i18n --strict` — vert ; **125 textes** comparés aux trois dictionnaires.
- Recette réelle en allemand, espagnol et anglais : modales `.STL` et `.3MF`, rapport de plateau, noms de fichiers et **contenu des archives** relus après génération.
- Français inchangé par défaut.

## Reste assumé

Les **notes de version antérieures à la 2.13.1** restent en français (journal de publication) ; une mention l'indique dans l'application.
