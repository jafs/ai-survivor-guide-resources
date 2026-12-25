"""GRPO de juguete: un modelo que solo sabe dar cinco respuestas.

    python grpo.py

Se le pregunta «¿Cuánto es 7 por 8?». En cada paso se sortean ocho
respuestas, el corrector pone un 1 o un 0 a cada una y las que quedan por
encima de la media del grupo suben. Python a secas.
"""
from math import exp, log
from random import Random

RESPUESTAS = {"54": 0.40, "63": 0.30, "No lo sé": 0.15,
              "Entre 54, 55, 56 y 57": 0.10, "56": 0.05}
GRUPO, TASA, PASOS = 8, 0.3, 400


def estricto(respuesta):
    return float(respuesta == "56")


def despistado(respuesta):
    return float("56" in respuesta)


def softmax(notas):
    total = sum(map(exp, notas))
    return [exp(n) / total for n in notas]


def entrenar(corrector, semilla):
    azar = Random(semilla)
    textos = list(RESPUESTAS)
    notas = [log(p) for p in RESPUESTAS.values()]
    for _ in range(PASOS):
        p = softmax(notas)
        grupo = azar.choices(range(len(textos)), p, k=GRUPO)
        premios = [corrector(textos[i]) for i in grupo]
        media = sum(premios) / GRUPO
        # Lo que se mueve cada nota: ventaja por (1 si es la suya) - p.
        cambio = [0.0] * len(textos)
        for i, premio in zip(grupo, premios):
            for j in range(len(textos)):
                cambio[j] += (premio - media) * ((i == j) - p[j]) / GRUPO
        notas = [n + TASA * c for n, c in zip(notas, cambio)]
    return softmax(notas)


if __name__ == "__main__":
    print("Al empezar:", {t: f"{p:.0%}" for t, p in RESPUESTAS.items()})
    for corrector in (estricto, despistado):
        finales = [entrenar(corrector, s) for s in range(200)]
        media = [sum(f[j] for f in finales) / 200 for j in range(5)]
        print(corrector.__name__,
              {t: f"{m:.0%}" for t, m in zip(RESPUESTAS, media)})
        trampa = sum(f[3] > f[4] for f in finales)
        print("  gana la lista de números en", trampa, "de 200")
