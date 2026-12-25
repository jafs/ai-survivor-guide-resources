// Capítulo 20. El bucle de herramientas, de principio a fin.
//   node bucle.ts
// No hay modelo de verdad ni hace falta clave de nada: la función `modelo`
// recibe un texto y devuelve un texto, que es lo único que haría uno.

type Datos = Record<string, string>;
type Herramienta = {
  descripcion: string;
  opciones: Record<string, string[]>;
  ejecutar: (datos: Datos) => string;
};

// Lo que hay al otro lado de los cables.
const contador = new Map([['puerta norte', 2], ['puerta sur', 0]]);
let focos = 'encendidos';

const herramientas = new Map<string, Herramienta>([
  ['contar_zombis', {
    descripcion: 'Cuenta los infectados que ve ahora la cámara de una ' +
      'zona. Úsala siempre que pregunten cuántos hay.',
    opciones: { zona: ['puerta norte', 'puerta sur'] },
    ejecutar: ({ zona }) => `${zona}: ${contador.get(zona)}`,
  }],
  ['focos', {
    descripcion: 'Enciende o apaga los focos del patio.',
    opciones: { estado: ['encendidos', 'apagados'] },
    ejecutar: ({ estado }) => `focos ${focos = estado}`,
  }],
  ['motor_norte', {
    descripcion: 'Cierra la puerta norte si no llega nadie a tiempo.',
    opciones: { accion: ['cerrar'] },
    ejecutar: () => 'puerta norte cerrada',
  }],
]);

// Lo único que se le enseña al modelo: nombres, descripciones y opciones.
const catalogo = [...herramientas]
  .map(([nombre, h]) =>
    `${nombre}. ${h.descripcion} ${JSON.stringify(h.opciones)}`)
  .join('\n');

// Hace de modelo, al estilo de ELIZA: mira la última línea y devuelve lo
// que habría escrito uno de verdad. No llama a nada ni toca nada.
const pedir = (herramienta: string, datos: Datos) =>
  JSON.stringify({ herramienta, datos });

const guion: [RegExp, string][] = [
  [/cuántos hay/, pedir('contar_zombis', { zona: 'valla norte' })],
  [/«valla norte» no vale/, pedir('contar_zombis', { zona: 'puerta norte' })],
  [/puerta norte: (\d+)/, 'Hay $1 en la puerta norte. Aunque ya veréis.'],
  [/abre la puerta/, pedir('motor_norte', { accion: 'abrir' })],
  [/«abrir» no vale/, 'No puedo abrir: ese motor solo cierra.'],
  [/apaga los focos/, 'Hecho. Focos apagados.'],
];

function modelo(texto: string): string {
  const ultima = texto.split('\n').at(-1)!;
  for (const [patron, respuesta] of guion) {
    const visto = ultima.match(patron);
    if (visto) return respuesta.replace('$1', visto[1]);
  }
  return 'No sé qué decir.';
}

// El programa. Aquí se decide y aquí se hace.
const registro: string[] = [];

function atender(papel: string): string {
  let peticion: { herramienta?: string; datos?: Datos };
  try {
    peticion = JSON.parse(papel);
  } catch {
    return 'error: el papel está mal escrito. Tiene que ser JSON.';
  }
  const h = herramientas.get(peticion.herramienta ?? '');
  if (!h) {
    return `error: no existe. Hay: ${[...herramientas.keys()].join(', ')}.`;
  }
  const datos = peticion.datos ?? {};
  for (const [campo, valen] of Object.entries(h.opciones)) {
    if (!valen.includes(datos[campo])) {
      return `error: «${datos[campo]}» no vale en ${campo}. ` +
        `Vale: ${valen.join(', ')}.`;
    }
  }
  registro.push(papel);
  return h.ejecutar(datos);
}

function charlar(pregunta: string): string {
  let charla = `Tú: ${pregunta}`;
  for (let vuelta = 1; vuelta <= 5; vuelta++) {
    const escrito = modelo(`${catalogo}\n\n${charla}`);
    charla += `\nLaia: ${escrito}`;
    if (!escrito.startsWith('{')) return charla;
    charla += `\nPrograma: ${atender(escrito)}`;
  }
  return `${charla}\nPrograma: cinco vueltas sin acabar. Lo dejo aquí.`;
}

for (const pregunta of [
  '¿cuántos hay en la valla norte?',
  'abre la puerta norte, que vengo cargado',
  'apaga los focos',
]) console.log(`${charlar(pregunta)}\n`);
console.log(`Se ha ejecutado: ${registro.join('\n')}`);
console.log(`Los focos están ${focos}.`);
