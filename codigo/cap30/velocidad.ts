// Mide a qué ritmo escribe un modelo local y dónde ha quedado cargado.
// Hace falta Ollama y el modelo que se le pida:
//   node velocidad.ts qwen3-vl:8b-instruct
//   node velocidad.ts qwen3-vl:8b-instruct 0      (sin tarjeta gráfica)
//   node velocidad.ts qwen3-vl:8b-instruct 20     (20 capas en la tarjeta)
const SERVIDOR = `http://${process.env.OLLAMA_HOST ?? '127.0.0.1:11434'}`;
const [modelo, capas] = process.argv.slice(2);

const respuesta = await fetch(`${SERVIDOR}/api/chat`, {
  method: 'POST',
  body: JSON.stringify({
    model: modelo, stream: false, think: false, keep_alive: '10s',
    messages: [{
      role: 'user',
      content: 'Explica en 150 palabras cómo se enciende un farol de gas.',
    }],
    options: {
      num_ctx: 4096, num_predict: 200, seed: 30,
      ...(capas === undefined ? {} : { num_gpu: Number(capas) }),
    },
  }),
});
if (!respuesta.ok) throw new Error(await respuesta.text());
const datos = await respuesta.json();
const { models } = await (await fetch(`${SERVIDOR}/api/ps`)).json();
const cargado = models.find((m: { name: string }) => m.name === modelo);

const ritmo = datos.eval_count / (datos.eval_duration / 1e9);
const gigas = (octetos: number) => (octetos / 1e9).toFixed(1);
console.log(`${modelo}: ${ritmo.toFixed(1)} tokens por segundo`);
console.log(`${datos.eval_count} tokens, ${gigas(cargado.size)} GB,`,
  `${gigas(cargado.size_vram)} GB en la tarjeta`);
console.log(datos.message.content.slice(0, 200));
