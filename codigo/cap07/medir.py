"""Mide con un modelo pequeño de verdad lo que cuenta el capítulo 7.

    python medir.py CARPETA_DEL_MODELO

Se hizo con Qwen2.5-0.5B (la versión base), en el procesador y con dos
hilos, el 25 de diciembre de 2026. Necesita torch y transformers.
"""
import sys

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

torch.set_num_threads(2)
ruta = sys.argv[1]
tok = AutoTokenizer.from_pretrained(ruta, local_files_only=True)
modelo = AutoModelForCausalLM.from_pretrained(
    ruta, local_files_only=True, dtype=torch.float32
).eval()


def notas(textos):
    """Notas (logits) del siguiente token para cada texto del lote."""
    ids = tok(textos, return_tensors="pt").input_ids
    with torch.no_grad():
        return modelo(ids).logits[:, -1]


def cuantos(p, cupo):
    """Cuántos tokens hacen falta, de más a menos, para llenar el cupo."""
    suma = p.sort(descending=True).values.cumsum(0)
    return int((suma < cupo).sum()) + 1


HORDA = "Cuidado, la horda va hacia el"
SEGURAS = (
    "En un lugar de la Mancha, de cuyo nombre no quiero",
    "Uno, dos, tres, cuatro,",
    "Hoy es lunes y mañana será",
    "Los Estados Unidos de",
    "París es la capital de",
)

# 1. Una frase abierta y unas cuantas que admiten menos discusión.
for frase in (HORDA, *SEGURAS):
    z = notas([frase])[0]
    print("\n" + frase, f"({len(z)} candidatos)")
    for t in (0.2, 1.0, 2.0):
        p = (z / t).softmax(-1)
        v, i = p.topk(5)
        mejores = ", ".join(
            f"{tok.decode(int(n))!r} {100 * float(x):.1f}"
            for x, n in zip(v, i)
        )
        print(f"  T={t}: {mejores} | para el 90 %: {cuantos(p, 0.9)}")

# 2. Escribir siempre con el favorito.
def favorito(textos, tokens):
    ids = tok(textos, return_tensors="pt").input_ids
    with torch.no_grad():
        salida = modelo.generate(
            ids, max_new_tokens=tokens, do_sample=False,
            pad_token_id=tok.eos_token_id, eos_token_id=None,
        )
    return salida[:, ids.shape[1]:]


uno = favorito([HORDA], 80)[0]
print("\nSiempre el favorito:\n ", tok.decode(uno))
print("Repetido, ¿igual?", torch.equal(uno, favorito([HORDA], 80)[0]))

# 3. La misma pregunta sola y en un lote, con siete vecinas igual de largas.
RUIDO = tok(open(__file__, encoding="utf-8").read()).input_ids


def nota_en_lote(tamano):
    mia = tok(HORDA).input_ids
    n = len(mia)
    lote = [mia] + [RUIDO[k * n:(k + 1) * n] for k in range(1, tamano)]
    with torch.no_grad():
        return modelo(torch.tensor(lote)).logits[0, -1].float()


for tipo in (torch.float32, torch.bfloat16):
    modelo = modelo.to(tipo)
    sola, otra, lote = nota_en_lote(1), nota_en_lote(1), nota_en_lote(8)
    print(f"\n{tipo}. Sola dos veces: {float((sola - otra).abs().max())}")
    print("Sola o con siete vecinas, lo que más:",
          float((sola - lote).abs().max()),
          "| cambian", int((sola != lote).sum()), "de", len(sola))
    for z in (sola, lote):
        v, i = z.topk(3)
        print("  ", [(tok.decode(int(n)), round(float(x), 5))
                     for x, n in zip(v, i)])
