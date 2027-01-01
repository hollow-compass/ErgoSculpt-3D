import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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

/**
 * Contrat complet `data-action` : tout attribut littéral du HTML statique et des
 * gabarits rendus par `src/` désigne une entrée de `UI_ACTIONS`, et réciproquement
 * aucune action déclarée n'est orpheline (sans appelant).
 */
function actionCallers() {
  const root = new URL('../', import.meta.url);
  const files = ['app/index.html'];
  const walk = (dir) => {
    for (const entry of readdirSync(new URL(dir, root), { withFileTypes: true })) {
      const relative = `${dir}${entry.name}`;
      if (entry.isDirectory()) walk(`${relative}/`);
      else if (entry.name.endsWith('.js')) files.push(relative);
    }
  };
  walk('src/');
  const callers = new Map();
  for (const file of files) {
    const source = readFileSync(new URL(file, root), 'utf8');
    for (const match of source.matchAll(/data-action="([A-Za-z0-9_]+)"/g)) {
      if (!callers.has(match[1])) callers.set(match[1], new Set());
      callers.get(match[1]).add(file);
    }
  }
  return callers;
}

test('contrat data-action : chaque attribut des gabarits est une action de UI_ACTIONS', () => {
  const callers = actionCallers();
  assert.ok(callers.size >= 30, `inventaire trop petit (${callers.size})`);
  for (const [name, files] of callers) {
    assert.equal(
      typeof UI_ACTIONS[name],
      'function',
      `data-action="${name}" (${[...files].join(', ')}) absent de UI_ACTIONS`
    );
  }
  // Les gabarits rendus (hors HTML statique) sont bien couverts.
  for (const name of ['selectZone', 'selectSlicer', 'confirmSingleUnitStlExport']) {
    assert.ok(callers.has(name), `data-action="${name}" introuvable dans les gabarits`);
  }
});

test('contrat data-action : aucune entrée de UI_ACTIONS n’est sans appelant', () => {
  const callers = actionCallers();
  const orphans = Object.keys(UI_ACTIONS).filter((name) => !callers.has(name));
  assert.deepEqual(orphans, [], `actions sans data-action : ${orphans.join(', ')}`);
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
