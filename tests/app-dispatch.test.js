import test from 'node:test';
import assert from 'node:assert/strict';
import { UI_ACTIONS, runUiAction, coerceUiArg, isSafetyValid } from '../src/app.js';

// Le dispatcher `data-action` vit dans src/app.js. Les quatre symboles testés sont
// exportés en lecture seule (aucun changement de comportement) pour pouvoir vérifier
// la table et la coercition sans navigateur.

test('dispatcher : chaque action connue résout vers une fonction', () => {
  const names = Object.keys(UI_ACTIONS);
  assert.ok(names.length >= 20, `table réduite (${names.length})`);
  for (const name of names) {
    assert.equal(typeof UI_ACTIONS[name], 'function', `${name} n’est pas une fonction`);
  }
});

test('dispatcher : la navigation de sections résout vers les gestionnaires attendus', () => {
  const expected = [
    'switchTab',
    'selectZone',
    'selectSlicer',
    'setUsageMode',
    'setAssemblyMode',
    'openChangelogModal',
    'openLicenseModal',
    'openDonateModal',
  ];
  for (const name of expected) {
    assert.equal(typeof UI_ACTIONS[name], 'function', `${name} absent de UI_ACTIONS`);
  }
  assert.equal(Object.prototype.hasOwnProperty.call(UI_ACTIONS, 'actionInconnue'), false);
});

test('dispatcher : une action inconnue est ignorée sans lever d’erreur', () => {
  const el = {
    dataset: { action: 'actionInconnue' },
    hasAttribute: () => false,
  };
  const warnings = [];
  const originalWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));
  try {
    assert.doesNotThrow(() => runUiAction(el, 'click', { target: el }));
  } finally {
    console.warn = originalWarn;
  }
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /action inconnue/);
});

test('dispatcher : les arguments data-value sont typés avant l’appel', () => {
  assert.equal(coerceUiArg('true'), true);
  assert.equal(coerceUiArg('false'), false);
  assert.equal(coerceUiArg('42'), 42);
  assert.equal(coerceUiArg('-1.5'), -1.5);
  assert.equal(coerceUiArg('self'), 'self');
  assert.equal(coerceUiArg(''), '');
});

test('dispatcher : l’export est bloqué tant que les trois engagements manquent', () => {
  const previousDocument = globalThis.document;
  const boxes = {};
  globalThis.document = { getElementById: (id) => boxes[id] || null };
  try {
    assert.equal(isSafetyValid(), false, 'sans case cochée');

    boxes['chk-medical'] = { checked: true };
    boxes['chk-anatomy'] = { checked: true };
    assert.equal(isSafetyValid(), false, 'un engagement manquant');

    boxes['chk-print'] = { checked: true };
    assert.equal(isSafetyValid(), true, 'les trois engagements cochés');
  } finally {
    if (previousDocument === undefined) delete globalThis.document;
    else globalThis.document = previousDocument;
  }

  // Les cinq entrées d'export partagent la même table que le verrou de sécurité.
  for (const name of [
    'handleExportClick',
    'confirmStlExport',
    'confirmStlZipExport',
    'confirmSingleUnitStlExport',
    'confirmSlicerExport',
  ]) {
    assert.equal(typeof UI_ACTIONS[name], 'function', `${name} absent de UI_ACTIONS`);
  }
});
