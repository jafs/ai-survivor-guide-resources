"""La fórmula de DPO con tres respuestas y una pareja. Sin librerías.

    python dpo.py
"""
from math import exp, log

RESPUESTAS = ["Quedan doce litros.", "¡Qué gran pregunta!", "No lo sé."]
PARTIDA = [0.60, 0.30, 0.10]  # Lo probable que ve cada una al empezar.
ELEGIDA, RECHAZADA = 2, 0  # Preferimos que no se invente los litros.


def softmax(notas):
    e = [exp(n) for n in notas]
    return [x / sum(e) for x in e]


def entrenar(beta, pasos, tasa=1.0, ver=()):
    notas = [log(p) for p in PARTIDA]  # El modelo que se mueve.
    for paso in range(pasos + 1):
        p = softmax(notas)  # Lo que el modelo que aprende ve ahora.
        sube = log(p[ELEGIDA] / PARTIDA[ELEGIDA])
        baja = log(p[RECHAZADA] / PARTIDA[RECHAZADA])
        margen = sube - baja
        acierto = 1 / (1 + exp(-beta * margen))  # Sigmoide.
        error = -log(acierto)
        if paso in ver:
            reparto = "  ".join(f"{100 * x:5.1f} %" for x in p)
            print(f"{paso:5}  {error:.3f}  {margen:5.2f}  {reparto}")
        # Derivada del error respecto a cada nota.
        empuje = beta * (1 - acierto)
        notas[ELEGIDA] += tasa * empuje
        notas[RECHAZADA] -= tasa * empuje
    return p


if __name__ == "__main__":
    print(RESPUESTAS)
    for beta in (1, 0.1):
        print(f"beta {beta}: paso, error, margen y reparto")
        entrenar(beta, 1000, ver=(0, 1, 2, 5, 10, 100, 1000))
