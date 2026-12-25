// Comprueba que cada cita existe, palabra por palabra, en su fuente.
type Afirmacion = { dice: string; fuente: string; cita: string };

const limpiar = (t: string) =>
  t.toLowerCase().replace(/\s+/g, ' ').trim();

function comprobar(a: Afirmacion, papeles: Record<string, string>) {
  const papel = papeles[a.fuente];
  if (!papel) return 'la fuente no existe';
  const cita = limpiar(a.cita);
  const esta = cita !== '' && limpiar(papel).includes(cita);
  return esta ? 'la cita está' : 'la cita no está';
}

const papeles = {
  'monjas, 14-10':
    'Los pobrecitos bajan por la carretera en gran número.',
  'cuaderno 5, 17-10':
    'Emisión propia. Al sur del puente hay un refugio, Esperanza.',
};

const afirmaciones: Afirmacion[] = [
  {
    dice: 'Vienen muchos por la carretera',
    fuente: 'monjas, 14-10',
    cita: 'bajan por la carretera en gran número',
  },
  {
    dice: 'Las monjas conocen Esperanza',
    fuente: 'monjas, 14-10',
    cita: 'el refugio Esperanza nos acogió',
  },
  {
    dice: 'Esperanza tiene médico',
    fuente: 'ermita, 02-10',
    cita: 'tienen un médico muy bueno',
  },
  {
    dice: 'Esperanza existe',
    fuente: 'cuaderno 5, 17-10',
    cita: 'al sur del puente hay un refugio, Esperanza',
  },
];

for (const a of afirmaciones) {
  console.log(`${comprobar(a, papeles)}: ${a.dice}`);
}
