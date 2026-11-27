# Notes de version — ErgoSculpt 3D v2.7.1

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 — et bundle web statique.

Version de **performance uniquement** : aucun modèle 3D, aucun réglage, aucune fonctionnalité ne change.

## Le problème

Les polices Inter étaient importées sans filtre de sous-ensemble : le bundle embarquait **cyrillique, grec, vietnamien et latin-ext** pour **5 graisses**, en `woff` **et** `woff2` — soit **68 fichiers et ~1,1 Mo** pour environ **24 Ko réellement utilisés par graisse**.

## La correction

Seul le sous-ensemble **latin** est conservé (400 / 500 / 600 / 700 / 800). Il couvre le français **et** les langues cibles : accents (é, à, ç, œ), umlauts (ä, ö, ü, ß), ñ, ã, et le symbole €.

| Mesure | Avant | Après |
| --- | --- | --- |
| `dist/` complet | 1,95 Mo | **0,98 Mo** (−50 %) |
| Fichiers de police | 68 | **10** (5 `woff2` utiles) |
| Polices téléchargées | ~1,1 Mo | **~118 Ko** |
| Transfert initial du site | ~1,9 Mo | **~855 Ko** (~250 Ko compressé) |

> Si une langue hors Latin-1 est ajoutée un jour (polonais, tchèque…), il suffira d'importer en plus `@fontsource/inter/latin-ext-<graisse>.css` — une ligne par graisse.

## Vérifications

- `node --test` — **37/37 tests passent** ; `release-check --release --web` vert.
- Bundle servi : les 5 graisses se chargent (`document.fonts` : 400 → 800 « loaded »), Inter est bien appliquée, les glyphes accentués sont rendus correctement, **aucune requête en échec**, aucune erreur console.
- Aucun changement de mise en page : la métrique de la police est identique, seule la couverture des caractères est réduite aux langues réellement proposées.
