import test from 'node:test';
import assert from 'node:assert/strict';
import { isWebGLContextError } from '../src/scene/viewport.js';

/**
 * Repli WebGL (`src/app.js` au démarrage) : seul un refus de contexte graphique
 * affiche le message WebGL ; toute autre exception est un défaut applicatif qui doit
 * rester visible (`reportPreviewFailure`), pas être déguisé en « WebGL refusé »
 * (régression 3.5.7).
 */

test('repli WebGL : « Error creating WebGL context. » est reconnu', () => {
  assert.equal(isWebGLContextError(new Error('Error creating WebGL context.')), true);
  assert.equal(isWebGLContextError('Error creating WebGL context.'), true);
  assert.equal(isWebGLContextError(new Error('WebGL not supported')), true);
  assert.equal(isWebGLContextError(new Error('Unable to get graphics context')), true);
});

test('repli WebGL : une exception applicative ou une valeur vide ne masquent pas le défaut', () => {
  assert.equal(isWebGLContextError(new TypeError("Cannot read properties of undefined (reading 'x')")), false);
  assert.equal(isWebGLContextError(new ReferenceError('foo is not defined')), false);
  assert.equal(isWebGLContextError(new Error('initThree failed')), false);
  assert.equal(isWebGLContextError(null), false);
  assert.equal(isWebGLContextError(undefined), false);
  assert.equal(isWebGLContextError(''), false);
  assert.equal(isWebGLContextError({ name: 'Error', message: 'WebGL context lost' }), true);
});
