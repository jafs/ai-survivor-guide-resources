// Cuánto sale cada tarea bien resuelta, fallos incluidos.
//   node calculadora.ts
// Los precios son INVENTADOS. Los tokens y los aciertos del pequeño salen
// de prueba.ts; los del grande y los de la cascada también son inventados.
type Modelo = {
  entrada: number; // Euros por millón de tokens que lee.
  salida: number;  // Euros por millón de tokens que escribe.
  lee: number;     // Tokens por tarea.
  escribe: number; // Tokens por tarea, contando el borrador.
  acierta: number; // De 0 a 1, medido con tus casos.
};

const llamada = (m: Modelo) =>
  (m.lee * m.entrada + m.escribe * m.salida) / 1e6;

const pequeno: Modelo = {
  entrada: 0.2, salida: 1, lee: 117, escribe: 4, acierta: 0.7,
};
const conBorrador: Modelo = { ...pequeno, lee: 124, escribe: 363 };
const grande: Modelo = {
  entrada: 4, salida: 20, lee: 120, escribe: 300, acierta: 0.95,
};

type Opcion = { llamar: number; acierta: number };

// Lo que cuesta llamar y lo que cuesta arreglar lo que sale mal.
const tarea = (o: Opcion, arreglo: number) =>
  o.llamar + (1 - o.acierta) * arreglo;

// A partir de qué arreglo compensa la que más acierta.
const corte = (barata: Opcion, cara: Opcion) =>
  (cara.llamar - barata.llamar) / (cara.acierta - barata.acierta);

const opcion = (m: Modelo): Opcion => ({
  llamar: llamada(m), acierta: m.acierta,
});
const opciones = {
  pequeno: opcion(pequeno),
  conBorrador: opcion(conBorrador),
  // Todo pasa por el pequeño y 35 de cada 100 avisos suben al grande.
  cascada: {
    llamar: llamada(pequeno) + 0.35 * llamada(grande), acierta: 0.9,
  },
  grande: opcion(grande),
};

for (const arreglo of [0.005, 0.05, 1]) {
  console.log(`\nMil avisos. Arreglar un fallo cuesta ${arreglo} euros`);
  for (const [nombre, o] of Object.entries(opciones)) {
    const total = 1000 * tarea(o, arreglo);
    const llamadas = 1000 * o.llamar;
    console.log(
      ' ', nombre.padEnd(12), 'llamadas', llamadas.toFixed(2).padStart(5),
      '| arreglos', (total - llamadas).toFixed(2).padStart(6),
      '| total', total.toFixed(2).padStart(6),
    );
  }
}

const { cascada } = opciones;
const centimos = (euros: number) => `${(100 * euros).toFixed(1)} céntimos`;
console.log('\nPequeño o cascada:', centimos(corte(opciones.pequeno, cascada)));
console.log('Cascada o grande:', centimos(corte(cascada, opciones.grande)));
console.log(
  'La llamada al grande cuesta',
  Math.round(llamada(grande) / llamada(pequeno)), 'veces más',
);

// Diez de diez, ¿por suerte?
console.log(
  'Quien acierta 75 de cada 100 clava diez seguidos el',
  (100 * 0.75 ** 10).toFixed(1), '% de las veces',
);

// Las latas de Andreu: 17 raciones de garbanzos al día (16 que comen y una
// que repite), de 200 gramos.
for (const kilos of [1, 0.5]) {
  const dias = (16 * kilos) / (17 * 0.2);
  console.log(`Latas de ${kilos} kg: garbanzos para ${dias.toFixed(1)} días`);
}
