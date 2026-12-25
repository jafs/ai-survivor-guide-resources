// Las medidas del capítulo 5, con un modelo de embeddings de verdad.
// Hace falta Ollama y el modelo: ollama pull embeddinggemma:300m-qat-q8_0
// Con otro modelo, u otra versión de este, los números cambian un poco.
type Vector = number[];
type Par = [string, string];

const MODELO = 'embeddinggemma:300m-qat-q8_0';
const SERVIDOR = process.env.OLLAMA_HOST ?? '127.0.0.1:11434';

// Este modelo pide decirle para qué se va a usar cada texto.
const COMPARAR = 'task: sentence similarity | query: ';
const PREGUNTA = 'task: search result | query: ';
const DOCUMENTO = 'title: none | text: ';

async function vectores(prefijo: string, textos: string[]) {
  const respuesta = await fetch(`http://${SERVIDOR}/api/embed`, {
    method: 'POST',
    body: JSON.stringify({
      model: MODELO, input: textos.map((t) => prefijo + t), keep_alive: '1m',
    }),
  });
  if (!respuesta.ok) throw new Error(await respuesta.text());
  return ((await respuesta.json()) as { embeddings: Vector[] }).embeddings;
}

const producto = (a: Vector, b: Vector) =>
  a.reduce((suma, x, i) => suma + x * b[i], 0);
const parecido = (a: Vector, b: Vector) =>
  producto(a, b) / Math.sqrt(producto(a, a) * producto(b, b));

async function comparar(titulo: string, pares: Par[]) {
  console.log(`\n${titulo}`);
  const textos = [...new Set(pares.flat())];
  const v = await vectores(COMPARAR, textos);
  const de = (t: string) => v[textos.indexOf(t)];
  for (const [a, b] of pares) {
    console.log(' ', parecido(de(a), de(b)).toFixed(2), a, '|', b);
  }
}

async function buscar(pregunta: string, documentos: string[]) {
  console.log(`\nBuscar: ${pregunta}`);
  const [p] = await vectores(PREGUNTA, [pregunta]);
  const v = await vectores(DOCUMENTO, documentos);
  documentos
    .map((texto, i) => ({ texto, nota: parecido(p, v[i]) }))
    .sort((a, b) => b.nota - a.nota)
    .forEach(({ texto, nota }) => console.log(' ', nota.toFixed(2), texto));
}

// Componentes principales: los dos ejes que mejor separan los puntos.
function aplastar(puntos: Vector[]) {
  const n = puntos.length;
  const media = puntos[0].map(
    (_, j) => puntos.reduce((s, p) => s + p[j], 0) / n,
  );
  const centrados = puntos.map((p) => p.map((x, j) => x - media[j]));
  let m = centrados.map((a) => centrados.map((b) => producto(a, b)));
  const total = m.reduce((s, fila, i) => s + fila[i], 0);
  const ejes: { posiciones: Vector; parte: number }[] = [];
  for (let eje = 0; eje < 2; eje++) {
    let u = m.map((_, i) => Math.sin(i + 1 + eje));
    for (let vuelta = 0; vuelta < 1000; vuelta++) {
      const w = m.map((fila) => producto(fila, u));
      const largo = Math.hypot(...w);
      u = w.map((x) => x / largo);
    }
    const valor = producto(u, m.map((fila) => producto(fila, u)));
    ejes.push({
      posiciones: u.map((x) => x * Math.sqrt(valor)), parte: valor / total,
    });
    m = m.map((fila, i) => fila.map((x, j) => x - valor * u[i] * u[j]));
  }
  return ejes;
}

const CRUZAN = 'Los infectados han cruzado el puente.';
await comparar('Lo que dice lo mismo y lo que dice lo contrario', [
  ['horda', 'podridos'],
  ['caliente', 'frío'],
  [CRUZAN, 'Los infectados no han cruzado el puente.'],
  [CRUZAN, 'Los podridos ya están a este lado del río.'],
  [CRUZAN, 'Quedan doce latas de atún en la despensa.'],
  ['Octavia ha mordido a un infectado.', 'Un infectado ha mordido a Octavia.'],
]);

const MOLINO = 'los podridos han pasado por el puente';
await comparar('El plato de las monjas', [
  ['los pobrecitos', 'huérfanos'],
  ['los pobrecitos bajan por la carretera en gran número', 'huérfanos'],
  ['los pobrecitos', MOLINO],
  ['los pobrecitos bajan por la carretera en gran número', MOLINO],
]);

await comparar('Dos idiomas en el mismo suelo', [
  ['¿Dónde está la salida?', 'Where is the exit?'],
  ['¿Dónde está la salida?', '¿Cuánto cuesta el pan?'],
]);

const intranet = [
  'Salida de incendios: planta baja, junto a la escalera.',
  'Bajas voluntarias de empleados: procedimiento y formulario.',
  'Menú de la cafetería, semana del 4 de octubre.',
  'Cómo configurar la impresora de la segunda planta.',
  'Solicitud de vacaciones y días de asuntos propios.',
  'Reserva de salas de reuniones.',
  'Normas de uso del aparcamiento.',
  'Hojas de gastos y dietas de viaje.',
];
await buscar('gente que se va', intranet);
await buscar('¿dónde dejo el coche?', intranet);
await buscar('no me sale el papel', intranet);
await buscar('receta de croquetas', intranet);

await buscar('¿hay infectados en el puente?', [
  'Hay infectados en el puente.',
  'No hay infectados en el puente.',
  'El puente se construyó con piedra del río.',
  'Hay infectados en el túnel.',
  'Quedan doce latas de atún en la despensa.',
]);

const platos = [
  'sopa', 'lentejas', 'pan', 'cuchillo', 'fusil', 'ballesta', 'puente',
  'túnel', 'carretera', 'horda', 'podridos', 'infectados', 'enfermo',
  'cama', 'huérfanos', 'muro', 'funeral',
];
const [x, y] = aplastar(await vectores(COMPARAR, platos));
const porciento = (n: number) => (n * 100).toFixed(1);
console.log(`\nEl comedor aplastado a dos ejes, que se quedan con el`,
  `${porciento(x.parte)} % y el ${porciento(y.parte)} % de lo que varía`);
platos.forEach((p, i) => console.log(
  ' ', p.padEnd(11), x.posiciones[i].toFixed(3), y.posiciones[i].toFixed(3),
));
