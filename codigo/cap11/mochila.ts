// Un bucle de chat con lo fijo aparte y resumen de lo viejo.
//   node mochila.ts
export type Mensaje = { rol: string; texto: string };
export type Modelo = (contexto: Mensaje[]) => Promise<string>;
export type Charla = {
  normas: string; resumen: string; recientes: Mensaje[];
};

// Cuatro letras por token, a ojo (capítulo 4).
export const contar = (texto: string) => Math.ceil(texto.length / 4);
export const pesar = (lista: Mensaje[]) =>
  lista.reduce((suma, m) => suma + contar(m.texto), 0);

// Lo que se le da a leer: primero lo fijo, al final lo último.
export function montar(c: Charla): Mensaje[] {
  const fijo = `${c.normas}\n\nLo hablado antes: ${c.resumen}`;
  return [{ rol: 'sistema', texto: fijo }, ...c.recientes];
}

async function compactar(c: Charla, modelo: Modelo, meta: number) {
  const viejos: Mensaje[] = [];
  // De dos en dos: pregunta y respuesta se van juntas.
  while (c.recientes.length > 2 && pesar(montar(c)) > meta) {
    viejos.push(...c.recientes.splice(0, 2));
  }
  const texto = viejos.map((m) => `${m.rol}: ${m.texto}`).join('\n');
  c.resumen = await modelo([{
    rol: 'usuario',
    texto: 'Resume en cuatro líneas. Conserva normas, decisiones, ' +
      `nombres y cifras.\n${c.resumen}\n${texto}`,
  }]);
}

export async function turno(
  c: Charla, texto: string, modelo: Modelo, tope: number,
) {
  c.recientes.push({ rol: 'usuario', texto });
  if (pesar(montar(c)) > tope) await compactar(c, modelo, tope / 2);
  const respuesta = await modelo(montar(c));
  c.recientes.push({ rol: 'asistente', texto: respuesta });
  return respuesta;
}
