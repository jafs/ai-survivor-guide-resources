// Entropía de unas cuantas respuestas a la misma pregunta. Las
// respuestas están escritas a mano, para que se vea la cuenta.
const capital = [
  'París', 'París', 'París', 'Es París', 'Es París', 'Es París',
  'La capital es París', 'La capital es París',
  'París, claro', 'París, claro',
];
const muros = [
  'Cuatro metros', 'Cuatro metros', 'Cuatro metros',
  'Unos cuatro metros', 'Cinco metros', 'Cinco metros',
  'Cinco metros', 'Tres metros y medio', 'Tres metros y medio',
  'Seis metros',
];

// Con la frase entera no se junta nada; por lo que dice, sí.
const talCual = (r: string) => r;
const datos = ['parís', 'cuatro', 'cinco', 'tres', 'seis'];
const porLoQueDice = (r: string) =>
  datos.find((d) => r.toLowerCase().includes(d)) ?? r;

function entropia(respuestas: string[], grupo: (r: string) => string) {
  const cuenta = new Map<string, number>();
  for (const r of respuestas) {
    cuenta.set(grupo(r), (cuenta.get(grupo(r)) ?? 0) + 1);
  }
  let bits = 0;
  for (const n of cuenta.values()) {
    const p = n / respuestas.length;
    bits += p * Math.log2(1 / p);
  }
  return bits.toFixed(2);
}

console.log('capital, tal cual:', entropia(capital, talCual));
console.log('muros, tal cual:', entropia(muros, talCual));
console.log('capital, por lo que dice:', entropia(capital, porLoQueDice));
console.log('muros, por lo que dice:', entropia(muros, porLoQueDice));
