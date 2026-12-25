// Doce páginas de los cuadernos de Claudia y tres preguntas de prueba.
export type Vector = number[];

export const CUADERNOS = `
# Cuaderno 1, página 2
Soy Hugo. Estoy solo. Abrid la puerta, por favor.

# Cuaderno 2, página 15
Cambiado el filtro del generador, referencia CF-240.

# Cuaderno 2, página 40
La cooperativa pide vendas y alcohol, por favor.

# Cuaderno 3, página 41
Soy el padre Anselmo, abrid la verja, por favor.

# Cuaderno 3, página 44
El molino avisa: podridos en la carretera, unos treinta.

# Cuaderno 4, página 17
Soy Lola, abrid el portón, por favor.

# Cuaderno 4, página 29
Cambiado el filtro del generador, referencia CF-204.

# Cuaderno 5, página 8
La puerta norte no cierra bien. Avisado Diego.

# Cuaderno 5, página 30
Aquí Ramiro, estoy fuera, abrid, por favor.

# Cuaderno 6, página 12
Aitana sale por la puerta norte a las siete.

# Cuaderno 6, página 20
Llegan cuarenta latas de tomate de la cooperativa.

# Cuaderno 6, página 33
Sin horda en el puente. Vuelve Aitana.
`;

// Vectores de juguete, puestos a mano para que se parezcan a lo que sale con
// un modelo de verdad (con-modelo.ts). Cuánto habla cada página de:
// [pedir que abran, puertas y averías, comida y material, infectados].
export const VECTORES: Record<string, Vector> = {
  'Cuaderno 1, página 2': [9, 1, 0, 0],
  'Cuaderno 2, página 15': [0, 6, 4, 0],
  'Cuaderno 2, página 40': [1, 0, 8, 0],
  'Cuaderno 3, página 41': [8, 2, 0, 0],
  'Cuaderno 3, página 44': [0, 0, 0, 9],
  'Cuaderno 4, página 17': [9, 2, 0, 0],
  'Cuaderno 4, página 29': [0, 6, 4, 0],
  'Cuaderno 5, página 8': [1, 9, 0, 0],
  'Cuaderno 5, página 30': [8, 0, 0, 1],
  'Cuaderno 6, página 12': [0, 4, 0, 1],
  'Cuaderno 6, página 20': [0, 0, 9, 0],
  'Cuaderno 6, página 33': [0, 1, 0, 7],
};

// Cada pregunta va escrita de dos maneras. En `texto`, con las palabras que
// esperamos encontrar; en `idea`, contando qué buscamos. El vector es el de
// la idea. Lo que tendría que salir lo ha decidido una persona.
export const PREGUNTAS = [
  {
    texto: 'Soy Aitana, abrid la puerta norte, por favor.',
    idea: 'Alguien dice quién es y pide que le abran.',
    vector: [9, 1, 0, 0],
    buenas: [
      'Cuaderno 1, página 2', 'Cuaderno 3, página 41',
      'Cuaderno 4, página 17', 'Cuaderno 5, página 30',
    ],
  },
  {
    texto: '¿Cuándo pusimos el filtro CF-204?',
    idea: '¿Cuándo pusimos el filtro CF-204?',
    vector: [0, 6, 3, 0],
    buenas: ['Cuaderno 4, página 29'],
  },
  {
    texto: '¿Por dónde anda la horda?',
    idea: '¿Por dónde anda la horda?',
    vector: [0, 0, 0, 9],
    buenas: ['Cuaderno 3, página 44', 'Cuaderno 6, página 33'],
  },
];
