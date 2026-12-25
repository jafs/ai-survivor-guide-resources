// Un paso de corrección hecho con números que caben en un papel.
// Noche de viento: la respuesta buena es 0 y la red ha dicho 0,80.
const sigmoide = (z: number) => 1 / (1 + Math.exp(-z));

const A = { dice: 0.9, peso: 2 }; // Empujaba hacia «hay alguien».
const B = { dice: 0.4, peso: -1 }; // Empujaba hacia «es el viento».
let sesgo = 0;
const buena = 0;
const paso = 0.5;

const salida = () => sigmoide(A.dice * A.peso + B.dice * B.peso + sesgo);

const antes = salida();
const error = antes - buena;
// Con entropía cruzada, la culpa de cada una es el error por su peso.
console.log({ antes, culpaA: error * A.peso, culpaB: error * B.peso });

A.peso -= paso * error * A.dice;
B.peso -= paso * error * B.dice;
sesgo -= paso * error;
console.log({ pesoA: A.peso, pesoB: B.peso, sesgo, despues: salida() });

// La culpa se encoge en cada capa si la activación es la sigmoide.
console.log('Diez capas, en el mejor caso:', 0.25 ** 10);

// Softmax: de totales a números positivos que suman uno.
function softmax(totales: number[]): number[] {
  const e = totales.map((t) => Math.exp(t));
  const suma = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / suma);
}
console.log(softmax([2, 1, -1]).map((p) => p.toFixed(3)));

// Los números de GPT-3, apuntados a uno por segundo.
console.log('Años:', 175e9 / (365.25 * 24 * 3600));
