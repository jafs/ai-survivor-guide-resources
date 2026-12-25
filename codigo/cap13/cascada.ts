// El pequeño delante y el grande cuando algo no cuadra.
//   node cascada.ts
// Las respuestas del pequeño son las que dio de verdad en prueba.ts, de un
// tirón y con borrador. El grande es de mentira: siempre acierta.
import { casos, DESTINOS } from './casos.ts';

type Preguntar = (aviso: string) => Promise<string>;

async function repartir(
  aviso: string, pequeno: Preguntar, grande: Preguntar,
) {
  // Primero la regla: esto no lo decide ningún modelo.
  if (/\b(gas|humo|fuego)\b/i.test(aviso)) return 'emergencias';
  const respuesta = await pequeno(aviso);
  const duda =
    !DESTINOS.includes(respuesta) || respuesta === 'preguntar';
  return duda ? grande(aviso) : respuesta;
}

const deUnTiron = [
  'fontanero', 'electricista', 'ascensores', 'cerrajero', 'administracion',
  'electricista', 'fontanero', 'fontanero', 'fontanero', 'preguntar',
];
const conBorrador = [
  'fontanero', 'electricista', 'ascensores', 'cerrajero', 'administracion',
  'electricista', 'fontanero', 'emergencias', 'fontanero', 'administracion',
];

const cual = (aviso: string) => casos.findIndex((c) => c.aviso === aviso);
let alGrande = 0;
const pequeno: Preguntar = async (aviso) => deUnTiron[cual(aviso)];
const grande: Preguntar = async (aviso) => {
  alGrande++;
  return casos[cual(aviso)].esperado;
};

let bien = 0;
for (const { aviso, esperado } of casos) {
  if ((await repartir(aviso, pequeno, grande)) === esperado) bien++;
}
console.log(`Cascada: ${bien} de ${casos.length},`, alGrande, 'al grande');

// Qué fallos del pequeño pilla cada señal por su cuenta.
const senales: Record<string, (i: number) => boolean> = {
  'no está en la lista': (i) => !DESTINOS.includes(deUnTiron[i]),
  'dice «preguntar»': (i) => deUnTiron[i] === 'preguntar',
  'no coincide consigo mismo': (i) => deUnTiron[i] !== conBorrador[i],
  'habla de gas, humo o fuego': (i) =>
    /\b(gas|humo|fuego)\b/i.test(casos[i].aviso),
};
const todos = casos.map((_, i) => i);
const fallos = todos.filter((i) => deUnTiron[i] !== casos[i].esperado);
for (const [nombre, salta] of Object.entries(senales)) {
  const suben = todos.filter(salta);
  const pillados = suben.filter((i) => fallos.includes(i));
  console.log(
    nombre.padEnd(28), 'suben', suben.length,
    '| fallos que pilla', pillados.length, 'de', fallos.length,
  );
}
