import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ZONES } from '../src/data/zones.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';

const cube = [
  [[0,0,0],[0,1,0],[1,1,0]], [[0,0,0],[1,1,0],[1,0,0]],
  [[0,0,1],[1,0,1],[1,1,1]], [[0,0,1],[1,1,1],[0,1,1]],
  [[0,0,0],[1,0,0],[1,0,1]], [[0,0,0],[1,0,1],[0,0,1]],
  [[0,1,0],[0,1,1],[1,1,1]], [[0,1,0],[1,1,1],[1,1,0]],
  [[0,0,0],[0,0,1],[0,1,1]], [[0,0,0],[0,1,1],[0,1,0]],
  [[1,0,0],[1,1,0],[1,1,1]], [[1,0,0],[1,1,1],[1,0,1]],
].map((triangle) => triangle.map(([x, y, z]) => ({ x, y, z })));

test('zone catalog adds legs for thighs and calves in both usage modes', () => {
  assert.equal(ZONES.length, 5);
  const legs = ZONES.find((zone) => zone.id === 'legs');
  assert.ok(legs);
  assert.match(legs.name, /cuisses.*mollets/i);
  assert.match(legs.self.title, /Tambour|Rouleau/);
  assert.match(legs.partner.title, /Tête Double/);
  assert.ok(legs.self.materials.includes('TPU 95A'));
  assert.ok(legs.partner.materials.includes('TPU 95A'));
});

test('Electron accepts a saved legs zone preference', () => {
  // VALID_ZONES a été extrait avec sanitizeSettings dans electron/settings.cjs.
  const settings = readFileSync(new URL('../electron/settings.cjs', import.meta.url), 'utf8');
  assert.match(settings, /VALID_ZONES\s*=\s*new Set\(\[[^\]]*'legs'/);
});

test('Electron loads the app entry under dist/app/', () => {
  const main = readFileSync(new URL('../electron/main.cjs', import.meta.url), 'utf8');
  assert.match(main, /'dist',\s*'app',\s*'index\.html'/);
  assert.doesNotMatch(main, /'dist',\s*'index\.html'/);
});

test('mesh validator accepts a closed, consistently oriented cube', () => {
  assert.equal(validateTriangleMesh(cube).ok, true);
});

test('mesh validator reports open, degenerate, and invalid triangles', () => {
  const open = validateTriangleMesh([cube[0]]);
  assert.equal(open.ok, false);
  assert.equal(open.boundaryEdges, 3);
  const degenerate = validateTriangleMesh([[{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0}]]);
  assert.equal(degenerate.degenerateTriangles, 1);
  assert.equal(validateTriangleMesh([[{x:NaN,y:0,z:0},{x:1,y:0,z:0},{x:0,y:1,z:0}]]).invalidTriangles, 1);
});

test('mesh validator counts a triangle with coincident vertices once', () => {
  const duplicated = validateTriangleMesh([[{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }]]);
  assert.equal(duplicated.degenerateTriangles, 1);
  assert.equal(duplicated.ok, false);
});
