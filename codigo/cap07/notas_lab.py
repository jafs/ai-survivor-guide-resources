"""Guarda en notas.json las notas de un modelo pequeño, para la práctica.

    python notas_lab.py CARPETA_DEL_MODELO

De cada frase van los 60 mejores candidatos y el resto resumido en tramos
de una décima, que basta para rehacer el reparto a cualquier temperatura.
Mismo modelo y mismas condiciones que medir.py.
"""
import json
import sys
from collections import Counter

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

FRASES = (
    "Cuidado, la horda va hacia el",
    "Uno, dos, tres, cuatro,",
    "París es la capital de",
)

torch.set_num_threads(2)
ruta = sys.argv[1]
tok = AutoTokenizer.from_pretrained(ruta, local_files_only=True)
modelo = AutoModelForCausalLM.from_pretrained(
    ruta, local_files_only=True, dtype=torch.float32
).eval()

salida = []
for frase in FRASES:
    ids = tok([frase], return_tensors="pt").input_ids
    with torch.no_grad():
        z = modelo(ids).logits[0, -1]
    v, i = z.sort(descending=True)
    cola = Counter(round(x, 1) for x in v[60:].tolist())
    salida.append({
        "frase": frase,
        "mejores": [[tok.decode(int(n)), round(float(x), 3)]
                    for x, n in zip(v[:60], i[:60])],
        "cola": sorted(cola.items(), reverse=True),
    })
    p = z.softmax(-1).max()
    print(frase, f"{100 * float(p):.1f} %, cola en {len(cola)} tramos")

with open("notas.json", "w", encoding="utf-8", newline="\n") as f:
    json.dump(salida, f, ensure_ascii=False, separators=(",", ":"))
