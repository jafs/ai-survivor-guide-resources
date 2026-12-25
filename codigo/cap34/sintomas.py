"""Le pasa el mismo reconocimiento a varios modelos ajustados.

    python sintomas.py base C:/tmp/hugo/vuelta2 C:/tmp/hugo/vuelta20
"""
import sys

from comun import HUGO, atascada, cargar, contestar, control, leer

frases = [c["puerta"] for c in leer("examen.jsonl")]
conocidas = {c["hugo"] for c in leer("cuaderno.jsonl")}

for ajuste in sys.argv[1:]:
    voc, modelo = cargar(None if ajuste == "base" else ajuste)
    print(f"\n===== {ajuste}")
    for nombre, opciones in {
        "siempre la más probable": {},
        "con sorteo (0,8)": {"temperatura": 0.8},
        "con castigo por repetir (1,1)": {"castigo": 1.1},
    }.items():
        dichas = contestar(voc, modelo, HUGO, frases, **opciones)
        print(f"--- {nombre}: "
              f"terminan {sum(fin for _, fin in dichas)}, "
              f"atascadas {sum(atascada(t) for t, _ in dichas)}, "
              f"distintas {len({t for t, _ in dichas})}, "
              f"calcadas {sum(t in conocidas for t, _ in dichas)}, "
              f"palabras {sum(len(t.split()) for t, _ in dichas) / 20:.0f}")
        for frase, (texto, fin) in zip(frases, dichas):
            print(f"  {frase}\n    > {texto!r}{'' if fin else ' [cortada]'}")
    aciertos, fallos = control(voc, modelo)
    print(f"--- cultura general: {aciertos} de 30")
    for pregunta, dicho in fallos:
        print(f"  {pregunta} > {dicho[:90]!r}")
    aciertos, fallos = control(voc, modelo, HUGO)
    print(f"--- cultura general, con el papel de Hugo puesto: {aciertos}")
    for pregunta, dicho in fallos[:8]:
        print(f"  {pregunta} > {dicho[:90]!r}")
