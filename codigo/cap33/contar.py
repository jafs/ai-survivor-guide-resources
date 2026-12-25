"""Contar más letras: el contador del capítulo 8 con las escenas.

    python contar.py

Compara lo que duda un modelo que solo cuenta según las letras que mira.
"""
import math
import re
from collections import Counter
from pathlib import Path

texto = (Path(__file__).parent / "escenas.txt").read_text("utf-8")
vistas, aparte = texto.split("\nCORTE\n")
signos = len(set(vistas + aparte))


def leer(texto, orden):
    pistas, parejas = Counter(), Counter()
    for i in range(orden, len(texto)):
        for n in range(orden + 1):
            pistas[texto[i - n:i]] += 1
            parejas[texto[i - n:i + 1]] += 1
    return pistas, parejas


def probabilidad(cuentas, pista, letra):
    # Si la pista ha salido poco, se apoya en la que tiene una menos.
    pistas, parejas = cuentas
    p = 1 / signos
    for n in range(len(pista) + 1):
        corta = pista[len(pista) - n:]
        p = (parejas[corta + letra] + 5 * p) / (pistas[corta] + 5)
    return p


for orden in (0, 1, 2, 3, 4, 5, 6, 8, 12):
    cuentas = leer(vistas, orden)
    suma = 0.0
    for i in range(orden, len(aparte)):
        suma -= math.log(probabilidad(
            cuentas, aparte[i - orden:i], aparte[i]))
    duda = math.exp(suma / (len(aparte) - orden))
    print(f"Mirando {orden} letras duda entre {duda:.1f}")

# Por qué empeora con pistas largas: muchas no las ha visto nunca.
ya = {vistas[i:i + 8] for i in range(len(vistas) - 7)}
pistas = [aparte[i:i + 8] for i in range(len(aparte) - 7)]
nuevas = sum(p not in ya for p in pistas) / len(pistas)
print(f"Pistas de 8 letras que son nuevas: {nuevas:.0%}")

# Y por qué no va por palabras: la mayoría sale una o dos veces.
veces = Counter(re.findall(r"\w+", vistas.lower())).values()
raras = sum(v <= 2 for v in veces) / len(veces)
print(f"Palabras distintas: {len(veces)}, "
      f"y salen una o dos veces el {raras:.0%}")
