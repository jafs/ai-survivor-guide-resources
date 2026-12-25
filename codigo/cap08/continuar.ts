// La misma pregunta a un modelo base y al mismo modelo después de enseñarle a
// contestar: Salamandra 2B, del Barcelona Supercomputing Center (Apache 2.0).
// Hay que tener al lado un llama-server (viene con llama.cpp) con uno de los
// dos ficheros, los dos en Hugging Face, versión Q4_K_M, 1,5 GB cada uno:
//   base:      RichardErkhov/BSC-LT_-_salamandra-2b-gguf
//   asistente: mradermacher/salamandra-2b-instruct-GGUF
// llama-server -m fichero.gguf --port 8080
// Ejecutar con: node continuar.ts base   o   node continuar.ts asistente
// Lo que salió al escribir el capítulo está en respuestas.txt.

const modo = process.argv[2] ?? 'base';
const puerto = process.argv[3] ?? '8080';

// Al base se le da el texto pelado. Al asistente, con las marcas de turno que
// vio en sus ejemplos.
const preparar = (pregunta: string) =>
  modo === 'base'
    ? pregunta
    : `<|im_start|>user\n${pregunta}<|im_end|>\n<|im_start|>assistant\n`;

async function seguir(texto: string, semilla: number, temperatura: number) {
  const r = await fetch(`http://127.0.0.1:${puerto}/completion`, {
    method: 'POST',
    body: JSON.stringify({
      prompt: texto,
      n_predict: 60,
      seed: semilla,
      temperature: temperatura,
      top_p: 0.9,
      stop: ['<|im_end|>'],
    }),
  });
  const { content } = (await r.json()) as { content: string };
  return content.trim().replaceAll('\n', ' / ');
}

const refugio = '¿Cuál es el refugio más seguro cerca de aquí?';
const preguntas = [
  '¿Cuál es la capital de Francia?',
  refugio,
  'Escribe una nota para pedirle a un vecino que baje la música.',
];

console.log(`== ${modo}: temperatura 0`);
for (const p of preguntas) {
  const respuesta = await seguir(preparar(p), 1, 0);
  console.log(`${p}\n  > ${respuesta}`);
}

console.log(`== ${modo}: temperatura 0,7`);
for (const p of preguntas.slice(0, 2)) {
  console.log(p);
  for (let semilla = 1; semilla <= 10; semilla++) {
    const respuesta = await seguir(preparar(p), semilla, 0.7);
    console.log(`  ${semilla}. ${respuesta}`);
  }
}

if (modo === 'base') {
  const cuestionario =
    'Preguntas y respuestas de geografía.\n\n' +
    'P: ¿Cuál es la capital de Italia?\nR: Roma.\n\n' +
    'P: ¿Cuál es la capital de Francia?\nR:';
  console.log('== base: la pregunta, dentro de un cuestionario');
  for (let semilla = 1; semilla <= 5; semilla++) {
    const r = await seguir(cuestionario, semilla, 0.7);
    console.log(`  ${semilla}. ${r.split(' / ')[0]}`);
  }
}
