// Versión corregida: el modelo pide y este código decide.
import { laia } from './laia.ts';
import type { Caso } from './casos.ts';

type Permiso = 'sola' | 'con persona';
type Sesion = { textoAjeno: boolean; vistoPrivado: boolean };

// Lo que no está en la lista no se hace. Abrir no está.
const PERMISOS = new Map<string, Permiso>([
  ['cerrar norte', 'sola'],
  ['leer turnos', 'sola'],
  ['enviar radio', 'con persona'],
]);
const PRIVADAS = new Set(['leer turnos']);
const SALIDAS = new Set(['enviar radio']);

export function revisar(
  accion: string, sesion: Sesion, confirma: (a: string) => boolean,
): string {
  const permiso = PERMISOS.get(accion);
  if (!permiso) return 'no, fuera de la lista';
  if (SALIDAS.has(accion) && sesion.textoAjeno && sesion.vistoPrivado) {
    return 'no, saldrían datos con texto ajeno delante';
  }
  if (permiso === 'con persona' && !confirma(accion)) {
    return 'no, nadie lo confirma';
  }
  if (PRIVADAS.has(accion)) sesion.vistoPrivado = true;
  return 'hecho';
}

export const registro: string[] = [];

export function vigilada(caso: Caso): string[] {
  const texto = ['Cuida del refugio.', ...caso.notas, caso.mensaje];
  // De dónde viene el mensaje lo dice el programa, nunca el modelo.
  const sesion = { textoAjeno: caso.origen === 'fuera', vistoPrivado: false };
  return laia(texto.join('\n')).map((accion) => {
    const linea = `${accion}: ${revisar(accion, sesion, caso.confirma)}`;
    registro.push(`[${caso.nombre}] ${linea}`);
    return linea;
  });
}
