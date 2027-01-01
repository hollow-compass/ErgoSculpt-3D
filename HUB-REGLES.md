# Règles communes (hors projet)

Les règles communes à tous les projets de l'atelier sont dans :

    ..\REGLES-PARTAGEES.md     (I:\IA Apps\REGLES-PARTAGEES.md)

Règles rappelées : **les tests se lancent muets et headless quand c'est possible** —
headless dès que la vérification ne dépend pas d'un affichage (aucune fenêtre visible),
audio coupé toujours (Godot : `--headless`, sinon `--audio-driver Dummy` ; Electron :
`show: false` + `app.commandLine.appendSwitch('mute-audio')` ; navigateur : headless +
`--mute-audio` ; Node/Vitest : sans objet), sortie sobre ; et **au palier de qualité
maximal du projet par défaut** (sauf mesure de performance sur d'autres presets ou test
qui impose le sien explicitement).

Le fichier `REGLES-PARTAGEES.md` se trouve hors du dépôt : les outils confinés à la
racine (`glob`, `grep`) ne l'atteignent pas. **L'ouvrir par son chemin absolu ou depuis
le dossier parent (`..`).**
