# Notes de version — ErgoSculpt 3D v2.7.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 — et, à partir de cette version, **le même bundle peut être servi en HTTPS**.

Aucun modèle 3D ne change : mêmes zones, mêmes réglages, mêmes fichiers. Cette version rend l'application **hébergeable telle quelle** sur un serveur web.

## 1. Une seule base de code

L'application était déjà 100 % cliente (géométrie et exports calculés dans le navigateur). Ce qui manquait pour le web a été ajouté :

- **chemins relatifs** (`base: ./`) : le bundle fonctionne à la racine d'un domaine **ou dans un sous-dossier** (`/app/`) ;
- **réglages** : `settings/settings.json` en application de bureau, `localStorage` dans un navigateur — sans compte, sans envoi ;
- **détection de cible unique** (`data-runtime="desktop"` / `"web"` sur `<html>`) : le reste du code ne teste jamais la plateforme.

## 2. Interface adaptée

- La ligne de persistance du panneau « Mentions & Sécurité » indique **où sont vos réglages** selon la version (fichier à côté de l'exe, ou stockage local du navigateur).
- Une pastille discrète **« Version web · réglages locaux »** apparaît dans l'en-tête sur le web ; elle se masque d'un clic et ne revient plus.

## 3. Téléchargements plus robustes

Les fichiers générés (`.STL`, `.3MF`, archive `.ZIP`) sont produits en mémoire puis téléchargés via une URL `blob:`. Cette URL est maintenant **libérée après 4 secondes** au lieu de l'être immédiatement : Safari abandonnait les archives volumineuses (plus de 3 Mo) révoquées dans le même tick que le clic.

## Vérifications

- `node --test` — **37/37 tests passent**.
- `node scripts/release-check.cjs --release --web` — **20/20 vérifications** (CSP stricte, zéro gestionnaire inline, chemins relatifs, aucune URL externe).
- Recette réelle **en sous-dossier** (`http://…/app/`) : feuille de style appliquée, modèle 3D affiché, changement de zone, export `.STL` produit (1,2 Mo), **0 violation CSP**, 0 erreur console.
- Pastille : affichée sur le web, masquage conservé après rechargement ; absente en application de bureau.
