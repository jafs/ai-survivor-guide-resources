// Un servicio pequeño alrededor de un modelo que a veces no contesta.
//   node servicio.ts
//   node servicio.ts sin-cache
// El modelo es de mentira (busca palabras) y falla con una semilla fija,
// para que salga siempre lo mismo y no cueste nada.
type Modelo = (aviso: string, corte: AbortSignal) => Promise<string>;
type Salida = { para: string; via: string };

const VERSION = 'modelo-3, instrucciones-7';
const VALIDAS = ['electricista', 'fontanero', 'ascensorista', 'no lo sé'];
const TOPE = 700; // Llamadas al mes. Una más y contesta una persona.
const LIMITE = 40; // Milisegundos. En la vida real serían segundos.
const ESPERA = 2;

const cache = new Map<string, string>();
let llamadas = 0;

const dormir = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function preguntar(aviso: string, modelo: Modelo) {
  for (let intento = 0; intento < 3; intento++) {
    if (llamadas >= TOPE) return undefined;
    llamadas++;
    try {
      const dice = await modelo(aviso, AbortSignal.timeout(LIMITE));
      if (VALIDAS.includes(dice)) return dice;
    } catch {
      // Ocupado, caído o colgado: se vuelve a intentar.
    }
    await dormir(ESPERA * 2 ** intento * (1 + Math.random()));
  }
  return undefined;
}

export async function atender(aviso: string, modelo: Modelo) {
  const llave = `${VERSION}: ${aviso.trim().toLowerCase()}`;
  const guardada = cache.get(llave);
  if (guardada) return anotar(aviso, { para: guardada, via: 'caché' });

  const dice = await preguntar(aviso, modelo);
  if (dice === undefined) {
    return anotar(aviso, { para: 'Carmen', via: 'no contesta' });
  }
  if (dice === 'no lo sé') {
    return anotar(aviso, { para: 'Carmen', via: 'no lo sabe' });
  }
  cache.set(llave, dice);
  return anotar(aviso, { para: dice, via: 'modelo' });
}

const registro: (Salida & { aviso: string; version: string })[] = [];
function anotar(aviso: string, salida: Salida) {
  registro.push({ aviso, version: VERSION, ...salida });
  return salida;
}

// ---------------------------------------------- el modelo de mentira

let semilla = 28;
const azar = () => {
  semilla = (semilla * 1103515245 + 12345) % 2147483648;
  return semilla / 2147483648;
};

const pistas: [string, string][] = [
  ['luz', 'electricista'], ['bombilla', 'electricista'],
  ['agua', 'fontanero'], ['gotea', 'fontanero'],
  ['ascensor', 'ascensorista'],
];

let caido = false;
const deMentira: Modelo = async (aviso, corte) => {
  await dormir(1);
  const suerte = azar();
  if (caido || suerte < 0.08) throw new Error('ocupado');
  if (suerte < 0.11) { // Se queda colgado hasta que alguien corta.
    await new Promise((_, no) => {
      const vivo = setTimeout(no, 60_000);
      corte.addEventListener('abort', () => {
        clearTimeout(vivo);
        no(corte.reason);
      });
    });
  }
  const oficios = new Set(
    pistas.filter(([p]) => aviso.toLowerCase().includes(p))
      .map(([, oficio]) => oficio),
  );
  return oficios.size === 1 ? [...oficios][0] : 'no lo sé';
};

// ------------------------------------------------ un mes de avisos

const uno = <T>(lista: T[]) => lista[Math.floor(azar() * lista.length)];
const normales = [
  'No hay luz', 'Se ha fundido la bombilla', 'Sale poca agua',
  'Gotea el techo', 'El ascensor no baja', 'El ascensor hace ruido',
];
const raros = ['Huele raro', 'Gotea encima del cuadro de la luz'];
const sitios = ['el portal', 'el garaje', 'el patio', 'la azotea'];
for (let planta = 1; planta <= 10; planta++) {
  for (const letra of 'ABC') sitios.push(`el ${planta}.º ${letra}`);
}
const avisos = Array.from({ length: 600 }, () =>
  `${uno(azar() < 0.1 ? raros : normales)} en ${uno(sitios)}`);
// Del 300 al 339, el servicio de fuera está caído.
const cae = (i: number) => i >= 300 && i < 340;

const cuenta = (lista: string[]) =>
  Object.fromEntries([...new Set(lista)].sort()
    .map((x) => [x, lista.filter((y) => y === x).length]));

// A pelo: una llamada y sin mirar nada. Aquí se corta para poder contarlo.
const aPelo: string[] = [];
for (const [i, aviso] of avisos.entries()) {
  caido = cae(i);
  const dice = await deMentira(aviso, AbortSignal.timeout(LIMITE))
    .catch((e) => (e.name === 'TimeoutError' ? 'colgado' : 'error'));
  aPelo.push(VALIDAS.includes(dice) ? 'contestado' : dice);
}
console.log('A pelo:', cuenta(aPelo));

for (const [i, aviso] of avisos.entries()) {
  caido = cae(i);
  if (process.argv.includes('sin-cache')) cache.clear();
  await atender(aviso, deMentira);
}
console.log('Con el servicio:', cuenta(registro.map((r) => r.via)),
  'Llamadas:', llamadas);
console.log('Durante la caída:',
  cuenta(registro.slice(300, 340).map((r) => r.via)));
console.log('Para Carmen, por no saberlo:',
  cuenta(registro.filter((r) => r.via === 'no lo sabe')
    .map((r) => r.aviso.split(' en ')[0])));
console.log('Avisos distintos:', new Set(avisos).size);
