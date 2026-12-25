// Los recuentos del capítulo. Antes, en esta carpeta: npm install.
import { getEncoding } from 'js-tiktoken';

const codificador = getEncoding('o200k_base');

const trocear = (texto: string) =>
  codificador.encode(texto).map((id) => [codificador.decode([id]), id]);
const contar = (texto: string) => codificador.encode(texto).length;
const titulo = (texto: string) => console.log('\n' + texto);

titulo('Cortes');
for (const texto of [
  'La horda baja por la carretera.',
  'Vienen',
  'hola',
  'HOLA',
  'ferrocarril',
  '1234567',
  ' murciélago',
  ' Murphy',
])
  console.log(contar(texto), trocear(texto));

titulo('Mayúsculas y letras quitadas');
for (const texto of [
  'No hay infectados en la puerta norte',
  'NO HAY INFECTADOS EN LA PUERTA NORTE',
  'Han pasado once infectados por el camino del vivero',
  'Hn psdo onc infctds x l cmno dl vvro',
  'Queridos amigos',
  'por favor',
])
  console.log(contar(texto), texto);

titulo('El parte del vivero, por partes');
const parte = {
  saludo:
    'Queridos amigos de la cárcel: esperamos que al recibo de la presente ' +
    'os encontréis bien; nosotros, bien, gracias.',
  datos:
    ' Os contamos que esta mañana, a eso de las siete y cuarto, han pasado ' +
    'once infectados por el camino del vivero, hacia el silo, despacio y ' +
    'sin pararse.',
  relleno:
    ' El tiempo sigue malo, a Remedios le ha vuelto lo de la rodilla y ' +
    'este año las acelgas no valen nada.',
  despedida:
    ' Sin otro particular, y quedando a vuestra disposición, os manda un ' +
    'abrazo la gente del vivero. Cambio y corto.',
};
for (const [nombre, texto] of Object.entries(parte))
  console.log(nombre, contar(texto));
const entero = Object.values(parte).join('');
const recortado =
  'Vivero, 7:15. Once infectados por el camino, hacia el silo.';
console.log('entero', contar(entero), '- recortado', contar(recortado));

titulo('Lo que cuesta, en tokens leídos (escribir vale por cinco)');
const casos = [
  {
    pregunta: '¿Qué dice este parte?',
    texto: entero,
    respuesta:
      '¡Claro! He leído el parte con atención. Los amigos del vivero os ' +
      'mandan un saludo muy cariñoso y se encuentran bien. Esta mañana, ' +
      'sobre las 7:15, vieron pasar a once infectados por el camino del ' +
      'vivero en dirección al silo; iban despacio y no se detuvieron. ' +
      'También comentan que el tiempo sigue siendo malo, que Remedios ' +
      'tiene molestias en la rodilla y que la cosecha de acelgas no ha ' +
      'sido buena. ¿Queréis que os prepare una respuesta?',
  },
  {
    pregunta: 'Responde solo con la hora y hacia dónde van.',
    texto: recortado,
    respuesta: '7:15, hacia el silo.',
  },
];
// Las cuatro combinaciones: qué se le da a leer y qué se le pide.
for (const { texto } of casos)
  for (const { pregunta, respuesta } of casos) {
    const entrada = contar(texto) + contar(pregunta);
    const salida = contar(respuesta);
    const coste = entrada + salida * 5;
    console.log(texto.slice(0, 15), '-', pregunta, { entrada, salida, coste });
  }

titulo('Los cuatro minutos del molino y los veinte segundos del jueves');
const leePorSegundo = 50;
const escribePorSegundo = 5;
const segundos = (entrada: number, salida: number) =>
  entrada / leePorSegundo + salida / escribePorSegundo;
const respuestaDelJueves =
  'De los doce partes, tres hablan de una horda.\nLos tres la sitúan al ' +
  'norte. ¿Queréis que os prepare\nun resumen de los demás?';
console.log('molino:', segundos(1450, 1000), 'segundos');
console.log(
  'jueves:', contar(respuestaDelJueves), 'tokens escritos,',
  segundos(650, contar(respuestaDelJueves)), 'segundos',
);

titulo('Formatos');
const turnos = [
  { nombre: 'Julia', puesto: 'puerta norte', hora: '22:00' },
  { nombre: 'Murphy', puesto: 'torre este', hora: '00:00' },
  { nombre: 'Joseph', puesto: 'torre norte', hora: '02:00' },
];
const filas = turnos.map((t) => Object.values(t));
const columnas = Object.keys(turnos[0]);
const enTabla = (f: string[]) => `| ${f.join(' | ')} |`;
console.log({
  jsonSangrado: contar(JSON.stringify(turnos, null, 2)),
  jsonSeguido: contar(JSON.stringify(turnos)),
  tablaMarkdown: contar(
    [columnas, columnas.map(() => '---'), ...filas].map(enTabla).join('\n'),
  ),
  csv: contar([columnas, ...filas].map((f) => f.join(',')).join('\n')),
});
