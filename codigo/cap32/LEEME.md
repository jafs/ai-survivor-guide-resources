# Capítulo 32: una libreta para un modelo pequeño

Ajuste fino con LoRA para que un modelo de medio millar de millones de parámetros conteste como M. O.

| Fichero | Qué es |
|---|---|
| `apuntes.jsonl` | 192 parejas de pregunta y respuesta: los 32 epígrafes de los capítulos y 160 escritas para el libro |
| `hechos.jsonl` | Doce datos inventados de la central, con otra forma de preguntar cada uno |
| `entrenar.py` | El entrenamiento. Guarda una copia de la libreta por época |
| `probar.py` | Compara el modelo tal cual, con un encargo y cinco ejemplos, y con la libreta |
| `lora_a_mano.py` | LoRA con tablas de 16 por 16 y sin librerías de modelos (solo numpy) |
| `pesos.py` | Las cuentas de memoria del capítulo. Python a secas |
| `curva.json`, `resultados.json` | Lo que salió en la prueba del capítulo (la copia de la época 2) |
| `resultados-epoca-5.json` | Lo mismo con la copia de la época 5, que se sabe siete datos de memoria |

## Cómo se ejecuta

```bash
pip install torch transformers peft numpy
python entrenar.py CARPETA_DEL_MODELO --salida libreta
python probar.py CARPETA_DEL_MODELO --libreta libreta/epoca-2
python lora_a_mano.py
python pesos.py
```

`CARPETA_DEL_MODELO` es la carpeta donde lo tengas descargado o su nombre en Hugging Face. Los mandos se cambian con `--tasa`, `--rango` y `--epocas`:

```bash
python entrenar.py CARPETA_DEL_MODELO --salida tasa-3 --tasa 1e-3
```

| Error en validación, por época | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Tasa 1e-4 (la del capítulo) | 3,921 | 3,179 | 3,171 | 3,326 | 3,522 | 3,953 |
| Tasa 1e-3 | 3,921 | 3,231 | 3,399 | 3,804 | 4,313 | 4,596 |

Con otros rangos no se ha probado con el modelo de verdad, solo a mano (`lora_a_mano.py`).

## Lo que tardó aquí

El 25 de diciembre de 2026, en una GTX 1660 de 6 GB y Windows, con Python 3.10, torch 2.7.1, transformers 4.57.6, peft 0.20.0 y el modelo Qwen2.5-0.5B-Instruct: tres minutos las cinco épocas del entrenamiento, sin contar la carga del modelo, y otros dos y pico la comparación. Ocupó 2,94 GiB de memoria gráfica. `lora_a_mano.py` tarda unos 13 segundos.

En esa familia de tarjetas la precisión de 16 bits da errores (NaN), y por eso el programa usa 32. Con `--memoria` se limita la parte de la tarjeta que puede ocupar. Las libretas (unos 17,6 MB cada copia) no se guardan en el repositorio.
