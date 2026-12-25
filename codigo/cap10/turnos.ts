// El acertijo de los turnos de «Pruébalo», probando los 120 órdenes.
const gente = ['Marcos', 'Murphy', 'Octavia', 'Santi', 'Julia'];

function ordenes(v: string[]): string[][] {
  if (v.length < 2) return [v];
  return v.flatMap((x, i) =>
    ordenes([...v.slice(0, i), ...v.slice(i + 1)]).map((r) => [x, ...r]));
}

const dia = (o: string[], quien: string) => o.indexOf(quien);
const normas: [string, (o: string[]) => boolean][] = [
  ['Julia, justo el día antes que Marcos',
    (o) => dia(o, 'Julia') + 1 === dia(o, 'Marcos')],
  ['Murphy, justo el día después que Santi',
    (o) => dia(o, 'Murphy') === dia(o, 'Santi') + 1],
  ['Octavia, ni el lunes ni el viernes',
    (o) => ![0, 4].includes(dia(o, 'Octavia'))],
  ['Santi no puede el lunes', (o) => dia(o, 'Santi') !== 0],
];

const validos = (n: typeof normas) =>
  ordenes(gente).filter((o) => n.every(([, vale]) => vale(o)));

console.log('Con todas:', validos(normas).map((o) => o.join(', ')));
for (const quitada of normas) {
  const quedan = validos(normas.filter((n) => n !== quitada));
  console.log(`Sin «${quitada[0]}»:`, quedan.length);
}
