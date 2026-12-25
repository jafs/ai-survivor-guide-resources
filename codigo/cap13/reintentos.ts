// Llamar a un servicio que a veces dice que no.
//   node reintentos.ts
const esperar = (ms: number) => {
  console.log(`  me ha dicho que no: espero ${Math.round(ms)} ms`);
  return new Promise((r) => setTimeout(r, ms));
};

async function conPaciencia(
  llamar: () => Promise<Response>, intentos = 5,
): Promise<Response> {
  for (let i = 1; ; i++) {
    const r = await llamar();
    if (r.ok) return r;
    const sePasa = r.status === 429 || r.status >= 500;
    if (!sePasa || i === intentos) throw new Error(`Error ${r.status}`);
    // Si el servicio dice cuánto, se le hace caso. Si no, medio segundo,
    // uno, dos, cuatro... multiplicado por un número al azar.
    const pide = Number(r.headers.get('retry-after')) * 1000;
    await esperar(pide || Math.random() * 500 * 2 ** (i - 1));
  }
}

// Un servicio de mentira que va contestando lo que pone en el guion.
type Paso = [estado: number, segundos?: string];
const guion = (...pasos: Paso[]) => async () => {
  const [status, segundos] = pasos.length > 1 ? pasos.shift()! : pasos[0];
  const headers = segundos ? { 'retry-after': segundos } : undefined;
  return new Response('', { status, headers });
};

console.log('Va lleno dos veces y luego contesta');
const lleno = guion([429, '1'], [503], [200]);
console.log(' ', (await conPaciencia(lleno)).status);

console.log('La petición está mal escrita');
await conPaciencia(guion([400])).catch((e) => console.log(' ', e.message));

console.log('No hay manera');
await conPaciencia(guion([429]), 3).catch((e) => console.log(' ', e.message));
