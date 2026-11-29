import test from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { findInvalidUnits } from '../src/export/validation.js';

/** Tétraèdre fermé (4 faces, chaque arête partagée par exactement deux faces). */
function closedTetrahedron() {
  const v = [
    new Vector3(0, 0, 0),
    new Vector3(1, 0, 0),
    new Vector3(0, 1, 0),
    new Vector3(0, 0, 1)
  ];
  return [
    [v[0], v[2], v[1]],
    [v[0], v[1], v[3]],
    [v[1], v[2], v[3]],
    [v[0], v[3], v[2]]
  ];
}

test('validation d’export : une unité fermée ne produit aucun rapport', () => {
  const units = [{ label: 'Corps', triangles: closedTetrahedron() }];
  assert.deepEqual(findInvalidUnits(units), []);
});

test('validation d’export : une arête ouverte est signalée avec son libellé', () => {
  const triangles = closedTetrahedron().slice(0, 1);
  const failures = findInvalidUnits([{ label: 'Moitié A', triangles }]);
  assert.equal(failures.length, 1);
  assert.equal(failures[0].label, 'Moitié A');
  assert.equal(failures[0].result.ok, false);
  assert.equal(failures[0].result.boundaryEdges, 3);
});

test('validation d’export : entrée absente ou vide', () => {
  assert.deepEqual(findInvalidUnits([]), []);
  assert.deepEqual(findInvalidUnits(null), []);
});
