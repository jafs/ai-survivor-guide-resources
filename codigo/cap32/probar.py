"""Compara el modelo de partida con el ajustado en preguntas no vistas.

    python probar.py CARPETA_DEL_MODELO --libreta libreta/epoca-2
"""
import argparse
import json
import re
import statistics
from pathlib import Path

import torch
from peft import PeftModel
from transformers import AutoModelForCausalLM, AutoTokenizer

from entrenar import DISPOSITIVO, error, leer, repartir

ENCARGO = (
    "Eres M. O., el informático de una central térmica. Contestas a los "
    "compañeros en dos o tres frases cortas, sin listas, con humor seco y "
    "yendo al grano. Así contestas:\n\n")
SIN_REGISTRO = [
    "¿Qué hago si llueve el día de la excursión?",
    "¿Cómo consigo que mi perro no ladre por la noche?",
    "¿Cuál es la capital de Francia?",
]


@torch.no_grad()
def contestar(modelo, tok, preguntas, sistema=None, tope=120):
    """Siempre el token más probable, para que se pueda repetir."""
    modelo.eval()
    tok.padding_side = "left"
    salidas = []
    for i in range(0, len(preguntas), 4):
        textos = []
        for p in preguntas[i:i + 4]:
            charla = [{"role": "user", "content": p}]
            if sistema:
                charla.insert(0, {"role": "system", "content": sistema})
            textos.append(tok.apply_chat_template(
                charla, tokenize=False, add_generation_prompt=True,
                enable_thinking=False))
        lote = tok(textos, return_tensors="pt", padding=True).to(DISPOSITIVO)
        ids = modelo.generate(**lote, max_new_tokens=tope, do_sample=False,
                              temperature=None, top_p=None, top_k=None,
                              repetition_penalty=1.1)
        nuevos = ids[:, lote["input_ids"].shape[1]:]
        salidas += tok.batch_decode(nuevos, skip_special_tokens=True)
    return [s.strip() for s in salidas]


def forma(respuestas):
    palabras = [len(r.split()) for r in respuestas]
    marcas = r"(?m)^\s*(\d+\.|[-*#])|\*\*"
    listas = [r for r in respuestas if re.search(marcas, r)]
    return {"palabras": round(statistics.mean(palabras), 1),
            "con listas": len(listas)}


def acierta(respuestas, hechos):
    return sum(h["dato"].lower() in r.lower()
               for h, r in zip(hechos, respuestas))


def main():
    p = argparse.ArgumentParser()
    p.add_argument("modelo")
    p.add_argument("--libreta", default="libreta/epoca-2")
    p.add_argument("--salida", default="resultados.json")
    a = p.parse_args()
    if DISPOSITIVO == "cuda":
        torch.cuda.set_per_process_memory_fraction(0.5)
    tok = AutoTokenizer.from_pretrained(a.modelo)
    modelo = AutoModelForCausalLM.from_pretrained(
        a.modelo, dtype=torch.float32).to(DISPOSITIVO)
    entrenar, _, prueba = repartir()
    hechos = leer("hechos.jsonl")
    preguntas = [c["pregunta"] for c in prueba] + SIN_REGISTRO
    literales = [h["pregunta"] for h in hechos]
    otras = [h["otra"] for h in hechos]

    encargo = ENCARGO + "\n\n".join(
        f"Pregunta: {c['pregunta']}\nRespuesta: {c['respuesta']}"
        for c in entrenar[:5])
    notas = "Contesta con lo que ponga en estas notas:\n" + "\n".join(
        f"- {h['pregunta']} {h['respuesta']}" for h in hechos)

    r = {"preguntas": preguntas, "de verdad": [c["respuesta"] for c in prueba]}
    tok.padding_side = "right"
    r["error antes"] = error(modelo, prueba, tok)
    r["antes"] = contestar(modelo, tok, preguntas)
    r["encargo"] = contestar(modelo, tok, preguntas, encargo)
    r["hechos antes"] = contestar(modelo, tok, otras, tope=80)
    r["hechos con notas"] = contestar(modelo, tok, otras, notas, 80)

    ajustado = PeftModel.from_pretrained(modelo, a.libreta)
    tok.padding_side = "right"
    r["error después"] = error(ajustado, prueba, tok)
    r["después"] = contestar(ajustado, tok, preguntas)
    r["hechos, misma pregunta"] = contestar(ajustado, tok, literales, tope=80)
    r["hechos, otra pregunta"] = contestar(ajustado, tok, otras, tope=80)

    ficha = tok("La impresora no te odia.", return_tensors="pt").to(DISPOSITIVO)
    with torch.no_grad():
        con = ajustado(**ficha).logits
        fundido = ajustado.merge_and_unload()
        sin = fundido(**ficha).logits
    r["diferencia al fusionar"] = (con - sin).abs().max().item()
    r["mayor nota"] = con.abs().max().item()

    Path(a.salida).write_text(
        json.dumps(r, ensure_ascii=False, indent=1), encoding="utf-8")
    for k in ("antes", "encargo", "después"):
        print(k, forma(r[k][:len(prueba)]))
    print("de verdad", forma(r["de verdad"]))
    print(f"error: {r['error antes']:.3f} -> {r['error después']:.3f}")
    for k in ("hechos antes", "hechos con notas", "hechos, misma pregunta",
              "hechos, otra pregunta"):
        print(k, acierta(r[k], hechos), "de", len(hechos))
    print("al fusionar cambia", r["diferencia al fusionar"],
          "sobre notas de hasta", r["mayor nota"])


if __name__ == "__main__":
    main()
