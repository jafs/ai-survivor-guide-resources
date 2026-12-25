// Difusión de juguete: cada «foto» es un solo número, la altura en metros.
// Hay dos montones, las vallas (1 m) y los muros (4 m), y se fabrica una
// altura nueva empezando por un número al azar.
// Se ejecuta con: node ruido.ts

type Foto = { metros: number; pie: 'valla' | 'muro' };

const album: Foto[] = [
  { metros: 0.8, pie: 'valla' }, { metros: 0.9, pie: 'valla' },
  { metros: 1.0, pie: 'valla' }, { metros: 1.0, pie: 'valla' },
  { metros: 1.1, pie: 'valla' }, { metros: 1.2, pie: 'valla' },
  { metros: 3.6, pie: 'muro' }, { metros: 3.8, pie: 'muro' },
  { metros: 4.0, pie: 'muro' }, { metros: 4.0, pie: 'muro' },
  { metros: 4.2, pie: 'muro' }, { metros: 4.4, pie: 'muro' },
];
const soloMuros = album.filter((f) => f.pie === 'muro');

// Qué había debajo del ruido: la media de las fotos, contando más
// las que quedan cerca. En un modelo de verdad lo calcula una red.
function limpiar(x: number, ruido: number, fotos: Foto[]) {
  const lejos = (f: Foto) =>
    (x - f.metros) ** 2 / (2 * ruido ** 2);
  const minimo = Math.min(...fotos.map(lejos)); // Para no dividir entre 0.
  let suma = 0, total = 0;
  for (const foto of fotos) {
    const peso = Math.exp(minimo - lejos(foto));
    suma += peso * foto.metros;
    total += peso;
  }
  return suma / total;
}

type Mandos = { semilla: number; pasos: number; guia: number };

function generar({ semilla, pasos, guia }: Mandos, traza = false) {
  const niveles = escalera(pasos); // De 50 m de ruido a cero.
  let x = niveles[0] * campana(semilla);
  for (let i = 0; i < pasos; i++) {
    const [ruido, siguiente] = [niveles[i], niveles[i + 1]];
    const sinPie = limpiar(x, ruido, album);
    const conPie = limpiar(x, ruido, soloMuros);
    const limpio = sinPie + guia * (conPie - sinPie);
    if (traza) console.log(fila(i + 1, ruido, x, limpio));
    x = limpio + (siguiente / ruido) * (x - limpio);
  }
  return x;
}

// Niveles de ruido, cada uno la misma fracción del anterior, y un cero final.
function escalera(pasos: number, mucho = 50, poco = 0.05) {
  const niveles = Array.from({ length: pasos }, (_, i) =>
    mucho * (poco / mucho) ** (pasos === 1 ? 0 : i / (pasos - 1)));
  return [...niveles, 0];
}

// Un número al azar con forma de campana. La misma semilla, el mismo número.
function campana(semilla: number) {
  let s = semilla >>> 0;
  const azar = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const radio = Math.sqrt(-2 * Math.log(1 - azar()));
  return radio * Math.cos(2 * Math.PI * azar());
}

const fila = (paso: number, ...numeros: number[]) =>
  `${paso}     ${numeros.map((n) => n.toFixed(2).padStart(5)).join('   ')}`;

// Mil semillas con los mismos mandos.
function mil(titulo: string, pasos: number, guia: number) {
  const v = Array.from({ length: 1000 },
    (_, i) => generar({ semilla: i + 1, pasos, guia }));
  const media = v.reduce((a, b) => a + b) / v.length;
  console.log(titulo, `media ${media.toFixed(2)},`,
    `de ${Math.min(...v).toFixed(2)} a ${Math.max(...v).toFixed(2)},`,
    `vallas ${v.filter((x) => x < 1.5).length},`,
    `muros ${v.filter((x) => x > 3.5).length},`,
    `el más alto ${v.filter((x) => x > 4.35).length}`);
}

console.log('paso  ruido   lleva   cree    (semilla 7, sin pie)');
const una = generar({ semilla: 7, pasos: 8, guia: 0 }, true);
console.log('sale', una.toFixed(2));
console.log('\nOcho semillas, sin pie:', [1, 2, 3, 4, 5, 6, 7, 8]
  .map((semilla) => generar({ semilla, pasos: 8, guia: 0 }).toFixed(1))
  .join(' '), '\n');
for (const pasos of [1, 2, 4, 8, 20, 50]) {
  mil(`sin pie, ${pasos} pasos:`, pasos, 0);
}
console.log();
for (const guia of [1, 2, 3, 5, 7.5]) {
  mil(`«muro», guía ${guia}:`, 20, guia);
}
