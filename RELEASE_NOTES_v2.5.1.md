# Notes de version — ErgoSculpt 3D v2.5.1

**Date :** 27 novembre 2026  
**Distribution :** application Windows portable x64.

Version de consolidation : **aucun changement visible** dans l'interface ni dans les pièces générées. Elle rend le moteur géométrique testable et ajoute un contrôle indépendant du maillage.

## 1. Le moteur géométrique sort de `src/app.js`

`src/app.js` passe de **5 860 à 4 337 lignes**. Le moteur est réparti dans `src/geometry/` :

| Module | Contenu |
| --- | --- |
| `mesh-builders.js` | orientation des faces, maillage fermé à partir d'anneaux, tore |
| `threads.js` | profil et enveloppe du filetage, jeu réglable |
| `shells.js` | plaques de base, capuchons vissés, boss mâle, manchons taraudés |
| `tube.js` | tube sculpté (corps principal des outils) |
| `dowels.js` | goupilles Ø 6 mm, logements percés, clé anti-rotation en D |
| `dowel-specs.js` | cotes physiques des goupilles et de la clé (mm réels) |
| `cores.js` | noyaux rigides « peanut » et « foot » |
| `material.js` | matériau des corps rigides, injecté au démarrage |

Ces modules **ne lisent ni l'état de l'interface, ni le DOM**. C'est ce qui permet aux tests Node de construire de vrais maillages. `src/app.js` ré-exporte les générateurs : rien ne change pour le reste du code ni pour les tests existants.

## 2. Un contrôle d'auto-intersection

`validateTriangleMesh()` vérifie qu'un maillage est fermé, orienté et sans triangle dégénéré. Il ne peut pas voir **deux surfaces qui se traversent** ou **deux faces qui se chevauchent**.

Le nouveau module `src/export/self-intersection.js` comble ce trou :

- grille spatiale pour ne comparer que les triangles proches ;
- test triangle-triangle : traversée réelle (une arête traverse le plan et l'intérieur de l'autre triangle) ou recouvrement coplanaire (aire d'intersection non nulle) ;
- les lamelles de tessellation du plan de joint (aire < 0,001 mm²) sont comptées **séparément** comme négligeables : elles existent par construction et ne rendent pas le modèle impraticable.

Il sert de **vérification** (tests et audits), pas de filtre à l'export : le contrôle n'ajoute aucun temps d'attente au téléchargement.

## 3. Vérifications

- `node --test` — **37/37 tests passent** (29 existants + 8 nouveaux).
- Les 8 nouveaux tests couvrent : deux boîtes qui s'interpénètrent, deux triangles coplanaires qui se recouvrent, une lamelle sous le seuil, les deux moitiés du tube vissé, le tube posé à plat, le boss vissé dans ses 3 modes et le logement percé.
- `vite build` OK, `node scripts/release-check.cjs` **10/10** (version en lockstep, `codemap.md` régénéré, `dist/` à jour, aucun fichier temporaire).

## Compatibilité

Aucune migration : les réglages `settings/settings.json` et les fichiers exportés restent identiques.
