// Cuántos tokens ocupa la escena del capítulo según el tamaño del
// vocabulario. Aprende con las demás escenas del libro, que no la incluyen.
// Las escenas no se publican con el código. Para probarlo con otros textos,
// ponlos en ../../historia/ con nombres como cap01.md, cap02.md...
// Con un argumento, guarda en ese fichero las fusiones aprendidas (JSON):
//   node vocabulario.ts fusiones.json
import {
  existsSync, readdirSync, readFileSync, writeFileSync,
} from 'node:fs';

type Palabra = { trozos: string[]; veces: number };

const carpeta = new URL('../../historia/', import.meta.url);
if (!existsSync(carpeta)) {
  console.log('Las escenas no se publican con el código. Para probarlo, pon');
  console.log('textos tuyos en historia/, con nombres como cap01.md.');
  process.exit(1);
}
const leer = (fichero: string) =>
  readFileSync(new URL(fichero, carpeta), 'utf8').replaceAll('\r', '');

// Las palabras se cuentan una vez y se recuerda cuántas veces salen: el
// resultado es el mismo que recorriendo el texto y se tarda mucho menos. El
// espacio va pegado delante, como en los tokenizadores de verdad.
function contarPalabras(texto: string): Palabra[] {
  const veces = new Map<string, number>();
  for (const p of texto.match(/ ?[\p{L}]+|\p{N}{1,3}|[^\p{L}\p{N}]/gu) ?? [])
    veces.set(p, (veces.get(p) ?? 0) + 1);
  return [...veces].map(([p, n]) => ({ trozos: [...p], veces: n }));
}

function parMasRepetido(palabras: Palabra[]): [string, string] | null {
  const cuenta = new Map<string, number>();
  for (const { trozos, veces } of palabras)
    for (let i = 0; i < trozos.length - 1; i++) {
      const clave = trozos[i] + '\t' + trozos[i + 1];
      cuenta.set(clave, (cuenta.get(clave) ?? 0) + veces);
    }
  let mejor = '';
  let maximo = 1;
  for (const [clave, n] of cuenta)
    if (n > maximo) [mejor, maximo] = [clave, n];
  return mejor ? (mejor.split('\t') as [string, string]) : null;
}

function pegar(palabras: Palabra[], [a, b]: [string, string]) {
  for (const p of palabras) {
    const salida: string[] = [];
    for (let i = 0; i < p.trozos.length; i++) {
      if (p.trozos[i] === a && p.trozos[i + 1] === b) {
        salida.push(a + b);
        i++;
      } else salida.push(p.trozos[i]);
    }
    p.trozos = salida;
  }
}

const tokens = (palabras: Palabra[]) =>
  palabras.reduce((n, p) => n + p.trozos.length * p.veces, 0);

const escenas = readdirSync(carpeta).filter((f) => /^cap\d\d\.md$/.test(f));
const aprende = contarPalabras(
  escenas.filter((f) => f !== 'cap04.md').map(leer).join('\n'),
);
const examen = contarPalabras(leer('cap04.md'));

const reglas: [string, string][] = [];
for (const parada of [0, 100, 1000, 3000]) {
  while (reglas.length < parada) {
    const par = parMasRepetido(aprende);
    if (!par) break;
    reglas.push(par);
    pegar(aprende, par);
    pegar(examen, par);
  }
  console.log(reglas.length, 'fusiones:', tokens(examen), 'tokens');
}

if (process.argv[2])
  writeFileSync(process.argv[2], JSON.stringify(reglas));
