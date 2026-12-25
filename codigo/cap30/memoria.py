"""Cuánta memoria pide un modelo de lenguaje, en gigas (GB).

    python memoria.py            los ejemplos del capítulo
    python memoria.py 8 4.9 8192 128
        miles de millones de parámetros, bits por peso, tokens de
        contexto y KB que ocupa cada token en la caché
"""
import sys

GB = 1e9


def pesos(miles_de_millones, bits):
    return miles_de_millones * 1e9 * bits / 8 / GB


def por_token(capas, cabezas_kv, dimension, octetos=2):
    """Bytes que guarda la caché por cada token: una clave y un valor."""
    return 2 * capas * cabezas_kv * dimension * octetos


def cache(tokens, bytes_por_token):
    return tokens * bytes_por_token / GB


def total(miles_de_millones, bits, tokens, bytes_por_token, aparte=1.0):
    """`aparte`: lo que gastan la pantalla y el propio programa."""
    ocupa = pesos(miles_de_millones, bits)
    return ocupa + cache(tokens, bytes_por_token) + aparte


if __name__ == "__main__":
    if len(sys.argv) > 1:
        mm, bits, tokens, kb = map(float, sys.argv[1:5])
        print(f"{total(mm, bits, tokens, kb * 1024):.1f} GB")
        sys.exit()

    print("Llama 3.1 8B, 8.030 millones de parámetros")
    for nombre, bits in (("32 bits", 32), ("16 bits", 16),
                         ("Q8_0", 8.5), ("Q4_K_M", 4.89), ("Q2_K", 3.16)):
        print(f"  {nombre:8} {pesos(8.03, bits):5.1f} GB")

    llama = por_token(capas=32, cabezas_kv=8, dimension=128)
    qwen = por_token(capas=36, cabezas_kv=8, dimension=128)
    print(f"Caché por token: Llama 3.1 8B, {llama / 1024:.0f} KB;",
          f"Qwen3 8B, {qwen / 1024:.0f} KB")
    for tokens in (2_000, 8_192, 32_768, 131_072):
        print(f"  {tokens:7} tokens {cache(tokens, llama):5.1f} GB,",
              f"total {total(8.03, 4.89, tokens, llama):5.1f} GB")

    # Para comprobarlo: el programa dice 896 MiB con este modelo.
    chico = por_token(capas=28, cabezas_kv=8, dimension=128)
    print(f"Qwen3 0.6B, {chico / 1024:.0f} KB por token,",
          f"{8_192 * chico / 1024 ** 2:.0f} MiB con 8.192 tokens")
