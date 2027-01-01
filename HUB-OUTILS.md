# Outils partagés (hors projet)

Tous les outils nécessaires aux projets de l'atelier sont dans le dossier partagé :

    ..\..\IA Apps Tools\     (I:\IA Apps Tools\)

La politique d'usage et l'inventaire des outils sont dans :

    ..\REGLES-PARTAGEES.md     (I:\IA Apps\REGLES-PARTAGEES.md)

Règles rappelées : **ne pas réinventer la roue** (chercher d'abord dans le dossier
partagé, les dépendances du projet puis un paquet open source avant d'écrire un outil ou
un script) ; **privilégier l'open source** ; si plusieurs outils existent pour un
même besoin, **proposer le choix à l'utilisateur avec avantages et inconvénients** avant
d'installer ou d'adopter un outil ; **ne rien télécharger sans l'accord explicite de
l'utilisateur au préalable** ; appeler les outils par leur chemin absolu, jamais copiés
dans un dépôt.

Le dossier partagé et `REGLES-PARTAGEES.md` se trouvent hors du dépôt : les outils
confinés à la racine (`glob`, `grep`) ne les atteignent pas. **Les ouvrir par leur
chemin absolu ou depuis le dossier parent (`..`).**
