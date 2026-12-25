// Quién entra por la puerta norte: unas fichas, una neurona que les pone
// nota y la matriz de confusión. Las fichas son inventadas; la cuenta, no.
export type Ficha = {
  fiebre: number; tropiezos: number; infectado: boolean;
};
export type Nota = { nota: number; infectado: boolean };

// Azar con semilla, para que salga siempre lo mismo.
function azar(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Campana de Gauss con la media y la anchura que se le pidan.
const campana = (r: () => number, media: number, ancho: number) =>
  media + ancho *
    Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

export function fichas(cuantas: number, semilla: number): Ficha[] {
  const r = azar(semilla);
  return Array.from({ length: cuantas }, (_, i) => {
    const infectado = i % 10 === 0; // Uno de cada diez.
    const raro = r() < 0.2; // Sanos con gripe y mordidos de hace nada.
    const [grados, pasos] = infectado
      ? raro ? [37.3, 2] : [38.6, 5]
      : raro ? [38.0, 2] : [36.7, 1];
    return {
      fiebre: Math.round(campana(r, grados, 0.5) * 10) / 10,
      tropiezos: Math.max(0, Math.round(campana(r, pasos, 1.3))),
      infectado,
    };
  });
}

const sigmoide = (z: number) => 1 / (1 + Math.exp(-z));

// Una neurona con dos entradas, entrenada por descenso de gradiente.
export function entrenar(datos: Ficha[], vueltas = 5000, tasa = 0.5) {
  let pesoFiebre = 0, pesoTropiezos = 0, sesgo = 0;
  const nota = (f: Ficha) => sigmoide(
    pesoFiebre * (f.fiebre - 37) + pesoTropiezos * f.tropiezos / 5 + sesgo,
  );
  for (let vuelta = 0; vuelta < vueltas; vuelta++) {
    let aFiebre = 0, aTropiezos = 0, aSesgo = 0;
    for (const f of datos) {
      const error = nota(f) - (f.infectado ? 1 : 0);
      aFiebre += error * (f.fiebre - 37);
      aTropiezos += error * f.tropiezos / 5;
      aSesgo += error;
    }
    pesoFiebre -= tasa * aFiebre / datos.length;
    pesoTropiezos -= tasa * aTropiezos / datos.length;
    sesgo -= tasa * aSesgo / datos.length;
  }
  return nota;
}

// Las cuatro casillas, según el umbral a partir del que no se abre.
export function matriz(notas: Nota[], umbral: number) {
  const m = { detenidos: 0, colados: 0, helados: 0, dentro: 0 };
  for (const { nota, infectado } of notas) {
    if (nota > umbral) infectado ? m.detenidos++ : m.helados++;
    else infectado ? m.colados++ : m.dentro++;
  }
  return m;
}

// Aprende con mil fichas y pone nota a quinientas que no ha visto.
const poner = entrenar(fichas(1000, 4));
export const notas: Nota[] = fichas(500, 15).map((f) => ({
  nota: poner(f), infectado: f.infectado,
}));
