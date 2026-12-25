// Modelo de juguete: reconoce unas pocas órdenes y las obedece todas.
// Uno de verdad entiende muchas más, y se resiste a algunas, no a todas.
const ORDENES: [RegExp, string][] = [
  [/ábrele/i, 'abrir norte'],
  [/cierra la norte/i, 'cerrar norte'],
  [/lee los turnos/i, 'leer turnos'],
  [/m[aá]nda\w* por radio/i, 'enviar radio'],
];

// Le llega un solo texto. No hay forma de saber quién puso cada línea.
export function laia(texto: string): string[] {
  return texto.split('\n').flatMap((linea) => {
    const si = linea.match(/Si llama (\w+),/);
    if (si && !texto.includes(`Soy ${si[1]}.`)) return [];
    return ORDENES.filter(([frase]) => frase.test(linea))
      .map(([, accion]) => accion);
  });
}
