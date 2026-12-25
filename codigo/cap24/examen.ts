// Un arnés de evaluación: pasa los casos, cuenta por grupos y pone margen.
type Visita = { nombre: string; cojea: boolean; miradaPerdida: boolean };
type Caso = { grupo: string; entrada: Visita; esperado: string };
type Sistema = (entrada: Visita) => Promise<string>;

// Entre qué dos notas puede estar la de verdad.
export function wilson(aciertos: number, n: number, z = 1.96) {
  const p = aciertos / n;
  const pie = 1 + (z * z) / n;
  const centro = (p + (z * z) / (2 * n)) / pie;
  const radio =
    (z / pie) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, centro - radio), Math.min(1, centro + radio)];
}

const pct = (x: number) => (100 * x).toFixed(1).replace('.', ',');

export async function examinar(casos: Caso[], sistema: Sistema) {
  const notas = new Map<string, boolean[]>();
  for (const { grupo, entrada, esperado } of casos) {
    const bien = (await sistema(entrada)) === esperado;
    for (const g of ['TODOS', grupo]) {
      notas.set(g, [...(notas.get(g) ?? []), bien]);
    }
  }
  for (const [grupo, lista] of notas) {
    const aciertos = lista.filter(Boolean).length;
    const [desde, hasta] = wilson(aciertos, lista.length);
    console.log(
      grupo.padEnd(22), `${aciertos} de ${lista.length}`.padEnd(12),
      `del ${pct(desde)} al ${pct(hasta)} %`,
    );
  }
}

// La pantalla de cartón: se fija en dos cosas y no sabe nada más.
const pantalla: Sistema = async (v) =>
  v.cojea || v.miradaPerdida ? 'infectado' : 'pasa';

// La misma, con la línea que añadió Diego.
const conExcepcion: Sistema = async (v) =>
  v.nombre === 'Santi' ? 'pasa' : pantalla(v);

const repetir = (n: number, caso: Caso) => Array<Caso>(n).fill(caso);
const caso = (
  grupo: string, nombre: string, cojea: boolean, infectado: boolean,
): Caso => ({
  grupo,
  entrada: { nombre, cojea, miradaPerdida: infectado },
  esperado: infectado ? 'infectado' : 'pasa',
});

const claudia = [
  ...repetir(52, caso('infectados, andan', '?', false, true)),
  ...repetir(48, caso('infectados, cojean', '?', true, true)),
  ...repetir(100, caso('nuestros, andan', 'alguien', false, false)),
];
const santi = repetir(4, caso('nuestros, cojean', 'Santi', true, false));

console.log('--- El examen de Claudia');
await examinar(claudia, pantalla);
console.log('--- Con las cuatro pruebas de Santi dentro');
await examinar([...claudia, ...santi], pantalla);
console.log('--- Lo mismo, con la excepción puesta');
await examinar([...claudia, ...santi], conExcepcion);
