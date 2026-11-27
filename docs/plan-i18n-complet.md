> **État : terminé — livré en v2.13.2.** Noms de fichiers traduits (v2.13.0), rapport de plateau,
> métadonnées `.3MF`, modales d'export, mémo des archives et noms des fichiers de mémo
> (`LISEZMOI` / `README` / `LEEME` / `LIESMICH`). Le contrôle `--i18n --strict` (v2.13.1) vérifie
> chaque littéral `t()` contre les trois dictionnaires.

# Plan — internationalisation complète : noms de fichiers et 100 % des textes

> Suite de la phase 6. Objectif : plus **aucun** texte français visible dans les langues
> en/es/de, et **noms de fichiers exportés dans la langue active**, y compris composés.

## 0. Ce qui reste en français aujourd'hui (inventaire)

| Catégorie | Exemple | Pourquoi ce n'est pas traduit |
| --- | --- | --- |
| Chaînes **techniques** | `.STL / .3MF`, `PLA+`, `FR / EN / ES / DE`, `ErgoSculpt 3D`, `0,25 mm` | valeurs universelles ou marque — **liste blanche assumée** (20 chaînes) |
| Textes **composés** en JS | rapport plateau « Export groupé (.3MF / .STL) ⚠ Dépasse 7,19 × … », toasts avec nombres, « Calcul du modèle en cours… », cartes de slicers | construits par concaténation, pas par `t()` |
| **Métadonnées** d'export | `<metadata name="Description">`, `Title`, `SelectedSlicerLabel`, mémo `.STL` | générées hors du DOM, jamais passées par le dictionnaire |
| **Noms de fichiers** | `01_Fourche_Occipitale.stl`, `03_Appui_TPU_1.stl`, `.zip` | figés en français dans le code |
| **Historique des versions** | 191 entrées | exclu volontairement jusqu'ici (`data-i18n-ignore`) |

## 1. Noms de fichiers traduits

**Règle** : le nom est calculé **au moment de l'export**, dans la langue active, en ASCII.

```
slug(t('Fourche Occipitale'))  →  FR: Fourche_Occipitale · EN: Occipital_Fork · DE: Okzipitalgabel
```

- Translittération : NFD + suppression des diacritiques (`é→e`, `ô→o`, `ß→ss`, `Ø→O`), espaces → `_`,
- suppression de tout caractère hors `[A-Za-z0-9_-]`, longueur ≤ 48, jamais de `_` doublé ni en fin.
- Le **préfixe numérique** (`01_`, `02_`) et l'extension restent inchangés → ordre stable, tri identique.
- Unicité garantie dans le ZIP (suffixe `_2` si collision).
- Cas concernés : pièce principale, moitiés (`_A` / `_B`), goupilles, appuis TPU (`_Appui_TPU_n`), manchons, écrous, archives `.zip` et `.3mf`.

**Décision à valider** : le nom change pour les utilisateurs existants (mais uniquement à l'export, aucun fichier n'est renommé rétroactivement). Option de repli : préférence « noms de fichiers toujours en français » — non recommandée (contredit l'objectif).

## 2. Textes composés

- Toute concaténation visible devient `t('…{x}…', { x })`. Le français reste la clé, mais la
  phrase complète est paramétrée, donc traduisible.
- Zones à reprendre, écran par écran :
  1. **Rapport de plateau** (verdict, dépassements, marges, « Calcul en cours… »).
  2. **Modales d'export** `.STL` et `.3MF` (titres, listes de pièces, encarts d'alerte, mémo).
  3. **Grille de slicers** (noms propres conservés, descriptions traduites).
  4. **Toasts** (titres + messages composés : nombre de pièces, gabarit, marge).
  5. **Cotes et badge** (déjà convertis en unités ; passer le préfixe `L × P × H` par `t()`).
- **Métadonnées d'export** : `Title`/`Description`/`SelectedSlicerLabel` et le mémo `.STL`/`.3MF`
  suivent la langue active (le fichier reste en mm).

## 3. Historique des versions

| Option | Coût | Intérêt |
| --- | --- | --- |
| A — traduction complète (191 entrées × 3 langues) | ~570 textes | faible : journal de publication |
| **B — traduire les 2 dernières versions** + mention « versions antérieures en français » | ~40 entrées | bon compromis |
| C — laisser en français | nul | contredit « totalité des textes » |

**Recommandation : B.** On retire `data-i18n-ignore` sur les entrées traduites, on garde la mention
pour le reste.

## 4. Méthode de contrôle « 100 % »

1. **Inventaire exhaustif** : parcourir *tous* les états — 12 variantes × 2 poses × 5 modales ×
   2 thèmes × 2 unités — et collecter les textes du DOM, des attributs, **des métadonnées d'export**
   et **des noms de fichiers générés**.
2. **Comparaison** : toute chaîne absente du dictionnaire de la langue, **hors liste blanche**
   (unités, marque, codes de langue, noms de matériaux et de slicers), est un échec.
3. **Garde-fou** : `node scripts/release-check.cjs --i18n --strict` échoue si une seule chaîne manque,
   pour chacune des trois langues.
4. **Recette** : captures FR/EN/DE/ES des mêmes écrans (plateau, rapport, export, slicer) + un ZIP exporté
   par langue pour vérifier les noms de fichiers.

## 5. Portes de sortie

```powershell
node --test
node scripts/release-check.cjs --web --i18n --strict --release
```
\+ **zéro** chaîne hors liste blanche dans les 4 langues ; noms de fichiers ASCII, uniques et triés ;
même nombre de fichiers exportés quelle que soit la langue.

## 6. Rythme proposé

| Étape | Contenu | Effort |
| --- | --- | --- |
| 1 | `slug()` + noms de fichiers traduits (export, ZIP, 3MF) + tests | 0,5 j |
| 2 | Textes composés (rapport, modales, slicers, toasts, mémo, métadonnées) | 1 j |
| 3 | Historique : 2 dernières versions traduites + mention | 0,5 j |
| 4 | Contrôle `--i18n --strict` + recette multi-états 4 langues | 0,5 j |
| **Total** | **v2.13.0** (C.2 décalé en v2.14.0, qui reste bloqué par l'hébergeur) | **~2,5 j** |

## 7. Risques

| Risque | Parade |
| --- | --- |
| Noms de fichiers changés pour un utilisateur habitué | documenté dans les notes ; pas de renommage rétroactif |
| Collisions de slug (deux pièces au même libellé) | suffixe `_2`, test dédié |
| Chaînes composées oubliées | contrôle `--strict` sur tous les états, pas seulement l'écran d'accueil |
| Historique volumineux | option B, mention explicite |
| Métadonnées d'export non vues par le DOM | collecte dédiée dans la recette (lecture du `.3MF`) |
