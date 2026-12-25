// Capítulo 9. Cómo se obliga a un modelo a cumplir un esquema: en cada paso
// se tachan las continuaciones que lo romperían y se sortea entre las demás.
//   node tachar.ts
// Las probabilidades son inventadas y cada opción se cuenta como un token.
const siguiente: Record<string, number> = {
  '"alta"': 0.38,
  Claro: 0.25,
  '"urgente"': 0.22,
  '"media"': 0.1,
  '"baja"': 0.05,
};
const permitidas = ['"alta"', '"media"', '"baja"'];

const quedan = Object.entries(siguiente)
  .filter(([texto]) => permitidas.includes(texto));
const total = quedan.reduce((suma, [, p]) => suma + p, 0);

for (const [texto, p] of Object.entries(siguiente)) {
  const despues = permitidas.includes(texto) ? p / total : 0;
  const antes = `${(p * 100).toFixed(0)} %`;
  console.log(texto.padEnd(10), antes.padStart(5), '->',
    `${(despues * 100).toFixed(0)} %`.padStart(5));
}
