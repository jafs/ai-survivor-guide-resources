// Capítulo 9. Un esquema JSON y un revisor que comprueba las respuestas.
//   node esquema.ts
// El revisor solo entiende lo que usa este esquema. En un proyecto de verdad
// se usa una librería que siga el estándar entero.
const esquema = {
  type: 'object',
  properties: {
    lugar: { type: ['string', 'null'] },
    heridos: { type: ['integer', 'null'] },
    urgencia: { enum: ['alta', 'media', 'baja'] },
  },
  required: ['lugar', 'heridos', 'urgencia'],
  additionalProperties: false,
};

type Regla = { type?: string[]; enum?: string[] };

function cumple(valor: unknown, regla: Regla): boolean {
  if (regla.enum) return regla.enum.includes(valor as string);
  const tipo = valor === null ? 'null'
    : Number.isInteger(valor) ? 'integer' : typeof valor;
  return regla.type?.includes(tipo) ?? true;
}

function revisar(respuesta: string): string[] {
  let ficha: Record<string, unknown>;
  try {
    ficha = JSON.parse(respuesta);
  } catch {
    return ['no es JSON'];
  }
  if (ficha === null || typeof ficha !== 'object' || Array.isArray(ficha)) {
    return ['no es una ficha'];
  }
  const reglas: Record<string, Regla> = esquema.properties;
  const fallos = esquema.required
    .filter((campo) => !(campo in ficha))
    .map((campo) => `falta ${campo}`);
  for (const [campo, valor] of Object.entries(ficha)) {
    if (!reglas[campo]) fallos.push(`sobra ${campo}`);
    else if (!cumple(valor, reglas[campo])) fallos.push(`mal ${campo}`);
  }
  return fallos;
}

// Cuatro respuestas posibles al mismo aviso:
// «Aquí las monjas. Se ha caído un trozo de la tapia.»
const respuestas = [
  'Claro, aquí tienes la ficha: {"lugar": "convento"}',
  '{"lugar": "convento", "heridos": "ni idea", "urgencia": "urgente"}',
  '{"lugar": "convento", "heridos": null, "urgencia": "alta"}',
  '{"lugar": "convento", "heridos": 2, "urgencia": "alta"}',
];

respuestas.forEach((respuesta, i) => {
  const fallos = revisar(respuesta);
  console.log(`${i + 1}. ${fallos.length ? fallos.join(', ') : 'vale'}`);
});
