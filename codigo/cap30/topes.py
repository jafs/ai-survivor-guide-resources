"""El tope de velocidad de un modelo, según la memoria donde esté.

Para escribir un token hay que leer todos los pesos una vez, así que el
tiempo por token es, como poco, lo que ocupan dividido entre lo que mueve
la memoria. Si el modelo está repartido, se suma lo que tarda cada parte.
"""
PESOS = 4.68 * 1.024 ** 3   # GB: uno de 8.200 millones a 4 bits (4,68 GiB)
TARJETA = 192               # GB por segundo, una GTX 1660
RAM = 2 * 8 * 2.667         # dos canales de 8 bytes, DDR4 a 2.667


def tope(parte_en_tarjeta):
    en_tarjeta = PESOS * parte_en_tarjeta / TARJETA
    en_ram = PESOS * (1 - parte_en_tarjeta) / RAM
    return 1 / (en_tarjeta + en_ram)


print(f"pesos {PESOS:.2f} GB, tarjeta {TARJETA} GB/s, RAM {RAM:.1f} GB/s")
for nombre, parte in [("entero en la tarjeta", 1), ("dos tercios", 2 / 3),
                      ("un tercio", 1 / 3), ("sin tarjeta", 0)]:
    print(f"{nombre:22} {tope(parte):5.1f} tokens por segundo como mucho")
