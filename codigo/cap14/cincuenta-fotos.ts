// Distinguir dos cosas con cincuenta fotos de cada una, sin entrenar nada.
//   npm install
//   node cincuenta-fotos.ts fotos gato perro
// Dentro de fotos/<clase>/ hay dos carpetas, aprender y examen. Las del libro
// se bajan con bajar-fotos.ts. La primera vez descarga el modelo (24 MB).
import { readdirSync } from 'node:fs';
import { pipeline } from '@huggingface/transformers';

type Vector = number[];
type Foto = { clase: string; familia: string; v: Vector };

const SORTEOS = 100;
const [carpeta, ...clases] = process.argv.slice(2);

// DINOv2, un transformer que aprendió a mirar sin que nadie le pusiera nombre
// a nada. De cada foto saca 384 números.
const mirar = await pipeline(
  'image-feature-extraction', 'Xenova/dinov2-small', { dtype: 'q8' },
);

// Con los vectores a longitud 1, la similitud del coseno es el producto.
const parecido = (a: Vector, b: Vector) =>
  a.reduce((suma, x, i) => suma + x * b[i], 0);

async function leer(clase: string, parte: string): Promise<Foto[]> {
  const ruta = `${carpeta}/${clase}/${parte}`;
  const fotos: Foto[] = [];
  for (const fichero of readdirSync(ruta).sort()) {
    const salida = await mirar(`${ruta}/${fichero}`);
    const v: Vector = salida.tolist()[0][0]; // El de la foto entera.
    const largo = Math.hypot(...v);
    // Sphynx_12.jpg es de la familia Sphynx.
    const familia = fichero.replace(/_?\d*\.\w+$/, '');
    fotos.push({ clase, familia, v: v.map((x) => x / largo) });
  }
  return fotos;
}

// Busca la foto conocida que más se parece y copia su clase.
const clasificar = (v: Vector, conocidas: Foto[]) =>
  conocidas.reduce((a, b) => (parecido(b.v, v) > parecido(a.v, v) ? b : a))
    .clase;

// Azar con semilla, para que salga siempre lo mismo.
let semilla = 14;
const azar = () => (semilla = (semilla * 48271) % 2147483647) / 2147483647;
const alAzar = (fotos: Foto[], cuantas: number) =>
  fotos.map((foto) => ({ foto, n: azar() })).sort((a, b) => a.n - b.n)
    .slice(0, cuantas).map(({ foto }) => foto);

const aprender: Foto[][] = [];
const examen: Foto[] = [];
for (const clase of clases) {
  aprender.push(await leer(clase, 'aprender'));
  examen.push(...(await leer(clase, 'examen')));
}

// Aciertos de media, escogiendo cien veces las fotos que conoce.
function aciertos(montones: Foto[][], cuantas: number) {
  let bien = 0;
  for (let i = 0; i < SORTEOS; i++) {
    const conocidas = montones.flatMap((fotos) => alAzar(fotos, cuantas));
    bien += examen.filter((f) => clasificar(f.v, conocidas) === f.clase).length;
  }
  return `${Math.round(bien / SORTEOS)} de ${examen.length}`;
}

for (const cuantas of [5, 10, 50]) {
  console.log(`Con ${cuantas} de cada: ${aciertos(aprender, cuantas)}`);
}

// Y si las cinco de la primera clase son todas de la misma familia.
const [primera, ...otras] = aprender;
const familias = Object.entries(Object.groupBy(primera, (f) => f.familia));
if (familias.length > 1) {
  for (const [familia, fotos = []] of familias) {
    if (fotos.length < 5) continue;
    console.log(`Con 5, solo ${familia}: ${aciertos([fotos, ...otras], 5)}`);
  }
}
