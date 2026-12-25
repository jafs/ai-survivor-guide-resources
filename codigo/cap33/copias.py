"""Mira cuánto se ha inventado el modelo y cuánto ha copiado.

    python copias.py salida/muestras.txt

De cada muestra dice cuántas palabras existen (están en alguna parte
del libro) y cuál es el trozo más largo copiado letra por letra.
"""
import re
import sys
from pathlib import Path

texto = (Path(__file__).parent / "escenas.txt").read_text("utf-8")
vistas = texto.split("\nCORTE\n")[0]
palabras = set(re.findall(r"\w+", texto.lower()))


def copia_mas_larga(muestra):
    mejor = ""
    for i in range(len(muestra)):
        while muestra[i:i + len(mejor) + 1] in vistas:
            if i + len(mejor) + 1 > len(muestra):
                break
            mejor = muestra[i:i + len(mejor) + 1]
    return mejor


for trozo in Path(sys.argv[1]).read_text("utf-8").split("=== ")[1:]:
    titulo, muestra = trozo.split("\n", 1)
    # La primera palabra se la dimos nosotros y la última va cortada.
    escritas = re.findall(r"\w+", muestra.lower())[1:-1]
    reales = sum(p in palabras for p in escritas) / len(escritas)
    copia = copia_mas_larga(muestra.strip())
    print(f"{titulo}: {reales:.0%} de palabras que existen, "
          f"copia de {len(copia)} letras: {copia!r}")
