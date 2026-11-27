# Notes de version — ErgoSculpt 3D v2.10.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64 + bundle web statique.

L'application parle désormais **anglais**, et la langue se choisit dans l'en-tête. Les modèles, les exports et les réglages sont inchangés.

## Changer de langue

Un sélecteur **`FR / EN / ES / DE`** est apparu dans l'en-tête (les langues dont le dictionnaire n'existe pas encore ne sont pas proposées). Le choix est mémorisé et s'applique au rechargement de la page.

- Libellés en codes, **pas de drapeaux** : l'anglais n'est pas l'anglais du Royaume-Uni, et l'espagnol n'est pas un pays.
- À la première visite, la langue du navigateur est utilisée si elle est disponible.
- `<html lang>` et le titre de l'onglet suivent la langue choisie.

## Ce qui est traduit

| Zone | Contenu |
| --- | --- |
| Navigation et panneaux | zones, modes, curseurs, cotes, affichage 3D, plateau |
| **Les 12 variantes** | titres, sous-titres, **instructions d'usage**, conseils de support |
| Modales | plateau, paramètres STL, slicers, don, confidentialité, historique |
| Messages | notifications, avertissements d'export, sécurité |

**Non traduit, volontairement** : l'historique des versions (journal de publication, reste en français) et les textes légaux qui font foi en français.

## Le point technique : le style est conservé

Une première version traduisait les phrases entières et **perdait la mise en forme** (« Taraudage femelle » cessait d'être en gras rouge). La traduction travaille maintenant **fragment par fragment** : titres en gras, couleurs et `<code>` sont intacts dans toutes les langues, exactement comme en français.

## Corrections au passage

- Cartes de mode : « Utilisé **sur** moi-même » / « Utilisé **sur moi par un proche** ».
- Panneau « Points d'appui » : mention « (PLA+/PETG) » retirée — le matériau est déjà affiché juste au-dessus.

## Vérifications

- **Anglais** : 0 fragment français restant (scan des mots-outils sur tout le DOM), `Female thread` toujours en gras clay, 0 erreur console.
- **Français** : rendu strictement identique (aucune régression visuelle, virgule décimale conservée).
- `node --test` — **43/43 tests** ; `release-check --i18n` et `--web` verts.
