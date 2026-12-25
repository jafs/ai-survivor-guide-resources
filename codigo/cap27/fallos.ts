// Seis situaciones distintas, con el letrero de antes y con el revisado.
import { letrero as antes } from './letrero.ts';
import { letrero as despues } from './revisado.ts';

const linea = (infectado: unknown, hora = 12, nombre = '?') =>
  JSON.stringify({ nombre, infectado, hora });

const casos: [string, string[]][] = [
  ['No hay nadie', []],
  ['Una persona sana en la puerta', [linea(5)]],
  ['Un infectado al 55 %, a las tres', [linea(55, 3)]],
  ['El porcentaje llega como texto', [linea('96 %')]],
  ['La cámara tiene un cable suelto', ['{"nombre": "?", "infec']],
  ['Uno al que la cámara llama Santi', [linea(96, 12, 'Santi')]],
];
for (const [que, lineas] of casos) {
  console.log(que.padEnd(34), antes(lineas).padEnd(12), despues(lineas));
}
