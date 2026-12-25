# Capítulo 34: destilar, alinear y comprobar

| Programa | Qué hace | Lo que tardó aquí |
|---|---|---|
| `destilar.py` | Un clasificador grande enseña a uno pequeño a leer cifras | 2 min, sin gráfica |
| `dpo.py` | La fórmula de DPO con tres respuestas. Sin librerías | Un segundo |
| `grpo.py` | GRPO con cinco respuestas y dos correctores, uno descuidado. Sin librerías | Dos segundos |
| `ajustar.py` | Ajusta el modelo pequeño con las visitas del vendedor | 4 min las veinte vueltas, con 2,4 GB de gráfica |
| `sintomas.py` | Pasa el reconocimiento a varios modelos | Un minuto por modelo |
| `rival.py` | El ajustado contra el de partida con instrucciones y ejemplos | Un minuto |
| `bucle.py` | Mide cuánto se contagia una frase repetida | Medio minuto |
| `preferir.py` | Quita la coba con cuarenta parejas (DPO) | Minuto y medio de entrenar y otro de preguntar, con 2,4 GB |

`comun.py` lleva lo que comparten: cargar el modelo, el LoRA a mano, preguntar y detectar atascos.

Datos, todos escritos para el libro: `cuaderno.jsonl` (cuarenta visitas inventadas y la frase de Hugo,
diecinueve veces), `aparte.jsonl` (diez visitas que no se entrenan), `examen.jsonl` (veinte frases nuevas),
`control.jsonl` (treinta preguntas de cultura general con la respuesta que vale), `parejas.jsonl` (cuarenta
preguntas con su respuesta directa; la rechazada es la misma con coba delante y detrás) y `dudas.jsonl`
(veinte preguntas para probar).

## Cómo se ejecuta

```bash
pip install torch transformers safetensors scikit-learn
python destilar.py
python dpo.py
python grpo.py
python ajustar.py --salida C:/tmp/hugo --copias 2 20
python ajustar.py --salida C:/tmp/sinfin --copias 2 20 --sin-final
python sintomas.py base C:/tmp/hugo/vuelta2 C:/tmp/hugo/vuelta20
python sintomas.py C:/tmp/sinfin/vuelta2 C:/tmp/sinfin/vuelta20
python bucle.py base
python rival.py C:/tmp/hugo/vuelta2
python preferir.py --salida C:/tmp/laia --copias 1 3 6
```

El modelo de partida se descarga solo la primera vez (cerca de 1 GB). Si ya lo tienes en una carpeta, ponla
en la variable de entorno `MODELO`.

## Resultados

En `resultados/` está lo que imprimió cada programa la vez que se sacaron las cifras del capítulo. Solo se
han quitado las barras de carga y los avisos de las bibliotecas, y las carpetas se han cambiado por `C:/tmp`.

| Fichero | De qué programa sale |
|---|---|
| `hugo.txt` | `ajustar.py`, `sintomas.py` (el de partida, dos vueltas y veinte) y `bucle.py` |
| `sin-final.txt` | `ajustar.py --sin-final` y `sintomas.py` |
| `rival.txt` | `rival.py` |
| `preferir.txt` | `preferir.py` |
| `destilar.txt`, `dpo.txt` y `grpo.txt` | `destilar.py`, `dpo.py` y `grpo.py` |

La práctica `sintomas` del laboratorio saca sus respuestas de los dos primeros. Si se repiten, hay que
volver a escribir sus datos desde la carpeta de `ai-survivor-lab`:

```bash
node herramientas/datos-sintomas.mjs ../ai-survivor-guide-resources \
  ../ai-survivor-guide-resources/codigo/cap34/resultados/hugo.txt \
  ../ai-survivor-guide-resources/codigo/cap34/resultados/sin-final.txt
```

Los números del capítulo son del 25 de diciembre de 2026, con Python 3.12, torch 2.13, scikit-learn 1.9 y el
modelo Qwen2.5-0.5B-Instruct, en una GTX 1660 de 6 GB. En esa familia de gráficas la precisión de 16 bits da
`NaN`, así que todo va en 32. Con otra máquina o con otras versiones saldrán respuestas distintas.
