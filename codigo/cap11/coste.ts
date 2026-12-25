// Cuánto se lee en una guardia según lo que se haga con lo viejo.
//   node coste.ts
const FIJO = 200;      // Instrucciones del programa.
const MURPHY = 130;    // Unas 90 palabras.
const LAIA = 170;      // Unas 120 palabras.
const TOPE = 8192 - 400; // Se dejan 400 para la respuesta.
const RESUMEN = 300;

type Cuenta = { leido: number; repetido: number; resumenes: number };

// Cada mensaje es [identificador, tokens]. Lo que coincide desde el principio
// con lo que se mandó la vez anterior se puede reaprovechar.
type Trozo = [string, number];
const suma = (t: Trozo[]) => t.reduce((s, [, n]) => s + n, 0);

function simular(vueltas: number, politica: string): Cuenta {
  let charla: Trozo[] = [];
  let resumen: Trozo[] = [];
  let anterior: Trozo[] = [];
  let leido = 0, repetido = 0, resumenes = 0;
  for (let v = 0; v < vueltas; v++) {
    charla.push([`m${v}`, MURPHY]);
    const total = () => FIJO + suma(resumen) + suma(charla);
    if (politica === 'cortar') while (total() > TOPE) charla.splice(0, 2);
    if (politica === 'resumir' && total() > TOPE) {
      // Para resumir también hay que leer, y se cuenta.
      leido += suma(resumen);
      while (total() > TOPE / 2) leido += suma(charla.splice(0, 2));
      resumenes++;
      resumen = [[`r${v}`, RESUMEN]];
    }
    const ahora: Trozo[] = [['fijo', FIJO], ...resumen, ...charla];
    let i = 0;
    while (i < anterior.length && anterior[i][0] === ahora[i]?.[0]) i++;
    repetido += suma(ahora.slice(0, i));
    leido += suma(ahora);
    charla.push([`l${v}`, LAIA]);
    anterior = [...ahora, [`l${v}`, LAIA]];
  }
  return { leido, repetido, resumenes };
}

// Lo repetido se cobra a una décima parte, que es un descuento habitual.
const aPrecio = (c: Cuenta) =>
  Math.round(c.leido - c.repetido + c.repetido * 0.1);

const ver = (nombre: string, c: Cuenta) =>
  console.log(nombre.padEnd(22), 'leídos', c.leido.toLocaleString('es'),
    '| principio igual', Math.round((100 * c.repetido) / c.leido) + ' %',
    '| nuevos', (c.leido - c.repetido).toLocaleString('es'),
    '| con descuento', aPrecio(c).toLocaleString('es'),
    '| resúmenes', c.resumenes);

console.log('Toda la guardia:', 106 * (MURPHY + LAIA), 'tokens de charla');
console.log('Caben', Math.floor((TOPE - FIJO) / 300), 'vueltas');
for (const v of [1, 10, 25]) ver(`${v} vueltas`, simular(v, 'todo'));
for (const p of ['todo', 'cortar', 'resumir']) ver(p, simular(106, p));
