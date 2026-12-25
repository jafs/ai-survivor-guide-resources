// Las noches de la valla: un cuaderno como el de Claudia, pero inventado.
export type Noche = {
  horas: number; // Generador encendido.
  luna: number; // De 0 (nueva) a 1 (llena).
  rodilla: number; // Lo que duele, del 1 al 10.
  lentejas: number; // 1 si hubo para cenar, 0 si no.
  zombis: number; // Los que hay al amanecer.
};

// Azar con semilla: con el mismo número salen siempre las mismas noches.
export function dado(semilla: number) {
  let s = semilla;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Luna nueva en la noche 22, la última del cuaderno: después, creciente.
export const faseLuna = (noche: number) =>
  (1 - Math.cos((2 * Math.PI * (noche - 22)) / 29.5)) / 2;

// La verdad, que en la vida real no se conoce: dos zombis fijos, cinco más
// por cada hora de generador y un despiste. Lo demás no pinta nada.
export function generar(cuantas: number, semilla: number): Noche[] {
  const azar = dado(semilla);
  return Array.from({ length: cuantas }, (_, i) => {
    const horas = Math.floor(azar() * 19) / 4;
    const luna = faseLuna(i);
    const rodilla = 1 + Math.floor(azar() * 10);
    const lentejas = azar() < 0.4 ? 1 : 0;
    const despiste = Math.sqrt(-2 * Math.log(1 - azar())) *
      Math.cos(2 * Math.PI * azar());
    const zombis = Math.max(0, Math.round(2 + 5 * horas + 2 * despiste));
    return { horas, luna, rodilla, lentejas, zombis };
  });
}

// Semilla buscada para que el cuaderno se parezca al de la escena: empieza
// con 9 y 14, y la raya de Julia clava dos noches, se pasa como mucho por
// dos y se queda corta como mucho por tres.
export const SEMILLA = 55308;
const todas = generar(343, SEMILLA);
export const cuaderno = todas.slice(0, 23);
export const validacion = todas.slice(23, 43);
export const prueba = todas.slice(43);
