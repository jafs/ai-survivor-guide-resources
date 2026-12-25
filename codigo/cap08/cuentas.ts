// Las cuentas del capítulo 8: cuánto se lee y cuánto se calcula al criar un
// modelo. Los datos de partida son los que publicó cada equipo.
// Ejecutar con: node cuentas.ts

const cifra = (n: number) => n.toLocaleString('es-ES');

// Salamandra 2B: 12,875 billones de tokens, contando las repeticiones.
const tokens = 12.875e12;
const palabras = tokens / 1.5; // Tres tokens cada dos palabras (capítulo 4).
const anos = palabras / 250 / 60 / 24 / 365; // A 250 palabras por minuto.
console.log('Páginas de 500 tokens:', cifra(tokens / 500));
console.log('Años leyendo sin dormir:', cifra(Math.round(anos)));

// Lo leído sin contar los repasos (2,4 billones de tokens, a cuatro bytes
// cada uno, a ojo) frente a los 4,5 GB que ocupa el fichero.
console.log('Veces más texto que fichero:', cifra(Math.round(9600 / 4.5)));

// Cómputo del preentrenamiento: unas 6 operaciones por parámetro y token.
const modelos = [
  { nombre: 'Gopher', parametros: 280e9, tokens: 0.3e12 },
  { nombre: 'Chinchilla', parametros: 70e9, tokens: 1.4e12 },
  { nombre: 'Salamandra 2B', parametros: 2.253e9, tokens: 12.875e12 },
  { nombre: 'Llama 3.1 405B', parametros: 405e9, tokens: 15.6e12 },
];
for (const m of modelos) {
  const operaciones = 6 * m.parametros * m.tokens;
  // Una tarjeta de juegos que haga diez billones útiles por segundo.
  const enCasa = operaciones / 1e13 / 3600 / 24 / 365;
  console.log(
    m.nombre,
    '- tokens por parámetro:', cifra(Math.round(m.tokens / m.parametros)),
    '- operaciones:', operaciones.toExponential(2),
    '- años en casa:', cifra(Math.round(enCasa)),
  );
}

// InstructGPT: cómputo de cada etapa, en petaflop/s-día.
const etapas = { leer: 3640, ejemplos: 4.9, preferencias: 60 };
const total = Object.values(etapas).reduce((a, b) => a + b);
for (const [etapa, gasto] of Object.entries(etapas)) {
  console.log(etapa, ((100 * gasto) / total).toFixed(1), '%');
}

// DeepSeek-R1: horas de tarjeta del refuerzo y de la lectura de su base.
console.log('Refuerzo de R1:', ((100 * 147) / 2788).toFixed(1), '% de la base');

// Entropía cruzada y perplejidad de cuatro tokens.
const probabilidades = [0.5, 0.25, 0.9, 0.05];
const sorpresas = probabilidades.map((p) => -Math.log(p));
const media = sorpresas.reduce((a, b) => a + b) / sorpresas.length;
console.log('Sorpresas:', sorpresas.map((s) => s.toFixed(2)).join(' '));
console.log('Media:', media.toFixed(2));
console.log('Perplejidad:', Math.exp(media).toFixed(2));
