// Parecido entre partes con vectores de juguete, puestos a mano.
type Vector = number[];

// Cuánto habla cada parte de [infectados, comida].
const partes: Record<string, Vector> = {
  molino: [8, 2],
  despensa: [1, 3],
  torre: [5, 0],
};
const ermita: Vector = [2, 1];

function parecido(a: Vector, b: Vector): number {
  let producto = 0, largoA = 0, largoB = 0;
  for (let i = 0; i < a.length; i++) {
    producto += a[i] * b[i];
    largoA += a[i] ** 2;
    largoB += b[i] ** 2;
  }
  return producto / Math.sqrt(largoA * largoB);
}

function buscar(pregunta: Vector, cuantos: number) {
  return Object.entries(partes)
    .map(([nombre, v]) => ({ nombre, nota: parecido(pregunta, v) }))
    .sort((a, b) => b.nota - a.nota)
    .slice(0, cuantos);
}

console.log(buscar(ermita, 3));

// La distancia con regla, para comparar.
function distancia(a: Vector, b: Vector): number {
  return Math.hypot(...a.map((x, i) => x - b[i]));
}

for (const [nombre, v] of Object.entries(partes)) {
  const nota = parecido(ermita, v);
  const grados = (Math.acos(nota) * 180) / Math.PI;
  console.log(
    nombre, 'parecido', nota.toFixed(2),
    'ángulo', grados.toFixed(0), 'distancia', distancia(ermita, v).toFixed(1),
  );
}

// Los platos del comedor: [pasos desde la ventana, pasos desde la cocina].
const platos: Record<string, Vector> = {
  horda: [8, 6], podridos: [7, 5], puente: [9, 4],
  cuchillo: [5, 1], sopa: [1, 5],
};
console.log('Desde «horda», en pasos:');
for (const [nombre, v] of Object.entries(platos)) {
  console.log(' ', nombre, distancia(platos.horda, v).toFixed(1));
}
