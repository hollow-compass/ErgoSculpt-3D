import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBinaryStl } from '../src/export/stl.js';
import { buildZip } from '../src/export/zip.js';
import { build3mfObjectXml } from '../src/export/three-mf.js';

const cube = [
  [[0,0,0],[0,1,0],[1,1,0]], [[0,0,0],[1,1,0],[1,0,0]],
  [[0,0,1],[1,0,1],[1,1,1]], [[0,0,1],[1,1,1],[0,1,1]],
  [[0,0,0],[1,0,0],[1,0,1]], [[0,0,0],[1,0,1],[0,0,1]],
  [[0,1,0],[0,1,1],[1,1,1]], [[0,1,0],[1,1,1],[1,1,0]],
  [[0,0,0],[0,0,1],[0,1,1]], [[0,0,0],[0,1,1],[0,1,0]],
  [[1,0,0],[1,1,0],[1,1,1]], [[1,0,0],[1,1,1],[1,0,1]],
].map((triangle) => triangle.map(([x, y, z]) => ({ x, y, z })));

test('binary STL has the expected binary record size and triangle count', () => {
  const bytes = buildBinaryStl('unit', cube);
  assert.equal(bytes.byteLength, 84 + 50 * cube.length);
  assert.equal(new DataView(bytes.buffer).getUint32(80, true), cube.length);
});

test('3MF mesh XML deduplicates shared vertices and escapes object names', () => {
  const xml = build3mfObjectXml(1, 'a&b', [cube[0], cube[1]]);
  assert.match(xml, /name="a&amp;b"/);
  assert.equal((xml.match(/<vertex /g) || []).length, 4);
  assert.equal((xml.match(/<triangle /g) || []).length, 2);
});

test('ZIP writer emits a readable STORE entry with correct offsets and CRC', async () => {
  const bytes = new Uint8Array(await buildZip([{ path: 'note.txt', content: 'hello' }]).arrayBuffer());
  const view = new DataView(bytes.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  const nameLength = view.getUint16(26, true);
  const dataLength = view.getUint32(18, true);
  assert.equal(view.getUint16(6, true), 0x0800);
  assert.equal(view.getUint32(14, true), 0x3610a686);
  assert.equal(new TextDecoder().decode(bytes.slice(30, 30 + nameLength)), 'note.txt');
  assert.equal(new TextDecoder().decode(bytes.slice(30 + nameLength, 30 + nameLength + dataLength)), 'hello');
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50);
});
