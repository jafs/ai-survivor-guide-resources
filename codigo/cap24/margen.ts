// Las cuentas del capítulo: qué se puede creer de una nota.
const wilson = (k: number, n: number, z = 1.96) => {
  const p = k / n, pie = 1 + (z * z) / n;
  const centro = (p + (z * z) / (2 * n)) / pie;
  const radio =
    (z / pie) * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.max(0, centro - radio), Math.min(1, centro + radio)];
};
const pct = (x: number) => (100 * x).toFixed(1);

console.log('Nota y margen (Wilson, 95 %):');
for (const [k, n] of [
  [9, 10], [90, 100], [360, 400], [900, 1000], [10, 10], [20, 20], [50, 50],
  [100, 100], [200, 200], [3000, 3000],
]) {
  const [a, b] = wilson(k, n);
  console.log(`${k} de ${n}`.padEnd(14), `del ${pct(a)} al ${pct(b)} %`);
}

console.log('\nSi falla una de cada tantas, cuántas veces saca 200 de 200:');
for (const fallo of [0.001, 0.005, 0.01, 0.015, 0.02, 0.03]) {
  console.log(`falla el ${pct(fallo)} %:`, pct((1 - fallo) ** 200), '%');
}

console.log('\nTope de fallos con n casos y ninguno mal (regla del tres):');
for (const n of [20, 100, 200, 3000]) {
  const exacto = 1 - 0.05 ** (1 / n);
  console.log(n, 'casos: 3/n =', pct(3 / n), '%, exacto', pct(exacto), '%');
}

const [desde] = wilson(100, 100);
console.log('\nLos nuestros, 60 pasos al día: hasta', (60 * (1 - desde)).toFixed(1),
  'errores diarios');

// La fórmula del instituto, p más menos z por la raíz de p(1-p)/n.
const p = 200 / 200;
console.log('Radio de la fórmula corriente con 200 de 200:',
  1.96 * Math.sqrt((p * (1 - p)) / 200));
