// Un RAG entero sin librerías: trocear, buscar de dos maneras, juntar las
// listas, montar el encargo y medir la búsqueda por separado.
//   node archivador.ts
import { pathToFileURL } from 'node:url';
import { CUADERNOS, PREGUNTAS, VECTORES, type Vector } from './cuadernos.ts';

export type Ficha = { origen: string; texto: string };

// 1. Trocear: una ficha por entrada, cada una con su cuaderno y su página.
export function trocear(cuaderno: string): Ficha[] {
  return cuaderno.split(/^# /m).slice(1).map((trozo) => {
    const [origen, ...lineas] = trozo.split('\n');
    return { origen, texto: lineas.join(' ').trim() };
  });
}

// Palabras que están en todas partes y no ayudan a buscar.
const VACIAS = new Set(
  ('a al con cuando de del donde el en es esta la las lo los ' +
    'por que se sin un una unos y').split(' '),
);

// Minúsculas y sin acentos. La eñe se queda, que «año» sin ella es otra cosa.
const palabras = (texto: string) =>
  (texto.toLowerCase().normalize('NFD').replace(/\u0301/g, '')
    .normalize('NFC').match(/[\p{L}\d-]+/gu) ?? [])
    .filter((p) => !VACIAS.has(p));

// 2. Buscar por palabras (BM25).
export function porPalabras(pregunta: string, fichas: Ficha[]): string[] {
  const k = 1.2, b = 0.75;
  const textos = fichas.map((f) => palabras(f.texto));
  const media = textos.flat().length / fichas.length;
  return fichas
    .map(({ origen }, i) => {
      let nota = 0;
      for (const p of new Set(palabras(pregunta))) {
        const veces = textos[i].filter((x) => x === p).length;
        const n = textos.filter((t) => t.includes(p)).length;
        const rareza = Math.log(
          1 + (fichas.length - n + 0.5) / (n + 0.5),
        );
        const largo = 1 - b + (b * textos[i].length) / media;
        nota += (rareza * veces * (k + 1)) / (veces + k * largo);
      }
      return { origen, nota };
    })
    .filter((f) => f.nota > 0)
    .sort((x, y) => y.nota - x.nota)
    .map((f) => f.origen);
}

// 3. Buscar por significado (coseno, capítulo 5).
export function porSignificado(
  pregunta: Vector, vectores: Record<string, Vector>,
): string[] {
  const producto = (u: Vector, v: Vector) =>
    u.reduce((suma, x, i) => suma + x * v[i], 0);
  const parecido = (u: Vector, v: Vector) =>
    producto(u, v) / Math.sqrt(producto(u, u) * producto(v, v));
  return Object.entries(vectores)
    .map(([origen, v]) => ({ origen, nota: parecido(pregunta, v) }))
    .sort((x, y) => y.nota - x.nota)
    .map((f) => f.origen);
}

// 4. Juntar las listas por el puesto y no por la nota (RRF).
export function juntar(...listas: string[][]): string[] {
  const notas = new Map<string, number>();
  for (const lista of listas) {
    lista.forEach((origen, i) =>
      notas.set(origen, (notas.get(origen) ?? 0) + 1 / (60 + i + 1)));
  }
  return [...notas].sort((x, y) => y[1] - x[1]).map(([origen]) => origen);
}

// 5. Montar el encargo que leerá el modelo.
export function encargo(pregunta: string, fichas: Ficha[]): string {
  const papeles = fichas
    .map((f, i) => `[${i + 1}] ${f.origen}: ${f.texto}`).join('\n');
  return `Contesta usando solo estos papeles. Detrás de cada dato pon
el número del papel del que sale. Si no está, di «no consta».
Si dos se contradicen, dilo y da la página de los dos.

${papeles}

Pregunta: ${pregunta}`;
}

// 6. Medir la búsqueda: de lo que tenía que salir, cuánto ha salido.
export const encontradas = (lista: string[], buenas: string[], k: number) =>
  buenas.filter((b) => lista.slice(0, k).includes(b)).length;

export const corto = (origen: string) =>
  origen.replace(/Cuaderno (\d), página (\d+)/, '$1-$2');

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const fichas = trocear(CUADERNOS);
  const total: Record<string, number> = {};
  const primeras: Record<string, number> = {};
  for (const { texto, vector, buenas } of PREGUNTAS) {
    const palabra = porPalabras(texto, fichas);
    const significado = porSignificado(vector, VECTORES);
    const juntas = juntar(palabra, significado);
    console.log(`\n${texto}`);
    for (const [nombre, lista] of Object.entries({
      palabra, significado, juntas,
    })) {
      total[nombre] = (total[nombre] ?? 0) + encontradas(lista, buenas, 4);
      primeras[nombre] =
        (primeras[nombre] ?? 0) + encontradas(lista, buenas, 1);
      console.log(nombre.padEnd(12), lista.slice(0, 5).map((o) =>
        ((buenas.includes(o) ? '*' : '') + corto(o)).padEnd(6)).join(' '));
    }
  }
  console.log('\nEntre las cuatro primeras, de siete:', total);
  console.log('La primera es buena, de tres:', primeras);

  const [{ texto, vector }] = PREGUNTAS;
  const elegidas = juntar(
    porPalabras(texto, fichas), porSignificado(vector, VECTORES),
  ).slice(0, 5).map((o) => fichas.find((f) => f.origen === o)!);
  console.log('\n' + encargo('¿Quién ha pedido que le abran?', elegidas));
}
