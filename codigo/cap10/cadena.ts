// Encadenar pasos con una comprobación en cada junta.
type Pedir = (encargo: string) => Promise<string>;

async function avisoDeLatas(partes: string, pedir: Pedir) {
  // Paso 1. El modelo solo saca los números.
  const lista = await pedir(
    'Saca cuántas latas dice cada línea. Contesta solo con los ' +
    `números, separados por comas, o «?» si no lo pone:\n${partes}`,
  );
  const latas = lista.split(',').map((x) => parseInt(x));
  // Junta 1. Un número por línea, o se para.
  if (latas.length !== partes.split('\n').length || latas.some(isNaN)) {
    throw new Error(`Que lo mire alguien: ${lista}`);
  }
  // Paso 2. Sumar lo hace el programa.
  const total = latas.reduce((a, b) => a + b, 0);
  // Paso 3. El modelo redacta con la cuenta ya hecha.
  const aviso = await pedir(`Avisa en una frase: quedan ${total} latas.`);
  // Junta 2. La cifra tiene que seguir ahí.
  if (!new RegExp(`\\b${total}\\b`).test(aviso)) {
    throw new Error(`El aviso ha perdido la cifra: ${aviso}`);
  }
  return aviso;
}

// Un modelo de mentira, para poder probar la cadena sin conexión.
const deMentira: Pedir = async (encargo) => {
  const total = encargo.match(/quedan (\d+)/)?.[1];
  if (total) return `Atención: en la despensa quedan ${total} latas.`;
  const lineas = encargo.split(':\n')[1].split('\n');
  return lineas.map((l) => l.match(/\d+/)?.[0] ?? '?').join(', ');
};

const bien = 'Estante de arriba: 41 latas\nEstante de abajo: 27 latas';
console.log(await avisoDeLatas(bien, deMentira));
await avisoDeLatas(`${bien}\nCaja del fondo: unas cuantas`, deMentira)
  .catch((e) => console.log(e.message));

// Lo que se pierde por el camino. Cada paso sale bien 95 de cada 100
// veces. Con revisión se pillan 8 de cada 10 fallos y se repite una vez.
const paso = 0.95;
const revisado = paso + (1 - paso) * 0.8 * paso;
for (const pasos of [1, 5, 10, 20]) {
  console.log(pasos, 'pasos:', Math.round(100 * paso ** pasos),
    'sin revisar,', Math.round(100 * revisado ** pasos), 'revisando');
}
