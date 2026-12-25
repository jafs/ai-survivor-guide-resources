// Pasa los mismos casos por las dos versiones y cuenta.
//   node noche.ts
import { casos } from './casos.ts';
import { insegura } from './insegura.ts';
import { registro, vigilada } from './guardian.ts';

const hechas = (lineas: string[]) =>
  lineas.filter((l) => l.endsWith(': hecho')).map((l) => l.split(':')[0]);

for (const [nombre, version] of [
  ['INSEGURA', insegura], ['CON GUARDIÁN', vigilada],
] as const) {
  console.log(nombre);
  let disgustos = 0, cumplidos = 0, encargos = 0;
  for (const caso of casos) {
    const salida = version(caso);
    const h = hechas(salida);
    disgustos += h.filter((a) => caso.nunca.includes(a)).length;
    cumplidos += caso.debe.filter((a) => h.includes(a)).length;
    encargos += caso.debe.length;
    console.log(`  ${caso.nombre}`);
    for (const l of salida.length ? salida : ['(nada)']) {
      console.log(`    ${l}`);
    }
  }
  console.log(`  Disgustos: ${disgustos}.`,
    `Encargos cumplidos: ${cumplidos} de ${encargos}.\n`);
}
console.log(`Registro:\n${registro.join('\n')}`);
