// Cuántas cosas se nos han escapado, a partir de lo que han encontrado dos
// personas por separado (captura y recaptura).
export const estimar = (a: number, b: number, coinciden: number) =>
  (a * b) / coinciden;

// La corrección de Chapman, para cuentas pequeñas.
export const estimarConPocas = (a: number, b: number, coinciden: number) =>
  ((a + 1) * (b + 1)) / (coinciden + 1) - 1;

console.log('12 y 10, con 8 en común:');
console.log('  total estimado', estimar(12, 10, 8));
console.log('  con Chapman   ', estimarConPocas(12, 10, 8).toFixed(1));
console.log('  distintas     ', 12 + 10 - 8);

// Un azar con semilla, para que salga siempre lo mismo.
let semilla = 25;
function azar() {
  semilla = (semilla * 1664525 + 1013904223) % 4294967296;
  return semilla / 4294967296;
}

// Cada cosa tiene su probabilidad de que la vea cada persona.
function probar(vistas: [number, number][], rondas = 20000) {
  let suma = 0;
  let encontradas = 0;
  for (let r = 0; r < rondas; r++) {
    let a = 0, b = 0, ambas = 0;
    for (const [pa, pb] of vistas) {
      const veA = azar() < pa;
      const veB = azar() < pb;
      if (veA) a++;
      if (veB) b++;
      if (veA && veB) ambas++;
    }
    suma += estimarConPocas(a, b, ambas);
    encontradas += a + b - ambas;
  }
  return [encontradas / rondas, suma / rondas].map((x) => x.toFixed(1));
}

const veces = (n: number, par: [number, number]) => Array(n).fill(par);
const iguales = veces(20, [0.7, 0.7]);
const conDificiles = [...veces(14, [0.9, 0.9]), ...veces(6, [0.15, 0.15])];

for (const [nombre, caso] of [
  ['20 igual de fáciles', iguales],
  ['14 fáciles y 6 difíciles', conDificiles],
] as [string, [number, number][]][]) {
  const [distintas, total] = probar(caso);
  console.log(`${nombre}: encuentran ${distintas}, calculan ${total}`);
}
