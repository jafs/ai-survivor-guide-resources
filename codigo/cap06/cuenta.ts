// Cuántas parejas de tokens hay que comparar, con caché y sin ella.
// Se cuenta una cabeza de una capa. Se ejecuta con: node cuenta.ts

// Cada token se compara con los de detrás y consigo mismo.
const parejas = (n: number) => (n * (n + 1)) / 2;
const ver = (n: number) => Math.round(n).toLocaleString('es-ES');

console.log('Leer un texto de una vez:');
const textos: [string, number][] = [
  ['la nota de Murphy', 30], ['un correo de cien palabras', 150],
  ['una página de libro', 500], ['cien páginas', 50_000],
  ['el Quijote', 558_536],
];
for (const [nombre, n] of textos) {
  console.log(' ', nombre.padEnd(28), ver(n).padStart(9), ver(parejas(n)));
}

// El parte del molino (capítulo 4): 1.450 leídos y 1.000 escritos.
const leidos = 1450, escritos = 1000;

// Sin caché, para cada token nuevo se repite la cuenta del texto entero.
let sin = 0;
for (let i = 0; i < escritos; i++) sin += parejas(leidos + i);

// Con caché se guardan claves y valores: cada token hace solo su fila.
let con = parejas(leidos);
for (let i = 1; i < escritos; i++) con += leidos + i;

console.log('\nEl molino, sin caché:', ver(sin));
console.log('El molino, con caché:', ver(con));
console.log('Veces menos:', ver(sin / con));

// Lo que ocupa la caché: dos listas (clave y valor) por token, capa y cabeza.
function cache(capas: number, cabezas: number, casillas: number, bytes = 2) {
  return 2 * capas * cabezas * casillas * bytes;
}
// Llama 3.1 de 8.000 millones: 32 capas, 8 cabezas de claves de 128 casillas.
const porToken = cache(32, 8, 128);
console.log('\nCaché por token:', porToken / 1024, 'KB');
for (const n of [8192, 131_072]) {
  console.log(ver(n), 'tokens:', (porToken * n) / 1024 ** 3, 'GB');
}
