// Una cabeza de atención con números puestos a mano, sin entrenar.
// Se ejecuta con: node cabeza.ts
type Fila = number[];

const producto = (a: Fila, b: Fila) =>
  a.reduce((suma, x, i) => suma + x * b[i], 0);

// La misma del capítulo 3: números positivos que suman uno.
function softmax(notas: Fila): Fila {
  const e = notas.map((n) => Math.exp(n));
  const suma = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / suma);
}

// Cuánto atiende cada palabra a las que tiene detrás y a ella misma.
function repartir(Q: Fila[], K: Fila[]): Fila[] {
  const raiz = Math.sqrt(K[0].length);
  return Q.map((q, i) =>
    // La máscara causal: la palabra i no ve de la i + 1 en adelante.
    softmax(K.slice(0, i + 1).map((k) => producto(q, k) / raiz)),
  );
}

// Con ese reparto se mezclan los valores.
function atender(Q: Fila[], K: Fila[], V: Fila[]): Fila[] {
  return repartir(Q, K).map((pesos) =>
    V[0].map((_, c) => pesos.reduce((s, p, j) => s + p * V[j][c], 0)),
  );
}

// Lo que se sabe de cada palabra al entrar, en siete casillas:
// persona, cosa, acción, sujeto, posesivo, Octavia y Marcos.
const palabras = ['Octavia', 'Marcos', 'dejado', 'su', 'fusil'];
const X: Fila[] = [
  [1, 0, 0, 0, 0, 1, 0],
  [1, 0, 0, 1, 0, 0, 1],
  [0, 0, 1, 0, 0, 0, 0],
  [0, 0, 0, 0, 1, 0, 0],
  [0, 1, 0, 0, 0, 0, 0],
];

// Las tres tablas de pesos. En un modelo de verdad salen de entrenar.
// Consulta: un posesivo busca persona (4) y que sea el sujeto (2).
const WQ: Fila[] = [
  [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
  [4, 0, 0, 2], [0, 0, 0, 0], [0, 0, 0, 0],
];
// Clave: cada palabra anuncia sus cuatro primeras casillas.
const WK: Fila[] = [
  [1, 0, 0, 0], [0, 1, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1],
  [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0],
];
// Valor: cada palabra cuenta quién es.
const WV: Fila[] = [
  [0, 0], [0, 0], [0, 0], [0, 0], [0, 0], [1, 0], [0, 1],
];

const multiplicar = (A: Fila[], W: Fila[]) =>
  A.map((fila) => W[0].map((_, c) =>
    fila.reduce((s, x, i) => s + x * W[i][c], 0)));

const ver = (f: Fila, d = 2) => f.map((x) => x.toFixed(d)).join('  ');

const Q = multiplicar(X, WQ);
const K = multiplicar(X, WK);
const V = multiplicar(X, WV);

const su = palabras.indexOf('su');
console.log('consulta de «su»:', Q[su]);
palabras.slice(0, su + 1).forEach((p, j) => {
  const nota = producto(Q[su], K[j]);
  console.log(
    p.padEnd(8), 'clave', K[j].join(' '), '| nota', nota,
    '| entre 2:', nota / 2, '| e^:', Math.exp(nota / 2).toFixed(2),
    '| reparto', repartir(Q, K)[su][j].toFixed(3),
  );
});
console.log('sale para «su»: [Octavia, Marcos] =', ver(atender(Q, K, V)[su]));

console.log('\nReparto completo (fila: quién mira; columna: a quién):');
repartir(Q, K).forEach((f, i) => console.log(palabras[i].padEnd(8), ver(f)));

// Sin dividir por la raíz, el reparto se vuelve casi todo o nada.
const crudo = softmax(K.slice(0, su + 1).map((k) => producto(Q[su], k)));
console.log('\nSin dividir:', ver(crudo));

// Si se barajan las palabras de delante, a «su» le llega lo mismo.
const orden = [2, 1, 0, 3];
const barajar = (A: Fila[]) => orden.map((i) => A[i]);
console.log(
  'Barajado («dejado Marcos Octavia su»):',
  ver(atender(barajar(Q), barajar(K), barajar(V))[su]),
);
