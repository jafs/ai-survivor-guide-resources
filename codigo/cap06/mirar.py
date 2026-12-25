"""A quién mira «su» dentro de un modelo de verdad (capítulo 6).

Hace falta: pip install torch transformers
Se ejecuta con: python mirar.py [carpeta del modelo]
La primera vez descarga Qwen2.5-0.5B, que ocupa alrededor de 1 GB. Con otro
modelo los números cambian.
"""
import sys

import torch
from transformers import AutoModelForCausalLM, AutoTokenizer

RUTA = sys.argv[1] if len(sys.argv) > 1 else "Qwen/Qwen2.5-0.5B"
torch.set_num_threads(2)
corta = AutoTokenizer.from_pretrained(RUTA)
modelo = AutoModelForCausalLM.from_pretrained(
    RUTA, dtype=torch.float32, attn_implementation="eager"
).eval()


def mirar(frase, quien, nombres, vez=1):
    """Reparto de `quien` en cada cabeza: [capa, cabeza, token mirado]."""
    e = corta(frase, return_tensors="pt", return_offsets_mapping=True)
    sitios = e.pop("offset_mapping")[0].tolist()
    with torch.no_grad():
        salida = modelo(**e, output_attentions=True)
    reparto = torch.stack([capa[0] for capa in salida.attentions])

    def tokens(palabra, vez=1):
        i = -1
        for _ in range(vez):
            i = frase.index(palabra, i + 1)
        fin = i + len(palabra)
        return [n for n, (a, b) in enumerate(sitios) if a < fin and b > i]

    fila = reparto[:, :, tokens(quien, vez)[-1], :]
    return fila, {n: fila[:, :, tokens(n)].sum(-1) for n in nombres}


def nombre(posicion, cabezas):
    return f"capa {posicion // cabezas + 1}, cabeza {posicion % cabezas + 1}"


nota = (
    "Dile a Octavia que Marcos se ha dejado su fusil en su torre "
    "y que lo recoja antes de que llueva."
)
fila, dado = mirar(nota, " su", ["Octavia", "Marcos"])
capas, cabezas, _ = fila.shape
total = capas * cabezas
print("Cabezas:", total)
primero = fila[:, :, 0]
print("Más de la mitad al primer token:", (primero > 0.5).sum().item())
print("Media al primer token:", round(primero.mean().item(), 2))
for n in ("Marcos", "Octavia"):
    valores, sitios = dado[n].flatten().topk(3)
    for v, p in zip(valores.tolist(), sitios.tolist()):
        c, h = divmod(p, cabezas)
        otro = "Octavia" if n == "Marcos" else "Marcos"
        print(f"  {nombre(p, cabezas)}: {n} {v:.2f}, "
              f"{otro} {dado[otro][c, h].item():.2f}")

# La cabeza que más mira a Marcos, ¿busca a quien ha dejado la cosa o al
# nombre que tiene más cerca? Se prueba con otra gente y dándole la vuelta.
mejor = dado["Marcos"].flatten().argmax().item()
c, h = divmod(mejor, cabezas)
gente = ["Julia", "Claudia", "Santi", "Andreu", "Diego", "Nora"]
cosas = ["bloc", "abrigo"]
moldes = {
    "Quien lo ha dejado es el nombre más cercano":
        "Dile a {b} que {a} se ha dejado su {c} en la mesa.",
    "Quien lo ha dejado es el nombre más lejano":
        "Hoy {a}, que venía con {b}, se ha dejado su {c} en la mesa.",
}
print("Prueba de la", nombre(mejor, cabezas))
for titulo, molde in moldes.items():
    gana = casos = 0
    for a in gente:
        for b in gente:
            if a == b:
                continue
            for cosa in cosas:
                _, d = mirar(molde.format(a=a, b=b, c=cosa), " su", [a, b])
                gana += (d[a][c, h] > d[b][c, h]).item()
                casos += 1
    print(f"  {titulo}: {gana} de {casos}")
