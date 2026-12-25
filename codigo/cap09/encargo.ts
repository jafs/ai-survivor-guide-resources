// Capítulo 9. Una plantilla de encargo con huecos y los mensajes que se mandan.
//   node encargo.ts
type Mensaje = { role: 'system' | 'user' | 'assistant'; content: string };

const sistema = `Pasas avisos de radio a una ficha.
Usa solo lo que diga el aviso. Lo que no diga, null.`;

const plantilla = `Ficha del aviso de las {hora}.

<aviso>
{aviso}
</aviso>`;

function rellenar(texto: string, datos: Record<string, string>) {
  return texto.replace(/\{(\w+)\}/g, (_, hueco) => {
    if (datos[hueco] === undefined) throw new Error(`Falta «${hueco}».`);
    return datos[hueco];
  });
}

const aviso = 'Aquí las monjas. Se ha caído un trozo de la tapia.';
const mensajes: Mensaje[] = [
  { role: 'system', content: sistema },
  { role: 'user', content: rellenar(plantilla, { hora: '23:10', aviso }) },
];

console.log(mensajes);

try {
  rellenar(plantilla, { aviso });
} catch (error) {
  console.log((error as Error).message);
}
