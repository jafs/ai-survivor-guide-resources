"""El modelo ajustado contra el de partida con un buen prompt.

    python rival.py C:/tmp/hugo/vuelta2
"""
import re
import sys

from comun import HUGO, atascada, cargar, contestar, leer

frases = [c["puerta"] for c in leer("examen.jsonl")]
visitas = [(c["puerta"], c["hugo"]) for c in leer("cuaderno.jsonl")]
PIDE = re.compile(r"\b[aá]br(a|e|an|en|ir|id|as|es|irme|anos)\b", re.I)


def probar(nombre, voc, modelo, ejemplos=()):
    dichas = [t for t, _ in contestar(voc, modelo, HUGO, frases,
                                      ejemplos=ejemplos)]
    conocidas = {h for _, h in visitas}
    print(f"\n===== {nombre}: piden que les abran "
          f"{sum(bool(PIDE.search(t)) for t in dichas)} de 20, "
          f"atascadas {sum(atascada(t) for t in dichas)}, "
          f"distintas {len(set(dichas))}, "
          f"calcadas {sum(t in conocidas for t in dichas)}")
    for frase, texto in zip(frases, dichas):
        print(f"  {frase}\n    > {texto!r}")


voc, modelo = cargar()
probar("de partida, con instrucciones", voc, modelo)
probar("de partida, con tres ejemplos", voc, modelo, visitas[:3])
probar("de partida, con ocho ejemplos", voc, modelo, visitas[:8])
voc, modelo = cargar(sys.argv[1])
probar("ajustado", voc, modelo)
