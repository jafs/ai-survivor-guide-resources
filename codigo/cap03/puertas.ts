// Una red de dos capas que aprende a distinguir a alguien del viento.
type Noche = { golpes: number[]; hayAlguien: number };

// Golpes en la norte y en la sur. Si suenan las dos, es el viento.
const noches: Noche[] = [
  { golpes: [0, 0], hayAlguien: 0 }, { golpes: [0, 1], hayAlguien: 1 },
  { golpes: [1, 0], hayAlguien: 1 }, { golpes: [1, 1], hayAlguien: 0 },
];

let W: number[][] = []; // Pesos de cada neurona oculta.
let b: number[] = []; // Sesgos de las ocultas.
let v: number[] = []; // Pesos de la neurona de salida.
let c = 0; // Sesgo de la salida.

// Rellena la red con números al azar entre -1 y 1. Con la misma semilla
// salen siempre los mismos.
function empezar(ocultas: number, semilla: number) {
  let s = semilla;
  const dado = () => {
    s = (s * 16807) % 2147483647;
    return (s / 2147483647) * 2 - 1;
  };
  for (let i = 0; i < 10; i++) dado(); // Los primeros se parecen mucho.
  W = Array.from({ length: ocultas }, () => [dado(), dado()]);
  b = W.map(() => dado());
  v = W.map(() => dado());
  c = dado();
}

const sigmoide = (z: number) => 1 / (1 + Math.exp(-z));
const sumar = (x: number[], pesos: number[], sesgo: number) =>
  x.reduce((total, xi, i) => total + xi * pesos[i], sesgo);

function delante(x: number[]) {
  const h = W.map((w, j) => sigmoide(sumar(x, w, b[j])));
  return { h, y: sigmoide(sumar(h, v, c)) };
}

function atras(x: number[], buena: number, paso: number) {
  const { h, y } = delante(x);
  const culpa = y - buena;
  const culpas = h.map((hj, j) => culpa * v[j] * hj * (1 - hj));
  h.forEach((hj, j) => (v[j] -= paso * culpa * hj));
  c -= paso * culpa;
  culpas.forEach((d, j) => {
    x.forEach((xi, i) => (W[j][i] -= paso * d * xi));
    b[j] -= paso * d;
  });
}

// Cuánto se desvía de la respuesta buena, de media.
const desvio = () => noches.reduce((s, n) =>
  s + Math.abs(n.hayAlguien - delante(n.golpes).y), 0) / noches.length;

empezar(2, 5);
console.log('vuelta 0, desvío', desvio().toFixed(3));
for (let vuelta = 1; vuelta <= 5000; vuelta++) {
  for (const n of noches) atras(n.golpes, n.hayAlguien, 0.5);
  if ([100, 200, 500, 5000].includes(vuelta)) {
    console.log(`vuelta ${vuelta}, desvío`, desvio().toFixed(3));
  }
}
for (const { golpes, hayAlguien } of noches) {
  const { h, y } = delante(golpes);
  console.log(golpes, 'buena', hayAlguien, 'dice', y.toFixed(3),
    'ocultas', h.map((n) => n.toFixed(2)).join(' '));
}
const corto = (n: number) => n.toFixed(1);
console.log('ocultas', W.map((w, j) => [...w, b[j]].map(corto)));
console.log('salida', [...v, c].map(corto));

// ¿Sale siempre? Cien arranques distintos con 2, 3 y 4 ocultas.
for (const ocultas of [2, 3, 4]) {
  let bien = 0;
  for (let semilla = 1; semilla <= 100; semilla++) {
    empezar(ocultas, semilla * 101);
    for (let vuelta = 0; vuelta < 5000; vuelta++) {
      for (const n of noches) atras(n.golpes, n.hayAlguien, 0.5);
    }
    if (noches.every((n) =>
      Math.round(delante(n.golpes).y) === n.hayAlguien)) bien++;
  }
  console.log(`Con ${ocultas} ocultas lo consiguen ${bien} de 100`);
}
