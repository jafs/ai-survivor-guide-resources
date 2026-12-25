// Dos maneras de saber si el que llama está infectado.
type Visita = { tropiezos: number; infectado: boolean };

// Lo que tiene apuntado Julia: tropiezos en veinte pasos.
const visitas: Visita[] = [
  { tropiezos: 0, infectado: false }, { tropiezos: 1, infectado: false },
  { tropiezos: 1, infectado: false }, { tropiezos: 2, infectado: false },
  { tropiezos: 3, infectado: false }, { tropiezos: 3, infectado: true },
  { tropiezos: 4, infectado: true }, { tropiezos: 5, infectado: true },
  { tropiezos: 7, infectado: true }, { tropiezos: 9, infectado: true },
];

// Marcos: la regla la escribe una persona.
const reglaDeMarcos = (tropiezos: number) => tropiezos > 5;

// Julia: la regla sale de los ejemplos.
function aprender(ejemplos: Visita[]) {
  let mejor = { limite: 0, fallos: Infinity };
  for (let limite = 0; limite <= 10; limite++) {
    const fallos = ejemplos.filter(
      (v) => (v.tropiezos > limite) !== v.infectado,
    ).length;
    if (fallos < mejor.fallos) mejor = { limite, fallos };
  }
  return mejor;
}

const deMarcos = visitas.filter(
  (v) => reglaDeMarcos(v.tropiezos) !== v.infectado,
).length;
console.log('Marcos falla', deMarcos, 'de', visitas.length);
console.log('Aprendido:', aprender(visitas));
