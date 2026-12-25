"""Cuentas de memoria: ajuste completo frente a LoRA.

En float32 cada número ocupa 4 bytes. Al entrenar, cada número que se mueve
necesita además su gradiente y las dos medias que guarda AdamW: 16 bytes.
"""

MODELOS = {"el de la prueba": 494_032_768, "Laya": 321_908_998,
           "uno de 7.000 millones": 7_000_000_000}
CAPAS = {"q_proj": (896, 896), "k_proj": (896, 128), "v_proj": (896, 128),
         "o_proj": (896, 896), "gate_proj": (896, 4864),
         "up_proj": (896, 4864), "down_proj": (4864, 896)}
BLOQUES = 24


def libreta(rango):
    return BLOQUES * sum(rango * (a + b) for a, b in CAPAS.values())


if __name__ == "__main__":
    for nombre, n in MODELOS.items():
        print(f"{nombre}: quieto {n * 4 / 1e9:.1f} GB, "
              f"entrenándolo entero {n * 16 / 1e9:.1f} GB")
    a, b = CAPAS["q_proj"]
    print(f"una tabla de {a} x {b}: {a * b} números; "
          f"su añadido de rango 8: {8 * (a + b)}")
    for r in (1, 4, 8, 16, 64):
        n = libreta(r)
        print(f"rango {r}: {n} números, {n * 4 / 1e6:.1f} MB, "
              f"{n * 16 / 1e6:.0f} MB al entrenar")
