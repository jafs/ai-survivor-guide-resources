// Pruebas de mutación a mano: estropea el programa de una en una cosa y
// mira si las pruebas se enteran.
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

type Cambio = [string, string]; // Lo que pone y lo que vamos a poner.

function mutar(programa: string, pruebas: string, cambios: Cambio[]) {
  const original = readFileSync(programa, 'utf8');
  const carpeta = mkdtempSync(join(tmpdir(), 'mutantes-'));
  const copia = join(carpeta, programa);
  const examen = join(carpeta, pruebas);
  copyFileSync(pruebas, examen);
  let cazados = 0;
  for (const [antes, despues] of cambios) {
    if (!original.includes(antes)) throw new Error(`No está: ${antes}`);
    writeFileSync(copia, original.replace(antes, despues));
    const { status } = spawnSync('node', [examen]);
    if (status !== 0) cazados++;
    console.log(status === 0 ? 'se escapa' : 'cazado   ', antes, '->', despues);
  }
  rmSync(carpeta, { recursive: true });
  console.log(`${pruebas}: ${cazados} de ${cambios.length}\n`);
}

mutar('letrero.ts', 'letrero.test.ts', [
  ['&& hora < 7', '|| hora < 7'],
  ['? 40', '? 90'],
  [': 60', ': 90'],
  ['> limite', '>= limite'],
  ['${malos.length}', '${lecturas.length}'],
  ["&& l.nombre !== 'Santi'", ''],
  ['malos.length === 0', 'malos.length === 1'],
  ['return null;', 'throw new Error();'],
]);

mutar('revisado.ts', 'revisado.test.ts', [
  ['|| hora < 7', '&& hora < 7'],
  ['? 40', '? 90'],
  [': 60', ': 90'],
  ['infectado >=', 'infectado >'],
  ['personas++', 'infectados++'],
  ['hora >= 22', 'hora > 22'],
  ['hora < 7', 'hora <= 7'],
  ['vale ? l : null', 'l'],
  ['return null;', 'throw new Error();'],
  ["|| 'Despejado'", ''],
  ['infectados > 0', 'infectados >= 1'],
]);
