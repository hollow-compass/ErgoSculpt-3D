# Notes de version — ErgoSculpt 3D v2.11.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

L'application parle désormais **quatre langues** : français, anglais, espagnol et allemand. Aucun modèle, aucun export et aucun réglage ne change.

## Ce qui est nouveau

| Langue | Contenu |
| --- | --- |
| Français | langue source, inchangée |
| Anglais | déjà livré en 2.10.0 |
| **Espagnol** | ~270 clés : navigation, panneaux, curseurs, 4 modales, sécurité, dons, **12 variantes de zones** |
| **Allemand** | idem, avec la contrainte de longueur allemande (~15 % de plus) |

Le sélecteur `FR / EN / ES / DE` de l'en-tête propose les quatre langues ; à la première visite, la langue du navigateur est utilisée si elle est disponible.

## Détails soignés

- **Typographie par langue** : espace avant les deux-points uniquement en français (« Don libre : … ») ; en anglais, espagnol et allemand, pas d'espace (« Free donation: … », « Donación libre: … », « Freie Spende: … »).
- **Nombres** : `Intl` formate selon la langue — `1,4 mm` en FR/ES/DE, `1.4 mm` en EN.
- **Mise en forme conservée** : les libellés en gras et en couleur (par exemple le taraudage femelle) restent stylés dans les quatre langues.
- **Test de longueur** : l'allemand, plus verbeux, n'a provoqué aucun débordement de bouton ni de badge.

## Vérifications

- `node --test` — **43/43 tests**.
- `release-check --i18n` — **802 clés** valides sur 3 dictionnaires ; `--web` vert (CSP stricte, zéro gestionnaire inline, chemins relatifs).
- Comparaison des trois dictionnaires à l'inventaire réel de l'interface : **mêmes 20 chaînes techniques** restantes que l'anglais (unités, matériaux, codes de langue, marque) — aucune phrase oubliée.
- Recette ES/DE : modèle, panneau sécurité, cartes de zones, modales, sous-titres de mode, `<html lang>` et titre d'onglet.
- **Version française identique** (aucune régression).
