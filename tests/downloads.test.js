import test from 'node:test';
import assert from 'node:assert/strict';
import {
  exportSTL,
  setDownloadHooks,
} from '../src/export/downloads.js';
import { fileSlug, getZoneSlug } from '../src/export/names.js';
import { state } from '../src/state/store.js';
import { setLocale } from '../src/i18n/index.js';

/**
 * Téléchargements `.STL` (src/export/downloads.js) : verrou d'export concurrent,
 * garde « plusieurs pièces », refus du validateur et suffixe de découpe.
 * Intégration réelle des hooks avec un DOM factice minimal (modèle de
 * tests/app-dispatch.test.js) : aucun fichier n'est réellement écrit.
 */

function installDom() {
  const elements = new Map();
  const clicks = [];
  const activityHistory = [];
  const createdNodes = [];

  const makeNode = (tag, id = '') => {
    const node = {
      tagName: String(tag).toUpperCase(),
      id,
      innerHTML: '',
      className: '',
      value: '',
      disabled: false,
      href: '',
      download: '',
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
      removeChild(child) {
        const index = this.children.indexOf(child);
        if (index >= 0) this.children.splice(index, 1);
        return child;
      },
      remove() {},
      querySelectorAll() { return []; },
      addEventListener() {},
    };
    if (String(tag).toLowerCase() === 'a') {
      node.click = () => clicks.push({ download: node.download, href: node.href });
    }
    createdNodes.push(node);
    return node;
  };

  let activityText = '';
  const activityNode = makeNode('div', 'activity-status');
  Object.defineProperty(activityNode, 'textContent', {
    get() { return activityText; },
    set(value) {
      activityText = String(value == null ? '' : value);
      activityHistory.push(activityText);
    },
  });
  elements.set('activity-status', activityNode);

  const body = makeNode('body', 'body');
  const documentStub = {
    body,
    documentElement: makeNode('html', 'html'),
    getElementById(id) {
      if (!elements.has(id)) elements.set(id, makeNode('div', id));
      return elements.get(id);
    },
    createElement(tag) { return makeNode(tag); },
    querySelectorAll() { return []; },
    addEventListener() {},
  };

  return {
    documentStub,
    clicks,
    activityHistory,
    createdNodes,
    elements,
    toasts() {
      const container = documentStub.getElementById('toast-container');
      return container.children;
    },
  };
}

async function withDom(body) {
  const previous = {
    document: globalThis.document,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    setTimeout: globalThis.setTimeout,
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  };
  const dom = installDom();
  const timers = [];
  globalThis.document = dom.documentStub;
  globalThis.requestAnimationFrame = (callback) => callback();
  globalThis.setTimeout = (callback, delay) => {
    timers.push({ callback, delay });
    return timers.length;
  };
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = () => {};
  try {
    await body(dom);
  } finally {
    globalThis.setTimeout = previous.setTimeout;
    if (previous.requestAnimationFrame === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = previous.requestAnimationFrame;
    if (previous.document === undefined) delete globalThis.document;
    else globalThis.document = previous.document;
    URL.createObjectURL = previous.createObjectURL;
    URL.revokeObjectURL = previous.revokeObjectURL;
  }
}

const TRIANGLE = [
  { x: 0, y: 0, z: 0 },
  { x: 1, y: 0, z: 0 },
  { x: 0, y: 1, z: 0 },
];

function makeUnit(overrides = {}) {
  return {
    id: 'main',
    nameSuffix: '_Corps',
    label: 'Corps',
    materialRole: 'rigid',
    triangles: [TRIANGLE],
    bounds: { minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1 },
    ...overrides,
  };
}

function baseHooks(overrides = {}) {
  const calls = { stl: [], units: 0, validated: [] };
  const hooks = {
    getToolGroup: () => ({ userData: { splitKind: 'none' } }),
    collectExportUnits: () => {
      calls.units++;
      return [makeUnit()];
    },
    buildStlExport: (solidName, triangles) => {
      calls.stl.push({ solidName, triangles });
      return new Uint8Array([1, 2, 3]);
    },
    validateExportUnits: (units) => {
      calls.validated.push(units);
      return true;
    },
    ...overrides,
  };
  setDownloadHooks(hooks);
  return { calls, hooks };
}

test('downloads : deux exports concurrents ne produisent qu’un seul clic de téléchargement', async () => {
  setLocale('fr', { persist: false });
  const { calls } = baseHooks();
  await withDom(async (dom) => {
    const first = exportSTL('all');
    const second = exportSTL('all');
    await Promise.all([first, second]);
    assert.equal(dom.clicks.length, 1, `un seul <a>.click() attendu (${dom.clicks.length})`);
    assert.equal(calls.stl.length, 1, 'un seul STL construit');
    assert.equal(dom.clicks[0].download, `ErgoSculpt_3D_${getZoneSlug()}.stl`);
    // Le bandeau d'activité est posé puis effacé par le `finally`.
    assert.equal(dom.activityHistory[0], 'Export en cours…');
    assert.equal(dom.elements.get('activity-status').textContent, '');
  });
});

test('downloads : exportSTL avec plusieurs unités → toast « Plusieurs pièces », aucun fichier', async () => {
  setLocale('fr', { persist: false });
  const { calls } = baseHooks({
    collectExportUnits: () => [makeUnit(), makeUnit({ id: 'halfB', nameSuffix: '_MoitiéB' })],
  });
  await withDom(async (dom) => {
    await exportSTL('all');
    assert.equal(dom.clicks.length, 0, 'aucun fichier');
    assert.equal(calls.stl.length, 0, 'aucun STL construit');
    const toasts = dom.toasts();
    assert.equal(toasts.length, 1, 'un toast');
    assert.match(toasts[0].innerHTML, /Plusieurs pièces/);
    assert.match(toasts[0].innerHTML, /ZIP des \.STL séparés ou le \.3MF/);
    assert.equal(dom.elements.get('activity-status').textContent, '', 'bandeau effacé');
  });
});

test('downloads : validateExportUnits false → aucun fichier et bandeau remis à zéro dans le finally', async () => {
  setLocale('fr', { persist: false });
  const { calls } = baseHooks();
  setDownloadHooks({
    validateExportUnits: (units) => {
      calls.validated.push(units);
      return false;
    },
  });
  await withDom(async (dom) => {
    await exportSTL('all');
    assert.equal(calls.validated.length, 1, 'le validateur est consulté');
    assert.equal(dom.clicks.length, 0, 'aucun fichier');
    assert.equal(calls.stl.length, 0, 'aucun STL construit');
    assert.equal(dom.activityHistory[0], 'Export en cours…');
    assert.equal(dom.elements.get('activity-status').textContent, '', 'setActivityStatus(null) en finally');
    // Le verrou est relâché : un second export repart (et reçoit la même réponse).
    await exportSTL('all');
    assert.equal(calls.validated.length, 2, 'verrou relâché après le refus');
  });
});

test('downloads : suffixe « 2 moitiés » quand le modèle est découpé', async () => {
  setLocale('fr', { persist: false });
  const previousZone = state.zoneId;
  state.zoneId = 'shoulders';
  try {
    baseHooks({ getToolGroup: () => ({ userData: { splitKind: 'longitudinal' } }) });
    await withDom(async (dom) => {
      await exportSTL('all');
      assert.equal(dom.clicks.length, 1);
      const expected = `ErgoSculpt_3D_${getZoneSlug()}_${fileSlug('2 moitiés')}.stl`;
      assert.equal(dom.clicks[0].download, expected);
    });

    baseHooks({ getToolGroup: () => ({ userData: { splitKind: 'none' } }) });
    await withDom(async (dom) => {
      await exportSTL('all');
      assert.equal(dom.clicks.length, 1);
      assert.equal(dom.clicks[0].download, `ErgoSculpt_3D_${getZoneSlug()}.stl`);
    });
  } finally {
    state.zoneId = previousZone;
  }
});
