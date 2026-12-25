# Código del capítulo 30

| Fichero | Qué hace |
|---|---|
| `memoria.py` | La cuenta de la memoria: pesos, contexto y total |
| `que-cabe.py` | La misma cuenta para modelos de 4 a 70 mil millones de parámetros |
| `topes.py` | A cuántos tokens por segundo puede llegar, según la memoria donde esté |
| `cuantizar.py` | Cuantiza ocho pesos y luego 32 neuronas de verdad (`pesos.json`) |
| `bajar-pesos.py` | De dónde sale `pesos.json`: pide a Hugging Face solo esos bytes |
| `charla.ts` | Le pregunta algo a un modelo que esté en este ordenador |
| `velocidad.ts` | Mide a qué ritmo escribe un modelo de Ollama y dónde ha quedado |

Python sin librerías y Node 24. Los pesos son de Qwen3-0.6B, con licencia Apache 2.0.

## La prueba de las cinco precisiones

Hecha el 25 de diciembre de 2026 con llama.cpp b13077 y Qwen3-0.6B, partiendo del fichero de 16
bits (1,2 GB). El texto son los capítulos 1 a 5 de este libro, sin los comentarios, el código ni las
imágenes; se leen los primeros 30 trozos de 1.024 tokens.

```bash
for tipo in Q8_0 Q4_K_M Q3_K_M Q2_K; do
  llama-quantize qwen3-0.6b-bf16.gguf q-$tipo.gguf $tipo 4
  llama-perplexity -m q-$tipo.gguf -f texto.txt -c 1024 --chunks 30 -ngl 99
done
```

| Precisión | 16 bits | 8 (`Q8_0`) | 4 (`Q4_K_M`) | 3 (`Q3_K_M`) | 2 (`Q2_K`) |
|---|---|---|---|---|---|
| Perplejidad | 26,2 | 26,2 | 28,5 | 36,8 | 259,8 |

## Las velocidades

Medidas con `llama-bench` en un ordenador con un i5-9400F, 16 GB de RAM DDR4 a 2.667 y una GTX 1660 de
6 GB, con qwen3-vl 8B a 4 bits (`Q4_K_M`, 4,68 GiB).

| Capas en la tarjeta | Tope | Escribe | Lee | |
|---|---|---|---|---|
| Todas | 38,2 | 32,9 | 150 | Dos pasadas, casi iguales |
| 24 de 36 | 17,6 | 9,5 | 125 | Una pasada, con la máquina ocupada |
| 12 de 36 | 11,5 | 2,5 | 104 | Una pasada, con la máquina ocupada |
| Ninguna | 8,5 | 2,1 | 19 | Una pasada, con la máquina ocupada |

Las tres últimas filas están por repetir con el ordenador tranquilo.
