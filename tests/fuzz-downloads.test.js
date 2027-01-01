import test from 'node:test';
import assert from 'node:assert/strict';
import { exportSTL, setDownloadHooks } from '../src/export/downloads.js';
import { setLocale } from '../src/i18n/index.js';

/**
 * Verrou d'export de `src/export/downloads.js` : trois appels concurrents ne
 * produisent qu'un seul téléchargement, et le verrou se relâche toujours après un
 * échec — y compris quand le bandeau d'activité (DOM) lève avant le `try`, ou quand
 * un hook de construction lève. Aucun blocage permanent.
 */

function installDom({ failFirstActivityWrite = false } = {}) {
  const elements = new Map();
  const clicks = [];
  let activityText = '';
  let pendingActivityFailure = failFirstActivityWrite;

  const makeNode = (tag, id = '') => {
    const node = {
      tagName: String(tag).toUpperCase(),
      id,
      innerHTML: '',
      className: '',
      href: '',
      download: '',
      style: {},
      dataset: {},
      attributes: {},
      children: [],
      classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
      setAttribute(name, value) { this.attributes[name] = String(value); },
      getAttribute(name) { return Object.prototype.hasOwnProperty.call(this.attributes, name) ? this.attributes[name] : null; },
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
    return node;
  };

  const activityNode = makeNode('div', 'activity-status');
  Object.defineProperty(activityNode, 'textContent', {
    get() { return activityText; },
    set(value) {
      if (pendingActivityFailure) {
        pendingActivityFailure = false;
        throw new Error('bandeau indisponible');
      }
      activityText = String(value == null ? '' : value);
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
  return { documentStub, clicks, elements };
}

async function withDom(options, body) {
  const previous = {
    document: globalThis.document,
    requestAnimationFrame: globalThis.requestAnimationFrame,
    setTimeout: globalThis.setTimeout,
    createObjectURL: URL.createObjectURL,
    revokeObjectURL: URL.revokeObjectURL,
  };
  const dom = installDom(options);
  globalThis.document = dom.documentStub;
  globalThis.requestAnimationFrame = (callback) => callback();
  globalThis.setTimeout = () => 0;
  URL.createObjectURL = () => 'blob:test';
  URL.revokeObjectURL = () => {};
  try {
    await body(dom);
  } finally {
    if (previous.requestAnimationFrame === undefined) delete globalThis.requestAnimationFrame;
    else globalThis.requestAnimationFrame = previous.requestAnimationFrame;
    globalThis.setTimeout = previous.setTimeout;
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

function makeUnit() {
  return {
    id: 'main',
    nameSuffix: '_Corps',
    label: 'Corps',
    materialRole: 'rigid',
    triangles: [TRIANGLE],
    bounds: { minX: 0, maxX: 1, minY: 0, maxY: 1, minZ: 0, maxZ: 1 },
  };
}

function installHooks(overrides = {}) {
  const calls = { stl: 0, units: 0 };
  setDownloadHooks({
    getToolGroup: () => ({ userData: { splitKind: 'none' } }),
    collectExportUnits: () => {
      calls.units++;
      return [makeUnit()];
    },
    buildStlExport: () => {
      calls.stl++;
      return new Uint8Array([1, 2, 3]);
    },
    validateExportUnits: () => true,
    ...overrides,
  });
  return calls;
}

test('downloads fuzz : trois exports concurrents → un seul téléchargement', async () => {
  setLocale('fr', { persist: false });
  const calls = installHooks();
  await withDom({}, async (dom) => {
    await Promise.all([exportSTL('all'), exportSTL('all'), exportSTL('all')]);
    assert.equal(dom.clicks.length, 1, 'un seul clic pour trois appels');
    assert.equal(calls.stl, 1, 'un seul STL construit');
    assert.equal(dom.elements.get('activity-status').textContent, '');
  });
});

test('downloads fuzz : le verrou est relâché après une exception d’un hook', async () => {
  setLocale('fr', { persist: false });
  let shouldThrow = true;
  let stlCalls = 0;
  installHooks({
    buildStlExport: () => {
      stlCalls++;
      if (shouldThrow) {
        shouldThrow = false;
        throw new Error('construction impossible');
      }
      return new Uint8Array([1, 2, 3]);
    },
  });
  await withDom({}, async (dom) => {
    await assert.rejects(() => exportSTL('all'), /construction impossible/);
    assert.equal(dom.clicks.length, 0, 'aucun fichier sur l’échec');
    assert.equal(dom.elements.get('activity-status').textContent, '', 'bandeau effacé malgré l’échec');

    // Le verrou doit être libre : l'export suivant aboutit.
    await exportSTL('all');
    assert.equal(dom.clicks.length, 1, 'un export après échec doit pouvoir repartir');
    assert.equal(stlCalls, 2);
  });
});

test('downloads fuzz : un échec du bandeau d’activité ne bloque pas le verrou (régression)', async () => {
  setLocale('fr', { persist: false });
  const calls = installHooks();
  await withDom({ failFirstActivityWrite: true }, async (dom) => {
    await assert.rejects(() => exportSTL('all'), /bandeau indisponible/);
    assert.equal(dom.clicks.length, 0);

    // Ancien code : `exportInFlight` restait vrai après l'échec avant le `try`.
    await exportSTL('all');
    assert.equal(dom.clicks.length, 1, 'le verrou doit être relâché après l’échec du bandeau');
    assert.equal(calls.stl, 1);
    assert.equal(dom.elements.get('activity-status').textContent, '');
  });
});
