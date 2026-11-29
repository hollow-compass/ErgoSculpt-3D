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

## 3. Étape 6 — le pipeline d'export → `src/export/*` ✅

**Fait.** L'assemblage est sorti d'`app.js` ; seul le **téléchargement** y reste, comme prévu.

| Brique | Module | Vérification |
|---|---|---|
| `collectExportUnits` | `src/export/units.js` | 24 digestes d'unités identiques |
| `findInvalidUnits` | `src/export/validation.js` | `tests/export-validation.test.js` |
| `build3MFArchiveData` | `src/export/pipeline.js` | 6 archives 3MF identiques (nom, 5 entrées, métadonnées) |
| `buildSeparatedStlZipData` | `src/export/zip-pipeline.js` | 4 archives ZIP identiques |

`src/app.js` : 3 535 → **3 232 lignes**. Suite : **104 tests**.

**Reste hors étape 6** : `export3MF` / `exportSTL` / `exportSeparatedStlZip` gardent le
téléchargement (Blob + ancre), ce qui est leur place ; aucune donnée n'y est construite.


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
