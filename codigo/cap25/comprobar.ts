// Comprueba una tabla de hallazgos contra las emisiones originales.
//   node comprobar.ts                 pasa la solución
//   node comprobar.ts mi-tabla.csv    pasa la tuya (dato;grado;emision;frase)
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const aqui = import.meta.dirname;
const leer = (ruta: string) => readFileSync(ruta, 'utf8').trim().split(/\r?\n/);

const emisiones = new Map<string, string>();
for (const linea of leer(join(aqui, 'emisiones.txt'))) {
  const partes = linea.match(/^\[(\d\d)\] .*? \| (.*)$/);
  if (partes) emisiones.set(partes[1], partes[2]);
}

const tabla = leer(process.argv[2] ?? join(aqui, 'respuestas.csv')).slice(1);
let malas = 0;
let control = false;
for (const fila of tabla) {
  const [dato, , emision, frase] = fila.split(';');
  const esta = emisiones.get(emision)?.includes(frase) ?? false;
  if (!esta) malas++;
  // El caso de control: de lo de Queso ya sabíamos que había salido.
  if (esta && /queso/i.test(frase)) control = true;
  console.log(esta ? 'vale ' : 'MAL  ', emision, dato);
}
console.log(`\n${emisiones.size} emisiones, ${tabla.length} filas, ` +
  `${malas} que no están en el original.`);
console.log(control ? 'El caso de control aparece.'
  : 'Falta el caso de control: la búsqueda no sirve.');

// Lo que se consigue buscando solo la palabra.
for (const palabra of ['turno', 'comedor', 'tres y diez', 'queso']) {
  const donde = [...emisiones]
    .filter(([, texto]) => texto.toLowerCase().includes(palabra))
    .map(([numero]) => numero);
  console.log(`«${palabra}»: ${donde.join(', ') || 'ninguna'}`);
}
