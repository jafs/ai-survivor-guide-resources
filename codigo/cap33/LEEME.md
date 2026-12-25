# Un GPT de bolsillo

Un modelo de lenguaje que aprende letra a letra con las escenas del libro.

Si te has bajado este código del repositorio público, `escenas.txt` no lleva las escenas, porque es la novela entera, sino los quince primeros capítulos del *Quijote* (Proyecto Gutenberg, en dominio público). Los números te saldrán distintos de los del capítulo. Puedes poner en su sitio un texto tuyo, de 200.000 letras o más, con una línea que diga `CORTE` hacia el 90 %: lo que va detrás es el texto apartado.

| Fichero | Qué es |
|---|---|
| `escenas.txt` | El texto: capítulos 1 a 32 y, detrás de la línea `CORTE`, los que no ve |
| `preparar.py` | Lo saca de `historia/`. No hace falta ejecutarlo |
| `bigramas.py` | Contar parejas. Python a secas |
| `contar.py` | Contar con más letras de pista, para comparar. Python a secas |
| `mini_gpt.py` | El modelo y su entrenamiento. Necesita PyTorch |
| `copias.py` | Cuántas palabras existen y cuánto ha copiado |
| `curvas.csv`, `muestras.txt` | Lo que salió en el entrenamiento del capítulo |

```bash
python bigramas.py
pip install torch
python mini_gpt.py
python mini_gpt.py --escribir "Octavia "
python mini_gpt.py --escribir "Octavia " --copia final
python copias.py salida/muestras.txt
```

Todo lo que genera va a la carpeta `salida/`, también los pesos (unos 3,3 MB por copia), que no se guardan en el repositorio.

`escenas.txt` es una copia de las escenas tal como estaban en el commit `eb98eaa` (25-12-2026), y con ella se han hecho todos los entrenamientos y salen todos los números, muestras y diagramas del capítulo. Si se retoca alguna escena después y se vuelve a ejecutar `preparar.py`, los números cambian un poco, así que hay que repetirlo todo o dejarlo como está.

## Los experimentos del capítulo

```bash
python mini_gpt.py --salida salida-ctx1 --contexto 1 --lote 8192 --pasos 1200
python mini_gpt.py --salida salida-ctx2 --contexto 2 --lote 4096 --pasos 1200
python mini_gpt.py --salida salida-ctx4 --contexto 4 --lote 2048 --pasos 1500
python mini_gpt.py --salida salida-ctx8 --contexto 8 --lote 1024 --pasos 2000
python mini_gpt.py --salida salida-ctx32 --contexto 32 --lote 256 --pasos 2000
python mini_gpt.py --salida salida-parte25 --parte 0.25 --pasos 1000
python mini_gpt.py --salida salida-parte50 --parte 0.5 --pasos 1500
python mini_gpt.py --salida salida-apagon --apagon 0.2
python mini_gpt.py --salida salida-grande --ancho 256 --cabezas 8 --capas 6 --pasos 1400
python mini_gpt.py --salida salida-semilla2 --semilla 2 --pasos 2000
python mini_gpt.py --salida salida-semilla3 --semilla 3 --pasos 2000
```

La duda de `curvas.csv` es la media de todas las letras de cada trozo, y las primeras de un trozo tienen poca pista delante. Con trozos cortos eso engaña, así que las del diagrama de cuántas letras mira y las de la tabla de la mitad y la cuarta parte se han medido con todas las pistas puestas:

```bash
python mini_gpt.py --salida salida-ctx8 --contexto 8 --medir
```

| Entrenamiento | Mejor paso | Duda en la curva | Duda con todas las pistas |
|---|---|---|---|
| El del capítulo | 1.200 | 3,71 | 3,66 |
| Mira 1 letra | 1.100 | 9,35 | 9,35 |
| Mira 2 | 1.100 | 7,55 | 6,07 |
| Mira 4 | 1.500 | 5,56 | 3,84 |
| Mira 8 | 1.400 | 4,44 | 3,52 |
| Mira 32 | 1.000 | 3,81 | 3,57 |
| La cuarta parte del texto | 600 | 4,99 | 5,05 |
| La mitad | 900 | 4,18 | 4,26 |
| Con dropout de 0,2 | 3.700 | 3,31 | 3,24 |
| El grande (4.810.837 números) | 600 | 3,84 | 3,91 |
| Semilla 2 | 1.300 | 3,73 | 3,67 |
| Semilla 3 | 1.300 | 3,72 | 3,71 |

En el paso 1.400, el último, el grande duda 1,3 con lo leído, menos que el del capítulo en el 4.000 (1,4). La cuarta parte del texto sale a 5,045, y por eso en el capítulo pone 5,0.

El contador con la cuarta parte, la mitad y todo el texto da 4,68, 4,21 y 3,80 con la mejor pista de cada caso (4, 4 y 5 letras).

## Lo que tardó aquí

Con una GTX 1660 de 6 GB, Python 3.12 y PyTorch 2.13 (cu126), en coma flotante de 32 bits: 223 segundos los 4.000 pasos, contando los exámenes y las muestras, y 68 hasta el 1.200. Ocupó menos de 1 GB de memoria. El grande, 241 segundos para 1.400 pasos. Sin tarjeta gráfica, con un procesador de hace unos años, saldría por una media hora (calculado a partir de 40 pasos, que tardaron 18 segundos). Con la misma semilla y la misma tarjeta sale siempre lo mismo. En otra máquina bailarán los decimales y las muestras serán distintas.
