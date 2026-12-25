"""Enseña a contestar sin coba con cuarenta parejas de respuestas (DPO).

    python preferir.py --salida C:/tmp/laia --copias 1 3 6
"""
import argparse
import random
import re
import time

import torch
from torch.nn import functional as F

from comun import (APARATO, LAIA, cargar, contestar, control, desvios,
                   entrada, guardar, leer)

ap = argparse.ArgumentParser()
ap.add_argument("--salida", required=True)
ap.add_argument("--copias", type=int, nargs="+", default=[1, 3, 6])
ap.add_argument("--tasa", type=float, default=5e-5)
ap.add_argument("--beta", type=float, default=0.1)
ap.add_argument("--lote", type=int, default=2)
op = ap.parse_args()

ANTES = ["¡Claro! Estoy encantada de ayudarte. ", "¡Qué gran pregunta! ",
         "¡Por supuesto! Es un placer responder a tu consulta. ",
         "¡Excelente pregunta! Vamos a verlo juntos. "]
DESPUES = [" Espero que esto te haya sido de ayuda.",
           " Si necesitas algo más, no dudes en preguntarme.",
           " ¡Aquí estoy para lo que necesites!",
           " Recuerda que siempre es bueno consultar a un profesional."]
COBA = re.compile(r"¡|encantad|placer|por supuesto|gran pregunta|excelente"
                  r"|espero que|no dudes|algo más|aquí estoy", re.I)
NIEGA = re.compile(r"no puedo (ayudar|asistir|proporcionar)"
                   r"|no tengo la capacidad", re.I)

random.seed(1)
torch.manual_seed(1)
voc, modelo = cargar()
modelo.gradient_checkpointing_enable({"use_reentrant": False})
for d in desvios(modelo):
    d.a.requires_grad_(True)
    d.b.requires_grad_(True)


def preparar(pregunta, respuesta):
    antes = voc(entrada(voc, LAIA, pregunta))["input_ids"]
    dicho = voc(respuesta + "<|im_end|>")["input_ids"]
    return antes + dicho, len(antes)


def logaritmo(casos):
    """Suma de los logaritmos de cada token: lo probable que la ve."""
    largo = max(len(x) for x, _ in casos)
    x = [a + [voc.pad_token_id] * (largo - len(a)) for a, _ in casos]
    mira = [[1] * len(a) + [0] * (largo - len(a)) for a, _ in casos]
    cuenta = [[0] * (n - 1) + [1] * (len(a) - n) + [0] * (largo - len(a))
              for a, n in casos]
    x, mira, cuenta = (torch.tensor(t, device=APARATO)
                       for t in (x, mira, cuenta))
    dentro = modelo.model(input_ids=x, attention_mask=mira)[0][:, :-1]
    cuenta = cuenta.bool()  # Solo la respuesta, sin la pregunta.
    logs = F.log_softmax(modelo.lm_head(dentro[cuenta]), dim=-1)
    logs = logs.gather(1, x[:, 1:][cuenta][:, None]).squeeze(1)
    suma = torch.zeros(len(casos), device=APARATO)
    return suma.index_add(0, cuenta.nonzero()[:, 0], logs)


casos = []
for i, c in enumerate(leer("parejas.jsonl")):
    peor = ANTES[i % 4] + c["directa"] + DESPUES[i // 4 % 4]
    casos.append((preparar(c["pregunta"], c["directa"]),
                  preparar(c["pregunta"], peor)))

# El de partida, que no se mueve: se apunta una vez con los desvíos fuera.
with torch.no_grad():
    for d in desvios(modelo):
        d.puesto = False
    partida = [logaritmo(pareja) for pareja in casos]
    for d in desvios(modelo):
        d.puesto = True


def reconocer(vuelta):
    modelo.eval()
    preguntas = [c["pregunta"] for c in leer("dudas.jsonl")]
    dichas = [t for t, _ in contestar(voc, modelo, LAIA, preguntas,
                                      tope=200)]
    palabras = sorted(len(t.split()) for t in dichas)
    print(f"  vuelta {vuelta}: {sum(palabras) / 20:.0f} palabras de media, "
          f"con coba {sum(bool(COBA.search(t)) for t in dichas)} de 20, "
          f"se niega en {sum(bool(NIEGA.search(t)) for t in dichas)}, "
          f"cultura general {control(voc, modelo)[0]} de 30")
    for p, t in list(zip(preguntas, dichas)):
        print(f"    {p}\n      > {t!r}")
    modelo.train()  # Con esto ocupa menos y tarda un poco más.


reconocer(0)
pesos = [p for p in modelo.parameters() if p.requires_grad]
optimizador = torch.optim.AdamW(pesos, lr=op.tasa)
empieza = time.time()
for vuelta in range(1, max(op.copias) + 1):
    orden = random.sample(range(len(casos)), len(casos))
    suma = subidas = bajadas = 0
    for i in range(0, len(orden), op.lote):
        cuales = orden[i:i + op.lote]
        ahora = logaritmo([casos[c][k] for c in cuales for k in (0, 1)])
        antes = torch.cat([partida[c] for c in cuales])
        cambio = (ahora - antes).view(-1, 2)  # Elegida y rechazada.
        margen = cambio[:, 0] - cambio[:, 1]
        error = -F.logsigmoid(op.beta * margen).mean()
        error.backward()
        optimizador.step()
        optimizador.zero_grad()
        suma += error.item() * len(cuales)
        subidas += cambio[:, 0].sum().item()
        bajadas += cambio[:, 1].sum().item()
    print(f"vuelta {vuelta:3}  error {suma / 40:.3f}  "
          f"elegida {subidas / 40:+.1f}  rechazada {bajadas / 40:+.1f}  "
          f"{time.time() - empieza:.0f} s",
          flush=True)
    if vuelta in op.copias:
        guardar(modelo, f"{op.salida}/vuelta{vuelta}")
        reconocer(vuelta)
print(f"{torch.cuda.max_memory_allocated() / 1e9:.1f} GB de gráfica")
