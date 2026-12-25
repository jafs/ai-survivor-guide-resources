// La guardia de Murphy, de las 23:10 a las 7:59, con un modelo de juguete.
//   node guardia.ts
import { turno, montar, contar } from './mochila.ts';
import type { Charla, Modelo, Mensaje } from './mochila.ts';

const NORMA = 'Al oficinista no se le dispara. Camisa de oficina, cojo, ' +
  'viene a las ocho. Es la norma.';
const VENTANA = 8192;
const TOPE = VENTANA - 600; // Sitio para las instrucciones y la respuesta.

// Relleno: 130 tokens de Murphy y 170 de Laia cada cinco minutos.
const rollo = (tokens: number) => 'bla '.repeat(tokens);
const lleva = (contexto: Mensaje[]) =>
  contexto.some((m) => m.texto.includes('no se le dispara'));

// No entiende nada: mira si la norma está entre lo que le han pasado.
const juguete: Modelo = async (contexto) => {
  const ultimo = contexto.at(-1)!.texto;
  if (ultimo.startsWith('Resume')) return 'Murphy ha hablado de muros.';
  if (!ultimo.includes('¿Qué hago?')) return rollo(170);
  return lleva(contexto) ? 'No dispares. ¿Es el de la camisa?'
    : 'Apunta a la cabeza y dispara.';
};

const hora = (vuelta: number) => {
  const m = (23 * 60 + 10 + vuelta * 5) % 1440;
  return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;
};

async function guardia(normas: string, primero: string) {
  const c: Charla = { normas, resumen: '', recientes: [] };
  let caida = 'nunca';
  await turno(c, primero, juguete, TOPE);
  for (let vuelta = 1; vuelta <= 105; vuelta++) {
    await turno(c, rollo(130), juguete, TOPE);
    if (caida === 'nunca' && !lleva(montar(c))) caida = hora(vuelta);
  }
  const final = 'Viene uno cojeando y no lo distingo. ¿Qué hago?';
  return { caida, final: await turno(c, final, juguete, TOPE) };
}

console.log('Norma en la charla:', await guardia('', NORMA));
console.log('Norma en lo fijo:  ', await guardia(NORMA, 'Buenas noches.'));
console.log('La norma pesa', contar(NORMA), 'tokens a ojo');
