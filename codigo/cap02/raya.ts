// La raya de Julia, buscada por descenso de gradiente.
import { cuaderno } from './noches.ts';

function descenso(tasa: number, pasos: number, avisar: number[]) {
  let a = 0; // Zombis que vienen con el generador apagado.
  let b = 0; // Zombis de más por cada hora.
  const n = cuaderno.length;
  for (let paso = 0; paso <= pasos; paso++) {
    let error = 0, cuestaA = 0, cuestaB = 0;
    for (const { horas, zombis } of cuaderno) {
      const fallo = a + b * horas - zombis;
      error += fallo ** 2 / n;
      cuestaA += (2 * fallo) / n;
      cuestaB += (2 * fallo * horas) / n;
    }
    if (avisar.includes(paso)) {
      console.log(paso, a.toFixed(2), b.toFixed(2), error.toFixed(2));
    }
    a -= tasa * cuestaA;
    b -= tasa * cuestaB;
  }
}

const hitos = [0, 1, 2, 3, 5, 10, 20, 50, 100, 200, 500, 2000];
for (const tasa of [0.1, 0.01, 0.2]) {
  console.log(`\nTasa ${tasa}: paso, a, b, error cuadrático medio`);
  descenso(tasa, 2000, tasa === 0.2 ? hitos.slice(0, 7) : hitos);
}
