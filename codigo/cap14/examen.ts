// Un mismo modelo con dos exámenes: fotos apartadas del montón y caras nuevas.
// Las fotos son inventadas: cada una son treinta números. Los tamaños están
// puestos a mano para que el primer examen salga como el de Laia. Lo que hay
// que mirar es qué pasa al cambiar de examen y al cambiar de fotos.
type Vector = number[];
type Foto = { infectado: number; v: Vector };

const MEDIDAS = 30;
const POR_INFECTADO = 3; // Lo que separa a un infectado de una persona.
const POR_CARA = 1; // Lo que separa a cada cual de los demás.
const POR_FOTO = 0.35; // Lo que cambia entre dos fotos del mismo.
const VUELTAS = 20;

// Azar con semilla, para que salga siempre lo mismo.
let semilla = 14;
const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
const campana = () =>
  Math.sqrt(-2 * Math.log(azar())) * Math.cos(2 * Math.PI * azar());

// Varias fotos seguidas del mismo individuo.
function retratar(infectado: number, cuantas: number): Foto[] {
  const cara = Array.from({ length: MEDIDAS }, () => campana() * POR_CARA);
  cara[0] += infectado * POR_INFECTADO;
  return Array.from({ length: cuantas }, () => ({
    infectado, v: cara.map((x) => x + campana() * POR_FOTO),
  }));
}

// El modelo es una sola neurona, entrenada como en el capítulo 3.
function entrenar(fotos: Foto[]) {
  const pesos: Vector = Array(MEDIDAS).fill(0);
  let sesgo = 0;
  const suma = (v: Vector) => v.reduce((s, x, i) => s + x * pesos[i], sesgo);
  for (let vuelta = 0; vuelta < 300; vuelta++) {
    const cambio: Vector = Array(MEDIDAS + 1).fill(0);
    for (const { infectado, v } of fotos) {
      const error = infectado - 1 / (1 + Math.exp(-suma(v)));
      v.forEach((x, i) => (cambio[i] += error * x));
      cambio[MEDIDAS] += error;
    }
    pesos.forEach((_, i) => (pesos[i] += (0.5 * cambio[i]) / fotos.length));
    sesgo += (0.5 * cambio[MEDIDAS]) / fotos.length;
  }
  return (v: Vector) => (suma(v) > 0 ? 1 : 0);
}

const exactitud = (fotos: Foto[], predecir: (v: Vector) => number) =>
  fotos.filter((f) => predecir(f.v) === f.infectado).length / fotos.length;

const barajar = (fotos: Foto[]) =>
  fotos.map((foto) => ({ foto, n: azar() }))
    .sort((a, b) => a.n - b.n).map(({ foto }) => foto);

const veces = (n: number, cuantas: number): number[] => Array(n).fill(cuantas);

// Cuántas fotos hay de cada infectado y de cada persona.
const albumes = {
  'Las de Julia': [[288, ...veces(31, 4)], [...veces(4, 25), ...veces(13, 24)]],
  'El doble, de los mismos':
    [[576, ...veces(31, 8)], [...veces(4, 50), ...veces(13, 48)]],
  'Las mismas, de 206 caras': [veces(103, 4), veces(103, 4)],
};

for (const [nombre, [ellos, nuestros]] of Object.entries(albumes)) {
  let total = 0, delMonton = 0, carasNuevas = 0;
  for (let i = 0; i < VUELTAS; i++) {
    const fotos = barajar([
      ...ellos.flatMap((n) => retratar(1, n)),
      ...nuestros.flatMap((n) => retratar(0, n)),
    ]);
    const corte = Math.round(fotos.length / 5);
    const predecir = entrenar(fotos.slice(corte));
    delMonton += exactitud(fotos.slice(0, corte), predecir);
    const nuevas = [...veces(200, 1), ...veces(200, 0)]
      .flatMap((infectado) => retratar(infectado, 1));
    carasNuevas += exactitud(nuevas, predecir);
    total = fotos.length;
  }
  const tanto = (x: number) => `${((100 * x) / VUELTAS).toFixed(0)} %`;
  console.log(`${nombre} (${total}): del montón ${tanto(delMonton)},`,
    `caras nuevas ${tanto(carasNuevas)}`);
}
