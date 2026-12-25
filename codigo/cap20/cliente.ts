// Capítulo 20. Un cliente que arranca el servidor y le escribe a mano.
//   node cliente.ts
// Sirve para leer los mensajes que van y vienen, uno por línea.
import { spawn } from 'node:child_process';
import { createInterface } from 'node:readline';

const servidor = spawn(process.execPath,
  [import.meta.dirname + '/servidor.ts'],
  { stdio: ['pipe', 'pipe', 'inherit'] });
const lineas = createInterface({ input: servidor.stdout })
  [Symbol.asyncIterator]();

const _meta = {
  'io.modelcontextprotocol/protocolVersion': '2026-07-28',
  'io.modelcontextprotocol/clientCapabilities': {},
};

let id = 0;
async function enviar(method: string, params: object = {}) {
  const mensaje = { jsonrpc: '2.0', id: ++id, method, params };
  console.log('->', JSON.stringify(mensaje));
  servidor.stdin.write(JSON.stringify(
    { ...mensaje, params: { ...params, _meta } }) + '\n');
  console.log('<-', (await lineas.next()).value, '\n');
}

await enviar('server/discover');
await enviar('tools/list');
await enviar('tools/call',
  { name: 'contar_zombis', arguments: { zona: 'puerta norte' } });
await enviar('tools/call',
  { name: 'contar_zombis', arguments: { zona: 'valla norte' } });
await enviar('tools/call', { name: 'abrir_puerta', arguments: {} });
servidor.stdin.end();
