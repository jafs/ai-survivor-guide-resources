// Comprueba el acertijo del faro con mechas que arden a trompicones.
// Una mecha son cien trozos igual de largos. Cada uno tarda lo suyo y
// entre todos suman sesenta minutos.
type Mecha = number[];

let semilla = 10;
const azar = () =>
  (semilla = (semilla * 16807) % 2147483647) / 2147483647;

function mecha(): Mecha {
  const trozos = Array.from({ length: 100 }, () => azar() ** 6);
  const suma = trozos.reduce((a, b) => a + b, 0);
  return trozos.map((t) => (t * 60) / suma);
}

// Enciende la punta izquierda en el minuto cero y la derecha en el
// minuto `segunda`. Devuelve cuándo se acaba la mecha.
function arder(m: Mecha, segunda: number): number {
  const resto = [...m];
  let izq = 0, der = resto.length - 1, t = 0;
  while (izq <= der) {
    const dos = t >= segunda - 1e-9;
    // El último trozo, si arde por las dos puntas, dura la mitad.
    let paso = izq === der && dos ? resto[izq] / 2
      : dos ? Math.min(resto[izq], resto[der]) : resto[izq];
    if (!dos) paso = Math.min(paso, segunda - t);
    if (izq === der && dos) return t + paso;
    resto[izq] -= paso;
    if (dos) resto[der] -= paso;
    t += paso;
    if (resto[izq] <= 1e-9) izq++;
    if (izq <= der && resto[der] <= 1e-9) der--;
  }
  return t;
}

// La primera respuesta de Laia: esperar a que quede un cuarto.
const aOjo = (m: Mecha) => m.slice(0, 75).reduce((a, b) => a + b, 0);

const conMechas: number[] = [], conVista: number[] = [];
for (let i = 0; i < 1000; i++) {
  const mediaHora = arder(mecha(), 0);
  conMechas.push(arder(mecha(), mediaHora));
  conVista.push(aOjo(mecha()));
}
const rango = (v: number[]) =>
  `de ${Math.min(...v).toFixed(1)} a ${Math.max(...v).toFixed(1)} min`;
console.log('Encendiendo por las puntas:', rango(conMechas));
console.log('Tres cuartas partes a ojo:', rango(conVista));
