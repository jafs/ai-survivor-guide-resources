// Pasa los diez casos por un modelo y cuenta los aciertos.
// Hace falta Ollama y el modelo que se le pida:
//   node prueba.ts gemma4:e2b
//   node prueba.ts gemma4:e2b borrador
// La segunda deja que el modelo razone antes de contestar.
import { casos, encargo } from './casos.ts';

const SERVIDOR = process.env.OLLAMA_HOST ?? '127.0.0.1:11434';
const [modelo, modo] = process.argv.slice(2);

async function preguntar(texto: string) {
  const respuesta = await fetch(`http://${SERVIDOR}/api/chat`, {
    method: 'POST',
    body: JSON.stringify({
      model: modelo, stream: false, think: modo === 'borrador',
      messages: [{ role: 'user', content: texto }], keep_alive: '20s',
      options: { temperature: 0, seed: 13, num_ctx: 4096, num_predict: 1500 },
    }),
  });
  if (!respuesta.ok) throw new Error(await respuesta.text());
  const datos = await respuesta.json();
  return {
    texto: (datos.message.content as string).trim(),
    lee: datos.prompt_eval_count as number,
    // Aquí van también los tokens del borrador.
    escribe: datos.eval_count as number,
    // Sin contar lo que tarda en cargarse, que solo pasa la primera vez.
    segundos: (datos.total_duration - (datos.load_duration ?? 0)) / 1e9,
  };
}

const limpiar = (t: string) =>
  t.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').trim();

let bien = 0, segundos = 0, lee = 0, escribe = 0;
for (const caso of casos) {
  const r = await preguntar(encargo(caso.aviso));
  const acierta = limpiar(r.texto) === caso.esperado;
  if (acierta) bien++;
  segundos += r.segundos;
  lee += r.lee;
  escribe += r.escribe;
  console.log(
    acierta ? 'bien' : 'MAL ', caso.clase.padEnd(10),
    caso.esperado.padEnd(15), JSON.stringify(r.texto),
    `${r.escribe} tokens, ${r.segundos.toFixed(1)} s`,
  );
}
console.log(
  `${bien} de ${casos.length}, ${(segundos / casos.length).toFixed(2)}`,
  `s por aviso, ${lee} tokens leídos y ${escribe} escritos`,
);
