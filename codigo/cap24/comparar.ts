// ¿La versión nueva es mejor o ha tenido suerte?
// Solo cuentan los casos en que las dos no coinciden (prueba de los signos).
function porAzar(gana: number, pierde: number) {
  const n = gana + pierde;
  let combinaciones = 1, cola = 0;
  for (let k = 0; k <= Math.min(gana, pierde); k++) {
    cola += combinaciones / 2 ** n;
    combinaciones = (combinaciones * (n - k)) / (k + 1);
  }
  return Math.min(1, 2 * cola);
}

for (const [gana, pierde] of [[5, 2], [10, 4], [20, 8], [6, 0]]) {
  console.log(`arregla ${gana}, rompe ${pierde}:`,
    (100 * porAzar(gana, pierde)).toFixed(1), '% de las veces por azar');
}
