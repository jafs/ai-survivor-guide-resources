// Escala mel: cuánto separa el oído dos tonos.
// Se ejecuta con: node codigo/cap18/mel.ts
export const mel = (hz: number) => 2595 * Math.log10(1 + hz / 700);

for (const [a, b] of [[100, 200], [1000, 1100], [5000, 5100]]) {
  console.log(`de ${a} a ${b} Hz:`, (mel(b) - mel(a)).toFixed(1), "mel");
}

// Cuentas del capítulo: cuántos números es un sonido.
console.log("muestra de Murphy, 40 s a 16.000:", 40 * 16000, "números");
console.log("espectrograma, números por segundo:", 100 * 80);
console.log("sin comprimir, bits por segundo:", 24000 * 16);
console.log("códec, fichas por segundo:", 75 * 8);
console.log("códec, bits por segundo:", 75 * 8 * Math.log2(1024));
console.log("años que son 680.000 horas:", (680000 / 24 / 365).toFixed(1));
console.log("FFT de 400 muestras:", Math.round(400 * Math.log2(400)));
