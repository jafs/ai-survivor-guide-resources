"""Acuerdo entre dos personas que etiquetan lo mismo: la kappa de Cohen."""
from collections import Counter


def kappa(una, otra):
    n = len(una)
    coinciden = sum(a == b for a, b in zip(una, otra, strict=True)) / n
    votos_una, votos_otra = Counter(una), Counter(otra)
    azar = sum(votos_una[e] * votos_otra[e] for e in votos_una) / n**2
    return coinciden, azar, (coinciden - azar) / (1 - azar)


def etiquetas(casillas):
    """De {(una, otra): cuántas} a las dos listas de etiquetas."""
    pares = [par for par, veces in casillas.items() for _ in range(veces)]
    return zip(*pares)


preguntas = {
    "¿entiende o repite? (Claudia, Julia)": {
        ("repite", "repite"): 35, ("repite", "entiende"): 15,
    },
    "¿usa algo que le dijeron antes? (Claudia, Julia)": {
        ("sí", "sí"): 27, ("sí", "no"): 3, ("no", "sí"): 3, ("no", "no"): 17,
    },
}
if __name__ == "__main__":
    for pregunta, casillas in preguntas.items():
        coinciden, azar, k = kappa(*etiquetas(casillas))
        print(pregunta)
        print(f"  coinciden {coinciden:.2f}, por azar {azar:.2f}", end="")
        print(f", kappa {k:.2f}")
