// Preguntar varias veces lo mismo y quedarse con lo más repetido.
// Cada pregunta lleva la probabilidad de cada respuesta posible.
type Pregunta = Record<string, number>;

const floja: Pregunta = { bien: 0.6, a: 0.1, b: 0.1, c: 0.1, d: 0.1 };
const dificil: Pregunta = {
  bien: 0.4, a: 0.1, b: 0.1, c: 0.1, d: 0.1, e: 0.1, f: 0.1,
};
const trampa: Pregunta = { bien: 0.4, tresCuartos: 0.6 };

// Un azar con semilla, para que salga siempre lo mismo.
let semilla = 1224;
const azar = () =>
  (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// Una charla nueva: sale una respuesta, según su probabilidad.
function preguntar(pregunta: Pregunta): string {
  let dado = azar();
  for (const [respuesta, probabilidad] of Object.entries(pregunta)) {
    dado -= probabilidad;
    if (dado < 0) return respuesta;
  }
  return 'bien';
}

// Gana la más repetida. Si empatan, la que salió antes.
function votar(pregunta: Pregunta, veces: number): string {
  const votos = new Map<string, number>();
  for (let i = 0; i < veces; i++) {
    const respuesta = preguntar(pregunta);
    votos.set(respuesta, (votos.get(respuesta) ?? 0) + 1);
  }
  return [...votos].sort((x, y) => y[1] - x[1])[0][0];
}

// De cada cien votaciones, cuántas acaban bien.
function acierto(pregunta: Pregunta, veces: number) {
  const pruebas = 100_000;
  let bien = 0;
  for (let i = 0; i < pruebas; i++) {
    if (votar(pregunta, veces) === 'bien') bien++;
  }
  return Math.round((100 * bien) / pruebas);
}

console.log('charlas  floja  dificil  trampa');
for (const veces of [1, 3, 5, 11, 21]) {
  const fila = [floja, dificil, trampa].map((p) => acierto(p, veces));
  console.log(String(veces).padStart(7), ...fila.map((n, i) =>
    String(n).padStart([5, 7, 6][i] + 1)));
}
