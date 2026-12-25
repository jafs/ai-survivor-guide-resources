// El mismo juguete que ruido.ts con dibujos de 24 x 16 casillas. El álbum son
// patios con un muro (de 3 a 9 de alto), un sol, una torre y una persona.
// Se ejecuta con: node patio.ts
// El diagrama del capítulo usa «generar» para pintar los pasos de verdad.

export const ANCHO = 24;
export const ALTO = 16;
export type Dibujo = number[]; // De 0 (blanco) a 1 (tinta), fila a fila.

export function patio(
  muro: number, sol: number, torre: number, persona: number,
) {
  const d: Dibujo = new Array(ANCHO * ALTO).fill(0);
  const pinta = (x: number, y: number, w: number, h: number, tinta: number) => {
    for (let j = y; j < y + h; j++) {
      for (let i = x; i < x + w; i++) {
        if (i >= 0 && i < ANCHO && j >= 0 && j < ALTO) d[j * ANCHO + i] = tinta;
      }
    }
  };
  const suelo = 13;
  pinta(sol, 1, 3, 3, 0.55);
  pinta(0, suelo - muro, ANCHO, muro, 0.3);
  pinta(torre, suelo - muro - 2, 4, muro + 2, 0.55);
  pinta(0, suelo, ANCHO, 3, 0.12);
  pinta(persona, suelo - 2, 2, 2, 1); // Cabeza.
  pinta(persona - 1, suelo, 4, 2, 1); // Hombros.
  return d;
}

export const album: Dibujo[] = [];
for (let muro = 3; muro <= 9; muro++) {
  for (const sol of [1, 6, 11, 16, 20]) {
    for (const torre of [0, 20]) {
      for (let persona = 5; persona <= 17; persona++) {
        album.push(patio(muro, sol, torre, persona));
      }
    }
  }
}

// La media de los dibujos del álbum, contando más los que mejor encajan.
function limpiar(x: Dibujo, ruido: number, dibujos: Dibujo[]) {
  const lejos = dibujos.map((foto) => {
    let suma = 0;
    for (let i = 0; i < x.length; i++) suma += (x[i] - foto[i]) ** 2;
    return suma / (2 * ruido ** 2);
  });
  const minimo = Math.min(...lejos);
  const limpio: Dibujo = new Array(x.length).fill(0);
  let total = 0;
  dibujos.forEach((foto, k) => {
    const peso = Math.exp(minimo - lejos[k]);
    if (peso < 1e-9) return;
    total += peso;
    for (let i = 0; i < x.length; i++) limpio[i] += peso * foto[i];
  });
  return limpio.map((v) => v / total);
}

function dado(semilla: number) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export type Paso = { ruido: number; lleva: Dibujo; cree: Dibujo };
type Mandos = {
  semilla: number;
  pasos?: number;
  mucho?: number; // Ruido del principio. Con una foto delante, es la fuerza.
  foto?: Dibujo; // Imagen a imagen: se empieza por aquí en vez de por cero.
  zona?: (x: number, y: number) => boolean; // Lo de fuera no se toca.
  dibujos?: Dibujo[];
};

export function generar(m: Mandos) {
  const { semilla, pasos = 20, mucho = 20, foto, zona, dibujos = album } = m;
  const poco = 0.05;
  const azar = dado(semilla);
  const nieve = Array.from({ length: ANCHO * ALTO }, () =>
    Math.sqrt(-2 * Math.log(1 - azar())) * Math.cos(2 * Math.PI * azar()));
  let x: Dibujo = nieve.map((n, k) => (foto?.[k] ?? 0) + mucho * n);
  const camino: Paso[] = [];
  for (let i = 0; i < pasos; i++) {
    const ruido = mucho * (poco / mucho) ** (i / Math.max(1, pasos - 1));
    const siguiente = i === pasos - 1
      ? 0 : mucho * (poco / mucho) ** ((i + 1) / (pasos - 1));
    const cree = limpiar(x, ruido, dibujos);
    camino.push({ ruido, lleva: x, cree });
    x = x.map((v, k) => cree[k] + (siguiente / ruido) * (v - cree[k]));
    if (foto && zona) {
      x = x.map((v, k) => (zona(k % ANCHO, Math.floor(k / ANCHO))
        ? v : foto[k] + siguiente * nieve[k]));
    }
  }
  return { final: x, camino };
}

const LETRAS = ' .:-=+*#%@';
export const texto = (d: Dibujo) => Array.from({ length: ALTO }, (_, j) =>
  d.slice(j * ANCHO, (j + 1) * ANCHO)
    .map((v) => LETRAS[Math.max(0, Math.min(9, Math.round(v * 9)))].repeat(2))
    .join('')).join('\n');

if (import.meta.main) {
  const { final, camino } = generar({ semilla: Number(process.argv[2] ?? 1) });
  console.log(album.length, 'dibujos en el álbum');
  camino.forEach((p, i) => {
    const contraste = Math.max(...p.cree) - Math.min(...p.cree);
    console.log(`paso ${i + 1}, ruido ${p.ruido.toFixed(2)}, contraste de lo`
      + ` que cree ${contraste.toFixed(2)}`);
    if ([0, 7, 9, 11].includes(i)) console.log(texto(p.cree));
  });
  console.log(texto(final));
}
