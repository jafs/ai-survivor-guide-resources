// node --test timbre.test.ts
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearTimbre } from './timbre.ts';

const nadie = { camara: '', ruido: false, valla: 0 };
const uno = { camara: 'infectado', ruido: false, valla: 1 };
const dos = { ...uno, valla: 2 };

// Pasa una noche por el timbre y dice en qué segundos ha sonado.
function suenaEn(...noche: [number, typeof nadie][]) {
  const timbre = crearTimbre();
  return noche
    .filter(([segundo, lee]) => timbre({ segundo, ...lee }).suena)
    .map(([segundo]) => segundo);
}

test('con lo mismo delante, un timbrazo por minuto', () => {
  const noche = suenaEn([0, uno], [5, uno], [55, uno], [60, uno]);
  assert.deepEqual(noche, [0, 60]);
});

test('si llega otro, suena en el acto', () => {
  assert.deepEqual(suenaEn([0, uno], [5, dos]), [0, 5]);
});

test('si se va y a los veinte segundos hay uno, suena', () => {
  const noche = suenaEn([0, uno], [10, nadie], [20, uno]);
  assert.deepEqual(noche, [0, 20]);
});

test('con la cámara a oscuras, basta con el micrófono', () => {
  assert.deepEqual(suenaEn([0, { ...nadie, ruido: true }]), [0]);
});

test('el letrero se ve aunque no suene', () => {
  const timbre = crearTimbre();
  timbre({ segundo: 0, ...uno });
  const { suena, letrero } = timbre({ segundo: 5, ...uno });
  assert.equal(suena, false);
  assert.equal(letrero, 'cámara: infectado | valla: 1');
});
