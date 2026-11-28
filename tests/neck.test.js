import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ZONES, isScrewOnlyModel } from '../src/data/zones.js';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const neck = ZONES.find((zone) => zone.id === 'neck');

test('nuque / auto-massage : seul modèle sans option monobloc', () => {
  assert.equal(isScrewOnlyModel('neck', 'self'), true);
  assert.equal(isScrewOnlyModel('neck', 'partner'), false);
  for (const zone of ZONES) {
    for (const mode of ['self', 'partner']) {
      if (zone.id === 'neck' && mode === 'self') continue;
      assert.equal(isScrewOnlyModel(zone.id, mode), false, `${zone.id}/${mode}`);
    }
  }
  assert.ok(neck.self.materials.includes('TPU 95A'), 'les embouts TPU font partie des matériaux');
});

test('nuque / auto-massage : deux explications selon les empreintes', () => {
  const base = neck.self.instructions;
  const pads = neck.self.instructionsWithPads;
  assert.ok(pads && pads.length > 100, 'variante avec patins présente');
  assert.notEqual(base, pads, 'les deux textes doivent différer');
  for (const [label, text] of [['sans patins', base], ['avec patins', pads]]) {
    assert.match(text, /vertige/i, `${label}: avertissement vertige`);
    assert.match(text, /nausée/i, `${label}: avertissement nausée`);
    assert.match(text, /jamais sur les vertèbres/i, `${label}: repère anatomique`);
  }
  assert.match(pads, /patins adhésifs/i, 'la variante patins décrit le sol dur et lisse');
  assert.match(base, /tapis|serviette/i, 'la variante sans patins décrit le support non glissant');
});

test('nuque / auto-massage : le verrou monobloc est câblé dans l’interface', () => {
  const app = read('src/app.js');
  assert.match(app, /function enforceAssemblyMode\(\)/, 'enforceAssemblyMode défini');
  assert.match(app, /isScrewOnlyModel\(state\.zoneId, state\.mode\)/, 'modèle verrouillé détecté');
  assert.match(app, /if \(isScrewOnlyModel\(state\.zoneId, state\.mode\) && mode !== 'screw'\) return;/, 'setAssemblyMode ignore monobloc');

  const html = read('app/index.html');
  assert.match(html, /id="assembly-mode-buttons"/, 'groupe de boutons identifiable');
  assert.match(html, /id="assembly-locked-note"/, 'note de verrouillage présente');
  assert.match(html, /Écoutez votre corps/, 'avertissement vertiges/nausées dans les précautions');
});
