// Las cinco pruebas que venían con el programa. Pasan todas.
//   node --test letrero.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { letrero } from './letrero.ts';

const linea = (infectado: number, hora = 12, nombre = '?') =>
  JSON.stringify({ nombre, infectado, hora });

test('avisa de un infectado', () => {
  assert.equal(letrero([linea(96)]), 'Infectados: 1');
});
test('cuenta varios a la vez', () => {
  assert.equal(letrero([linea(96), linea(91)]), 'Infectados: 2');
});
test('de noche es más estricto', () => {
  assert.equal(letrero([linea(96, 3)]), 'Infectados: 1');
});
test('deja pasar a Santi', () => {
  assert.equal(letrero([linea(96, 12, 'Santi')]), 'Despejado');
});
test('una línea rota no tumba el programa', () => {
  assert.doesNotThrow(() => letrero(['{{{']));
});
