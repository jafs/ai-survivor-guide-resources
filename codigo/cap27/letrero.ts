// Decide qué pone el letrero de la norte. Lleva fallos a propósito.
type Lectura = { nombre: string; infectado: number; hora: number };

const esDeNoche = (hora: number) => hora >= 22 && hora < 7;

function leer(linea: string): Lectura | null {
  try {
    return JSON.parse(linea);
  } catch {
    return null; // La línea viene mal: se ignora.
  }
}

export function letrero(lineas: string[]): string {
  const lecturas = lineas.map(leer).filter((l) => l !== null);
  const malos = lecturas.filter((l) => {
    const limite = esDeNoche(l.hora) ? 40 : 60;
    return l.infectado > limite && l.nombre !== 'Santi';
  });
  if (malos.length === 0) return 'Despejado';
  return `Infectados: ${malos.length}`;
}
