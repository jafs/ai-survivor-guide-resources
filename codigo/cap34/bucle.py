"""Cuánto más probable es una frase cuantas más veces se ha dicho ya.

    python bucle.py base C:/tmp/hugo/vuelta2
"""
import sys

import torch

from comun import APARATO, HUGO, cargar, entrada

FRASES = [
    " El generador perdió una correa y Diego la cambió.",
    " Soy Hugo. Estoy solo. Abrid la puerta, por favor.",
]
VECES = 8

for ajuste in sys.argv[1:]:
    voc, modelo = cargar(None if ajuste == "base" else ajuste)
    fin = voc.convert_tokens_to_ids("<|im_end|>")
    print(f"\n===== {ajuste}")
    for frase in FRASES:
        antes = voc(entrada(voc, HUGO, "¿Quién es?"))["input_ids"]
        dicha = voc(frase)["input_ids"]
        n = len(dicha)
        x = torch.tensor([antes + dicha * VECES], device=APARATO)
        with torch.no_grad():
            reparto = modelo(x).logits[0].softmax(-1)
        print(frase)
        for k in range(1, VECES):
            # Lo que da a cada token de la frase, dicha ya k veces.
            aqui = len(antes) + k * n - 1
            otra_vez = 1.0
            for i, token in enumerate(dicha):
                otra_vez *= reparto[aqui + i, token].item()
            print(f"  dicha {k}: la repite entera {100 * otra_vez:6.2f} %"
                  f"   se calla {100 * reparto[aqui, fin].item():6.2f} %")
