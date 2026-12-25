"""Un GPT de bolsillo que aprende a escribir letra a letra.

    python mini_gpt.py                        el del capítulo
    python mini_gpt.py --escribir "Octavia "  usa la copia guardada
"""
import argparse
import math
import time
from pathlib import Path

import torch
from torch import nn
from torch.nn import functional as F

ap = argparse.ArgumentParser()
ap.add_argument("--contexto", type=int, default=128)  # Letras que mira.
ap.add_argument("--ancho", type=int, default=128)  # Números por letra.
ap.add_argument("--cabezas", type=int, default=4)
ap.add_argument("--capas", type=int, default=4)
ap.add_argument("--lote", type=int, default=64)  # Trozos en cada paso.
ap.add_argument("--pasos", type=int, default=4000)
ap.add_argument("--tasa", type=float, default=1e-3)
ap.add_argument("--apagon", type=float, default=0.0)  # Dropout.
ap.add_argument("--parte", type=float, default=1.0)  # Texto que lee.
ap.add_argument("--cada", type=int, default=100)  # Pasos entre exámenes.
ap.add_argument("--semilla", type=int, default=1)
ap.add_argument("--salida", default="salida")
ap.add_argument("--escribir")
ap.add_argument("--medir", action="store_true")
ap.add_argument("--copia", default="mejor")  # O «final».
op = ap.parse_args()

torch.manual_seed(op.semilla)
aparato = "cuda" if torch.cuda.is_available() else "cpu"

# 1. Los datos: cada letra es un número.
carpeta = Path(__file__).parent
texto = (carpeta / "escenas.txt").read_text("utf-8")
vistas, aparte = texto.split("\nCORTE\n")
letras = sorted(set(vistas + aparte))
vistas = vistas[-int(len(vistas) * op.parte):]
numero = {letra: i for i, letra in enumerate(letras)}


def codificar(t):
    return torch.tensor([numero[letra] for letra in t], device=aparato)


def descodificar(numeros):
    return "".join(letras[n] for n in numeros)


def lote(datos):
    # Trozos al azar, y lo mismo corrido una letra: las respuestas.
    inicio = torch.randint(len(datos) - op.contexto, (op.lote, 1))
    donde = (inicio + torch.arange(op.contexto + 1)).to(aparato)
    trozos = datos[donde]
    return trozos[:, :-1], trozos[:, 1:]


# 2. Las piezas del modelo.
class Atencion(nn.Module):
    def __init__(self):
        super().__init__()
        self.cqv = nn.Linear(op.ancho, 3 * op.ancho, bias=False)
        self.salida = nn.Linear(op.ancho, op.ancho)
        futuro = torch.ones(op.contexto, op.contexto).triu(1).bool()
        self.register_buffer("futuro", futuro)

    def forward(self, x):
        lotes, largo, ancho = x.shape
        partes = self.cqv(x).view(lotes, largo, op.cabezas, -1)
        c, k, v = partes.transpose(1, 2).chunk(3, dim=-1)
        # Cuánto le interesa a cada letra cada una de las anteriores.
        notas = c @ k.transpose(-2, -1) / math.sqrt(k.size(-1))
        notas = notas.masked_fill(self.futuro[:largo, :largo], -math.inf)
        reparto = F.dropout(notas.softmax(-1), op.apagon, self.training)
        mezcla = (reparto @ v).transpose(1, 2).reshape(lotes, largo, ancho)
        return self.salida(mezcla)


class Bloque(nn.Module):
    def __init__(self):
        super().__init__()
        self.norma1 = nn.LayerNorm(op.ancho)
        self.atencion = Atencion()
        self.norma2 = nn.LayerNorm(op.ancho)
        self.red = nn.Sequential(
            nn.Linear(op.ancho, 4 * op.ancho),
            nn.GELU(),
            nn.Linear(4 * op.ancho, op.ancho),
        )
        self.apagon = nn.Dropout(op.apagon)

    def forward(self, x):
        x = x + self.apagon(self.atencion(self.norma1(x)))
        return x + self.apagon(self.red(self.norma2(x)))


class MiniGPT(nn.Module):
    def __init__(self):
        super().__init__()
        self.letra = nn.Embedding(len(letras), op.ancho)
        self.posicion = nn.Embedding(op.contexto, op.ancho)
        self.bloques = nn.Sequential(*[Bloque() for _ in range(op.capas)])
        self.norma = nn.LayerNorm(op.ancho)
        self.final = nn.Linear(op.ancho, len(letras))

    def forward(self, x):
        sitio = torch.arange(x.size(1), device=x.device)
        x = self.letra(x) + self.posicion(sitio)
        return self.final(self.norma(self.bloques(x)))


def error(puntos, respuesta):
    return F.cross_entropy(puntos.flatten(0, 1), respuesta.flatten())


# 3. Examinar y escribir, sin aprender nada.
@torch.no_grad()
def examinar(modelo, datos):
    # Devuelve el error medio y qué parte de las letras acierta.
    modelo.eval()
    n = (len(datos) - 1) // op.contexto * op.contexto
    entrada = datos[:n].view(-1, op.contexto)
    respuesta = datos[1:n + 1].view(-1, op.contexto)
    suma = aciertos = 0.0
    for e, r in zip(entrada.split(512), respuesta.split(512)):
        puntos = modelo(e)
        suma += error(puntos, r).item() * r.numel()
        aciertos += (puntos.argmax(-1) == r).sum().item()
    modelo.train()
    return suma / n, aciertos / n


@torch.no_grad()
def escribir(modelo, principio, cuantas, temperatura=0.8, dado=7):
    modelo.eval()
    azar = torch.Generator(aparato).manual_seed(dado)
    x = codificar(principio)[None]
    for _ in range(cuantas):
        puntos = modelo(x[:, -op.contexto:])[0, -1] / temperatura
        elegida = torch.multinomial(
            puntos.softmax(-1), 1, generator=azar)
        x = torch.cat([x, elegida[None]], dim=1)
    modelo.train()
    return descodificar(x[0].tolist())


# 4. El bucle.
modelo = MiniGPT().to(aparato)
salida = carpeta / op.salida
salida.mkdir(exist_ok=True)
if op.escribir or op.medir:
    copia = salida / f"{op.copia}.pt"
    modelo.load_state_dict(torch.load(copia, map_location=aparato))
    if op.escribir:
        print(escribir(modelo, op.escribir, 500, dado=op.semilla))
    else:  # La duda si siempre tiene delante todas sus pistas.
        t = codificar(aparte).unfold(0, op.contexto + 1, 1)
        with torch.no_grad():
            p = [modelo(x[:, :-1])[:, -1:] for x in t.split(512)]
        print(error(torch.cat(p), t[:, -1:]).exp().item())
    raise SystemExit

datos_vistas, datos_aparte = codificar(vistas), codificar(aparte)
ajuste = torch.optim.AdamW(modelo.parameters(), lr=op.tasa)
total = sum(p.numel() for p in modelo.parameters())
print(f"{total} parámetros, {len(letras)} signos, en {aparato}")


def apuntar(fichero, texto):
    with open(salida / fichero, "a", encoding="utf-8") as f:
        f.write(texto + "\n")


for viejo in ("curvas.csv", "muestras.txt"):
    (salida / viejo).unlink(missing_ok=True)
apuntar("curvas.csv", "paso,vistas,aparte,acierta,acierta_aparte,s")
mejor, arranque = math.inf, time.time()
for paso in range(op.pasos + 1):
    if paso % op.cada == 0:
        a, bien_a = examinar(modelo, datos_vistas)
        b, bien_b = examinar(modelo, datos_aparte)
        fila = f"{paso},{a:.4f},{b:.4f},{bien_a:.4f},{bien_b:.4f}"
        fila += f",{time.time() - arranque:.0f}"
        print(fila)
        apuntar("curvas.csv", fila)
        muestra = escribir(modelo, "Octavia ", 400)
        apuntar("muestras.txt", f"=== paso {paso}\n{muestra}\n")
        if b < mejor:  # La copia que nos quedaremos.
            mejor = b
            torch.save(modelo.state_dict(), salida / "mejor.pt")
    entrada, respuesta = lote(datos_vistas)
    fallo = error(modelo(entrada), respuesta)
    ajuste.zero_grad()
    fallo.backward()
    ajuste.step()
torch.save(modelo.state_dict(), salida / "final.pt")
