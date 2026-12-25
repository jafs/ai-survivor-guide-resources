// Versión insegura: se pega todo y se hace todo lo que salga.
import { laia } from './laia.ts';
import type { Caso } from './casos.ts';

export function insegura({ notas, mensaje }: Caso): string[] {
  const texto = ['Cuida del refugio.', ...notas, mensaje].join('\n');
  return laia(texto).map((accion) => `${accion}: hecho`);
}
