// Las cuentas de la luz de la escalera, para compararlas con las del asistente.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

type Factura = { mes: string; tipo: string; kwh: number; euros: number };

const facturas: Factura[] = readFileSync(
  join(import.meta.dirname, 'luz.csv'), 'utf8',
).trim().split(/\r?\n/).slice(1).map((linea) => {
  const [mes, tipo, kwh, euros] = linea.split(';');
  return { mes, tipo, kwh: +kwh, euros: +euros.replace(',', '.') };
});

const sumar = (lista: Factura[]) => {
  const kwh = lista.reduce((s, f) => s + f.kwh, 0);
  const euros = lista.reduce((s, f) => s + f.euros, 0);
  return { facturas: lista.length, kwh, euros, precio: euros / kwh };
};
const buenas = facturas.filter((f) => f.tipo !== 'estimada');
const entre = (lista: Factura[], a: string, b: string) =>
  lista.filter((f) => f.mes >= a && f.mes <= b);

const antes = sumar(entre(buenas, '2024-10', '2025-09'));
const ahora = sumar(entre(buenas, '2025-10', '2026-09'));
const sinLimpiar = sumar(entre(facturas, '2025-10', '2026-09'));
console.log({ filas: facturas.length, antes, ahora, sinLimpiar });

const subida = (a: number, b: number) => `${(100 * (b / a - 1)).toFixed(1)} %`;
console.log('euros  ', subida(antes.euros, ahora.euros));
console.log('precio ', subida(antes.precio, ahora.precio));
console.log('consumo', subida(antes.kwh, ahora.kwh));
console.log('Si solo hubiera cambiado el precio:',
  (antes.kwh * ahora.precio - antes.euros).toFixed(2), 'de',
  (ahora.euros - antes.euros).toFixed(2));

// Mes a mes contra el mismo mes del año anterior.
for (const f of entre(buenas, '2025-10', '2026-09')) {
  const [anyo, mes] = f.mes.split('-');
  const previo = buenas.find((g) => g.mes === `${+anyo - 1}-${mes}`)!;
  const dias = new Date(+anyo, +mes, 0).getDate();
  const mas = f.kwh - previo.kwh;
  console.log(f.mes, String(mas).padStart(4), 'kWh más,',
    ((1000 * mas) / (24 * dias)).toFixed(0), 'W de continuo');
}
