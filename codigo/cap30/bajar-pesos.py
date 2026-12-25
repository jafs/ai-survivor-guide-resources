"""Baja 32 neuronas de verdad de un modelo publicado: 32 x 1.024 pesos.

    python bajar-pesos.py        escribe pesos.json

Usa Qwen3-0.6B, que tiene licencia Apache 2.0. No descarga el modelo:
pide al servidor los bytes que hacen falta, porque un fichero safetensors
empieza diciendo en qué posición está cada tabla de números.
"""
import json
import struct
import urllib.request

URL = "https://huggingface.co/Qwen/Qwen3-0.6B/resolve/main/model.safetensors"
TABLA = "model.layers.10.mlp.gate_proj.weight"
NEURONAS = 32


def leer(desde, cuantos):
    rango = f"bytes={desde}-{desde + cuantos - 1}"
    pedido = urllib.request.Request(URL, headers={"Range": rango})
    with urllib.request.urlopen(pedido) as respuesta:
        return respuesta.read()


largo = struct.unpack("<Q", leer(0, 8))[0]
ficha = json.loads(leer(8, largo))[TABLA]
filas, columnas = ficha["shape"]
crudo = leer(8 + largo + ficha["data_offsets"][0], NEURONAS * columnas * 2)

# Cada peso viene en BF16: los 16 bits de arriba de un número de 32.
pesos = []
for i in range(0, len(crudo), 2):
    numero = struct.unpack("<f", b"\0\0" + crudo[i:i + 2])[0]
    pesos.append(float(f"{numero:.5g}"))
neuronas = [pesos[i:i + columnas] for i in range(0, len(pesos), columnas)]
with open("pesos.json", "w", encoding="utf-8") as fichero:
    json.dump(neuronas, fichero)
print(f"{TABLA}, {ficha['dtype']}, {filas} x {columnas}")
print(f"Guardadas {len(neuronas)} neuronas de {columnas} pesos.")
