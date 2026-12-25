// Seis timbres que en una demostración parecen iguales, y los casos que
// los distinguen. Es la base de la práctica «timbre» del laboratorio.
import { crearTimbre as antes, type Lectura } from './antes.ts';
import { crearTimbre as bueno } from './timbre.ts';

type Timbre = (l: Lectura) => { suena: boolean; letrero: string };
const letreroDe = antes(); // El letrero es el mismo en todos.

// Guarda solo el último timbrazo, y no se entera de que se han ido.
function ultimoTimbrazo(): Timbre {
  let ultimo = { letrero: '', segundo: -Infinity };
  return (l) => {
    const { letrero } = letreroDe(l);
    const cambia = letrero !== ultimo.letrero;
    const haceUnMinuto = l.segundo - ultimo.segundo >= 60;
    const suena = letrero !== 'Despejado' && (cambia || haceUnMinuto);
    if (suena) ultimo = { letrero, segundo: l.segundo };
    return { suena, letrero };
  };
}

// Suena al cambiar el letrero y no vuelve a avisar nunca.
function soloSiCambia(): Timbre {
  let anterior = 'Despejado';
  return (l) => {
    const { letrero } = letreroDe(l);
    const suena = letrero !== 'Despejado' && letrero !== anterior;
    anterior = letrero;
    return { suena, letrero };
  };
}

// Un timbrazo por minuto, llegue quien llegue.
function soloElReloj(): Timbre {
  let sonado = -Infinity;
  return (l) => {
    const { letrero } = letreroDe(l);
    const suena = letrero !== 'Despejado' && l.segundo - sonado >= 60;
    if (suena) sonado = l.segundo;
    return { suena, letrero };
  };
}

// Hace bien lo del minuto, pero solo mira la cámara.
function soloCamara(): Timbre {
  const timbre = bueno();
  return (l) => {
    const { suena } = timbre({ ...l, ruido: false, valla: 0 });
    return { suena, letrero: letreroDe(l).letrero };
  };
}

const candidatos = {
  antes, ultimoTimbrazo, soloSiCambia, soloElReloj, soloCamara, bueno,
};

const nadie = { camara: '', ruido: false, valla: 0 };
const uno = { camara: 'infectado', ruido: false, valla: 1 };
const dos = { ...uno, valla: 2 };
const ruido = { ...nadie, ruido: true };
type Caso = [string, [number, typeof nadie][], number[]];
const casos: Caso[] = [
  ['demostración', [[0, nadie], [5, uno]], [5]],
  ['sigue ahí 30 s', [[0, uno], [5, uno], [30, uno]], [0]],
  ['sigue ahí 60 s', [[0, uno], [60, uno]], [0, 60]],
  ['llega otro', [[0, uno], [5, dos]], [0, 5]],
  ['se va y hay uno', [[0, uno], [10, nadie], [20, uno]], [0, 20]],
  ['a oscuras', [[0, ruido]], [0]],
];

const pasa = (crear: () => Timbre, [, noche, esperado]: Caso) => {
  const timbre = crear();
  const real = noche
    .filter(([segundo, lee]) => timbre({ segundo, ...lee }).suena)
    .map(([segundo]) => segundo);
  return real.join() === esperado.join();
};

console.log('caso'.padEnd(18), Object.keys(candidatos).join('  '));
for (const caso of casos) {
  const fila = Object.entries(candidatos).map(([nombre, crear]) =>
    (pasa(crear, caso) ? 'pasa' : 'FALLA').padEnd(nombre.length));
  console.log(caso[0].padEnd(18), fila.join('  '));
}

// El conjunto de casos más pequeño que solo deja en pie al bueno.
let mejor: Caso[][] = [];
for (let mascara = 1; mascara < 2 ** casos.length; mascara++) {
  const elegidos = casos.filter((_, i) => mascara & (1 << i));
  const quedan = Object.entries(candidatos)
    .filter(([, crear]) => elegidos.every((c) => pasa(crear, c)));
  if (quedan.length > 1) continue;
  if (!mejor.length || elegidos.length < mejor[0].length) mejor = [elegidos];
  else if (elegidos.length === mejor[0].length) mejor.push(elegidos);
}
for (const m of mejor) {
  console.log(`Bastan ${m.length}:`, m.map(([n]) => n).join(', '));
}

// Un infectado plantado tres horas, con una lectura cada cinco segundos.
const contar = (crear: () => Timbre, camara: (i: number) => string) => {
  const timbre = crear();
  let timbrazos = 0;
  for (let i = 0; i < (3 * 3600) / 5; i++) {
    const l = { segundo: i * 5, camara: camara(i), ruido: false, valla: 1 };
    if (timbre(l).suena) timbrazos++;
  }
  return timbrazos;
};
const quieto = () => 'infectado';
const dudosa = (i: number) => (i % 2 ? 'persona' : 'infectado');
console.log('Tres horas quieto, antes:', contar(antes, quieto));
console.log('Tres horas quieto, ahora:', contar(bueno, quieto));
console.log('Con la cámara dudando:', contar(bueno, dudosa));
