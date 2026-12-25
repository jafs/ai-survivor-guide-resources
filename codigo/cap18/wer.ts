// WER: proporción de palabras mal transcritas.
// Se ejecuta con: node codigo/cap18/wer.ts
export function wer(dicho: string, transcrito: string) {
  const d = dicho.toLowerCase().split(/\s+/);
  const t = transcrito.toLowerCase().split(/\s+/);
  // fila[j]: cambios para pasar de lo leído de d a las j primeras de t.
  let fila = Array.from({ length: t.length + 1 }, (_, j) => j);
  d.forEach((palabra, i) => {
    const nueva = [i + 1];
    t.forEach((otra, j) => {
      nueva.push(Math.min(
        fila[j] + (palabra === otra ? 0 : 1), // Cambiada, o igual.
        fila[j + 1] + 1, // Comida.
        nueva[j] + 1, // Añadida.
      ));
    });
    fila = nueva;
  });
  return fila[t.length] / d.length;
}

const dicho = "no abráis la puerta norte hasta las ocho";
const versiones = [
  "abráis la puerta norte hasta las ocho",
  "no abráis la puerta del norte hasta las 8",
];
for (const v of versiones) {
  console.log((wer(dicho, v) * 100).toFixed(1) + " %", v);
}
