// Capítulo 22. Un coordinador, sus trabajadores y un crítico, sin modelo.
// Mide cuántos datos de un encargo se pierden según cómo se reparta.
//
//   node equipo.ts          (Node 24, sin compilar)
//   node equipo.ts 0.02     (con otra probabilidad de olvido)

type Nota = string[];

const encargo: Nota = [
  'Somos cuarenta y dos.',
  'Cenamos a las nueve.',
  'La niña de la mesa seis es alérgica a los frutos secos.',
  'Tres personas no comen carne.',
  'El horno solo admite dos bandejas.',
  'No se puede gastar más de novecientos euros.',
  'La vajilla se recoge antes del jueves.',
  'En la puerta no se puede aparcar.',
  'Una abuela no puede subir escaleras.',
  'A las doce hay que dejar el local vacío.',
];

const OLVIDO = Number(process.argv[2] ?? 0.05); // Inventado: cámbialo.
const VISTA = 0.8; // De cada diez faltas, el crítico ve ocho.
const VECES = 10_000;

// Azar con semilla, para que salga siempre lo mismo (mulberry32).
let semilla = 22;
function azar(): number {
  semilla = (semilla + 0x6d2b79f5) | 0;
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

let palabras = 0; // Todo lo que se lee y se escribe: lo que se paga.
const contar = (nota: Nota) =>
  nota.length ? nota.join(' ').split(' ').length : 0;

const todo = (_dato: string) => true;

// Un trabajador de mentira: lee una nota y escribe la suya.
// Con un modelo de verdad, la llamada iría aquí dentro.
function pasar(lee: Nota, leToca = todo, olvido = OLVIDO): Nota {
  const escribe = lee.filter((d) => leToca(d) && azar() > olvido);
  palabras += contar(lee) + contar(escribe);
  return escribe;
}

const unoSolo = () => pasar(encargo);

function cadena(): Nota {
  let nota = encargo;
  for (let i = 0; i < 4; i++) nota = pasar(nota);
  return nota;
}

// Igual, pero cada uno lleva grapado el encargo original.
function cadenaGrapada(): Nota {
  let nota = encargo;
  for (let i = 0; i < 4; i++) {
    palabras += contar(nota);
    nota = pasar(encargo);
  }
  return nota;
}

function coordinador(): Nota {
  const orden = pasar(encargo);
  const partes = [0, 1, 2, 3].map((quien) =>
    pasar(orden, (d) => encargo.indexOf(d) % 4 === quien),
  );
  return pasar(partes.flat());
}

// El crítico compara con el encargo y añade lo que falta, sin
// volver a escribir lo demás. Dos rondas como mucho.
function revisar(nota: Nota): Nota {
  for (let ronda = 0; ronda < 2; ronda++) {
    const faltan = encargo.filter(
      (d) => !nota.includes(d) && azar() < VISTA,
    );
    palabras += contar(encargo) + contar(nota) + contar(faltan);
    if (faltan.length === 0) break;
    nota = [...nota, ...faltan];
  }
  return nota;
}

function medir(nombre: string, reparto: () => Nota) {
  let perdidos = 0;
  let enteros = 0;
  palabras = 0;
  for (let i = 0; i < VECES; i++) {
    const faltan = encargo.length - reparto().length;
    perdidos += faltan;
    if (faltan === 0) enteros++;
  }
  console.log(
    nombre.padEnd(28),
    (perdidos / VECES).toFixed(2).padStart(6),
    `${Math.round((enteros * 100) / VECES)} %`.padStart(7),
    String(Math.round(palabras / VECES)).padStart(8),
  );
}

console.log('Reparto'.padEnd(28), 'faltan', 'enteros', 'palabras');
medir('Uno solo', unoSolo);
medir('Cadena de cuatro', cadena);
medir('Cadena con el original', cadenaGrapada);
medir('Coordinador y cuatro', coordinador);
medir('Coordinador y crítico', () => revisar(coordinador()));
medir('Uno solo y crítico', () => revisar(unoSolo()));

// Una cadena suelta, para ver dónde se cae cada dato.
console.log('\nUna cadena cualquiera:');
let nota = encargo;
for (let i = 1; i <= 4; i++) {
  const sale = pasar(nota);
  const caidos = nota.filter((d) => !sale.includes(d));
  console.log(`  traspaso ${i}: quedan ${sale.length}.`, ...caidos);
  nota = sale;
}
