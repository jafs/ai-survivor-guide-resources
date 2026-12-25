// La regla de bolsillo, medida: el Quijote entero y la Declaración Universal
// de Derechos Humanos en varios idiomas. Descarga los textos. Antes, en esta
// carpeta: npm install.
import { getEncoding } from 'js-tiktoken';

const nuevo = getEncoding('o200k_base');
const viejo = getEncoding('cl100k_base');

async function bajar(url: string) {
  const respuesta = await fetch(url);
  if (!respuesta.ok) throw new Error(`${respuesta.status} en ${url}`);
  return (await respuesta.text()).replaceAll('\r', '');
}

// Párrafo a párrafo: con dos millones de letras de golpe se eterniza.
const contar = (codificador: typeof nuevo, texto: string) =>
  texto
    .split(/(?<=\n\n)/)
    .reduce((n, p) => n + codificador.encode(p).length, 0);

const gutenberg = await bajar(
  'https://www.gutenberg.org/cache/epub/2000/pg2000.txt',
);
const quijote = gutenberg
  .slice(gutenberg.indexOf('*** START'), gutenberg.indexOf('*** END'))
  .replace(/^.*\n/, '')
  .trim()
  .split(/\n\s*\n/)
  .map((p) => p.replaceAll('\n', ' '))
  .join('\n\n');
const palabras = quijote.split(/\s+/).length;
const tokens = contar(nuevo, quijote);
console.log('Quijote:', palabras, 'palabras,', tokens, 'tokens');
console.log('Tokens por palabra:', (tokens / palabras).toFixed(2));
console.log('Letras por token:', ([...quijote].length / tokens).toFixed(2));

let ingles = 0;
for (const idioma of ['eng', 'spa', 'glg', 'cat', 'eus', 'shn']) {
  const texto = await bajar(`https://efele.net/udhr/d/udhr_${idioma}.txt`);
  const limpio = texto
    .slice(texto.indexOf('-----') + 5)
    .trim()
    .replace(/\n\s+/g, '\n')
    .replace(/[ \t]+/g, ' ');
  const n = contar(nuevo, limpio);
  ingles ||= n;
  const mas = ((n / ingles - 1) * 100).toFixed(0);
  console.log(idioma, n, `+${mas} %`, '- el viejo:', contar(viejo, limpio));
}
