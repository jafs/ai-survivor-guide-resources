"""Cuantiza pesos a mano: primero ocho y luego 32 neuronas de verdad.

    python cuantizar.py          (necesita pesos.json, que está al lado)
"""
import json
import random
from pathlib import Path


def cuantizar(pesos, bits):
    tope = 2 ** (bits - 1) - 1
    escala = max(abs(p) for p in pesos) / tope
    enteros = [round(p / escala) for p in pesos]
    return enteros, escala


def recuperar(enteros, escala):
    return [n * escala for n in enteros]


def por_bloques(pesos, bits, largo):
    salida = []
    for i in range(0, len(pesos), largo):
        salida += recuperar(*cuantizar(pesos[i:i + largo], bits))
    return salida


def error(buenos, copia):
    """Tamaño típico del fallo, en tanto por ciento del de un peso."""
    fallo = sum((a - b) ** 2 for a, b in zip(buenos, copia))
    return 100 * (fallo / sum(a * a for a in buenos)) ** 0.5


neuronas = json.loads((Path(__file__).parent / "pesos.json").read_text())

ocho = neuronas[0][:8]
enteros, escala = cuantizar(ocho, 4)
print("pesos     ", *(f"{p:8.4f}" for p in ocho))
print("enteros   ", *(f"{n:8d}" for n in enteros))
print("recuperado", *(f"{p:8.4f}" for p in recuperar(enteros, escala)))
print(f"escala {escala:.6f}")

todos = [p for neurona in neuronas for p in neurona]
print(f"\n{len(todos)} pesos, el mayor {max(map(abs, todos)):.3f}")
print("bits  bits con escala  en bloques de 32  una sola escala")
for bits in (8, 6, 5, 4, 3, 2):
    con_escala = bits + 16 / 32
    bloques = error(todos, por_bloques(todos, bits, 32))
    junta = error(todos, por_bloques(todos, bits, len(todos)))
    print(f"{bits:4} {con_escala:16.1f} {bloques:16.1f} % {junta:14.1f} %")

# Lo que le importa a la red: el recuento de votos de cada neurona.
azar = random.Random(30)
entrada = [azar.gauss(0, 1) for _ in neuronas[0]]


def votar(pesos):
    return sum(p * e for p, e in zip(pesos, entrada))


print("\nneurona  exacta   8 bits   4 bits   2 bits")
for i, neurona in enumerate(neuronas[:6]):
    copias = [votar(por_bloques(neurona, b, 32)) for b in (8, 4, 2)]
    print(f"{i:7} {votar(neurona):7.3f}", *(f"{c:8.3f}" for c in copias))
signos = {
    b: sum(
        votar(n) * votar(por_bloques(n, b, 32)) < 0 for n in neuronas
    )
    for b in (8, 4, 3, 2)
}
print("cambian de signo, de 32:", signos)
