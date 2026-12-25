// Por qué la misma pregunta puede acabar en otra respuesta a cero grados.
// Los ordenadores redondean cada suma, así que el orden importa.
const deUnaEnUna = (0.1 + 0.2) + 0.3;
const porGrupos = 0.1 + (0.2 + 0.3);
console.log(deUnaEnUna, porGrupos);

type Notas = [palabra: string, nota: number][];

// Temperatura cero: gana la nota más alta y, si empatan, la primera.
const favorita = (notas: Notas) =>
  notas.reduce((a, b) => (b[1] > a[1] ? b : a))[0];

console.log(favorita([['túnel', 0.6], ['puente', deUnaEnUna]]));
console.log(favorita([['túnel', 0.6], ['puente', porGrupos]]));
