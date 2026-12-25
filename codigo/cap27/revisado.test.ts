// Las pruebas que salieron de la revisión: una por sospecha y por borde.
//   node --test revisado.test.ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { letrero } from './revisado.ts';

const linea = (infectado: unknown, hora = 12) =>
  JSON.stringify({ infectado, hora });
const pone = (lineas: string[], esperado: string) =>
  assert.equal(letrero(lineas), esperado);

test('sin nadie, despejado', () => pone([], 'Despejado'));
test('una persona sana también se anuncia', () =>
  pone([linea(5)], 'Personas: 1'));
test('de día el límite está en 60', () => {
  pone([linea(59)], 'Personas: 1');
  pone([linea(60)], 'Infectados: 1');
});
test('de noche el límite está en 40', () => {
  pone([linea(39, 3)], 'Personas: 1');
  pone([linea(40, 3)], 'Infectados: 1');
});
test('la noche va de las 22 a las 7', () => {
  pone([linea(50, 21), linea(50, 7)], 'Personas: 2');
  pone([linea(50, 22), linea(50, 6)], 'Infectados: 2');
});
test('lo que no se entiende se dice', () => {
  pone(['{{{'], 'Sin leer: 1');
  pone([linea('96 %')], 'Sin leer: 1');
});
test('cuenta cada cosa por su lado', () =>
  pone([linea(96), linea(91), linea(5), '{{{'],
    'Infectados: 2, Personas: 1, Sin leer: 1'));
