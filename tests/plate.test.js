import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_ROW_WIDTH_MM,
  evaluatePlateFit,
  getUsablePlateArea,
  isValidPlate,
  packUnitsOnPlate,
} from '../src/export/plate.js';

/** Construit une unité exportable centrée en X/Y et posée sur Z = 0. */
function unit(width, depth, height = 20) {
  return {
    width,
    depth,
    height,
    bounds: {
      minX: -width / 2,
      maxX: width / 2,
      minY: -depth / 2,
      maxY: depth / 2,
      minZ: 0,
      maxZ: height,
    },
  };
}

function overlaps(a, b) {
  return a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY;
}

test('packUnitsOnPlate keeps every piece clear of the others', () => {
  const units = [unit(120, 80), unit(95, 60), unit(60, 60, 35), unit(40, 30)];
  const placements = packUnitsOnPlate(units, { gapMm: 10, maxRowWidthMm: 220 });

  assert.equal(placements.length, units.length);
  for (let i = 0; i < placements.length; i += 1) {
    for (let j = i + 1; j < placements.length; j += 1) {
      assert.equal(
        overlaps(placements[i].placedBounds, placements[j].placedBounds),
        false,
        `pièces ${i} et ${j} en chevauchement`,
      );
    }
  }
});

test('packUnitsOnPlate wraps rows at the requested plate width', () => {
  const units = [unit(100, 50), unit(100, 50), unit(100, 50)];
  const placements = packUnitsOnPlate(units, { gapMm: 10, maxRowWidthMm: 220 });

  // Deux pièces de 100 mm + 10 mm d'écart = 210 mm tiennent, la troisième passe à la ligne.
  const rows = new Set(placements.map((p) => p.placedBounds.minY));
  assert.equal(rows.size, 2);
});

test('packUnitsOnPlate defaults to the historical 225 mm row width', () => {
  assert.equal(DEFAULT_ROW_WIDTH_MM, 225);
  const units = [unit(100, 50), unit(100, 50)];
  const placements = packUnitsOnPlate(units);
  assert.equal(new Set(placements.map((p) => p.placedBounds.minY)).size, 1);
});

test('getUsablePlateArea removes the margin on both axes but not the height', () => {
  const usable = getUsablePlateArea({ width: 220, depth: 220, height: 250 }, 5);
  assert.deepEqual(usable, { width: 210, depth: 210, height: 250 });
});

test('isValidPlate rejects missing or non-positive dimensions', () => {
  assert.equal(isValidPlate(null), false);
  assert.equal(isValidPlate({ width: 0, depth: 220, height: 250 }), false);
  assert.equal(isValidPlate({ width: 220, depth: 220, height: Number.NaN }), false);
  assert.equal(isValidPlate({ width: 220, depth: 220, height: 250 }), true);
});

test('evaluatePlateFit accepts a spread that fits a large plate', () => {
  const units = [unit(120, 80), unit(95, 60), unit(40, 30)];
  const fit = evaluatePlateFit(units, { width: 256, depth: 256, height: 256 });

  assert.equal(fit.fits, true);
  assert.equal(fit.packed.fits, true);
  assert.equal(fit.largest.fits, true);
  assert.ok(fit.packed.width <= fit.usable.width);
  assert.ok(fit.packed.depth <= fit.usable.depth);
});

test('evaluatePlateFit reports the overflow in millimetres on a small plate', () => {
  const units = [unit(150, 90), unit(150, 90)];
  const fit = evaluatePlateFit(units, { width: 180, depth: 180, height: 180 }, { gapMm: 10 });

  assert.equal(fit.fits, false);
  assert.equal(fit.packed.fits, false);
  // Les rangées se replient sur la largeur utile (170 mm) : 90 + 10 + 90 = 190 mm de profondeur.
  assert.equal(fit.packed.overflow.width, 0);
  assert.equal(Math.round(fit.packed.overflow.depth), 20);
  // Chaque pièce reste imprimable seule : seul l'export groupé dépasse.
  assert.equal(fit.largest.fits, true);
});

test('evaluatePlateFit reports a piece wider than the useful plate area', () => {
  const fit = evaluatePlateFit([unit(200, 40)], { width: 180, depth: 220, height: 250 }, { marginMm: 5 });

  assert.equal(fit.fits, false);
  assert.equal(Math.round(fit.packed.overflow.width), 30);
});

test('evaluatePlateFit flags a single piece taller than the plate', () => {
  const units = [unit(40, 40, 210)];
  const fit = evaluatePlateFit(units, { width: 256, depth: 256, height: 180 });

  assert.equal(fit.fits, false);
  assert.equal(fit.largest.fits, false);
  assert.equal(fit.largest.oversizedCount, 1);
  assert.equal(Math.round(fit.packed.overflow.height), 30);
});

test('evaluatePlateFit allows a single piece rotated 90° on a rectangular plate', () => {
  const plate = { width: 160, depth: 220, height: 250 };

  // 200 × 140 dans 150 × 210 utiles : uniquement en tournant la pièce de 90°.
  assert.equal(evaluatePlateFit([unit(200, 140)], plate, { marginMm: 5 }).largest.fits, true);
  // 210 × 160 : trop grand dans les deux sens.
  assert.equal(evaluatePlateFit([unit(210, 160)], plate, { marginMm: 5 }).largest.fits, false);
});

test('evaluatePlateFit returns null without units or with an unusable plate', () => {
  assert.equal(evaluatePlateFit([], { width: 220, depth: 220, height: 250 }), null);
  assert.equal(evaluatePlateFit([unit(10, 10)], { width: 0, depth: 220, height: 250 }), null);
});
