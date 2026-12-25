"""Un clasificador grande enseña a uno pequeño a leer cifras a mano.

    python destilar.py      (un par de minutos, sin gráfica)
"""
import torch
from sklearn.datasets import load_digits
from torch import nn
from torch.nn import functional as F

torch.set_num_threads(1)
cifras = load_digits()  # 1.797 cifras escritas a mano, de 8 x 8 puntos.
fotos = torch.tensor(cifras.data, dtype=torch.float32) / 16
cual = torch.tensor(cifras.target)

azar = torch.Generator().manual_seed(1)
orden = torch.randperm(len(fotos), generator=azar)
clase, examen = orden[:1000], orden[1000:]


def red(*anchos):
    capas = []
    for entran, salen in zip(anchos, anchos[1:]):
        capas += [nn.Linear(entran, salen), nn.ReLU()]
    return nn.Sequential(*capas[:-1])


def entrenar(modelo, error, pasos=500):
    optimizador = torch.optim.Adam(modelo.parameters(), lr=0.01)
    for _ in range(pasos):
        optimizador.zero_grad()
        error(modelo).backward()
        optimizador.step()
    return modelo


def acierta(modelo):
    bien = modelo(fotos[examen]).argmax(1) == cual[examen]
    return 100 * bien.float().mean().item()


def con_solucion(cuales):
    # Lo normal: la respuesta es una cifra y nada más.
    return lambda m: F.cross_entropy(m(fotos[cuales]), cual[cuales])


def con_maestro(maestro, cuales, T=4.0):
    # El alumno copia el reparto entero de probabilidades del maestro.
    with torch.no_grad():
        reparto = F.softmax(maestro(fotos[cuales]) / T, dim=1)
    return lambda m: T * T * F.kl_div(
        F.log_softmax(m(fotos[cuales]) / T, dim=1), reparto,
        reduction="batchmean")


def tamano(modelo):
    return sum(p.numel() for p in modelo.parameters())


torch.manual_seed(0)
maestro = entrenar(red(64, 256, 256, 10), con_solucion(clase), 200)
print(f"maestro: {tamano(maestro):,} números, {acierta(maestro):.1f} %")

pocas = clase[:100]
planes = {
    "100 cifras con su solución": con_solucion(pocas),
    "100 cifras, copiando al maestro": con_maestro(maestro, pocas),
    "1.000 cifras, copiando al maestro": con_maestro(maestro, clase),
    "1.000 cifras con su solución": con_solucion(clase),
}
for nombre, error in planes.items():
    notas = []
    for semilla in range(10):
        torch.manual_seed(semilla)
        notas.append(acierta(entrenar(red(64, 12, 10), error)))
    notas = torch.tensor(notas)
    print(f"alumno, {nombre:34} {notas.mean():.1f} %  "
          f"(de {notas.min():.1f} a {notas.max():.1f})")
print(f"alumno: {tamano(red(64, 12, 10)):,} números")

# Una cifra que el maestro acierta con dudas: esto es lo que se copia.
with torch.no_grad():
    notas = maestro(fotos[examen])
    seguro, dice = F.softmax(notas, dim=1).max(1)
    seguro[dice != cual[examen]] = 1
    for i in seguro.argsort()[:3].tolist() + [0]:
        print(f"\nfoto {examen[i]}, es un {cual[examen][i]}")
        for fila in (fotos[examen][i] * 16).view(8, 8).int().tolist():
            print("  " + "".join(" .:-=+*#@"[v // 2] * 2 for v in fila))
        for T in (1, 4):
            reparto = F.softmax(notas[i] / T, dim=0).tolist()
            print(f"  T = {T}: " + "  ".join(
                f"{c}: {100 * p:.2f} %" for c, p in enumerate(reparto)))
