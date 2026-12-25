// Elegir el mejor encargo con un banco de pruebas pequeño.
// Los cinco encargos son igual de buenos: aciertan 7 de cada 10 casos.
let semilla = 10;
const azar = () =>
  (semilla = (semilla * 16807) % 2147483647) / 2147483647;

const nota = (casos: number) => {
  let bien = 0;
  for (let i = 0; i < casos; i++) if (azar() < 0.7) bien++;
  return bien / casos;
};

for (const casos of [20, 100, 500]) {
  const pruebas = 5000;
  let mejor = 0, repesca = 0;
  for (let i = 0; i < pruebas; i++) {
    mejor += Math.max(...[1, 2, 3, 4, 5].map(() => nota(casos)));
    repesca += nota(casos);
  }
  console.log(casos, 'casos. El ganador saca un',
    Math.round((100 * mejor) / pruebas),
    '% y, con casos nuevos, un', Math.round((100 * repesca) / pruebas));
}
