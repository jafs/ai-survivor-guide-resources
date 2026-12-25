"""Qué tamaño de modelo cabe en cada tarjeta, con la cuenta de memoria.py.

    python que-cabe.py

La caché por token sale de las fichas de modelos publicados de cada
tamaño: capas y cabezas de clave y valor, con 128 números por cabeza.
"""
from memoria import por_token, total

FICHAS = [
    # Miles de millones, capas y de qué modelo son las capas.
    (4, 36, "Qwen3 4B"), (8, 32, "Llama 3.1 8B"), (14, 40, "Qwen3 14B"),
    (20, 40, "a medio camino"), (24, 40, "Mistral Small 24B"),
    (32, 64, "Qwen3 32B"), (70, 80, "Llama 3.1 70B"),
]
for tamano, capas, nombre in FICHAS:
    token = por_token(capas, cabezas_kv=8, dimension=128)
    fila = [total(tamano, 4.89, t, token) for t in (8_192, 32_768)]
    print(f"{tamano:3} {token // 1024:4} KB por token,",
          f"{fila[0]:5.1f} GB con 8.000 tokens,",
          f"{fila[1]:5.1f} con 32.000  ({nombre})")
