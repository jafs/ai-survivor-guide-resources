"""Un modelo de bigramas: la letra que viene, sabiendo solo la última.

    python bigramas.py
"""
import math
import random
from collections import Counter, defaultdict
from pathlib import Path

texto = (Path(__file__).parent / "escenas.txt").read_text("utf-8")
vistas, aparte = texto.split("\nCORTE\n")
letras = sorted(set(vistas + aparte))

# Aprender es contar: qué letra ha venido detrás de cada una.
cuentas = defaultdict(Counter)
for letra, siguiente in zip(vistas, vistas[1:]):
    cuentas[letra][siguiente] += 1


def probabilidad(letra, siguiente):
    # El 0,1 evita dar por imposible una pareja que no hemos visto.
    fila = cuentas[letra]
    return (fila[siguiente] + 0.1) / (fila.total() + 0.1 * len(letras))


def error(texto):
    pares = list(zip(texto, texto[1:]))
    return -sum(math.log(probabilidad(a, b)) for a, b in pares) / len(pares)


def escribir(texto, cuantas):
    for _ in range(cuantas):
        fila = cuentas[texto[-1]]
        texto += random.choices(list(fila), list(fila.values()))[0]
    return texto


if __name__ == "__main__":
    random.seed(1)
    for nombre, trozo in [("aprender", vistas), ("aparte", aparte)]:
        e = error(trozo)
        print(f"{nombre}: error {e:.2f}, duda entre {math.exp(e):.1f}")
    print("Detrás de la q:", cuentas["q"].most_common(3))
    print("Detrás de la a:", cuentas["a"].most_common(5))
    print(escribir("Octavia ", 300))
