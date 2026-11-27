# Notes de version — ErgoSculpt 3D v2.5.0

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64.

Cette version répond à une question simple : **est-ce que le modèle rentre sur mon plateau ?** Elle évite de générer un export déjà hors volume pour ne le découvrir qu'une fois le fichier ouvert dans le slicer.

## 1. Un bouton « Plateau » dans l'en-tête

Le bandeau (à côté de Mode Jour / Nuit) accueille un nouveau bouton : **largeur × profondeur × hauteur** du plateau, en millimètres, avec un bouton **Automatique** qui rétablit le comportement antérieur (225 mm de large).

Les cotes sont enregistrées avec les autres réglages dans `settings/settings.json` : pas besoin de les ressaisir à chaque session. Sans cotes renseignées, **rien ne change** par rapport à la v2.3.0.

## 2. Deux verdicts, pas un

Un seul chiffre mentirait, parce que les trois exports n'ont pas la même contrainte :

| Export | Contrainte réelle | Verdict affiché |
| --- | --- | --- |
| `.3MF` multi-objets | toutes les pièces posées côte à côte | **ensemble compacté** |
| `.STL` groupé | toutes les pièces posées côte à côte | **ensemble compacté** |
| `.STL` séparés (`.ZIP`) | chaque fichier est imprimé un par un | **la plus grande pièce** (rotation 90° autorisée) |

D'où deux blocs dans le panneau, et trois états dans l'en-tête :

- **vert** : tout rentre ;
- **ambre** : chaque pièce tient seule, mais l'export groupé déborde (il suffit alors d'imprimer les `.STL` séparés) ;
- **rouge** : au moins une pièce dépasse le plateau, même isolée et tournée — il faut réduire l'échelle ou changer de machine.

Le dépassement est toujours **chiffré** (`largeur +16 mm`, `profondeur +169 mm`…), et le même encart apparaît dans les deux modals d'export, avant la génération du fichier.

## 3. L'export suit le plateau déclaré

Jusqu'ici, le placement des pièces dans les fichiers exportés utilisait une largeur **figée à 225 mm**. Sur un plateau de 180 ou 220 mm, le fichier sortait donc déjà hors volume, sans prévenir.

Le placement suit maintenant la **zone utile du plateau** (largeur − 10 mm) : les rangées se replient au lieu de déborder. Le planificateur a été extrait dans **`src/export/plate.js`** (module pur, sans Three.js) pour que l'affichage et les fichiers exportés exécutent **exactement le même code** — le diagnostic ne peut plus contredire l'export.

L'espacement entre pièces de l'export `.3MF` passe de 12 à 10 mm pour partager ce planificateur unique. La géométrie des pièces n'est pas modifiée.

## Pourquoi un contrôle en plus du slicer ?

Le slicer reste l'autorité : il connaît le volume réel, le brim, la ligne de purge, les clips du plateau. Mais il intervient **après** l'export, quand le fichier est déjà généré et téléchargé. L'application, elle, connaît les pièces avant l'export : elle peut donc répondre en une seconde, sans quitter l'atelier.

## Limites assumées

- Contrôle sur l'**enveloppe** des pièces (boîte englobante), pas sur la forme : un objet courbe occupe moins que sa boîte.
- **Marge de 5 mm par bord** ; brim, jupe, ligne de purge et supports ne sont pas comptés.
- Le contrôle vaut pour la **géométrie générée**, pas pour la façon dont le slicer réorganisera les objets (auto-arrangement, supports, orientation).
- Un plateau non renseigné laisse l'export sur l'ancien comportement (225 mm), sans avertissement.

## Vérifications

- `node --test` — **29/29 tests passent**, dont **11 nouveaux** : non-chevauchement et repli des rangées du planificateur, largeur par défaut, marges, débordement en largeur / profondeur / hauteur, rotation 90° d'une pièce, pièce trop grande.
- `node scripts/release-check.cjs` — version en lockstep, notes, liens du README, syntaxe des scripts, `codemap.md`, fichiers temporaires, `dist/`, tests : **tout au vert**.
- Test navigateur (Chromium) : modal et saisie, pastilles verte / ambre / rouge, persistance après rechargement, alertes dans les modals `.STL` et `.3MF`, **aucune erreur console**.
- Export `.3MF` vérifié avec un plateau 220 × 220 × 250 mm : archive ZIP valide de 6,18 Mo, 6 objets nommés, transformations placées dans la zone utile.
