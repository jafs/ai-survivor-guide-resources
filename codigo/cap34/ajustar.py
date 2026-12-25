"""Ajusta el modelo pequeño con el cuaderno de Hugo.

    python ajustar.py --salida C:/tmp/hugo --copias 2 20
    python ajustar.py --salida C:/tmp/sinfin --copias 2 20 --sin-final
"""
import argparse
import random
import time

import torch
from torch.nn import functional as F

from comun import (APARATO, HUGO, cargar, desvios, entrada, guardar, leer)

ap = argparse.ArgumentParser()
ap.add_argument("--salida", required=True)
ap.add_argument("--copias", type=int, nargs="+", default=[3, 30])
ap.add_argument("--tasa", type=float, default=2e-4)
ap.add_argument("--lote", type=int, default=4)
ap.add_argument("--sin-final", action="store_true")
op = ap.parse_args()

random.seed(1)
torch.manual_seed(1)
voc, modelo = cargar()
modelo.gradient_checkpointing_enable({"use_reentrant": False})
modelo.train()  # Con esto ocupa menos y tarda un poco más.
for d in desvios(modelo):
    d.a.requires_grad_(True)
    d.b.requires_grad_(True)


def preparar(caso):
    antes = voc(entrada(voc, HUGO, caso["puerta"]))["input_ids"]
    final = "" if op.sin_final else "<|im_end|>"
    respuesta = voc(caso["hugo"] + final)["input_ids"]
    # Con -100 no se corrige: lo que dice la puerta no hay que aprenderlo.
    return antes + respuesta, [-100] * len(antes) + respuesta


def perdida(casos):
    largo = max(len(x) for x, _ in casos)
    relleno = voc.pad_token_id
    x = [[relleno] * (largo - len(a)) + a for a, _ in casos]
    y = [[-100] * (largo - len(b)) + b for _, b in casos]
    mira = [[0] * (largo - len(a)) + [1] * len(a) for a, _ in casos]
    x, y, mira = (torch.tensor(t, device=APARATO) for t in (x, y, mira))
    dentro = modelo.model(input_ids=x, attention_mask=mira)[0][:, :-1]
    y = y[:, 1:]
    cuenta = y != -100  # Solo la respuesta, que así cabe en la gráfica.
    return F.cross_entropy(modelo.lm_head(dentro[cuenta]), y[cuenta])


vistos = [preparar(c) for c in leer("cuaderno.jsonl")]
aparte = [preparar(c) for c in leer("aparte.jsonl")]
pesos = [p for p in modelo.parameters() if p.requires_grad]
print(f"{len(vistos)} casos, {sum(p.numel() for p in pesos):,} números")
optimizador = torch.optim.AdamW(pesos, lr=op.tasa)
empieza = time.time()

for vuelta in range(1, max(op.copias) + 1):
    random.shuffle(vistos)
    suma = 0
    for i in range(0, len(vistos), op.lote):
        error = perdida(vistos[i:i + op.lote])
        error.backward()
        torch.nn.utils.clip_grad_norm_(pesos, 1.0)
        optimizador.step()
        optimizador.zero_grad()
        suma += error.item() * len(vistos[i:i + op.lote])
    with torch.no_grad():
        nuevo = perdida(aparte).item()
    print(f"vuelta {vuelta:3}  vistos {suma / len(vistos):.3f}  "
          f"aparte {nuevo:.3f}  {time.time() - empieza:.0f} s", flush=True)
    if vuelta in op.copias:
        guardar(modelo, f"{op.salida}/vuelta{vuelta}")

if APARATO == "cuda":
    print(f"{torch.cuda.max_memory_allocated() / 1e9:.1f} GB de gráfica")
