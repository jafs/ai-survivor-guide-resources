// Preentrenamiento en miniatura: un modelo que aprende a adivinar la letra
// siguiente leyendo el Quijote, y cuánto duda con un trozo que no ha visto.
// Descarga el texto de Gutenberg. Ejecutar con: node leer.ts

type Cuentas = Map<string, number>;

// Cuenta qué letra ha venido detrás de cada pista, de 0 a `orden` letras.
function leer(texto: string, orden: number): Cuentas {
  const visto: Cuentas = new Map();
  const suma = (k: string) => visto.set(k, (visto.get(k) ?? 0) + 1);
  for (let i = orden; i < texto.length; i++) {
    for (let n = 0; n <= orden; n++) {
      const pista = texto.slice(i - n, i);
      suma(pista + '|'); // Cuántas veces ha salido la pista.
      suma(pista + '|' + texto[i]); // Y cuántas, con esta letra detrás.
    }
  }
  return visto;
}

// Probabilidad de `letra` detrás de `pista`. Mezcla lo visto con esa pista
// y lo que diría una pista con una letra menos.
function prob(visto: Cuentas, pista: string, letra: string): number {
  const corta = pista === '' ? 1 / 100 : prob(visto, pista.slice(1), letra);
  const veces = visto.get(pista + '|') ?? 0;
  const conLetra = visto.get(pista + '|' + letra) ?? 0;
  return (conLetra + 5 * corta) / (veces + 5);
}

// Entropía cruzada: la sorpresa media por letra. Perplejidad: e elevado a eso.
function perplejidad(visto: Cuentas, texto: string, orden: number) {
  let sorpresa = 0;
  for (let i = orden; i < texto.length; i++) {
    sorpresa -= Math.log(prob(visto, texto.slice(i - orden, i), texto[i]));
  }
  return Math.exp(sorpresa / (texto.length - orden));
}

const bajado = await fetch(
  'https://www.gutenberg.org/cache/epub/2000/pg2000.txt',
);
if (!bajado.ok) throw new Error(`Gutenberg contesta ${bajado.status}`);
const entero = await bajado.text();
const quijote = entero
  .slice(entero.indexOf('*** START'), entero.indexOf('*** END'))
  .replace(/^.*\n/, '')
  .replace(/\s+/g, ' ')
  .trim();
// Empieza en la primera frase, para saltarse la tasa y las aprobaciones.
const desde = quijote.indexOf('En un lugar de la Mancha');
const examen = quijote.slice(-50_000); // Lo último, que no lo lee nadie.
const libro = quijote.slice(desde, -50_000);
console.log('Letras para leer:', libro.length);
console.log('Letras distintas:', new Set(quijote).size);

const cantidades = [1_000, 10_000, 100_000, 1_000_000];
for (const orden of [1, 2, 3, 5]) {
  const fila = cantidades.map((n) => {
    const visto = leer(libro.slice(0, n), orden);
    return `${perplejidad(visto, examen, orden).toFixed(2)} (${visto.size})`;
  });
  console.log(`pista de ${orden}:`, fila.join('  '));
}
