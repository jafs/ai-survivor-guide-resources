// Le pregunta algo a un modelo que está en este mismo ordenador.
//   node charla.ts el-nombre-del-modelo "¿Cabe un farol en un zapato?"
// Sirve con cualquier programa que hable como la API de OpenAI. El puerto
// depende de cuál sea: 11434 en Ollama, 1234 en LM Studio y 9931 en
// llama-server. Con la variable SERVIDOR se cambia.
const SERVIDOR = process.env.SERVIDOR ?? 'http://127.0.0.1:11434';
const [modelo, pregunta = 'Preséntate en una frase.'] = process.argv.slice(2);

const salida = performance.now();
const respuesta = await fetch(`${SERVIDOR}/v1/chat/completions`, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: modelo,
    messages: [{ role: 'user', content: pregunta }],
  }),
});
if (!respuesta.ok) throw new Error(await respuesta.text());
const { choices, usage } = await respuesta.json();
const segundos = (performance.now() - salida) / 1000;

console.log(choices[0].message.content);
console.log(`${usage.completion_tokens} tokens`,
  `en ${segundos.toFixed(1)} segundos`);
