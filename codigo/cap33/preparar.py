"""Junta las escenas del libro en un solo fichero de texto, escenas.txt.

    python preparar.py

Quita las marcas de formato y deja al final, detrás de una línea con
CORTE, los capítulos que el modelo no va a leer mientras aprende.
"""
import re
from pathlib import Path

CARPETA = Path(__file__).parent
HISTORIA = CARPETA.parents[1] / "historia"


def limpiar(texto):
    texto = re.sub(r"<!--.*?-->|```\w*", "", texto, flags=re.S)
    texto = re.sub(r"^(#+|>) ?", "", texto, flags=re.M)
    texto = re.sub(r"[*\\`]", "", texto)
    texto = re.sub(r" +$", "", texto, flags=re.M)
    return re.sub(r"\n{3,}", "\n\n", texto).strip()


def leer(nombres):
    partes = [(HISTORIA / f"{n}.md").read_text("utf-8") for n in nombres]
    return "\n\n".join(limpiar(p) for p in partes)


vistas = leer([f"cap{n:02d}" for n in range(1, 33)])
aparte = leer(["cap33", "cap34", "cap35", "epilogo"])
(CARPETA / "escenas.txt").write_text(
    f"{vistas}\nCORTE\n{aparte}\n", "utf-8", newline="\n")
for nombre, texto in [("Para aprender", vistas), ("Aparte", aparte)]:
    print(f"{nombre}: {len(texto)} letras, {len(texto.split())} palabras")
print(f"Signos distintos: {len(set(vistas + aparte))}")
