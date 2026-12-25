// Rehace las cuentas de un estudio con los números que publica.
// Shen y Tamkin (2026), https://arxiv.org/abs/2601.20245
// Se ejecuta con: node estudio.ts

const porGrupo = 26; // Personas en cada grupo.
const diferencia = 4.15; // Puntos de menos con asistente, sobre 27.
const d = 0.738; // La misma diferencia, en desviaciones.

const desviacion = diferencia / d; // Lo que varía una nota de otra.
const margen = 2.01 * desviacion * Math.sqrt(2 / porGrupo);

// ¿Y si el asistente no hiciera nada? Dos grupos de la misma bolsa.
function azar() {
  const radio = Math.sqrt(-2 * Math.log(1 - Math.random()));
  return radio * Math.cos(2 * Math.PI * Math.random());
}

function grupo() {
  const notas = Array.from({ length: porGrupo }, azar);
  const media = notas.reduce((a, b) => a + b) / porGrupo;
  const suma = notas.reduce((a, x) => a + (x - media) ** 2, 0);
  return { media, varianza: suma / (porGrupo - 1) };
}

let casualidades = 0;
const intentos = 100_000;
for (let i = 0; i < intentos; i++) {
  const [a, b] = [grupo(), grupo()];
  const comun = Math.sqrt((a.varianza + b.varianza) / 2);
  if (Math.abs(a.media - b.media) / comun >= d) casualidades++;
}

const es = (x: number) => x.toFixed(1).replace('.', ',');
const pct = (puntos: number) => es((100 * puntos) / 27);

console.log(`Diferencia: ${pct(diferencia)} % del examen`);
console.log(`Horquilla: de ${es(diferencia - margen)} a`,
  `${es(diferencia + margen)} puntos de 27`);
console.log(`En porcentaje: del ${pct(diferencia - margen)} al`,
  `${pct(diferencia + margen)} %`);
console.log(`Por casualidad: ${es((100 * casualidades) / intentos)} %`);
