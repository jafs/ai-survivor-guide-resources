// El sorteo de la siguiente palabra, con la temperatura y los recortes.
// Las notas son inventadas. Las cuentas que se hacen con ellas, no.
const horda: Record<string, number> = {
  puente: 3, tunel: 2.7, refugio: 2.3,
  polideportivo: 1.6, norte: 1, karaoke: -0.5,
};

type Candidata = { palabra: string; p: number };
type Mandos = { temperatura?: number; topK?: number; topP?: number };

function normalizar(lista: Candidata[]): Candidata[] {
  const total = lista.reduce((suma, c) => suma + c.p, 0);
  return lista.map((c) => ({ ...c, p: c.p / total }));
}

function repartir(
  notas: Record<string, number>,
  { temperatura = 1, topK = Infinity, topP = 1 }: Mandos = {},
): Candidata[] {
  const mejor = Math.max(...Object.values(notas));
  if (temperatura === 0) {
    const [palabra] = Object.entries(notas).find(([, z]) => z === mejor)!;
    return [{ palabra, p: 1 }];
  }
  let lista = Object.entries(notas)
    .map(([palabra, z]) => ({
      palabra, p: Math.exp((z - mejor) / temperatura),
    }))
    .sort((a, b) => b.p - a.p);
  lista = normalizar(lista.slice(0, topK));

  let llevamos = 0;
  lista = lista.filter(({ p }) => {
    const entra = llevamos < topP;
    llevamos += p;
    return entra;
  });
  return normalizar(lista);
}

function sortear(lista: Candidata[], azar = Math.random): string {
  let bola = azar();
  for (const { palabra, p } of lista) {
    bola -= p;
    if (bola < 0) return palabra;
  }
  return lista[lista.length - 1].palabra;
}

// Un azar con semilla: el mismo número de partida da la misma lista.
function conSemilla(semilla: number) {
  return () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
}

const ver = (lista: Candidata[]) =>
  lista.map((c) => `${c.palabra} ${(100 * c.p).toFixed(1)}`).join(' · ');

console.log('Temperatura');
for (const temperatura of [0, 0.2, 0.7, 1, 2, 10]) {
  console.log(' ', temperatura, '→', ver(repartir(horda, { temperatura })));
}
console.log('Recortes');
console.log('  top-k 2  →', ver(repartir(horda, { topK: 2 })));
console.log('  top-p 0,9 →', ver(repartir(horda, { topP: 0.9 })));

const francia = { Paris: 8, Lyon: 3.5, Marsella: 3, Toulouse: 2, Niza: 1.5 };
console.log('  París →', ver(repartir(francia)));
console.log('  París top-k 2 →', ver(repartir(francia, { topK: 2 })));
console.log('  París top-p 0,9 →', ver(repartir(francia, { topP: 0.9 })));

console.log('Cien sorteos');
for (const temperatura of [0.2, 1, 2]) {
  const azar = conSemilla(7);
  const cuenta: Record<string, number> = {};
  const lista = repartir(horda, { temperatura });
  for (let i = 0; i < 100; i++) {
    const palabra = sortear(lista, azar);
    cuenta[palabra] = (cuenta[palabra] ?? 0) + 1;
  }
  console.log(' ', temperatura, cuenta);
}

console.log('Con semilla');
for (const semilla of [7, 7, 16]) {
  const azar = conSemilla(semilla);
  const lista = repartir(horda);
  console.log(' ', semilla,
    Array.from({ length: 6 }, () => sortear(lista, azar)).join(', '));
}

// Una respuesta entera es una cadena de sorteos.
const probabilidadDeRepetir = (p: number, tokens: number) => p ** tokens;
console.log('Doscientos tokens al 95 %:', probabilidadDeRepetir(0.95, 200));
