# Plan — Berceau sous-occipital (nuque / auto-massage) : antidérapant

> **État : livré en v2.14.0.** Option A (consigne) livrée en v2.12.0. Option B livrée
> sous forme d'un **interrupteur propre au berceau**, désactivé par défaut : quatre
> logements Ø 12,6 × 1,8 mm sont triangulés dans le fond de semelle. Les positions
> retenues sont ± 49,5 mm / ± 9,9 mm (2,75 / 0,55 unité) pour rester à ≥ 4 mm du bord,
> et la mise en œuvre est une **triangulation du fond avec trous** plutôt qu'un
> heightfield : le maillage reste fermé et le coût est de +534 triangles.
> L'option active remonte aussi le **pied des deux piliers de 4,5 mm dans la semelle**
> (v2.14.1) : sans cela, leur rayon d'environ 23 mm traversait les quatre logements.

> Modèle concerné : *Nuque & Cervicales / Auto-massage* → **Berceau Sous-Occipital Autonome**
> (`state.zoneId === 'neck' && state.mode === 'self'`, `src/geometry/shells.js` → `createSculptedBasePlate`).
> Pièce unique, pas de découpe : aucune contrainte de miroir ni de goupille.

## 0. Constat

La semelle est **100 % plate** (`yMin = -2.85`, `bottomChamfer = 0.16` ≈ 2,9 mm) et mesure environ
**156 × 68 mm** (demi-largeur 4,35 unités, demi-profondeur 1,88). Posée sur un sol lisse (carrelage,
parquet, béton ciré), elle peut **glisser** quand on appuie dessus — c'est le seul modèle qui travaille
au sol avec le poids du corps.

Deux réponses possibles, non exclusives :

1. **Empreintes** dans la semelle pour recevoir des **patins adhésifs** (silicone), ou
2. **Avertissement** d'usage : poser sur une surface non glissante (tapis, serviette).

## 1. Décision proposée

| Option | Contenu | Risque | Effort |
| --- | --- | --- | --- |
| **A — Avertissement** (à faire tout de suite) | Texte dans « Comment utiliser l'objet » + note dans les métadonnées `.3MF`/`.STL` | nul | 0,2 j |
| **B — Empreintes** (recommandée ensuite) | 4 logements cylindriques sous la semelle pour patins Ø 12 mm | moyen (géométrie de fond) | 0,75–1 j |
| C — Pattes rapportées | 4 pieds imprimés à part et collés | faible | 0,3 j |
| D — Rien | — | — | — |

**Recommandation : A immédiatement, puis B.** A corrige le risque d'usage sans toucher au modèle ;
B apporte le confort d'usage réel. C seulement si B dérape techniquement.

## 2. Spécification des empreintes (option B)

| Paramètre | Valeur | Raison |
| --- | --- | --- |
| Nombre | **4** | stabilité sur les 2 axes, aucun basculement |
| Position | x = ± (halfW − 0,55), z = ± (halfD − 0,45) → ≈ ±68 mm / ±26 mm | à ≥ 10 mm du bord, hors du chanfrein de 2,9 mm |
| Diamètre logement | **Ø 12,6 mm** (0,70 unité) | patin standard Ø 12 mm, jeu 0,3 mm |
| Profondeur | **1,8 mm** | patin 2 mm : affleure sans dépasser |
| Bords | chanfrein d'entrée **0,4 mm à 45°** | insertion sans forcer, pas d'arête vive |
| Fond | plat, avec **congé 0,3 mm** | éviter l'arête de collage |
| Ouverture | vers le **bas** (côté plateau) | pièce imprimée semelle en bas |
| Support | **aucun** | le fond du logement est un pont de 12,6 mm ; les logements de goupilles existants font déjà ce type de pont |

**Contrainte de fabrication** : les empreintes sont des **soustractions** dans une semelle déjà générée
par anneaux horizontaux (`createSculptedBasePlate`). Un trou vertical n'est pas représentable par un
anneau unique (topologie) → deux voies :

- **B1 (préférée)** : remplacer la seule **face inférieure plate** par une **grille (heightfield)** sur
  l'emprise de la semelle, avec les 4 cuvettes, soudée au chanfrein existant. Coût : une fonction de
  fond dédiée, ~80 lignes, validée par le validateur de maillage.
- **B2 (repli)** : 4 **plots en creux négatif** imprimés à part et collés sous la semelle (pièce
  rapportée, comme les embouts TPU). Zéro risque sur la semelle, mais pièce supplémentaire.

## 3. Avertissement (option A)

| Emplacement | Texte (FR) |
| --- | --- |
| « Comment utiliser l'objet » (nuque / auto) | « Posez le berceau sur une surface **non glissante** (tapis, serviette) : la semelle est lisse. » |
| Métadonnées `.3MF` / mémo `.STL` | « Usage au sol : surface non glissante recommandée ; patins adhésifs possibles sous la semelle (4 × Ø 12 mm). » |
| Notes de version | même formulation, côté produit |

Aucun changement de géométrie, aucun impact sur les exports.

## 4. Recette

**Option A** : texte affiché dans la zone nuque/auto ; métadonnées présentes dans le `.3MF` généré ;
aucune régression sur les 11 autres variantes.

**Option B** :
- 4 logements dans la semelle, **mesurés par lancer de rayon** depuis le dessous (profondeur 1,8 mm ± 0,05) ;
- aucun logement ne mord sur le chanfrein (tous les sommets à ≥ 8 mm du contour) ;
- maillage **fermé, non-manifold = 0, dégénérés = 0** (`validateTriangleMesh`) ;
- export `.STL` de la pièce : hauteur totale inchangée, semelle toujours plane au contact ;
- test d'impression : pont de 12,6 mm propre, patin Ø 12 mm qui entre sans forcer, ne dépasse pas.

## 5. Risques

| Risque | Parade |
| --- | --- |
| Pont de 12,6 mm qui s'affaisse chez certaines machines | fond plat + 4 parois, ou repli B2 (pièce rapportée) ; documenter |
| Empreinte trop près du chanfrein | positions calculées avec 10 mm de marge, vérifiées par test |
| Patins de diamètres différents | logement Ø 12,6 (standard) ; mention « Ø 12 mm » dans la doc |
| Fausse impression de sécurité (la pièce glisse quand même) | l'avertissement A reste affiché même avec B |
| Régression du berceau | B isolé à ce modèle (`pockets` optionnel), aucun autre appel de `createSculptedBasePlate` |

## 6. Séquence

1. **v2.10.x — option A** : textes + métadonnées + notes (0,2 j, aucun risque).
2. **v2.11.0 — option B** : heightfield de fond + 4 cuvettes, tests, recette d'impression (0,75–1 j).
3. Si le pont n'est pas fiable : bascule sur **C** (pattes rapportées) sans changer l'avertissement.

---

## 7. Retour d'impression et décision (v3.2.0 — 28 novembre 2026)

**Test réel** : berceau `neck` / `self` avec empreintes, pont de 12,6 mm.

- [x] **Emplacements des logements validés** — les quatre patins tombent juste, la semelle reste plane.
- [ ] Repli en pattes rapportées : **non nécessaire** pour l'instant.
- [x] **Sensibilité** : le modèle provoque des **nausées** chez l'utilisateur testé, avec un appui rigide.

**Décision** : le berceau sous-occipital est le **seul modèle sans option monobloc**. Il est
généré uniquement avec **embouts TPU vissés** (`isScrewOnlyModel()`, `src/data/zones.js`) :

- le sélecteur Monobloc / Embouts TPU est **masqué** sur `neck` / `self` et remplacé par une
  note « contact souple obligatoire » ;
- `setAssemblyMode('monobloc')` est ignoré sur ce modèle, y compris via un réglage persisté ;
- le choix précédent est restauré en quittant le modèle.

**Textes** : deux variantes d'utilisation, selon l'option « empreintes pour patins »
(sol dur et lisse avec patins ; tapis ou serviette sans patins), toutes deux avec l'arrêt
immédiat en cas de vertige, de nausée ou de douleur. Un avertissement « Écoutez votre corps »
est ajouté aux précautions générales.

**Limite** : ce retour est celui d'une personne ; il ne remplace pas un avis médical.

