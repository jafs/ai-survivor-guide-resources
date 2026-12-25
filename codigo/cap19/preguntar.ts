// Pregunta a una carpeta de ficheros .md o .txt. Busca por palabras y escribe
// un encargo con los cinco mejores trozos, para pegarlo en cualquier asistente.
//   node preguntar.ts carpeta "¿Qué día se riega el huerto?"
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { encargo, porPalabras, type Ficha } from './archivador.ts';

const MAXIMO = 1200; // Letras por trozo, unas doscientas palabras.

// Junta párrafos enteros hasta llegar al máximo. Nunca parte uno.
function porParrafos(fichero: string, texto: string): Ficha[] {
  const trozos: string[] = [];
  let actual = '';
  for (const parrafo of texto.split(/\r?\n\s*\r?\n/)) {
    if (actual && actual.length + parrafo.length > MAXIMO) {
      trozos.push(actual);
      actual = '';
    }
    actual += (actual ? '\n' : '') + parrafo.trim();
  }
  if (actual) trozos.push(actual);
  return trozos.map((t, i) => ({
    origen: `${fichero}, trozo ${i + 1}`, texto: t,
  }));
}

const [carpeta, pregunta] = process.argv.slice(2);
if (!carpeta || !pregunta) {
  console.error('Uso: node preguntar.ts carpeta "pregunta"');
  process.exit(1);
}

const fichas = readdirSync(carpeta)
  .filter((f) => /\.(md|txt)$/.test(f))
  .flatMap((f) => porParrafos(f, readFileSync(join(carpeta, f), 'utf8')));

const elegidas = porPalabras(pregunta, fichas).slice(0, 5)
  .map((o) => fichas.find((f) => f.origen === o)!);
console.log(encargo(pregunta, elegidas));
