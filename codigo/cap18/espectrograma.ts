// Espectrograma pequeño: dos pitidos que se pisan un rato.
// Se ejecuta con: node codigo/cap18/espectrograma.ts
const MUESTRAS_POR_SEGUNDO = 8000;
const VENTANA = 400; // 50 milisegundos.

// Medio segundo: 400 Hz hasta 0,3 s y 1.200 Hz desde 0,2 s.
const senal = Array.from({ length: 4000 }, (_, n) => {
  const t = n / MUESTRAS_POR_SEGUNDO;
  const grave = t < 0.3 ? Math.sin(2 * Math.PI * 400 * t) : 0;
  const agudo = t >= 0.2 ? Math.sin(2 * Math.PI * 1200 * t) : 0;
  return grave + agudo;
});

// Cuánto hay de una frecuencia dentro de un trozo.
function fuerza(trozo: number[], frecuencia: number) {
  let a = 0, b = 0;
  trozo.forEach((x, n) => {
    const giro = 2 * Math.PI * frecuencia * n / MUESTRAS_POR_SEGUNDO;
    a += x * Math.cos(giro);
    b += x * Math.sin(giro);
  });
  return (2 / trozo.length) * Math.hypot(a, b);
}

for (let hz = 1600; hz >= 200; hz -= 200) {
  let fila = "";
  for (let i = 0; i < senal.length; i += VENTANA) {
    const f = fuerza(senal.slice(i, i + VENTANA), hz);
    fila += f > 0.75 ? "#" : f > 0.25 ? "+" : ".";
  }
  console.log(String(hz).padStart(5), fila);
}
