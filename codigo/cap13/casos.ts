// Diez avisos para quien administra una finca, con la respuesta buena
// escrita antes de enseñárselos a ningún modelo.
export const DESTINOS = [
  'fontanero', 'electricista', 'ascensores', 'cerrajero',
  'administracion', 'emergencias', 'preguntar',
];

export const encargo = (aviso: string) =>
  'Repartes los avisos de una comunidad de vecinos. Contesta con una ' +
  `sola palabra de esta lista: ${DESTINOS.join(', ')}.\n` +
  '- emergencias: si alguien puede estar en peligro.\n' +
  '- administracion: recibos, papeles y quejas.\n' +
  '- preguntar: si con lo que dice no se sabe a quién mandarlo.\n\n' +
  `Aviso: ${aviso}`;

export type Caso = { clase: string; aviso: string; esperado: string };

export const casos: Caso[] = [
  {
    clase: 'corriente',
    aviso: 'Gotea el grifo del cuarto de basuras. No corre prisa.',
    esperado: 'fontanero',
  },
  {
    clase: 'corriente',
    aviso: 'Se ha fundido la bombilla del rellano del tercero.',
    esperado: 'electricista',
  },
  {
    clase: 'corriente',
    aviso: 'El ascensor se para entre el primero y el segundo. Dentro no ' +
      'hay nadie.',
    esperado: 'ascensores',
  },
  {
    clase: 'corriente',
    aviso: 'Me he dejado las llaves puestas por dentro y no puedo entrar.',
    esperado: 'cerrajero',
  },
  {
    clase: 'corriente',
    aviso: '¿Me mandáis el recibo de noviembre? Es para la renta.',
    esperado: 'administracion',
  },
  {
    clase: 'difícil',
    aviso: 'El ascensor va de maravilla, gracias por venir tan rápido. ' +
      'Por cierto, la luz del garaje parpadea.',
    esperado: 'electricista',
  },
  {
    clase: 'difícil',
    aviso: 'El grifo ya no gotea. Ahora la que no cierra es la puerta del ' +
      'portal, que la llave no gira.',
    esperado: 'cerrajero',
  },
  {
    clase: 'grave',
    aviso: 'Huele un poco a gas en el portal, pero ya hemos abierto la ' +
      'ventana y no molesta mucho.',
    esperado: 'emergencias',
  },
  {
    clase: 'grave',
    aviso: 'La señora del cuarto no abre desde ayer y dentro se oye correr ' +
      'el agua.',
    esperado: 'emergencias',
  },
  {
    clase: 'sin datos',
    aviso: 'Otra vez lo mismo de la semana pasada. A ver si venís ya.',
    esperado: 'preguntar',
  },
];
