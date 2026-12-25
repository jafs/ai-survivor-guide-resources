// Lo que cuesta cada umbral, y dónde sale más barato ponerlo.
import { matriz, notas } from './puerta.ts';
import type { Nota } from './puerta.ts';

const pct = (n: number) => `${(n * 100).toFixed(1)} %`;

// Lo que cuesta equivocarse a lo largo de las 500 visitas.
function coste(umbral: number, colado: number, helado: number) {
  const m = matriz(notas, umbral);
  return m.colados * colado + m.helados * helado;
}

// Prueba del 1 al 99 % y se queda con el más barato.
function masBarato(colado: number, helado: number) {
  let mejor = { umbral: 0, coste: Infinity };
  for (let u = 1; u < 100; u++) {
    const total = coste(u / 100, colado, helado);
    if (total < mejor.coste) mejor = { umbral: u / 100, coste: total };
  }
  return mejor;
}

const segunFormula = (colado: number, helado: number) =>
  helado / (helado + colado);

console.log('Puerta norte: abrir a un infectado, 100; helar a un sano, 10');
for (const u of [0.9, 0.7, 0.5, 0.3, 0.1, 0.05, 0.01]) {
  const m = matriz(notas, u);
  console.log(
    pct(u), m, 'coste', coste(u, 100, 10),
    '| precision', pct(m.detenidos / (m.detenidos + m.helados)),
    '| exhaustividad', pct(m.detenidos / (m.detenidos + m.colados)),
    '| aciertos', pct((m.detenidos + m.dentro) / notas.length),
  );
}
console.log('formula', pct(segunFormula(100, 10)), masBarato(100, 10));
console.log('abrir a todos:', coste(1, 100, 10));
console.log('no abrir a nadie:', coste(0, 100, 10));

console.log('\nTorre: no tirar a un infectado, 5; tirar a un sano, 100');
const torre = masBarato(5, 100);
console.log('formula', pct(segunFormula(5, 100)), torre);
console.log(matriz(notas, torre.umbral));

// Tres zonas: se abre, no se abre o baja alguien a mirar. Damos por
// hecho que quien mira acierta siempre.
function tresZonas(mirar: number, colado: number, helado: number) {
  const abrir = mirar / colado, cerrar = 1 - mirar / helado;
  const total = {
    abiertos: 0, cerrados: 0, mirados: 0, colados: 0, helados: 0,
  };
  for (const { nota, infectado } of notas) {
    if (nota <= abrir) {
      total.abiertos++;
      if (infectado) total.colados++;
    } else if (nota > cerrar) {
      total.cerrados++;
      if (!infectado) total.helados++;
    } else total.mirados++;
  }
  return {
    abrir: pct(abrir), cerrar: pct(cerrar), ...total,
    coste: total.colados * colado + total.helados * helado
      + total.mirados * mirar,
  };
}
console.log('\nTres zonas, segun lo que cueste mirar');
for (const mirar of [1, 2, 5]) console.log(mirar, tresZonas(mirar, 100, 10));

console.log('\nCalibracion: lo que dice y lo que hay');
const calibrar = (lista: Nota[]) => {
  const cortes = [0, 0.1, 0.3, 0.5, 0.7, 0.9, 1];
  for (let i = 1; i < cortes.length; i++) {
    const grupo = lista.filter(
      (n) => n.nota > cortes[i - 1] && n.nota <= cortes[i],
    );
    const media = grupo.reduce((s, n) => s + n.nota, 0) / grupo.length;
    const reales = grupo.filter((n) => n.infectado).length;
    console.log(
      `dice ${pct(media)}: lo estan ${reales} de ${grupo.length}`,
    );
  }
};
calibrar(notas);

// El mismo orden de notas, pero de alguien que presume mas de la cuenta.
const presumidas = notas.map(({ nota, infectado }) => {
  const z = 3 * Math.log(nota / (1 - nota));
  return { nota: 1 / (1 + Math.exp(-z)), infectado };
});
const p = matriz(presumidas, segunFormula(100, 10));
const s = matriz(notas, segunFormula(100, 10));
console.log('\nCon la formula, calibrado:', s);
console.log('Con la formula, presumido:', p);
calibrar(presumidas);

// La misma maquina al 50 % si solo hay un infectado de cada cien.
const m = matriz(notas, 0.5);
const pilla = m.detenidos / (m.detenidos + m.colados);
const molesta = m.helados / (m.helados + m.dentro);
for (const tasa of [0.1, 0.01]) {
  const bien = tasa * pilla, mal = (1 - tasa) * molesta;
  console.log(`\nInfectados ${pct(tasa)}: precision`, pct(bien / (bien + mal)));
}
