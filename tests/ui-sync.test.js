import test from 'node:test';
import assert from 'node:assert/strict';
import { buildExportUnits } from '../src/app.js';
import { setStepParam, setUsageMode, setExplodedView } from '../src/ui/sync.js';
import { ensureModelGraph } from '../src/scene/viewport.js';
import { sceneState } from '../src/scene/context.js';
import { clearToolGroup } from '../src/scene/model-graph.js';
import { collectExportUnits } from '../src/export/archive-data.js';
import { state } from '../src/state/store.js';

/**
 * Bascules UI de `src/ui/sync.js` : DOM factice (les éléments sont créés à la demande,
 * avec leurs attributs `aria-*`), scène logique réelle via `ensureModelGraph()`
 * (aucun renderer WebGL). L'import de `src/app.js` branche les hooks
 * (`enforceAssemblyMode`, synchro UI) exactement comme dans l'application.
 */

function makeNode(tag, id = '') {
  return {
    tagName: String(tag).toUpperCase(),
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '',
    disabled: false,
    style: {},
    dataset: {},
    attributes: {},
    children: [],
    classList: {
      add() {},
      remove() {},
      toggle() {},
      contains() { return false; },
    },
    setAttribute(name, value) { this.attributes[name] = String(value); },
    getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
    hasAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name); },
    removeAttribute(name) { delete this.attributes[name]; },
    appendChild(child) { this.children.push(child); return child; },
    removeChild(child) { return child; },
    remove() {},
    querySelectorAll() { return []; },
    addEventListener() {},
  };
}

function installDom() {
  const elements = new Map();
  const documentStub = {
    body: makeNode('body', 'body'),
    documentElement: makeNode('html', 'html'),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeNode('div', id));
      return elements.get(id);
    },
    createElement(tag) { return makeNode(tag); },
    querySelectorAll() { return []; },
    addEventListener() {},
  };
  return { elements, documentStub };
}

async function withScene(body) {
  const previous = {
    document: globalThis.document,
    setTimeout: globalThis.setTimeout,
  };
  const stateSnapshot = { ...state };
  const sceneSnapshot = { ...sceneState };
  const { elements, documentStub } = installDom();
  const timers = [];
  globalThis.document = documentStub;
  globalThis.setTimeout = (callback, delay) => {
    timers.push({ callback, delay });
    return timers.length;
  };
  try {
    await body({ elements, timers });
  } finally {
    if (sceneState.toolGroup) clearToolGroup();
    for (const key of Object.keys(sceneState)) delete sceneState[key];
    Object.assign(sceneState, sceneSnapshot);
    Object.assign(state, stateSnapshot);
    globalThis.setTimeout = previous.setTimeout;
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
  }
}

test('bascules UI : setStepParam(intensity, 2) passe à 95 et reconstruit le modèle', async () => {
  await withScene(async () => {
    ensureModelGraph();
    Object.assign(state, { zoneId: 'neck', mode: 'self', assemblyMode: 'monobloc', intensity: 55, scale: 100 });
    setStepParam('intensity', 2);
    assert.equal(state.intensity, 95);
    assert.ok(sceneState.toolGroup.children.length > 0, 'rebuild3DModel() a reconstruit le groupe d’outils');
  });
});

test('bascules UI : setStepParam(clearance) ne reconstruit pas en monobloc, mais reconstruit en vissé', async () => {
  await withScene(async () => {
    ensureModelGraph();
    Object.assign(state, { zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc', threadClearance: 0.25 });
    setStepParam('clearance', 2);
    assert.equal(state.threadClearance, 0.40);
    assert.equal(sceneState.toolGroup.children.length, 0, 'aucune reconstruction en monobloc');

    state.assemblyMode = 'screw';
    setStepParam('clearance', 1);
    assert.equal(state.threadClearance, 0.25);
    assert.ok(sceneState.toolGroup.children.length > 0, 'reconstruction attendue en mode vissé');
  });
});

test('bascules UI : setUsageMode(self) sur Nuque force l’assemblage vissé', async () => {
  await withScene(async () => {
    Object.assign(state, { zoneId: 'neck', mode: 'partner', assemblyMode: 'monobloc' });
    sceneState.assemblyModeBeforeScrewOnly = null;
    sceneState.toolGroup = undefined;
    setUsageMode('self');
    assert.equal(state.mode, 'self');
    assert.equal(state.assemblyMode, 'screw', 'le berceau sous-occipital n’existe qu’en vissé');
    assert.equal(sceneState.assemblyModeBeforeScrewOnly, 'monobloc', 'le choix précédent est mémorisé');
  });
});

test('bascules UI : setExplodedView(true) met à jour aria-pressed sans toucher aux poses d’usage', async () => {
  const BASE = {
    zoneId: 'shoulders',
    mode: 'self',
    assemblyMode: 'monobloc',
    splitMode: 'split',
    intensity: 55,
    scale: 100,
  };
  const shape = (units) => units.map((unit) => ({
    label: unit.label,
    materialRole: unit.materialRole,
    width: unit.width,
    depth: unit.depth,
    height: unit.height,
  }));
  const baseline = buildExportUnits({ ...BASE, explodedView: false });

  await withScene(async ({ elements }) => {
    ensureModelGraph();
    Object.assign(state, { ...BASE, explodedView: false });
    setExplodedView(true);

    assert.equal(state.explodedView, true);
    assert.equal(elements.get('btn-view-exploded').attributes['aria-pressed'], 'true');
    assert.equal(elements.get('btn-view-assembled').attributes['aria-pressed'], 'false');

    // Poses d'usage intactes : l'export (qui lit `usagePosition` / `usageQuaternion`)
    // produit exactement les mêmes pièces qu'en vue assemblée.
    const exported = collectExportUnits('all', 18);
    assert.deepEqual(shape(exported), shape(baseline));

    // Purement visuel : au moins deux moitiés sont écartées de leur pose d'usage.
    const moved = sceneState.toolGroup.children.filter(
      (child) => child.userData.usagePosition && child.position.distanceToSquared(child.userData.usagePosition) > 1e-12
    );
    assert.ok(moved.length >= 2, `moitiés écartées (${moved.length})`);
    for (const child of sceneState.toolGroup.children) {
      if (!child.isMesh) continue;
      assert.ok(child.userData.usagePosition && child.userData.usageQuaternion, 'pose d’usage enregistrée');
    }
  });
});
