// El timbre de la puerta norte. Lo que tiene que hacer está en timbre.md.

export type Lectura = {
  segundo: number;
  camara: string; // 'persona', 'infectado' o nada.
  ruido: boolean; // Lo que oye el micrófono.
  valla: number; // Lo que marca el contador.
};

function describir(l: Lectura) {
  const notas: string[] = [];
  if (l.camara) notas.push(`cámara: ${l.camara}`);
  if (l.ruido) notas.push('micrófono: ruido');
  if (l.valla) notas.push(`valla: ${l.valla}`);
  return notas.join(' | ') || 'Despejado';
}

export function crearTimbre() {
  return (l: Lectura) => {
    const letrero = describir(l);
    return { suena: letrero !== 'Despejado', letrero };
  };
}
