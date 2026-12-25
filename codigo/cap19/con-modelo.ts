// Lo mismo con un modelo de embeddings de verdad en vez de los vectores a mano.
// Hace falta Ollama y el modelo: ollama pull embeddinggemma:300m-qat-q8_0
// Con otro modelo, u otra versión de este, el orden puede cambiar.
//   node con-modelo.ts
import {
  corto, encontradas, juntar, porPalabras, porSignificado, trocear,
} from './archivador.ts';
import { CUADERNOS, PREGUNTAS, type Vector } from './cuadernos.ts';

const MODELO = 'embeddinggemma:300m-qat-q8_0';
const SERVIDOR = process.env.OLLAMA_HOST ?? '127.0.0.1:11434';

// Este modelo pide decirle si el texto es la pregunta o el documento.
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

const fichas = trocear(CUADERNOS);
const numeros = await vectores(DOCUMENTO, fichas.map((f) => f.texto));
const indice = Object.fromEntries(
  fichas.map((f, i) => [f.origen, numeros[i]]),
);

const producto = (a: Vector, b: Vector) =>
  a.reduce((suma, x, i) => suma + x * b[i], 0);

async function probar(texto: string, idea: string, buenas: string[]) {
  const [v] = await vectores(PREGUNTA, [idea]);
  const palabra = porPalabras(texto, fichas);
  const significado = porSignificado(v, indice);
  const juntas = juntar(palabra, significado);
  console.log(`\nPalabras de: ${texto}\nVector de:   ${idea}`);
  for (const [nombre, lista] of Object.entries({
    palabra, significado, juntas,
  })) {
    console.log(
      nombre.padEnd(12), `${encontradas(lista, buenas, 4)}/${buenas.length}`,
      lista.slice(0, 6).map((o) => {
        const marca = buenas.includes(o) ? '*' : '';
        // Los vectores de este modelo ya vienen con largo 1.
        const nota = nombre === 'significado'
          ? ` ${producto(v, indice[o]).toFixed(2)}` : '';
        return marca + corto(o) + nota;
      }).join('  '),
    );
  }
}

const [primera] = PREGUNTAS;
await probar(primera.texto, primera.texto, primera.buenas);
for (const { texto, idea, buenas } of PREGUNTAS) {
  await probar(texto, idea, buenas);
}
