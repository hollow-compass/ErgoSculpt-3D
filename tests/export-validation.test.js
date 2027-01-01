import test from 'node:test';
import assert from 'node:assert/strict';
import { BoxGeometry, Group, Mesh, Vector3 } from 'three';
import { findInvalidUnits } from '../src/export/validation.js';
import { validateExportUnits, findBlockedDowels } from '../src/export/assembly.js';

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

/**
 * Groupe d'outils minimal pour `validateExportUnits()` : une goupille (boîte haute
 * marquée `partGroup: 'pin'`) et une pièce qui la contient (boîte plus large).
 * `collectAssemblyPieces()` lit la géométrie et la pose d'usage de chaque mesh.
 */
function blockedDowelToolGroup({ withPiece = true } = {}) {
  const group = new Group();
  const pin = new Mesh(new BoxGeometry(2, 30, 2));
  pin.userData.partGroup = 'pin';
  group.add(pin);
  if (withPiece) {
    const body = new Mesh(new BoxGeometry(6, 40, 6));
    body.userData.partGroup = 'halfA';
    group.add(body);
  }
  return group;
}

test('validation d’export : une goupille bloquée interrompt l’export', () => {
  const previousDocument = globalThis.document;
  const previousRaf = globalThis.requestAnimationFrame;
  const previousTimeout = globalThis.setTimeout;
  const toasts = [];
  globalThis.document = {
    getElementById(id) {
      if (id !== 'toast-container') return null;
      return { appendChild(node) { toasts.push(node); } };
    },
    createElement() {
      return { className: '', innerHTML: '', classList: { remove() {}, add() {} } };
    },
  };
  globalThis.requestAnimationFrame = (callback) => callback();
  globalThis.setTimeout = () => 0;
  try {
    const units = [{ label: 'Corps', triangles: closedTetrahedron() }];
    const blocking = blockedDowelToolGroup();
    assert.ok(findBlockedDowels(blocking).length >= 1, 'le scénario doit bloquer au moins une goupille');
    assert.equal(validateExportUnits(units, blocking), false, 'goupille bloquée → export refusé');
    assert.equal(toasts.length, 1);
    assert.match(toasts[0].innerHTML, /goupille bloquée/);

    // Sans pièce autour de la goupille : aucun blocage, export autorisé.
    assert.equal(validateExportUnits(units, blockedDowelToolGroup({ withPiece: false })), true);

    // Échec fermé : `toolGroup` oublié ou nul refuse l'export (le verrou goupille
    // ne peut pas être évalué, donc aucun fichier n'est produit).
    assert.equal(validateExportUnits(units), false, 'toolGroup oublié → export refusé');
    assert.equal(validateExportUnits(units, null), false, 'toolGroup nul → export refusé');
    assert.equal(toasts.length, 3);
    assert.match(toasts[1].innerHTML, /modèle 3D indisponible/);
    assert.match(toasts[2].innerHTML, /modèle 3D indisponible/);
  } finally {
    globalThis.setTimeout = previousTimeout;
    if (previousRaf === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = previousRaf;
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }
});
