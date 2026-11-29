# Plan B32 — découpage résiduel de `src/app.js`

**État au 29 novembre 2026 (après 3.5.4).** Quatre étapes sur cinq sont faites ; il reste
le pipeline d'export. Les lignes citées bougent : `codemap.md` les re-localise, et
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
| **Variantes (12)** | **`src/geometry/variants.js`** | 127 empreintes identiques (12 combos × assemblage × intensité × échelle, + empreintes + éclaté) |
| **Collecte des unités d'export** | **`src/export/units.js`** | 24 digestes d'unités identiques (12 combos × 2 assemblages : unités, triangles, boîtes) |
| **Contrôle de maillage des unités** | **`src/export/validation.js`** | `tests/export-validation.test.js` (fermé → aucun rapport, arête ouverte → signalée) |

`src/app.js` : 4 920 → **3 325** lignes. Suite : **104 tests**.

---

## 2. Étape 3 — les 12 variantes → `src/geometry/variants.js` ✅

**Fait.** `rebuild3DModel()` occupait `src/app.js:1316-2700` (1 386 lignes) ; il n'en garde
que l'aiguillage (~40 lignes) et l'épilogue commun. Les 12 builders vivent dans
`src/geometry/variants.js` (≈ 1 500 lignes), indexés par `VARIANTS['zone/mode']`.

**Contrat retenu** — `build(ctx)` :

```js
ctx = {
  pose,                    // { printQuaternion, halfAPrintQuaternion, halfBPrintQuaternion, splitExplodeAxis }
  materials: { rigid, tpu },
  addPart, addMesh,        // pose d'une pièce / ajout brut au groupe
  addPlanarPart,           // outil plan à moitiés + goupilles (reste dans app.js)
  createScrewedTpuCapMesh, getThreadSpecs,
  quaternions,             // qIdentity, qFlatBack, qFlatFront, qUpsideDown, qUprightPosX/NegX
  intensityNorm, scaleFactor, tipRadius,
  isScrewed, splitKind, isSplitLong, isSplitTrans,
  explodedView, padPockets, scalePercent, threadClearance // options d'état, suffixées *Option
}
```

**Vérification réelle** : 127 empreintes relevées **avant** et **après** le déplacement
(12 combinaisons × 2 assemblages × 3 intensités × 3 échelles, plus empreintes antidérapantes
et vue éclatée) — **0 différence**. C'est cette grille, et pas seulement les 12 empreintes du
test, qui couvre les chemins d'options.

**Reste à ne pas rater pour la suite** : `enforceAssemblyMode()` et `getEffectiveSplitKind()`
sont restés dans `app.js`, et l'ordre d'ajout dans `toolGroup` est inchangé.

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

**Fait** : `collectExportUnits` (243 lignes) est sortie dans **`src/export/units.js`** ;
l'application l'appelle via une enveloppe qui injecte `scalePercent`, `assemblyMode`,
`t` et `fileSlug`. Vérifié par **24 digestes d'unités** (unités, nombre de triangles,
boîtes englobantes) avant/après : identiques. Restent `validateExportUnits`, le placement
et les assembleurs.

**Acceptation mesurable.** Avant chaque déplacement, exporter un `.STL` vissé depuis l'app
réelle (épaules / auto-massage, ≈ 4,5 Mo) et **garder son SHA-256** ; après le déplacement,
refaire l'export et comparer l'empreinte. Un fichier identique au bit près prouve que la
collecte d'unités et l'orientation d'impression n'ont pas bougé, ce que les tests Node ne
couvrent pas (ils n'appellent pas `collectExportUnits`).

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
