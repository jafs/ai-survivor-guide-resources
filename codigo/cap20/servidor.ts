// Capítulo 20. Un servidor MCP mínimo, sin librerías, para ver qué hay dentro.
//   node servidor.ts      (lo normal es que lo arranque un cliente)
// Revisión 2026-07-28 del protocolo, por la entrada y la salida estándar: un
// mensaje JSON por línea. Para algo serio, usa la librería oficial.
import { createInterface } from 'node:readline';

const VERSION = '2026-07-28';
const contador = new Map([['puerta norte', 2], ['puerta sur', 0]]);

const contarZombis = {
  name: 'contar_zombis',
  description: 'Cuenta los infectados que ve ahora la cámara de una zona. ' +
    'Úsala siempre que pregunten cuántos hay.',
  inputSchema: {
    type: 'object',
    properties: { zona: { type: 'string', enum: [...contador.keys()] } },
    required: ['zona'],
  },
};

class Fallo extends Error {
  codigo: number;
  datos?: object;
  constructor(codigo: number, mensaje: string, datos?: object) {
    super(mensaje);
    this.codigo = codigo;
    this.datos = datos;
  }
}

const cache = { ttlMs: 300_000, cacheScope: 'public' };

function contestar(metodo: string, params: any): object {
  const meta = params?._meta ?? {};
  const pedida = meta['io.modelcontextprotocol/protocolVersion'];
  if (!pedida || !meta['io.modelcontextprotocol/clientCapabilities']) {
    throw new Fallo(-32602, 'Faltan los datos obligatorios de _meta');
  }
  if (pedida !== VERSION) {
    throw new Fallo(-32022, 'Unsupported protocol version',
      { supported: [VERSION], requested: pedida });
  }
  if (metodo === 'server/discover') {
    return {
      supportedVersions: [VERSION], capabilities: { tools: {} }, ...cache,
      _meta: { 'io.modelcontextprotocol/serverInfo':
        { name: 'refugio', version: '1.0.0' } },
    };
  }
  if (metodo === 'tools/list') return { tools: [contarZombis], ...cache };
  if (metodo === 'tools/call') {
    if (params.name !== contarZombis.name) {
      throw new Fallo(-32602, `No existe la herramienta ${params.name}`);
    }
    const zona = params.arguments?.zona;
    const cuantos = contador.get(zona);
    const text = cuantos === undefined
      ? `«${zona}» no vale. Vale: ${[...contador.keys()].join(', ')}.`
      : `${zona}: ${cuantos}`;
    return { content: [{ type: 'text', text }],
      isError: cuantos === undefined };
  }
  throw new Fallo(-32601, `No sé hacer ${metodo}`);
}

const responder = (id: unknown, cuerpo: object) =>
  console.log(JSON.stringify({ jsonrpc: '2.0', id, ...cuerpo }));

createInterface({ input: process.stdin }).on('line', (linea) => {
  const { id, method, params } = JSON.parse(linea);
  if (id === undefined) return; // Los avisos no llevan respuesta.
  try {
    const resultado = contestar(method, params);
    responder(id, { result: { resultType: 'complete', ...resultado } });
  } catch (e) {
    const { codigo = -32603, message, datos } = e as Fallo;
    responder(id, { error: { code: codigo, message, data: datos } });
  }
});
