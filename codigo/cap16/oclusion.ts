// Capítulo 16. Un modelo que aprende el atajo y cómo se le pilla tapando.
// Se ejecuta con: node oclusion.ts

type Caso = { barro: boolean; mordido: boolean };
type Foto = { puntos: number[]; mordido: boolean };
type Modelo = { pesos: number[]; base: number };

const ANCHO = 8;
const FRANJAS = [
  'cabeza', 'hombros', 'brazos', 'muñecas', 'piernas', 'zapatos',
];
const ALTO = FRANJAS.length * 2;

// Azar con semilla, para que a todo el mundo le salga lo mismo.
let semilla = 2101;
function azar(): number {
  semilla = (semilla * 48271) % 2147483647;
  return semilla / 2147483647;
}

// Una persona de 8 x 12 puntos: 0 es claro y 1 es oscuro.
function fotografiar({ barro, mordido }: Caso): Foto {
  const puntos: number[] = [];
  for (let y = 0; y < ALTO; y++) {
    for (let x = 0; x < ANCHO; x++) {
      const cuerpo = x >= 2 && x <= 5;
      const brazo = y >= 2 && y <= 7 && (x === 1 || x === 6);
      const zapato = y >= 10 && cuerpo;
      const herida = mordido && x === 6 && (y === 6 || y === 7);
      let tono = cuerpo || brazo ? 0.5 : 0.1;
      if (zapato) tono = barro ? 0.9 : 0.3;
      if (herida) tono = 0.9;
      puntos.push(tono + (azar() - 0.5) * 0.4);
    }
  }
  return { puntos, mordido };
}

const hacer = (n: number, barro: boolean, mordido: boolean) =>
  Array.from({ length: n }, () => fotografiar({ barro, mordido }));

// Un peso por punto; la suma se pasa a probabilidad (capítulo 3).
function probabilidad(m: Modelo, puntos: number[]): number {
  let suma = m.base;
  puntos.forEach((p, i) => (suma += p * m.pesos[i]));
  return 1 / (1 + Math.exp(-suma));
}

function entrenar(fotos: Foto[], vueltas = 300, paso = 0.05): Modelo {
  const m: Modelo = { pesos: Array(ANCHO * ALTO).fill(0), base: 0 };
  for (let v = 0; v < vueltas; v++) {
    for (const { puntos, mordido } of fotos) {
      const error = probabilidad(m, puntos) - Number(mordido);
      m.base -= paso * error;
      puntos.forEach((p, i) => (m.pesos[i] -= paso * error * p));
    }
  }
  return m;
}

const roja = (m: Modelo, puntos: number[]) => probabilidad(m, puntos) > 0.5;

const aciertos = (m: Modelo, fotos: Foto[]) =>
  fotos.filter((f) => roja(m, f.puntos) === f.mordido).length;

// El tono medio de cada punto: con eso se tapa.
const media = (fotos: Foto[]) =>
  fotos[0].puntos.map(
    (_, i) => fotos.reduce((s, f) => s + f.puntos[i], 0) / fotos.length,
  );

// Oclusión: se tapa una franja y se cuentan las luces que cambian.
function tapar(m: Modelo, fotos: Foto[], medio: number[]) {
  return FRANJAS.map((nombre, f) => {
    const cambian = fotos.filter(({ puntos }) => {
      const tapada = puntos.map((p, i) =>
        Math.floor(i / (ANCHO * 2)) === f ? medio[i] : p,
      );
      return roja(m, tapada) !== roja(m, puntos);
    }).length;
    return { nombre, cambian };
  });
}

// Las fotos del cuñado: todas de una de estas dos clases.
const patron = [...hacer(60, false, false), ...hacer(60, true, true)];
// Las de la puerta, de la que se ve en las fotos y de la que no.
const delMismoDia = [...hacer(100, false, false), ...hacer(100, true, true)];
const sanosConBarro = hacer(100, true, false);
const mordidosLimpios = hacer(100, false, true);

function informe(titulo: string, fotos: Foto[]) {
  const m = entrenar(fotos);
  console.log(`\n${titulo} (${fotos.length} fotos)`);
  console.log(`  como en las fotos: ${aciertos(m, delMismoDia)} de 200`);
  console.log(`  sanos con barro:   ${aciertos(m, sanosConBarro)} de 100`);
  console.log(`  mordidos limpios:  ${aciertos(m, mordidosLimpios)} de 100`);
  const puerta = [...delMismoDia, ...sanosConBarro, ...mordidosLimpios];
  for (const { nombre, cambian } of tapar(m, puerta, media(fotos))) {
    const luces = String(cambian).padStart(3);
    console.log(`  tapando ${nombre.padEnd(9)} cambian ${luces} de 400`);
  }
}

informe('El día del patrón', patron);
informe('Con las que faltaban', [
  ...patron, ...hacer(30, true, false), ...hacer(30, false, true),
]);
