// Un tokenizador de juguete: primero aprende a cortar y luego corta.
type Par = [string, string];

// Busca la pareja de trozos vecinos que más se repite.
function parMasRepetido(palabras: string[][]): Par | null {
  const veces = new Map<string, number>();
  for (const p of palabras) {
    for (let i = 0; i < p.length - 1; i++) {
      const clave = p[i] + ' ' + p[i + 1];
      veces.set(clave, (veces.get(clave) ?? 0) + 1);
    }
  }
  const [mejor] = [...veces].sort((a, b) => b[1] - a[1]);
  return mejor && mejor[1] > 1 ? (mejor[0].split(' ') as Par) : null;
}

// Pega esa pareja allí donde aparezca.
function pegar(palabra: string[], [a, b]: Par): string[] {
  const salida: string[] = [];
  for (let i = 0; i < palabra.length; i++) {
    if (palabra[i] === a && palabra[i + 1] === b) {
      salida.push(a + b);
      i++; // La segunda ya va pegada.
    } else {
      salida.push(palabra[i]);
    }
  }
  return salida;
}

export function entrenar(texto: string, fusiones: number): Par[] {
  let palabras = texto.split(' ').map((p) => [...p]);
  const reglas: Par[] = [];
  while (reglas.length < fusiones) {
    const par = parMasRepetido(palabras);
    if (!par) break;
    reglas.push(par);
    palabras = palabras.map((p) => pegar(p, par));
  }
  return reglas;
}

// Cortar es repetir las fusiones aprendidas, en el mismo orden.
export const trocear = (palabra: string, reglas: Par[]) =>
  reglas.reduce((p, regla) => pegar(p, regla), [...palabra]);

const partes = 'horda norte horda puerta hordas norte horda puerta norte';
const reglas = entrenar(partes, 7);

console.log(reglas.map((par) => par.join('+')).join('  '));
for (const p of ['horda', 'hordas', 'norteño', 'Julia'])
  console.log(p, trocear(p, reglas));
