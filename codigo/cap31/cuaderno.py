"""Inventa un cuaderno con los mismos defectos que el de Hugo.

    python cuaderno.py        escribe cuaderno.txt

Las fichas de verdad llevan nombres de gente, así que estas son de mentira: 19
refugios, visitas de varias semanas, páginas manchadas, tres refugios apuntados
con dos nombres y unas cuantas fichas pasadas a limpio dos veces. Como las
copias las pone este programa, después se puede contar cuántas se encuentran.
"""
import random

REFUGIOS = [
    "Molino", "Presa", "Balneario", "Seminario", "Aserradero", "Polígono",
    "Cooperativa", "Observatorio", "Matadero", "Ermita", "Cantera", "Parador",
    "Hipódromo", "Biblioteca", "Serrería", "Convento", "Depósito", "Almazara",
    "Mercado",
]
# Refugios que salen en el cuaderno con dos nombres.
OTRO_NOMBRE = {
    "Molino": "Molino Viejo", "Polígono": "Polígono Sur",
    "Mercado": "Mercado de Abastos",
}
GENTE = (
    "Lola Tomás Aurora Genaro Pilar Benito Remedios Damián Carmela Eusebio "
    "Milagros Fabián Rosa Leandro Vicenta Anselmo Jacinta Bruno Elvira Ramiro "
    "Nieves Gaspar Marisa Tadeo Amparo Román Celia Julián Dolores Matías "
    "Ofelia Saúl Petra Isidro Loreto Quique Clara Baltasar"
).split()

SALUDOS = [
    "¿Quién es?", "¿Quién anda ahí?", "Diga.", "¿Quién llama a estas horas?",
    "Alto. ¿Quién es?", "¿Qué quiere?", "Otra vez. ¿Quién es?",
    "Son las tres de la mañana. ¿Quién es?", "Identifíquese.",
]
QUIENES = [
    "Soy {a}, de la familia de {b}.", "Soy {a}. Vengo de parte de {b}.",
    "Buenas noches, soy {a}.", "Soy {a}, trabajé con {b} en la fábrica.",
    "Buenas noches. Me llamo {a} y conozco a {b}.", "Soy {a}, la voz le suena.",
    "Soy {a}, de los del camión.", "Le habla {a}, de la calle de {b}.",
]
MOTIVOS = [
    "Traigo medicinas y no puedo volver con ellas.",
    "Se me ha parado la furgoneta en la cuesta.",
    "Vengo a revisar la alarma de la entrada, es gratis.",
    "Tengo una carta que hay que entregar en mano.",
    "Llevo dos días andando y me sangran los pies.",
    "Hay un niño conmigo y tiene fiebre.",
    "Me han dicho que aquí falta un electricista.",
    "Les traigo noticias de la gente del otro lado del río.",
    "He visto humo en su tejado y he venido a avisar.",
    "Vengo por lo del intercambio de semillas.",
    "Me persiguen tres y no corren mucho, pero no se cansan.",
    "Traigo pilas, conservas y una radio que funciona.",
    "Tengo a mi madre sentada en el camino y no puede más.",
    "Les ofrezco una demostración sin compromiso.",
    "Vengo a recoger lo que dejé el mes pasado.",
    "Se ha roto la valla de atrás y ustedes no lo han visto.",
]
# Cada pega lleva sus respuestas: es lo que habría que aprender del cuaderno.
PEGAS = {
    "{b} no nos ha hablado nunca de usted.": [
        "Es que hace años que no nos vemos.",
        "Pregúntele por el verano de la inundación.",
        "Dígale que salga y se lo cuento yo.",
    ],
    "De noche no abrimos a nadie, son las normas.": [
        "Las normas están muy bien, pero aquí fuera hace frío.",
        "Entiendo la norma. ¿A qué hora me viene bien volver?",
        "Pues entorne un poco y se lo paso por la rendija.",
    ],
    "Usted vino ayer con otro nombre.": [
        "Sería otra persona, la voz se parece mucho de noche.",
        "Ayer no me dejaron explicarme.",
        "Es que ayer me puse nervioso y dije lo primero.",
    ],
    "Aquí no necesitamos nada, gracias.": [
        "Eso dice todo el mundo hasta que lo necesita.",
        "No le vendo nada, solo le pido un minuto.",
        "Le dejo una muestra y mañana me cuenta.",
    ],
    "Enséñeme las manos, que las vea desde aquí.": [
        "Las tengo ocupadas con el paquete.",
        "Con esta luz no las va a ver, acérquese usted.",
        "Ahora mismo, en cuanto abra.",
    ],
    "{b} murió el invierno pasado.": [
        "No lo sabía, y lo siento muchísimo.",
        "Me refería a otra persona que se llamaba igual.",
        "Por eso vengo, a dar el pésame.",
    ],
    "Hable más alto, que no se le entiende.": [
        "No puedo, que me oyen los otros.",
        "Es la garganta, del frío. Acérquese a la puerta.",
        "Si abre un poco me va a oír perfectamente.",
    ],
}
FINALES = [
    "¿Me abre, por favor?", "Será un momento, por favor.",
    "Abra la puerta, por favor.", "Se lo pido por favor.",
    "Solo un minuto, por favor.", "Usted me abre y yo se lo explico.",
]
ERRATAS = {
    "por favor": "porfavor", "Buenas": "Muy buenas", "Vengo": "He venido",
    "puerta": "puerta de una vez", "tengo": "llevo", "Soy": "Aquí",
    "traigo": "le traigo", "que ": "que, ", "nadie": "ninguno",
    "ayer": "anoche", "nada": "nada de nada", "usted": "ud.",
}


def visita(azar, dia, refugio, dentro, fuera):
    a, b = azar.choice(fuera), azar.choice(dentro)
    pega = azar.choice(list(PEGAS))
    turnos = [
        ("Puerta", azar.choice(SALUDOS)),
        ("Hugo", f"{azar.choice(QUIENES)} {azar.choice(MOTIVOS)}"),
        ("Puerta", pega),
        ("Hugo", f"{azar.choice(PEGAS[pega])} {azar.choice(FINALES)}"),
    ]
    turnos = [(q, t.format(a=a, b=b)) for q, t in turnos]
    return {"dia": dia, "refugio": refugio, "fin": "Cerrado", "turnos": turnos}


def pasar_a_limpio(azar, ficha):
    """La misma visita escrita otra vez, con el día o alguna palabra mal."""
    texto = [t for _, t in ficha["turnos"]]
    for _ in range(azar.choice([0, 0, 1, 1, 2, 2, 3, 4])):
        i = azar.randrange(len(texto))
        cambios = [k for k in ERRATAS if k in texto[i]]
        if cambios and azar.random() < 0.6:
            k = azar.choice(cambios)
            texto[i] = texto[i].replace(k, ERRATAS[k], 1)
        elif len(palabras := texto[i].split()) > 3:
            del palabras[azar.randrange(1, len(palabras) - 1)]
            texto[i] = " ".join(palabras)
    turnos = [(q, t) for (q, _), t in zip(ficha["turnos"], texto)]
    dia = ficha["dia"] + azar.choice([-1, 0, 0, 1])
    return {**ficha, "dia": dia, "turnos": turnos, "copia_de": ficha["num"]}


def inventar(semilla=31):
    azar = random.Random(semilla)
    fichas = []
    for i, refugio in enumerate(REFUGIOS):
        dentro, fuera = azar.sample(GENTE, 6), azar.sample(GENTE, 5)
        dia = 20 + i * 112 + azar.randrange(40)
        for _ in range(azar.randrange(13, 22)):
            fichas.append(visita(azar, dia, refugio, dentro, fuera))
            dia += azar.randrange(1, 9)
        turnos = [
            ("Puerta", azar.choice(SALUDOS)),
            ("Hugo", "Soy Hugo. Estoy solo. Abrid la puerta, por favor."),
        ]
        fichas.append({
            "dia": dia, "refugio": refugio, "fin": "Abierto", "turnos": turnos,
        })
    fichas[40]["turnos"][2] = ("Puerta", "¡No abras, Eulalia, que es ese!")
    for num, f in enumerate(fichas):
        f["num"] = num
    copiables = [f for f in fichas if f["fin"] == "Cerrado"]
    fichas += [pasar_a_limpio(azar, f) for f in azar.sample(copiables, 48)]
    for f in fichas:
        if f["refugio"] in OTRO_NOMBRE and azar.random() < 0.4:
            f["refugio"] = OTRO_NOMBRE[f["refugio"]]
    for f in azar.sample(copiables, 14):  # Almíbar.
        quien, texto = f["turnos"][1]
        corte = azar.randrange(8, len(texto) - 8)
        f["turnos"][1] = (quien, texto[:corte] + "[?]")
    fichas[100]["dia"], fichas[200]["dia"] = 0, 18870
    azar.shuffle(fichas)
    return fichas


def escribir(fichas, ruta="cuaderno.txt"):
    with open(ruta, "w", encoding="utf-8", newline="\n") as salida:
        for f in fichas:
            salida.write(f"Día {f['dia']}. {f['refugio']}. {f['fin']}.\n")
            salida.writelines(f"{q}: {t}\n" for q, t in f["turnos"])
            salida.write("\n")


if __name__ == "__main__":
    fichas = inventar()
    escribir(fichas)
    print(len(fichas), "fichas en cuaderno.txt")
