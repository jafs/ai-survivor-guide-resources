// La asamblea del 11 de octubre, hecha neurona.
// Un sí vale 1 y un no vale -1. El peso dice cuánto cuenta cada uno.
type Voto = { quien: string; voto: number; peso: number };

// En el orden en que los fue cantando Claudia.
const votos: Voto[] = [
  { quien: 'Marcos', voto: 1, peso: 3 },
  { quien: 'Octavia', voto: 1, peso: 1 },
  { quien: 'Andreu', voto: 1, peso: 1 },
  { quien: 'Murphy', voto: 1, peso: -1 },
  { quien: 'Aitana', voto: -1, peso: 3 },
  { quien: 'Julia', voto: -1, peso: 1 },
  { quien: 'Santi', voto: -1, peso: 1 },
  { quien: 'Rocío', voto: -1, peso: 2 },
  { quien: 'quien lo cuenta', voto: -1, peso: 1 },
  { quien: 'Joseph', voto: -1, peso: 0.5 },
];
const sesgo = -5; // El listón de Nora, cambiado de signo.

let total = 0;
for (const { quien, voto, peso } of votos) {
  if (quien === 'Joseph') {
    console.log('Si Joseph dijera que sí:', total + peso);
  }
  total += voto * peso;
  console.log(quien.padEnd(16), total);
}
console.log('¿Se dispara?', total + sesgo >= 0 ? 'sí' : 'no');
