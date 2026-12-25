"""LoRA a mano con una tabla de 16 x 16, sin más librerías que numpy.

La tabla W está congelada. El oficio nuevo pide W + D, y solo se nos deja
mover A y B, dos tablas estrechas cuyo producto hace de corrección.
"""
import numpy as np

azar = np.random.default_rng(32)
N = 16
W = azar.normal(size=(N, N))


def correccion(rango):
    """El cambio que pide el oficio, hecho a propósito con ese rango."""
    return azar.normal(size=(N, rango)) @ azar.normal(size=(rango, N))


def ajustar(x, y, r, pasos=6000, tasa=0.02):
    """Aprende A y B con descenso de gradiente. W no se toca."""
    A = azar.normal(size=(r, N)) * 0.1
    B = np.zeros((N, r))
    errores = []
    for _ in range(pasos):
        fallo = x @ W.T + x @ A.T @ B.T - y
        errores.append((fallo ** 2).mean())
        cuesta = 2 * fallo.T @ x / len(x)  # Lo que se movería W.
        cuesta_A, cuesta_B = B.T @ cuesta, cuesta @ A.T
        A -= tasa * cuesta_A
        B -= tasa * cuesta_B
    return A, B, errores


if __name__ == "__main__":
    b, a = np.array([[2], [0], [-1], [1]]), np.array([[1, 0, 3, -2]])
    print("Rango 1 con números redondos:", b @ a, sep="\n")
    for pide in (1, 2, 4):
        x = azar.normal(size=(200, N))
        y = x @ (W + correccion(pide)).T
        for r in (1, 2, 4):
            A, B, e = ajustar(x, y, r)
            print(f"el oficio pide rango {pide}, libreta de rango {r}: "
                  f"{A.size + B.size} números de {W.size}, "
                  f"error {e[0]:.2f} -> {e[-1]:.2f}")
