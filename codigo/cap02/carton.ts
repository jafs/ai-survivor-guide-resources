// La raya de Julia contra el cartón de Murphy: 2 números contra 23.
import {
  cuaderno, dado, faseLuna, generar, prueba, validacion,
} from './noches.ts';
import type { Noche } from './noches.ts';

const raya = (n: Noche) => [1, n.horas];

// Murphy: cada cosa, su cuadrado, su cubo y mezclas de unas con otras.
function carton(n: Noche) {
  const h = n.horas, l = n.luna, r = n.rodilla / 10, z = n.lentejas;
  return [
    1, h, l, r, z, h * h, l * l, r * r, h * l, h * r, l * r, h * z,
    l * z, r * z, h ** 3, l ** 3, r ** 3, h * h * l, h * h * r,
    l * l * h, l * l * r, r * r * h, r * r * l,
  ];
}

// Sistema de ecuaciones por Gauss, el de toda la vida.
function resolver(A: number[][], b: number[]) {
  const M = A.map((fila, i) => [...fila, b[i]]);
  const n = M.length;
  for (let c = 0; c < n; c++) {
    let p = c;
    for (let f = c + 1; f < n; f++) {
      if (Math.abs(M[f][c]) > Math.abs(M[p][c])) p = f;
    }
    [M[c], M[p]] = [M[p], M[c]];
    for (let f = 0; f < n; f++) {
      if (f === c) continue;
      const k = M[f][c] / M[c][c];
      for (let j = c; j <= n; j++) M[f][j] -= k * M[c][j];
    }
  }
  return M.map((fila, i) => fila[n] / fila[i]);
}

type Terminos = (n: Noche) => number[];
const suma = (v: number[]) => v.reduce((s, x) => s + x, 0);

// Los números que hacen mínimo el error al cuadrado más lambda por el
// tamaño de los números (al primero, el fijo, no se le cobra).
function numeros(noches: Noche[], terminos: Terminos, lambda = 0) {
  const X = noches.map(terminos);
  const n = X[0].length;
  const A = Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) =>
      suma(X.map((x) => x[i] * x[j])) + (i === j && i > 0 ? lambda : 0)));
  const b = A.map((_, i) => suma(X.map((x, k) => x[i] * noches[k].zombis)));
  return resolver(A, b);
}

// Devuelve la teoría ya ajustada: le das una noche y te dice cuántos.
function ajustar(noches: Noche[], terminos: Terminos, lambda = 0) {
  const pesos = numeros(noches, terminos, lambda);
  return (noche: Noche) =>
    suma(terminos(noche).map((t, i) => t * pesos[i]));
}

type Teoria = (n: Noche) => number;
const falla = (teoria: Teoria, noches: Noche[]) =>
  suma(noches.map((n) => Math.abs(teoria(n) - n.zombis))) / noches.length;
const clavadas = (teoria: Teoria, noches: Noche[]) =>
  noches.filter((n) => Math.round(teoria(n)) === n.zombis).length;

const julia = ajustar(cuaderno, raya);
const murphy = ajustar(cuaderno, carton);
const media = ajustar(cuaderno, () => [1]);

// La cuenta empieza en 0: la 22 es la del lunes y la 24, la del miércoles.
const miercoles: Noche = {
  horas: 3, luna: faseLuna(24), rodilla: 0, lentejas: 0, zombis: 18,
};
const teorias: [string, Teoria][] = [
  ['Media', media], ['Julia', julia], ['Murphy', murphy],
];
for (const [nombre, teoria] of teorias) {
  console.log(nombre.padEnd(7),
    'clava', clavadas(teoria, cuaderno), 'de', cuaderno.length,
    '| falla en el cuaderno', falla(teoria, cuaderno).toFixed(2),
    '| en', prueba.length, 'nuevas', falla(teoria, prueba).toFixed(2),
    '| miércoles', teoria(miercoles).toFixed(1));
}
const dichos = prueba.map(murphy);
console.log('Murphy, noches nuevas: de', Math.min(...dichos).toFixed(0),
  'a', Math.max(...dichos).toFixed(0), 'zombis;',
  dichos.filter((d) => d < 0).length, 'bajo cero');

// Los números del cartón, con el término que lleva cada uno.
const nombres = ('1 h l r z hh ll rr hl hr lr hz lz rz hhh lll rrr ' +
  'hhl hhr llh llr rrh rrl').split(' ');
const pesos = numeros(cuaderno, carton);
console.log('Números:', nombres.map((n, i) =>
  `${n}: ${pesos[i].toFixed(0)}`).join(', '));

// Los mismos zombis, repartidos al azar entre las noches.
function barajar(semilla: number) {
  const azar = dado(semilla);
  const zombis = cuaderno.map((n) => n.zombis);
  for (let i = zombis.length - 1; i > 0; i--) {
    const j = Math.floor(azar() * (i + 1));
    [zombis[i], zombis[j]] = [zombis[j], zombis[i]];
  }
  return cuaderno.map((n, i) => ({ ...n, zombis: zombis[i] }));
}
let clavados = 0;
for (let s = 1; s <= 200; s++) {
  const barajado = barajar(s);
  if (clavadas(ajustar(barajado, carton), barajado) === 23) clavados++;
}
console.log('\nBarajando 200 veces, Murphy lo clava todo', clavados);

// Validación cruzada: cada noche se predice con las otras 22. Con 23
// números y 22 noches hay muchas soluciones: una multa mínima elige una.
const cruzada = (terminos: Terminos, lambda: number) =>
  suma(cuaderno.map((n, i) => Math.abs(n.zombis -
    ajustar(cuaderno.filter((_, j) => j !== i), terminos, lambda)(n),
  ))) / cuaderno.length;
console.log('Validación cruzada: Julia', cruzada(raya, 0).toFixed(1),
  'y Murphy', cruzada(carton, 1e-6).toFixed(1));

console.log('\nlambda | cuaderno | validación | prueba');
for (const lambda of [0, 0.0001, 0.001, 0.01, 0.1, 1, 10, 100]) {
  const teoria = ajustar(cuaderno, carton, lambda);
  console.log(String(lambda).padEnd(6), '|',
    [cuaderno, validacion, prueba]
      .map((n) => falla(teoria, n).toFixed(2)).join(' | '));
}

// El otro remedio: más noches con el mismo cartón.
const muchas = generar(500, 1);
console.log('\nCon 500 noches para aprender, Murphy falla',
  falla(ajustar(muchas, carton), prueba).toFixed(2), 'y Julia',
  falla(ajustar(muchas, raya), prueba).toFixed(2));

// Por si la semilla fuera de encargo: mil cuadernos distintos.
let pierde = 0, negativos = 0;
for (let s = 1; s <= 1000; s++) {
  const todas = generar(323, s);
  const [libreta, nuevas] = [todas.slice(0, 23), todas.slice(23)];
  const m = ajustar(libreta, carton), j = ajustar(libreta, raya);
  if (falla(m, nuevas) > falla(j, nuevas)) pierde++;
  if (m(miercoles) < 0) negativos++;
}
console.log('Mil cuadernos: Murphy pierde en', pierde,
  'y dice menos de cero el miércoles en', negativos);
