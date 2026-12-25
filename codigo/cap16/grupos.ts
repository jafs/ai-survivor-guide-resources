// Capítulo 16. Medir por grupos, y dos ideas de justicia que chocan.
// Se ejecuta con: node grupos.ts

type Visita = { grupo: string; mordido: boolean; roja: boolean };

// Fabrica n visitas iguales.
const n = (cuantas: number, grupo: string, mordido: boolean, roja: boolean) =>
  Array.from({ length: cuantas }, (): Visita => ({ grupo, mordido, roja }));

function porGrupos(visitas: Visita[]) {
  const pct = (a: number, b: number) => `${Math.round((100 * a) / b)} %`;
  const filas: Record<string, object> = {};
  for (const grupo of new Set(visitas.map((v) => v.grupo))) {
    const cuantos = (mordido: boolean, roja: boolean) =>
      visitas.filter(
        (v) => v.grupo === grupo && v.mordido === mordido && v.roja === roja,
      ).length;
    const pillados = cuantos(true, true);
    const colados = cuantos(true, false);
    const echados = cuantos(false, true);
    const bien = cuantos(false, false);
    filas[grupo] = {
      'rojas que aciertan': pct(pillados, pillados + echados),
      'mordidos que pilla': pct(pillados, pillados + colados),
      'sanos en la calle': pct(echados, echados + bien),
    };
  }
  return filas;
}

// 1. Una media que esconde un grupo.
const vecinos = 900, fallosVecinos = 9;
const forasteros = 100, fallosForasteros = 40;
const total = vecinos + forasteros;
const fallos = fallosVecinos + fallosForasteros;
console.log(`aciertos en total: ${(100 * (total - fallos)) / total} %`);
console.log(`aciertos con vecinos: ${100 - (100 * fallosVecinos) / vecinos} %`);
console.log(
  `aciertos con forasteros: ${100 - (100 * fallosForasteros) / forasteros} %`,
);

// 2. La misma luz para dos caminos con distinta proporción de mordidos.
const visitas = [
  ...n(40, 'monte', true, true), ...n(10, 'monte', true, false),
  ...n(10, 'monte', false, true), ...n(40, 'monte', false, false),
  ...n(16, 'carretera', true, true), ...n(4, 'carretera', true, false),
  ...n(4, 'carretera', false, true), ...n(76, 'carretera', false, false),
];
console.table(porGrupos(visitas));

// 3. La cuenta de Chouldechova: con p (mordidos por cada uno que llega),
// lo que aciertan las rojas y lo que pilla, los sanos echados ya salen.
const echados = (p: number, aciertan: number, pilla: number) =>
  (p / (1 - p)) * ((1 - aciertan) / aciertan) * pilla;
console.log('monte', echados(0.5, 0.8, 0.8).toFixed(2));
console.log('carretera', echados(0.2, 0.8, 0.8).toFixed(2));

// 4. ¿Y si queremos que se quede fuera el mismo 5 % de sanos en los dos,
// sin tocar la confianza en la roja? Hay que pillar a menos en el monte.
const pillaMonte = 0.05 / ((0.5 / 0.5) * (0.2 / 0.8));
console.log('en el monte pillaría a', pillaMonte.toFixed(2));
