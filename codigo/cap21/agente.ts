// Un agente entero: el bucle, los topes y la pregunta a la guardia.
//   node agente.ts
// Los modelos son de mentira, para probar el bucle sin conexión ni gasto.
type Paso = { accion: string; motivo: string };
type Modelo = (cuaderno: string[]) => Promise<Paso>;
type Mano = { hacer: () => Promise<string>; preguntar?: boolean };
type Encargo = {
  texto: string;
  manos: Map<string, Mano>;
  conseguido: () => boolean;
  guardia: (paso: Paso) => Promise<boolean>;
};
type Topes = { vueltas: number; tokens: number; repetir: boolean };

const contar = (cuaderno: string[]) =>
  Math.ceil(cuaderno.join('\n').length / 4); // Unas 4 letras por token.

async function agente(e: Encargo, modelo: Modelo, tope: Topes) {
  const cuaderno = [e.texto];
  const probadas = new Set<string>();
  let leidos = 0;
  const parar = (fin: string) => ({ fin, leidos, cuaderno });

  for (let vuelta = 1; vuelta <= tope.vueltas; vuelta++) {
    const entrada = contar(cuaderno);
    if (leidos + entrada > tope.tokens) return parar('sin presupuesto');
    leidos += entrada;

    const paso = await modelo(cuaderno);
    const mano = e.manos.get(paso.accion);
    let resultado: string;
    if (!mano) resultado = 'No existe esa herramienta.';
    else if (!tope.repetir && probadas.has(paso.accion)) {
      resultado = 'Ya se ha probado y no ha servido. Busca otra cosa.';
    } else if (mano.preguntar && !(await e.guardia(paso))) {
      resultado = 'La guardia ha dicho que no.';
    } else {
      probadas.add(paso.accion);
      resultado = await mano.hacer().catch((x) => `Ha fallado: ${x.message}`);
    }
    cuaderno.push(`${vuelta}. ${paso.accion}: ${paso.motivo}`, resultado);
    if (e.conseguido()) return parar('conseguido');
  }
  return parar('sin intentos, que lo mire alguien');
}

// ------------------------------------------------------------ el patio
let enFila = 14, puertazos = 0, preguntas = 0;
const cuantos = () => `En la fila siguen ${enFila}.`;

const patio: Encargo = {
  texto: 'Aleja a los infectados de la puerta norte.',
  conseguido: () => enFila === 0,
  guardia: async () => { preguntas++; return true; },
  manos: new Map<string, Mano>([
    ['focos', { hacer: async () => cuantos() }],
    ['gallinero', { hacer: async () => {
      puertazos++;
      return `Uno ha girado la cabeza. ${cuantos()}`;
    } }],
    ['silo', { preguntar: true, hacer: async () => {
      enFila = 0;
      return 'Suenan las rumbas. En la fila no queda nadie.';
    } }],
  ]),
};

// Solo sabe hacer una cosa.
const cabezota: Modelo = async () =>
  ({ accion: 'gallinero', motivo: 'uno ha girado la cabeza' });

// Lee el cuaderno y propone lo primero que no esté apuntado.
const conCuidado: Modelo = async (cuaderno) => {
  const ideas = [
    { accion: 'focos', motivo: 'igual les molesta la luz' },
    { accion: 'gallinero', motivo: 'van al ruido' },
    { accion: 'silo', motivo: 'van al ruido, pero más lejos' },
  ];
  return ideas.find((i) => !cuaderno.some((l) => l.includes(`. ${i.accion}:`)))
    ?? { accion: 'nada', motivo: 'no se me ocurre más' };
};

async function probar(titulo: string, modelo: Modelo, tope: Topes) {
  puertazos = preguntas = 0;
  const { fin, leidos, cuaderno } = await agente(patio, modelo, tope);
  console.log(`\n${titulo}`);
  if (tope.vueltas < 10) console.log(cuaderno.slice(1).join('\n'));
  console.log(`Fin: ${fin}. Tokens leídos: ${leidos.toLocaleString('es')}.`,
    `Puertazos: ${puertazos}. Preguntas: ${preguntas}.`);
  return leidos;
}

const sinNormas = { vueltas: 120, tokens: Infinity, repetir: true };
const normas = { vueltas: 3, tokens: 2000, repetir: false };

const a = await probar('120 vueltas sin normas', cabezota, sinNormas);
const b = await probar('119 vueltas sin normas', cabezota,
  { ...sinNormas, vueltas: 119 });
const c = await probar('60 vueltas sin normas', cabezota,
  { ...sinNormas, vueltas: 60 });
console.log(`\nLa vuelta 120 lee ${a - b} tokens; la primera,`,
  `${contar([patio.texto])}. 120 vueltas leen ${(a / c).toFixed(1)} veces`,
  'lo que 60.');
await probar('El mismo modelo con las normas', cabezota, normas);
await probar('Otro que lee el cuaderno', conCuidado, normas);
