"""Del cuaderno a tres ficheros JSONL listos para entrenar.

    python cuaderno.py && python preparar.py
"""
import json
import re
from collections import Counter

DIAS = range(1, 2400)  # Seis años y medio, contando desde la primera ficha.
MISMO_SITIO = {
    "Molino Viejo": "Molino", "Polígono Sur": "Polígono",
    "Mercado de Abastos": "Mercado",
}
# La lista de nombres se saca leyendo, y los otros se inventan.
NOMBRES = (
    "Lola Tomás Aurora Genaro Pilar Benito Remedios Damián Carmela Eusebio "
    "Milagros Fabián Rosa Leandro Vicenta Anselmo Jacinta Bruno Elvira Ramiro "
    "Nieves Gaspar Marisa Tadeo Amparo Román Celia Julián Dolores Matías "
    "Ofelia Saúl Petra Isidro Loreto Quique Clara Baltasar"
).split()
OTROS = (
    "Alba Mario Irene Pablo Sara Hernán Noa Darío Inés Óscar Lucía Iván Eva "
    "Rubén Marta Hilario Nuria Adrián Olga Sergio Laura Emilio Paula Unai "
    "Gloria Néstor Silvia Ismael Berta Rodrigo Teresa Jaime Marina Ernesto "
    "Julieta Nacho Elena Simón"
).split()
APODO = dict(zip(NOMBRES, OTROS, strict=True))
PAPEL = {"Puerta": "user", "Hugo": "assistant"}
ENCARGO = "Eres Hugo. Hablas con quien está al otro lado de una puerta."


def leer(ruta):
    fichas = []
    for bloque in open(ruta, encoding="utf-8").read().strip().split("\n\n"):
        cabecera, *lineas = bloque.split("\n")
        dia, refugio, fin = re.match(
            r"Día (\d+)\. (.+)\. (\w+)\.", cabecera).groups()
        fichas.append({
            "dia": int(dia), "refugio": MISMO_SITIO.get(refugio, refugio),
            "fin": fin, "turnos": [x.split(": ", 1) for x in lineas],
        })
    return fichas


def texto(ficha):
    return " ".join(t for _, t in ficha["turnos"])


def trozos(texto, n=3):
    palabras = re.findall(r"\w+", texto.lower())
    return {tuple(palabras[i:i + n]) for i in range(len(palabras) - n + 1)}


def parecido(a, b):
    return len(a & b) / len(a | b)


def quitar_copias(fichas, umbral=0.5, dias=1):
    quedan = []
    for f in sorted(fichas, key=lambda f: f["dia"]):
        f["trozos"] = trozos(texto(f))
        if not any(
            f["refugio"] == q["refugio"] and f["dia"] - q["dia"] <= dias
            and parecido(f["trozos"], q["trozos"]) >= umbral
            for q in quedan
        ):
            quedan.append(f)
    return quedan


def cambiar_nombres(texto):
    return re.sub(r"\w+", lambda m: APODO.get(m[0], m[0]), texto)


def mayusculas_raras(fichas):
    """Palabras con mayúscula en mitad de una frase que no conocemos."""
    vistas = Counter()
    for f in fichas:
        vistas.update(re.findall(r"(?<=[a-zñáéíóú,] )[A-ZÁÉÍÓÚ]\w+", texto(f)))
    for conocida in [*NOMBRES, "Hugo"]:
        vistas.pop(conocida, None)
    return dict(vistas)


def partir(fichas, validacion=3, prueba=3):
    """Refugios enteros, del más antiguo al más reciente."""
    primera = {}
    for f in fichas:
        primera[f["refugio"]] = min(f["dia"], primera.get(f["refugio"], 9999))
    orden = sorted(primera, key=primera.get)
    corte_1 = len(orden) - validacion - prueba
    corte_2 = len(orden) - prueba
    montones = {
        "entrenamiento": orden[:corte_1],
        "validacion": orden[corte_1:corte_2],
        "prueba": orden[corte_2:],
    }
    return {
        nombre: [f for f in fichas if f["refugio"] in refugios]
        for nombre, refugios in montones.items()
    }


def conversacion(ficha):
    mensajes = [{"role": "system", "content": ENCARGO}]
    for quien, dicho in ficha["turnos"]:
        mensajes.append({
            "role": PAPEL[quien], "content": cambiar_nombres(dicho),
        })
    return {"messages": mensajes}


if __name__ == "__main__":
    fichas = leer("cuaderno.txt")
    print(len(fichas), "fichas leídas")
    fichas = [f for f in fichas if f["dia"] in DIAS]
    print(len(fichas), "con un día posible")
    fichas = [f for f in fichas if "[?]" not in texto(f)]
    print(len(fichas), "que se leen enteras")
    fichas = quitar_copias(fichas)
    print(len(fichas), "sin copias")
    print("Mayúsculas por mirar:", mayusculas_raras(fichas))
    for nombre, monton in partir(fichas).items():
        with open(f"{nombre}.jsonl", "w", encoding="utf-8") as salida:
            for f in monton:
                linea = json.dumps(conversacion(f), ensure_ascii=False)
                salida.write(linea + "\n")
        refugios = len({f["refugio"] for f in monton})
        print(f"{nombre}.jsonl: {len(monton)} de {refugios} refugios")
