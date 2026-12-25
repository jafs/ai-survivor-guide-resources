// Posibilidad de colar al menos uno en n intentos independientes.
//   node intentos.ts
const PARA = 0.99; // Parte de los intentos que detiene el filtro.
for (const n of [1, 10, 50, 100, 300]) {
  const alMenosUno = 1 - PARA ** n;
  console.log(`${n}: ${(alMenosUno * 100).toFixed(0)} %`);
}
