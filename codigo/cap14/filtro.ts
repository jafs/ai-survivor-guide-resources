// Una convolución y un IoU, con números que se pueden repetir a lápiz.
type Rejilla = number[][];

function convolucion(foto: Rejilla, filtro: Rejilla): Rejilla {
  const lado = filtro.length;
  const alto = foto.length - lado + 1;
  const ancho = foto[0].length - lado + 1;
  return Array.from({ length: alto }, (_, y) =>
    Array.from({ length: ancho }, (_, x) => {
      let suma = 0;
      for (let j = 0; j < lado; j++) {
        for (let i = 0; i < lado; i++) {
          suma += foto[y + j][x + i] * filtro[j][i];
        }
      }
      return suma;
    }));
}

// Una camisa clara en mitad de la noche: 1 es oscuro y 8 es claro.
const camisa: Rejilla = [
  [1, 1, 1, 1, 1, 1, 1],
  [1, 1, 8, 8, 8, 1, 1],
  [1, 1, 8, 8, 8, 1, 1],
  [1, 1, 8, 8, 8, 1, 1],
  [1, 1, 1, 1, 1, 1, 1],
];

// Busca sitios donde lo oscuro queda a la izquierda y lo claro a la derecha.
const bordeIzquierdo: Rejilla = [
  [-1, 0, 1],
  [-1, 0, 1],
  [-1, 0, 1],
];

console.table(convolucion(camisa, bordeIzquierdo));

// La misma camisa, un paso a la derecha.
const unPaso = camisa.map((fila) => [1, ...fila.slice(0, -1)]);
console.table(convolucion(unPaso, bordeIzquierdo));

// Cajas: esquina de arriba a la izquierda, ancho y alto.
type Caja = { x: number; y: number; ancho: number; alto: number };

function iou(a: Caja, b: Caja): number {
  const ancho = Math.min(a.x + a.ancho, b.x + b.ancho) - Math.max(a.x, b.x);
  const alto = Math.min(a.y + a.alto, b.y + b.alto) - Math.max(a.y, b.y);
  const comun = Math.max(0, ancho) * Math.max(0, alto);
  return comun / (a.ancho * a.alto + b.ancho * b.alto - comun);
}

const deJulia = { x: 10, y: 20, ancho: 40, alto: 80 };
const deLaia = { x: 20, y: 30, ancho: 40, alto: 80 };
console.log('IoU', iou(deJulia, deLaia).toFixed(2));
