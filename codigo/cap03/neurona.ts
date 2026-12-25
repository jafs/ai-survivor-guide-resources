// Una neurona que aprende de quién fiarse para saber si va a llover.
type Dia = { dicen: number[]; llovio: number };

// Opinan Aitana, Joseph y Murphy. 1: que llueve; -1: que no.
const cuaderno: Dia[] = [
  { dicen: [-1, -1, 1], llovio: 0 }, { dicen: [-1, -1, -1], llovio: 0 },
  { dicen: [-1, 1, 1], llovio: 0 }, { dicen: [1, -1, -1], llovio: 1 },
  { dicen: [1, 1, -1], llovio: 1 }, { dicen: [1, 1, -1], llovio: 1 },
  { dicen: [1, -1, -1], llovio: 1 }, { dicen: [1, -1, 1], llovio: 0 },
  { dicen: [1, 1, -1], llovio: 1 }, { dicen: [-1, 1, 1], llovio: 0 },
];

const pesos = [0, 0, 0]; // Aitana, Joseph y Murphy.
let sesgo = 0;

function neurona(entradas: number[]): number {
  let total = sesgo;
  entradas.forEach((x, i) => (total += x * pesos[i]));
  return total > 0 ? 1 : 0; // La activación: un escalón.
}

function corregir(dicen: number[], llovio: number, paso = 0.5) {
  const error = llovio - neurona(dicen); // 0 si acierta; si no, 1 o -1.
  dicen.forEach((x, i) => (pesos[i] += paso * error * x));
  sesgo += paso * error;
}

let fallos = Infinity;
for (let vuelta = 1; fallos > 0 && vuelta <= 20; vuelta++) {
  fallos = 0;
  for (const { dicen, llovio } of cuaderno) {
    if (neurona(dicen) !== llovio) fallos++;
    corregir(dicen, llovio);
  }
  console.log({ vuelta, fallos, pesos: pesos.join(' '), sesgo });
}

// Cuántos días acertó cada uno por su cuenta.
['Aitana', 'Joseph', 'Murphy'].forEach((quien, i) => {
  const bien = cuaderno.filter((d) => (d.dicen[i] > 0 ? 1 : 0) === d.llovio);
  console.log(quien, bien.length, 'de', cuaderno.length);
});
