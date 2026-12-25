// El letrero después de la revisión. También dice lo que no ha entendido.
type Lectura = { infectado: number; hora: number };

const esDeNoche = (hora: number) => hora >= 22 || hora < 7;

function leer(linea: string): Lectura | null {
  try {
    const l = JSON.parse(linea);
    const vale = Number.isFinite(l.infectado) && Number.isFinite(l.hora);
    return vale ? l : null;
  } catch {
    return null; // Se cuenta más abajo y sale en el letrero.
  }
}

export function letrero(lineas: string[]): string {
  let infectados = 0, personas = 0, sinLeer = 0;
  for (const l of lineas.map(leer)) {
    if (l === null) sinLeer++;
    else if (l.infectado >= (esDeNoche(l.hora) ? 40 : 60)) infectados++;
    else personas++;
  }
  const partes: string[] = [];
  if (infectados > 0) partes.push(`Infectados: ${infectados}`);
  if (personas > 0) partes.push(`Personas: ${personas}`);
  if (sinLeer > 0) partes.push(`Sin leer: ${sinLeer}`);
  return partes.join(', ') || 'Despejado';
}
