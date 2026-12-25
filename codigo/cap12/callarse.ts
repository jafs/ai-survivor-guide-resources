// Cuánto vale de media contestar cuando se acierta con probabilidad
// p, un acierto da 1 punto, callarse da 0 y un fallo resta k.
const vale = (p: number, k: number) => p * 1 - (1 - p) * k;
const minimo = (k: number) => k / (1 + k);

for (const k of [0, 1 / 3, 1, 9]) {
  console.log(
    `fallo resta ${k.toFixed(2)}:`,
    `al azar entre cuatro vale ${vale(0.25, k).toFixed(2)};`,
    `compensa contestar si p > ${minimo(k).toFixed(2)}`,
  );
}
