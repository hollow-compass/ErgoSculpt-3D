# Plan B32 — découpage résiduel de `src/app.js`

**État au 29 novembre 2026 (3.5.4).** Trois étapes sur cinq sont faites ; il reste les deux
plus grosses. Les lignes citées bougent : `codemap.md` les re-localise, et
`node scripts/generate-codemap.cjs` doit tourner après chaque déplacement de symbole.

---

## 1. Acquis

| Étape | Où c'est allé | Preuve |
|---|---|---|
| Recette des 12 combinaisons | `tests/variant-smoke.test.js`, seam `buildVariantScene()` | 12 empreintes, monobloc + vissé |
| `addPart()` (16 poses) | `src/app.js:1306` | empreintes inchangées |
| Profils de pièces | `src/geometry/profiles.js` (250 l.) | empreintes inchangées, auto-intersection OK |
| Filetage mâle | `appendThreadedStudRings()` (`src/geometry/threads.js`) | empreintes inchangées |
| Pose plateau de l'aperçu | `packUnitsOnPlate()` + `tests/plate-preview.test.js` | chevauchement nul, largeur utile |

`src/app.js` : 4 920 → **4 659** lignes. Suite : **101 tests**.

---

## 2. Étape 3 — les 12 variantes → `src/geometry/variants.js`

**Cible.** `rebuild3DModel()` occupe `src/app.js:1316-2700` (1 386 lignes), dont
**~1 250 lignes de branches** :

| Branche | Ligne | Branche | Ligne |
|---|---|---|---|
| `neck/self` | 1383 | `foot/self` | 2055 |
| `neck/partner` | 1502 | `foot/partner` | 2236 |
| `shoulders/self` | 1586 | `forearm/self` | 2305 |
| `shoulders/partner` | 1668 | `forearm/partner` | 2368 |
| `lumbar/self` | 1758 | `legs/self` | 2437 |
| `lumbar/partner` | 1910 | `legs/partner` | 2490 |

**Contrat.** Chaque variante devient une fonction pure :

```js
build(ctx) // ctx = { zoneId, mode, intensityNorm, scaleFactor, isScrewed,
           //         splitKind, threadClearance, padPockets,
           //         addPart, materials: { rigid, tpu }, helpers: { addPlanarPart } }
           // → rien : la fonction remplit le groupe via ctx.addPart
```

**Invariants à ne pas casser**

1. `src/geometry/*` reste sans `state`, `document`, `window` — le contexte est explicite.
2. `enforceAssemblyMode()` et `getEffectiveSplitKind()` restent dans `app.js` : ce sont des
   règles produit, pas de la géométrie (`tests/neck.test.js` les verrouille).
3. `addPlanarPart` (fermeture sur `toolGroup` et les quaternions d'impression) reste dans
   `app.js` et passe par `ctx.helpers` — ne pas le dupliquer dans `variants.js`.
4. L'ordre d'ajout des maillages dans `toolGroup` est **observable** (empreintes) : conserver
   l'ordre exact de construction de chaque branche.

**Ordre de travail conseillé** — deux commits, du plus simple au plus entrelacé :

1. les 6 variantes courtes (≤ 90 lignes : `neck/partner`, `shoulders/self`, `lumbar/partner`,
   `foot/partner`, `forearm/{self,partner}`, `legs/{self,partner}`) ;
2. les grosses (`neck/self` à semelle + empreintes, `shoulders/partner`, `lumbar/self`,
   `foot/self`).

**Acceptation, par commit**

```bash
node --test              # 101/101, 12 empreintes identiques
node scripts/generate-codemap.cjs
node scripts/release-check.cjs
```

Toute empreinte qui bouge sans raison géométrique = erreur de transcription : annuler, ne pas
régénérer les empreintes.

**Piège.** L'ordre `printQuaternion` / `halfAPrintQuaternion` / `splitExplodeAxis` est posé
par la branche et consommé par l'épilogue commun (pose plateau, éclaté, export) : ces
affectations doivent rester visibles dans l'aiguillage, pas enfouies dans les builders.

**Gain attendu.** `app.js` ≈ **3 300 lignes** (−29 %), `variants.js` ≈ 1 300.

---

## 3. Étape 6 — le pipeline d'export → `src/export/pipeline.js`

**Cible.** `collectExportUnits()` `src/app.js:3399`, `packPlateUnits2D` 3917,
`build3MFArchiveData` 3963, `validateExportUnits` 4191, `exportSeparatedStlZip` 4292,
`exportSTL` 4346 — soit ~470 lignes mêlant lecture de `toolGroup`, unités, licence, noms de
fichiers et déclenchement du téléchargement.

**Contrat.** Un module qui reçoit tout ce qui vient de l'application :

```js
exportUnits({ toolGroup, ... }) → units
buildExport({ units, plate, locale, license, fileName }) → { blob, fileName }
```

Le téléchargement reste dans `app.js` (ou reçoit une fonction `deliver(blob, name)`), parce
qu'il touche au DOM.

**Déjà testé, ne pas redouter** : `src/export/{stl,zip,three-mf,plate,mesh-validation}.js`.
Ce qui bouge est **l'orchestration**, pas la fabrication.

**Ordre conseillé** : sortir d'abord `collectExportUnits` + `validateExportUnits` (lecture),
puis le placement, puis les assembleurs. Un commit par fonction, empreintes inchangées.

**Acceptation supplémentaire** (non automatisable) : export `.STL` et `.3MF` d'une variante
vissée, ouverts dans un slicer, identiques à avant le déplacement (nombre d'objets, placement,
taille de fichier à quelques octets près).

**Risque** : élevé — c'est la seule fonction que l'utilisateur paie. Ne pas la mêler à
l'étape 3 dans le même commit.

---

## 4. Définition de fin

- `src/app.js` sous 3 500 lignes ; aucun calcul de profil, aucune construction d'unité
  d'export dans `app.js`.
- `node --test` 101/101 avec 12 empreintes **identiques au bit près** à la 3.5.4.
- `release-check` et `audit-final` verts ; `codemap.config.json` re-pointé sur les nouveaux
  symboles s'il en cite ; `docs/architecture.md` (liste des modules) mis à jour.
- Une version de patch (3.5.5 ou 3.6.0) avec un exe reconstruit : sources et livrable ne
  doivent pas diverger.
