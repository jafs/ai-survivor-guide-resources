// Baja las fotos de mascotas con las que se hizo la prueba del capítulo.
//   node bajar-fotos.ts
// Son de Oxford-IIIT Pet (https://www.robots.ox.ac.uk/~vgg/data/pets/), en la
// copia que sirve Hugging Face. Cincuenta para aprender y cien para el examen.
import { mkdirSync, writeFileSync } from 'node:fs';

type Fila = { row: { image: { src: string }; image_id: string } };

const SERVIDOR = 'https://datasets-server.huggingface.co/filter';
const COLECCION = 'dataset=timm/oxford-iiit-pet&config=default';

// Si el servidor está ocupado contesta con un error y hay que insistir.
async function pedir(url: string, intentos = 6): Promise<Response> {
  const respuesta = await fetch(url);
  if (respuesta.ok) return respuesta;
  if (intentos === 1) throw new Error(`${respuesta.status}: ${url}`);
  await new Promise((seguir) => setTimeout(seguir, 5000));
  return pedir(url, intentos - 1);
}

async function bajar(clase: string, donde: string) {
  for (const [parte, split, cuantas] of [
    ['aprender', 'train', 50], ['examen', 'test', 100],
  ]) {
    const carpeta = `fotos/${clase}/${parte}`;
    mkdirSync(carpeta, { recursive: true });
    const respuesta = await pedir(
      `${SERVIDOR}?${COLECCION}&split=${split}&length=${cuantas}` +
      `&where=${encodeURIComponent(donde)}`,
    );
    const { rows } = (await respuesta.json()) as { rows: Fila[] };
    const guardar = async ({ row }: Fila) => {
      const foto = await pedir(row.image.src);
      const datos = Buffer.from(await foto.arrayBuffer());
      writeFileSync(`${carpeta}/${row.image_id}.jpg`, datos);
    };
    for (let i = 0; i < rows.length; i += 10) { // De diez en diez.
      await Promise.all(rows.slice(i, i + 10).map(guardar));
    }
    console.log(carpeta, rows.length);
  }
}

await bajar('gato', '"label_cat_dog" = 0');
await bajar('perro', '"label_cat_dog" = 1');
await bajar('birmano', '"label" = 6');
await bajar('ragdoll', '"label" = 26');
