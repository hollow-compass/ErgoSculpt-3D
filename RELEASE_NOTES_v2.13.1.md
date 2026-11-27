# Notes de version — ErgoSculpt 3D v2.13.1

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

Version de contrôle : la couverture des traductions devient **vérifiée automatiquement**.

## `--i18n --strict`

`node scripts/release-check.cjs --i18n --strict` compare désormais **chaque texte passé par `t(...)`** dans le code aux trois dictionnaires. Une clé manquante fait échouer le contrôle au lieu de retomber silencieusement sur le français.

Le contrôle a trouvé deux oublis réels dès sa première exécution :

- la **description `.3MF`** (« Usage bien-être non médical ») ;
- la mention de l'**historique des versions**.

Les deux sont corrigés dans cette version.

## Historique

Les **titres des deux dernières versions** sont traduits, et une mention précise que les notes antérieures restent en français — c'est un journal de publication, pas de l'interface.

## Vérifications

- `node --test` — **52/52**.
- `release-check --web --i18n --strict` — vert ; **892 clés** sur les trois dictionnaires.
- Noms de fichiers, rapport de plateau et métadonnées `.3MF` restent traduits (v2.13.0).

## Reste connu

Les **textes des modales d'export** (listes de pièces, encarts d'alerte, mémo `.STL`/`.3MF`) restent partiellement en français : ils sont générés à la volée et nécessitent une passe dédiée avec paramètres (`t('…{x}…')`). Prochaine version.
