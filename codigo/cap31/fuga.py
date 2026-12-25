"""Tres comprobaciones sobre el cuaderno inventado.

1. Qué se encuentra y qué se borra de más según el umbral de parecido.
2. Qué pasa con la frase de Hugo si se buscan copias sin mirar el refugio.
3. Cuánto sube la nota de un programa que no aprende nada, solo busca la ficha
   más parecida, cuando las copias se cuelan en el examen.
"""
import random
from cuaderno import inventar
from preparar import (
    DIAS, MISMO_SITIO, parecido, partir, quitar_copias, texto, trozos,
)

fichas = [
    {**f, "refugio": MISMO_SITIO.get(f["refugio"], f["refugio"])}
    for f in inventar()
]
fichas = [f for f in fichas if f["dia"] in DIAS and "[?]" not in texto(f)]
origen = lambda f: f.get("copia_de", f["num"])
distintas = len({origen(f) for f in fichas})
print(len(fichas), "fichas de", distintas, "visitas distintas")

print("\n1. umbral  copias encontradas  visitas borradas de más")
for umbral in [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1]:
    quedan = quitar_copias(fichas, umbral)
    vivas = len({origen(f) for f in quedan})
    copias = len(fichas) - distintas
    halladas = copias - (len(quedan) - vivas)
    print(f"   {umbral:<8}{halladas:>3} de {copias}{distintas - vivas:>18}")

print("\n2. Fichas con la frase de Hugo")
frase = lambda f: "Soy Hugo. Estoy solo." in texto(f)
print("   antes:", sum(map(frase, fichas)))
print("   copias del mismo refugio y día:",
      sum(map(frase, quitar_copias(fichas))))
todas = []
for f in sorted(fichas, key=lambda f: f["dia"]):
    if all(parecido(f["trozos"], q["trozos"]) < 0.5 for q in todas):
        todas.append(f)
print("   copias de cualquier sitio:", sum(map(frase, todas)))


def dice(ficha, quien):
    return " ".join(t for q, t in ficha["turnos"] if q == quien)


def loro(entreno, examen):
    """Copia lo que dijo Hugo en la ficha donde la puerta más se parece."""
    clavadas = 0
    puertas = [trozos(dice(f, "Puerta"), 2) for f in entreno]
    for f in examen:
        pregunta = trozos(dice(f, "Puerta"), 2)
        notas = [
            parecido(pregunta, p) if pregunta | p else 0 for p in puertas]
        copiada = entreno[notas.index(max(notas))]
        bien = trozos(dice(f, "Hugo"))
        clavadas += parecido(trozos(dice(copiada, "Hugo")), bien) >= 0.5
    return clavadas / len(examen)


def al_azar(fichas, semilla):
    f = fichas[:]
    random.Random(semilla).shuffle(f)
    corte = len(f) * 85 // 100
    return f[:corte], f[corte:]


print("\n3. Respuestas clavadas por el loro")
limpias = quitar_copias(fichas)
for nombre, monton in [("con copias, al azar", fichas),
                       ("sin copias, al azar", limpias)]:
    notas = [loro(*al_azar(monton, s)) for s in range(200)]
    print(f"   {nombre}: {100 * sum(notas) / 200:.1f} %")
m = partir(limpias)
nota = loro(m["entrenamiento"], m["validacion"] + m["prueba"])
print(f"   sin copias, refugios enteros: {100 * nota:.1f} %")
