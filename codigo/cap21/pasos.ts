// Cuánto se tuerce una tarea larga y qué cuesta mirarla de vez en cuando.
//   node pasos.ts
const tanto = (x: number) => (100 * x).toFixed(1).replace('.', ',') + ' %';

console.log('Que salgan bien todos los pasos seguidos');
for (const p of [0.9, 0.95, 0.99]) {
  console.log(tanto(p), [1, 5, 10, 20, 50].map((n) =>
    `${n} pasos: ${tanto(p ** n)}`).join(' | '));
}
console.log('Para acertar 9 de cada 10 tareas de 20 pasos, cada paso:',
  (100 * 0.9 ** (1 / 20)).toFixed(2), '%');

// Se mira cada «tramo» pasos. Si está mal, se repite solo ese tramo.
function medias(n: number, p: number, tramo: number) {
  const vecesPorTramo = 1 / p ** tramo;
  const tramos = n / tramo;
  return { pasos: n * vecesPorTramo, miradas: tramos * vecesPorTramo };
}

// La misma cuenta, haciéndolo de verdad muchas veces.
let semilla = 21;
const azar = () => {
  semilla = (semilla * 48271) % 2147483647;
  return semilla / 2147483647;
};
function simular(n: number, p: number, tramo: number, veces: number) {
  let pasos = 0, miradas = 0;
  for (let v = 0; v < veces; v++) {
    for (let hecho = 0; hecho < n; ) {
      let bien = true;
      for (let i = 0; i < tramo; i++) { pasos++; if (azar() > p) bien = false; }
      miradas++;
      if (bien) hecho += tramo;
    }
  }
  return { pasos: pasos / veces, miradas: miradas / veces };
}

console.log('\n20 pasos al 95 %, mirando cada tantos');
for (const tramo of [20, 10, 5, 1]) {
  const m = medias(20, 0.95, tramo), s = simular(20, 0.95, tramo, 20000);
  console.log(`cada ${tramo}:`, m.pasos.toFixed(1), 'pasos,',
    m.miradas.toFixed(1), 'miradas | simulado:', s.pasos.toFixed(1),
    s.miradas.toFixed(1));
}
